#!/usr/bin/env python3
"""Import Markdown articles into src/content/articles-imported.ts (generated file, commit it).

Usage: python3 -I scripts/import-articles.py [SRC_DIR]
SRC_DIR defaults to /mnt/project-files/exjet/articles. One .md file per article:

---
title: How Private Jet Charter Pricing Works
slug: how-private-jet-charter-pricing-works      (optional, from title)
description: 140 to 160 characters for the meta description
category: Guides | Aircraft | Ownership | Industry | Destinations | Membership
keywords: [one, two]    or a "- item" list
publishedAt: 2026-12-21  (also: date)
updatedAt: 2026-12-21    (optional)
summary: one or two sentence direct answer (optional)
readMinutes: 6           (optional, from word count)
---
Body: ## and ### headings, paragraphs, - or 1. lists, > quotes.
A section titled FAQ or Frequently asked questions with ### question headings becomes the FAQ.
Plain text only on the page: Markdown bold, italics, code and links keep their words and drop the markup.
"""
import json, os, re, sys
import yaml

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/exjet/articles"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "content", "articles-imported.ts")
CATS = {"guides": "Guides", "aircraft": "Aircraft", "ownership": "Ownership", "industry": "Industry", "destinations": "Destinations", "membership": "Membership", "safety": "Safety", "costs": "Costs", "cost": "Costs"}

def rich(t):
    """Body text: keep [text](url) links and **bold** for the page renderer; drop images and code ticks."""
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)
    t = re.sub(r"`([^`]+)`", r"\1", t)
    t = re.sub(r"__(.+?)__", r"**\1**", t)
    return re.sub(r"\s+", " ", t).strip()

def plain(t):
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"(\*\*|__)(.+?)\1", r"\2", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"\1", t)
    t = re.sub(r"`([^`]+)`", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()

def front(text):
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", text, re.S)
    if not m: return None, text
    try: meta = yaml.safe_load(m.group(1)) or {}
    except yaml.YAMLError as e: return {"_error": str(e)}, m.group(2)
    return (meta if isinstance(meta, dict) else {}), m.group(2)

def body_blocks(md):
    """Markdown body to blocks. FAQ comes from front matter; a FAQ section in the body is used only if front matter has none."""
    blocks, faq = [], []
    lines = md.splitlines()
    i, in_faq, q, a = 0, False, None, []
    def endq():
        nonlocal q, a
        if q and a: faq.append({"q": q, "a": plain(" ".join(a))})
        q, a = None, []
    para = []
    def flushp():
        nonlocal para
        if para:
            text = rich(" ".join(para)); para = []
            if in_faq:
                if q: a.append(text)
                return
            m = re.fullmatch(r"\*\*(.+?)\*\*:?", text)
            blocks.append({"type": "h3", "text": plain(m.group(1))} if m else {"type": "p", "text": text})
    while i < len(lines):
        line = lines[i].rstrip()
        h = re.match(r"^(#{1,4})\s+(.*)$", line)
        if h:
            flushp(); level, text = len(h.group(1)), plain(h.group(2)); i += 1
            if level == 1: continue
            if level == 2:
                endq(); in_faq = bool(re.match(r"^(faq|faqs|frequently asked questions)\b", text, re.I))
                if not in_faq: blocks.append({"type": "h2", "text": text})
            elif in_faq: endq(); q = text
            else: blocks.append({"type": "h3", "text": text})
            continue
        if not line.strip(): flushp(); i += 1; continue
        if line.lstrip().startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|?\s*:?-{2,}", lines[i + 1]):
            flushp()
            cells = lambda l: [rich(c) for c in l.strip().strip("|").split("|")]
            head = cells(line); rows = []; i += 2
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                rows.append(cells(lines[i])); i += 1
            if not in_faq: blocks.append({"type": "table", "head": head, "rows": rows})
            continue
        if re.match(r"^\s*(?:[-*+]|\d+[.)])\s+", line):
            flushp(); items = []
            while i < len(lines) and re.match(r"^\s*(?:[-*+]|\d+[.)])\s+", lines[i]):
                items.append(rich(re.sub(r"^\s*(?:[-*+]|\d+[.)])\s+", "", lines[i]))); i += 1
            if in_faq: a.append("; ".join(plain(x) for x in items))
            else: blocks.append({"type": "ul", "items": items})
            continue
        bq = re.match(r"^>\s?(.*)$", line)
        if bq:
            flushp()
            if not in_faq: blocks.append({"type": "quote", "text": rich(bq.group(1))})
            i += 1; continue
        para.append(line.strip()); i += 1
    flushp(); endq()
    return blocks, faq

def slugify(t): return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", t.lower())).strip("-")

def existing_slugs():
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "content")
    out = set()
    for f in ("articles.ts", "articles-more.ts"):
        out |= set(re.findall(r'^\s*slug: "([^"]+)"', open(os.path.join(here, f), encoding="utf-8").read(), re.M))
    return out

def as_list(v):
    if v is None: return []
    if isinstance(v, str): return [x.strip() for x in v.split(",") if x.strip()]
    return [str(x) for x in v]

# Private operator list (never committed). Articles naming any of these are held back, except
# flyExclusive, whose public rates page is cited as a source.
PRIVATE_NAMES = "/mnt/project-files/exjet/data/kdal-tails.tsv"

def private_hits(text):
    if not os.path.exists(PRIVATE_NAMES): return []
    names = {l.split("\t")[0].strip() for l in open(PRIVATE_NAMES) if l.strip() and not l.startswith("#")}
    low = text.lower()
    return sorted(x for x in names if len(x) > 3 and x.lower() != "flyexclusive" and x.lower() in low)

def main():
    files = sorted(f for f in os.listdir(SRC) if f.endswith(".md") and f[0].islower()) if os.path.isdir(SRC) else []
    if not files: print("no articles in", SRC)
    out, seen, skipped = [], existing_slugs(), []
    for f in files:
        raw = open(os.path.join(SRC, f), encoding="utf-8").read()
        meta, md = front(raw)
        if meta is None: skipped.append((f, "no front matter")); continue
        if "_error" in meta: skipped.append((f, "front matter error: " + meta["_error"][:80])); continue
        title = plain(str(meta.get("title") or ""))
        if not title: skipped.append((f, "no title")); continue
        if meta.get("hidden") is True: skipped.append((f, "hidden")); continue
        slug = slugify(str(meta.get("slug") or title))
        if slug in seen: skipped.append((f, "slug already used: " + slug)); continue
        blocks, body_faq = body_blocks(md)
        if len(blocks) < 3: skipped.append((f, "body too short")); continue
        if private_hits(raw): skipped.append((f, "names a private operator")); continue
        faq = [{"q": plain(str(x.get("q", ""))), "a": plain(str(x.get("a", "")))} for x in (meta.get("faq") or []) if isinstance(x, dict) and x.get("q") and x.get("a")] or body_faq
        words = len(re.sub(r"[^\w\s]", " ", md).split())
        desc = plain(str(meta.get("description") or next((plain(b["text"]) for b in blocks if b["type"] == "p"), "")))
        if len(desc) > 160: desc = desc[:157].rsplit(" ", 1)[0] + "..."
        kw = as_list(meta.get("keywords")) or ([str(meta["primary_keyword"])] if meta.get("primary_keyword") else []) + as_list(meta.get("secondary_keywords"))
        date = str(meta.get("publishedAt") or meta.get("published") or meta.get("date") or "2026-12-21")[:10]
        upd = str(meta.get("updatedAt") or meta.get("updated") or "")[:10]
        art = {"slug": slug, "title": title, "description": desc,
               "category": CATS.get(str(meta.get("category", "guides")).strip().lower(), "Guides"),
               "readMinutes": int(meta.get("readMinutes") or meta.get("read_minutes") or max(2, round(words / 230))),
               "publishedAt": date, "keywords": [plain(k) for k in kw][:10], "body": blocks, "faq": faq}
        if upd and upd != date: art["updatedAt"] = upd
        if meta.get("summary"): art["summary"] = plain(str(meta["summary"]))
        if meta.get("cluster"): art["cluster"] = plain(str(meta["cluster"]))
        src = [{"title": plain(str(x["title"])), "url": str(x["url"]).strip()} for x in (meta.get("sources") or [])
               if isinstance(x, dict) and x.get("title") and re.match(r"^https://[a-z0-9.-]+\.[a-z]{2,}(/\S*)?$", str(x.get("url", "")).strip(), re.I)]
        if src: art["sources"] = src
        seen.add(slug); out.append(art)
    out.sort(key=lambda a: (a["publishedAt"], a["slug"]))
    ts = ("// Generated by scripts/import-articles.py from the EXJET articles folder. Do not edit by hand.\n"
          'import type { Article } from "./articles";\n\n'
          "export const importedArticles: Article[] = " + json.dumps(out, indent=2, ensure_ascii=False) + ";\n")
    open(OUT, "w", encoding="utf-8").write(ts)
    print(f"imported {len(out)} of {len(files)}"); [print("skipped", f, why) for f, why in skipped]

main()
