import { randomBytes, randomInt, scrypt as _scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;
const PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64, PARAMS);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, saltB64, keyB64] = stored.split("$");
  if (alg !== "scrypt" || !saltB64 || !keyB64) return false;
  const key = Buffer.from(keyB64, "base64");
  const test = await scrypt(password, Buffer.from(saltB64, "base64"), key.length, PARAMS);
  return timingSafeEqual(key, test);
}

export function sixDigitCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function sha256(input: string | Buffer) {
  return createHash("sha256").update(input).digest("hex");
}

// NIST SP 800-63B style: length over composition rules.
export function passwordProblem(pw: string, email: string) {
  if (pw.length < 12) return "Use at least 12 characters.";
  if (pw.length > 128) return "Use 128 characters or fewer.";
  if (pw.toLowerCase().includes(email.split("@")[0].toLowerCase()) && email.split("@")[0].length > 3)
    return "Do not include your email name in the password.";
  if (/^(.)\1+$/.test(pw) || ["password1234", "123456789012", "qwertyuiopas"].includes(pw.toLowerCase()))
    return "Choose a less common password.";
  return null;
}

export function refCode(prefix: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += alphabet[randomInt(0, alphabet.length)];
  return `${prefix}-${s}`;
}
