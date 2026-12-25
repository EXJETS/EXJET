// Staging draft contract text. It has NOT been reviewed by counsel and must be
// replaced by approved terms before any live booking. Placeholders in double
// braces are filled from the checkout snapshot when the contract is rendered.
export const CONTRACT_V1 = {
  title: "EXJET charter booking agreement (staging draft, not legal terms)",
  body: `EXJET CHARTER BOOKING AGREEMENT
STAGING DRAFT. NOT REVIEWED BY COUNSEL. NOT FOR LIVE BOOKINGS.

Booking reference: {{booking_ref}}
Traveler: {{traveler_name}}
Contract version: {{template_code}} v{{template_version}}, price snapshot {{checkout_version}}

1. Who does what
EXJET runs the marketplace and the EXPAY checkout. EXJET is not the operator of the flight.
The operating carrier is {{carrier_name}} (authority: {{carrier_authority}}), which holds operational control of the aircraft and crew for every leg below.
{{broker_clause}}

2. Itinerary (local times at each airport)
{{itinerary}}

3. Aircraft
{{aircraft}}. Images shown in the app may be representative of the aircraft type and are labelled when they are.

4. Price
Operator's quoted price: {{subtotal}}
EXJET marketplace and payment fee ({{fee_rate}} of the eligible pre-tax quoted subtotal, no other EXPAY or card surcharge): {{fee}}
Taxes provided by the operator: {{taxes}}
Total payable: {{total}}
{{fx_clause}}
{{chauffeur_clause}}

5. Key terms from the operator
{{terms}}

6. Payment and confirmation
Payment is made through EXPAY. Payment status and booking status are separate. A payment notification, or an uploaded transfer receipt, does not mean the operator has confirmed the flight.
The booking is confirmed only when the payment has cleared and the operating carrier (and any chauffeur partner) has confirmed fulfilment, including the FBO for each leg.

7. Changes
If the price, the operator's terms or the itinerary change materially, this agreement is superseded and a new version must be accepted before payment or travel.

8. Signature
Signed electronically by {{traveler_name}} on {{signed_at}}.
`,
  chauffeur: `EXJET CHAUFFEUR BOOKING TERMS
STAGING DRAFT. NOT REVIEWED BY COUNSEL. NOT FOR LIVE BOOKINGS.

Booking reference: {{booking_ref}}
Traveler: {{traveler_name}}

EXJET runs the marketplace and the EXPAY checkout. The ride is provided by {{carrier_name}}.

Ride
{{itinerary}}

Price
Partner's quoted price: {{subtotal}}
EXJET marketplace and payment fee ({{fee_rate}} of the eligible pre-tax quoted subtotal, no other EXPAY or card surcharge): {{fee}}
Taxes provided by the partner: {{taxes}}
Total payable: {{total}}
{{fx_clause}}

Key terms
{{terms}}

The ride is confirmed only when payment has cleared and the partner has confirmed the vehicle.
Signed electronically by {{traveler_name}} on {{signed_at}}.
`,
};

export function renderTemplate(body: string, vars: Record<string, string>) {
  return body.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? "");
}
