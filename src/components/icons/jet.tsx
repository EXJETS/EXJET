import { forwardRef, type ReactNode, type SVGProps } from "react";

// EXJET aviation icon set. Same grid, stroke and caps as Lucide (24px box,
// round joins), so it sits beside the few generic Lucide UI icons we keep
// (close, search, menu, chevrons). Use these for anything that stands for a
// service, a trip or a flight state.

export type JetIconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
};

function make(name: string, body: ReactNode) {
  const Icon = forwardRef<SVGSVGElement, JetIconProps>(function JetIcon(
    { size = 24, strokeWidth = 1.5, absoluteStrokeWidth, className = "", children, ...rest },
    ref,
  ) {
    const sw = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth;
    return (
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
        className={`exjet-icon exjet-icon-${name} ${className}`.trim()} {...rest}>
        {body}
        {children}
      </svg>
    );
  });
  Icon.displayName = name;
  return Icon;
}

// Business jet in profile, nose right: T tail, rear engine, swept wing.
const JET = (
  <>
    <path d="M2.5 13h13.8c2.4 0 4.3-.5 5.6-1.4.4-.3.3-.8-.2-1-1.7-.6-3.7-.9-5.8-.9H8L5.6 5.8H3.7l-.3 3.9H2.5z" />
    <path d="M2.8 5.8h3.9" />
    <rect x="6.3" y="7.8" width="4.2" height="1.9" rx=".95" />
    <path d="M12.5 11.4h.01M14.7 11.4h.01M16.9 11.4h.01" />
  </>
);

export const JetProfile = make("jet", JET);

export const JetDeparture = make("departure", (
  <>
    <g transform="translate(0.6 -1.6) rotate(-16 12 12)">{JET}</g>
    <path d="M3 20.5h18" />
  </>
));

export const JetArrival = make("arrival", (
  <>
    <g transform="translate(0 -1.2) rotate(12 12 12)">{JET}</g>
    <path d="M3 20.5h18" />
  </>
));

export const JetLive = make("live", (
  <>
    <g transform="translate(0 4)">{JET}</g>
    <path d="M17.5 2.8a4.5 4.5 0 0 1 3.7 3.7" />
    <path d="M17.3 5.6a1.8 1.8 0 0 1 1.1 1.1" />
  </>
));

// Airliner in profile for group charter: tall fin, wing engine, cabin windows.
export const JetGroup = make("group", (
  <>
    <path d="M1.5 13h15.8c2.2 0 3.8-.6 5-1.5.4-.3.3-.9-.2-1-1.3-.4-2.8-.6-4.4-.6H6.3L3.6 5.5H2l.6 4.4H1.5z" />
    <rect x="9.5" y="13.8" width="4.4" height="2.2" rx="1.1" />
    <path d="M8 11.5h.01M10.5 11.5h.01M13 11.5h.01M15.5 11.5h.01" />
  </>
));

// Empty leg: a repositioning flight, shown as a jet over a return arrow.
export const JetEmptyLeg = make("empty-leg", (
  <>
    <g transform="translate(0 -3.2)">{JET}</g>
    <path d="M20 18.5H5.5" />
    <path d="m8.5 15.5-3 3 3 3" />
  </>
));

// Chauffeur: the car meets the aircraft on the ramp.
export const JetChauffeur = make("chauffeur", (
  <>
    <g transform="translate(8.6 0.2) scale(0.62)">{JET}</g>
    <path d="M3 19.5h-.5a1 1 0 0 1-1-1V16c0-.6.4-1.1 1-1.2l2.2-.4 1.9-2.3c.4-.4.9-.6 1.4-.6h4.1c.6 0 1.1.3 1.5.7l2 2.2 2 .4c.5.1.9.6.9 1.2v2.5a1 1 0 0 1-1 1H17" />
    <circle cx="5.5" cy="19.5" r="1.6" />
    <circle cx="14.5" cy="19.5" r="1.6" />
    <path d="M7.1 19.5h5.8" />
  </>
));

// Accommodations: a lie flat cabin seat under an aircraft window.
export const JetStay = make("stay", (
  <>
    <rect x="14.5" y="3" width="5" height="7" rx="2.5" />
    <path d="M2.5 16h19" />
    <path d="M2.5 16v-3.5h3.2a2 2 0 0 1 2 2V16" />
    <path d="M4.5 16v4M19.5 16v4" />
  </>
));

// Passenger seats, used for passenger counts.
export const CabinSeat = make("seat", (
  <>
    <path d="M7 3.5c-1 0-1.6.8-1.5 1.8l1 9.2c.1 1.1 1 2 2.2 2H17" />
    <path d="M9.5 12.5H16" />
    <path d="M12 16.5v4M8.5 20.5h7" />
  </>
));

export const Runway = make("runway", (
  <>
    <path d="M9 3 5.5 21M15 3l3.5 18" />
    <path d="M12 4.5v2M12 9.5v3M12 15.5v4" />
  </>
));

// Boarding pass for trips.
export const BoardingPass = make("pass", (
  <>
    <path d="M3.5 6.5h17a1 1 0 0 1 1 1v2.2a2.3 2.3 0 0 0 0 4.6v2.2a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-2.2a2.3 2.3 0 0 0 0-4.6V7.5a1 1 0 0 1 1-1z" />
    <path d="M16 6.5v1.5M16 11v2M16 16v1.5" />
    <path d="M6 10.5h6M6 13.5h4" />
  </>
));

export const JetCargo = make("cargo", (
  <>
    <g transform="translate(0 -3.2)">{JET}</g>
    <rect x="8.5" y="15.5" width="7" height="5" rx="1" />
    <path d="M12 15.5v2" />
  </>
));

export type JetIcon = typeof JetProfile;

// Dry lease: the aircraft, with a key.
export const JetLease = make("lease", (
  <>
    <g transform="translate(0 -3.2)">{JET}</g>
    <circle cx="7" cy="17.8" r="2.4" />
    <path d="M9.4 17.8h11M17.5 17.8v2.4M20.4 17.8v1.8" />
  </>
));

// Fractional: a share of the aircraft.
export const JetFractional = make("fractional", (
  <>
    <g transform="translate(0 -3.6)">{JET}</g>
    <circle cx="12" cy="17.6" r="3.9" />
    <path d="M12 13.7v3.9h3.9" />
  </>
));

// Membership: the member card with the aircraft on it.
export const JetMember = make("member", (
  <>
    <rect x="2.5" y="5" width="19" height="14" rx="2" />
    <g transform="translate(4.2 6.6) scale(0.62)">{JET}</g>
    <path d="M6 15.5h5" />
  </>
));

// Aircraft for sale: the aircraft with a tag.
export const JetSale = make("sale", (
  <>
    <g transform="translate(0 -3.2)">{JET}</g>
    <path d="M13.5 14.6h5.6l2.4 2.9-2.4 2.9h-5.6a1 1 0 0 1-1-1v-3.8a1 1 0 0 1 1-1z" />
    <path d="M18.6 17.5h.01" />
  </>
));

/** Any icon component, ours or Lucide's. */
export type IconType = import("react").ComponentType<JetIconProps>;
