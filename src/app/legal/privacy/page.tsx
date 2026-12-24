import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "@/components/forms/LegalDoc";

export const metadata: Metadata = { title: "Privacy policy", description: "What personal information EXJET collects, why, who receives it, how long it is kept, and your rights under U.S. state privacy laws.", alternates: { canonical: "/legal/privacy" } };

// Draft for privacy counsel. Written to the California CCPA/CPRA (incl. notice at collection),
// CalOPPA, Texas TDPSA and the other comprehensive U.S. state privacy laws, COPPA, CAN-SPAM and TCPA.
const SECTIONS: LegalSection[] = [
  { id: "notice-at-collection", title: "Notice at collection", body: [
    "This section is our notice at collection. For each category we list examples, where it comes from, why we use it and how long we keep it.",
    [
      "Identifiers: name, email, mobile number, account ID, IP address. From you and your device. Used to run your account, send requests and keep the platform secure. Kept while your account is open plus 7 years.",
      "Customer records: company, billing details, passenger names and dates of birth for a manifest. From you. Used to quote and arrange your trip with the operator. Kept 7 years after the trip.",
      "Sensitive personal information: driver's license number and image, account login. From you. Used only to verify your identity, prevent fraud and secure your account. License images are deleted once verification is complete; the result is kept while your account is open.",
      "Commercial information: trip requests, quotes, charters, membership and aircraft sales or acquisition engagements. From you and operators. Used to deliver the service and keep required records. Kept 7 years.",
      "Internet activity: pages viewed, sign in attempts, security logs. From your device. Used for security and to fix problems. Kept up to 12 months.",
      "Professional information: employer or company you book for. From you. Used for business accounts. Kept while your account is open plus 7 years.",
      "Inferences: we do not build profiles about you.",
    ],
    "We do not collect precise geolocation, biometric data, or health information, other than accessibility or medical needs you choose to tell us for a flight.",
  ] },
  { title: "How we use it", body: [[
    "To run the platform, verify identity and prevent fraud.",
    "To send your request to the EXJET desk and to operators who can quote or fly it.",
    "To administer your membership or aircraft sales and acquisition engagement.",
    "To send account, security and trip messages by email and text.",
    "To send news and offers by email if you opt in. Every marketing email has an unsubscribe link, and we honor it within 10 business days.",
    "To meet legal duties, including tax, aviation security, sanctions screening and record keeping.",
    "We do not use your trip details to train third party models.",
  ]] },
  { title: "Who receives it", body: [
    "Operators: the FAA certificated air carrier that quotes or operates your flight receives the trip and passenger details it needs to plan and fly the flight. Concierge providers: the hotel, rental car or chauffeur company that you ask EXJET to arrange receives the name, contact, dates, places and passenger details it needs. Service providers: hosting, email, text messaging, identity checks and payment processing, under contracts that limit their use of your data to serving EXJET. Authorities: when the law requires it or to protect people and property. Buyers of the business: in a merger or sale, under this policy.",
    "EXJET has not sold personal information or shared it for cross context behavioral advertising in the past 12 months, and does not do so. We do not knowingly sell or share the personal information of anyone under 16. We use sensitive personal information only for the purposes the law allows without a right to limit, so no limit request is needed.",
  ] },
  { id: "your-choices", title: "Your rights in U.S. states", body: [
    "If you live in California, Colorado, Connecticut, Delaware, Florida, Indiana, Iowa, Kentucky, Maryland, Minnesota, Montana, Nebraska, New Hampshire, New Jersey, Oregon, Rhode Island, Tennessee, Texas, Utah, Virginia or another state with a consumer privacy law, you may have the right to:",
    ["Know what personal information we hold and how we use it, and access a copy.", "Correct inaccurate information.", "Delete your information, subject to legal exceptions such as trip and tax records.", "Receive a portable copy.", "Opt out of the sale or sharing of personal information, targeted advertising and profiling.", "Limit the use of sensitive personal information.", "Not be treated differently for using these rights.", "Appeal a decision we make about your request."],
    "How to ask: use Your privacy choices, delete your account from your Account page, or email charter@exjet.com with the subject Privacy request. We confirm receipt within 10 business days and answer within 45 days, or tell you if we need up to 45 more. We verify your identity by matching details we already hold, and will not ask for more than we need. An authorized agent may ask for you with your signed permission.",
    "Appeals: if we decline your request, reply to our answer with the subject Privacy appeal. We decide within 60 days. If you disagree, you may contact your state attorney general, including the Texas Attorney General at texasattorneygeneral.gov/consumer-protection.",
  ] },
  { id: "gpc", title: "Global Privacy Control and Do Not Track", body: [
    "We treat a Global Privacy Control signal from your browser as a valid request to opt out of sale, sharing and targeted advertising for that browser, and for your account if you are signed in. Browsers' Do Not Track signals have no common standard; we do not track you across other sites whether or not it is on.",
  ] },
  { title: "Text messages", body: ["We text verification codes and trip updates to the mobile number you give us. Message frequency varies. Message and data rates may apply. Reply STOP to opt out and HELP for help. We do not send marketing texts, and we do not share your mobile number or text consent with anyone for their marketing."] },
  { title: "Payment cards", body: ["Card payments are processed by our PCI DSS compliant payment processor. Card numbers go straight to the processor; EXJET does not see or store full card numbers or security codes."] },
  { title: "Security", body: ["We use encryption in transit, hashed passwords, access controls and audit logs. No system is perfectly secure. If a breach affects your personal information, we will notify you and regulators as the law requires. Tell us right away at charter@exjet.com if you suspect a problem with your account."] },
  { title: "Children", body: ["exjet.com is not directed to children under 13, and accounts are for adults 18 and older. We do not knowingly collect personal information from children under 13, except a minor's name and date of birth that a parent or guardian gives us for a flight manifest. If you believe a child gave us information, email charter@exjet.com and we will delete it."] },
  { title: "California and Nevada notices", body: ["California residents may ask once a year for the categories of personal information we disclosed to third parties for their direct marketing (Cal. Civ. Code 1798.83). We make no such disclosures. Nevada residents may ask us not to sell covered information; we do not sell it."] },
  { title: "Where data is kept", body: ["We store data in the United States. If you book international travel, the operator and foreign authorities receive the details the trip requires."] },
  { title: "Changes and contact", body: ["We post updates on this page with a new effective date and tell account holders about material changes by email. Contact: charter@exjet.com, subject Privacy. EXJET LLC, Fort Worth, Texas."] },
];

export default function PrivacyPage() {
  return <LegalDoc title="Privacy policy" path="/legal/privacy" intro="What EXJET collects, why, who receives it, how long it is kept and the rights you have. EXJET does not sell your personal information." sections={SECTIONS} />;
}
