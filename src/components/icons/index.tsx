import { forwardRef, type ReactNode, type SVGProps } from "react";

// EXJET icon set. 24px grid, one even 1.5 stroke, round caps and joins and true
// circles, in the manner of Apple's SF Symbols (Dec 15 2026; the earlier set used
// chamfered octagons). Icons take currentColor, so they follow the text colour.

export type JetIconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
};

function make(name: string, body: ReactNode) {
  const Icon = forwardRef<SVGSVGElement, JetIconProps>(function ExjetIcon(
    { size = 24, strokeWidth = 1.5, absoluteStrokeWidth, className = "", children, ...rest },
    ref,
  ) {
    const sw = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth;
    return (
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true" className={`exjet-icon exjet-icon-${name} ${className}`.trim()} {...rest}>
        {body}
        {children}
      </svg>
    );
  });
  Icon.displayName = name;
  return Icon;
}

/* Shared shapes */

const RING = <circle cx="12" cy="12" r="8.75" />;

// Business jet in profile, nose right, drawn like the actual aircraft: pointed
// nose, cockpit glass, oval cabin windows, rear engine on the crown, swept wing
// with winglet, swept T tail.
const JET = (
  <>
    <path d="M2 10.3 17.6 10c2.4 0 4.4 1.2 5 2.3-.4.8-1.8 1.2-3.6 1.2H9.2L2.4 11.4z" strokeLinejoin="round" />
    <path d="M2.3 10.3 2.6 5.2h1.6l2.4 5" strokeLinejoin="round" />
    <path d="M1.2 5.3 6.4 4.8" />
    <path d="M6.8 8.1h3.3c.5 0 1 .45 1 .95s-.5.95-1 .95H6.8z" strokeLinejoin="round" />
    <path d="M15.4 13.5 10.4 15.9H8.6l2.8-2.4M8.9 15.9l-.9-1.4" strokeLinejoin="round" />
    <path d="M19.9 11.3h1.2M12.8 11.7h.2M14.8 11.7h.2M16.8 11.7h.2" strokeLinecap="round" />
  </>
);
const jetAt = (x: number, y: number, s = 1) => <g transform={`translate(${x} ${y}) scale(${s})`}>{JET}</g>;
const FILE = <path d="M5 2.5h9.5l5 5v14H5zM14.5 2.5v5h5" />;
const BOARD = <path d="M8.5 4.5h-4v17h15v-17h-4M9 2.5h6v3.5H9z" />;
const CAL = <path d="M3 5h18v15.5H3zM3 9.5h18M8 2.5v4.5M16 2.5V7" />;

/* Navigation and controls */

export const ArrowRight = make("arrow-right", <path d="M2.5 12h18M15 6.5l5.5 5.5-5.5 5.5" />);
export const ArrowLeft = make("arrow-left", <path d="M21.5 12h-18M9 6.5 3.5 12 9 17.5" />);
export const ArrowDown = make("arrow-down", <path d="M12 2.5v18M6.5 15l5.5 5.5 5.5-5.5" />);
export const ArrowUpRight = make("arrow-up-right", <path d="M5.5 18.5l13-13M8.5 5.5h10v10" />);
export const ArrowUpDown = make("arrow-up-down", <path d="M7.5 20V4M3.5 8l4-4 4 4M16.5 4v16M12.5 16l4 4 4-4" />);
export const ChevronRight = make("chevron-right", <path d="M9 5.5l6.5 6.5L9 18.5" />);
export const ChevronLeft = make("chevron-left", <path d="M15 5.5 8.5 12l6.5 6.5" />);
export const ChevronDown = make("chevron-down", <path d="M5.5 9l6.5 6.5L18.5 9" />);
export const Check = make("check", <path d="M3.5 12.5 9 18 20.5 6.5" />);
export const X = make("x", <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />);
export const Plus = make("plus", <path d="M12 4v16M4 12h16" />);
export const Minus = make("minus", <path d="M4 12h16" />);
export const Menu = make("menu", <path d="M3 7h18M3 12h18M9 17h12" />);
export const Search = make("search", <><circle cx="10.5" cy="10.5" r="6.75" /><path d="M15.5 15.5l5 5" /></>);
export const SlidersHorizontal = make("sliders", <path d="M3 6h9.5M16.5 6H21M12.5 4h4v4h-4zM3 12h2.5M9.5 12H21M5.5 10h4v4h-4zM3 18h11M18 18h3M14 16h4v4h-4z" />);
export const Upload = make("upload", <path d="M12 15.5V3.5M6.5 9 12 3.5 17.5 9M3.5 14v6.5h17V14" />);
export const LayoutDashboard = make("dashboard", <path d="M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z" />);
export const Eye = make("eye", <path d="M1.5 12 6 6.5h12l4.5 5.5-4.5 5.5H6zM9.5 9.5h5v5h-5z" />);
export const EyeOff = make("eye-off", <path d="M1.5 12 6 6.5h12l4.5 5.5-4.5 5.5H6zM9.5 9.5h5v5h-5zM3.5 3.5l17 17" />);
export const Pencil = make("pencil", <path d="M15 4l5 5L9 20H4v-5zM12.5 6.5l5 5" />);
export const PenLine = make("pen-line", <path d="M15 4l5 5L9 20H4v-5zM13.5 21H20" />);

/* States */

export const Circle = make("ring", RING);
export const CircleCheck = make("ring-check", <>{RING}<path d="M8 12.2l3 3 5.2-5.4" /></>);
export const CheckCircle2 = CircleCheck;
export const CircleDashed = make("ring-dashed", <circle cx="12" cy="12" r="8.75" strokeDasharray="2.6 2.4" />);
export const Ban = make("ban", <>{RING}<path d="M6.5 17.5l11-11" /></>);
export const Info = make("info", <>{RING}<path d="M12 11v5.5M12 7.6v.4" /></>);
export const TriangleAlert = make("alert", <path d="M12 3l10 17.5H2zM12 9.5v5M12 17v.5" />);
export const ShieldCheck = make("shield", <path d="M12 2.5l8 3v7l-8 9-8-9v-7zM8.5 11.5l2.5 2.5 4.5-4.5" />);
export const BadgePercent = make("badge", <path d="M8 2.5h8L21.5 8v8L16 21.5H8L2.5 16V8zM9 15l6-6M9 9.2v.3M15 14.5v.3" />);
export const Sparkles = make("sparkles", <path d="M11 3l1.8 6.2L19 11l-6.2 1.8L11 19l-1.8-6.2L3 11l6.2-1.8zM18.5 15.5v6M15.5 18.5h6" />);
export const Infinity = make("infinity", <path d="M12 12c-2-2.5-3.5-3.5-5.5-3.5a3.5 3.5 0 0 0 0 7c2 0 3.5-1 5.5-3.5s3.5-3.5 5.5-3.5a3.5 3.5 0 0 1 0 7c-2 0-3.5-1-5.5-3.5z" />);
export const Lock = make("lock", <path d="M5.5 10.5h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2" />);

/* People and messages */

export const UserRound = make("user", <path d="M12 3.5a3.75 3.75 0 1 1 0 7.5 3.75 3.75 0 0 1 0-7.5zM4.5 20.5a7.5 7.5 0 0 1 15 0" />);
export const CircleUserRound = make("user-ring", <>{RING}<circle cx="12" cy="9.75" r="2.75" /><path d="M6.8 18.2a6 6 0 0 1 10.4 0" /></>);
export const UserCheck = make("user-check", <path d="M6.6 3.5h3.8l1.3 1.3V9l-1.3 1.3H6.6L5.3 9V4.8zM1.5 20.5 3.3 15h9.9l1.8 5.5M15.5 10l2.5 2.5L22.5 8" />);
export const Users = make("users", <path d="M8.75 4a3.25 3.25 0 1 1 0 6.5 3.25 3.25 0 0 1 0-6.5zM2.5 20a6.25 6.25 0 0 1 12.5 0M15.5 4.3a3.25 3.25 0 0 1 0 6M17 14a6.25 6.25 0 0 1 4.5 6" />);
export const MapPin = make("pin", <><path d="M12 21.25s-6.5-6.1-6.5-11.1a6.5 6.5 0 0 1 13 0c0 5-6.5 11.1-6.5 11.1z" /><circle cx="12" cy="10" r="2.25" /></>);
export const Mail = make("mail", <path d="M2.5 5.5h19v13h-19zM2.5 6.5 12 13l9.5-6.5" />);
export const Send = make("send", <path d="M21.5 2.5 2.5 10l7.5 3.5 3.5 8zM10 13.5l11.5-11" />);
export const MessageSquare = make("message", <path d="M3 4.5h18v12H9l-4.5 4v-4H3z" />);
export const Inbox = make("inbox", <path d="M2.5 13.5 5.5 4.5h13l3 9v5a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1zM2.5 13.5H8l1.5 2.5h5l1.5-2.5h5.5" />);
export const Phone = make("phone", <path d="M4 3.5h5l1.5 4.5-2.3 1.6c1.3 2.6 3.6 4.9 6.2 6.2l1.6-2.3 4.5 1.5v5l-1 1C10.6 20.5 3.5 13.4 3.5 4.5z" />);
export const IdCard = make("id-card", <path d="M2 4.5h20v15H2zM5.5 8.5h4v3.5h-4zM4.5 16l1-2h4l1 2M13.5 9.5H19M13.5 12.5H19M13.5 15.5h3.5" />);

/* Documents */

export const FileText = make("file", <>{FILE}<path d="M8.5 11.5H16M8.5 14.5H16M8.5 17.5H13" /></>);
export const FileCheck2 = make("file-check", <>{FILE}<path d="M8.5 15l2.5 2.5 5-5" /></>);
export const FileSignature = make("file-sign", <>{FILE}<path d="M8 17.5l2-3 1.5 2.5 1.5-2 1.5 2h2" /></>);
export const ClipboardList = make("clipboard", <>{BOARD}<path d="M8 11h.5M11 11h5M8 14.5h.5M11 14.5h5M8 18h.5M11 18h5" /></>);
export const ClipboardCheck = make("clipboard-check", <>{BOARD}<path d="M8.5 14l2.5 2.5 5-5" /></>);
export const CreditCard = make("card", <path d="M2 5h20v14H2zM2 9.5h20M5.5 15H10" />);
export const Tag = make("tag", <path d="M3 3h9l9 9-9 9-9-9zM7.5 7.3v.4" />);
export const Gift = make("gift", <path d="M3.5 8.5h17v4h-17zM5 12.5h14V21H5zM12 8.5V21M12 8.5 8 4 6 6l2.5 2.5M12 8.5 16 4l2 2-2.5 2.5" />);
export const Landmark = make("landmark", <path d="M2.5 8.5h19L12 3.5zM5 11v6.5M9.5 11v6.5M14.5 11v6.5M19 11v6.5M2.5 20.5h19" />);
export const Scale = make("scale", <path d="M12 3.5v17M7 20.5h10M4 6.5h16M4 6.5 1.5 13h5zM20 6.5 17.5 13h5z" />);
export const Building2 = make("building", <path d="M4 21V3.5h10V21M14 8.5h6V21M2.5 21h19M7.5 7.5h1M10.5 7.5h1M7.5 11h1M10.5 11h1M7.5 14.5h1M10.5 14.5h1M17 12h.5M17 15.5h.5" />);

/* Time */

export const Clock = make("clock", <>{RING}<path d="M12 7.5V12h4" /></>);
export const History = make("history", <path d="M3.6 13.5A8.5 8.5 0 1 0 5.2 6.6M3.5 3.5v3.6h3.6M12 7.5V12l3 2" />);
export const Timer = make("timer", <><circle cx="12" cy="13.5" r="7.5" /><path d="M9.5 2.5h5M12 2.5V6M12 10.5v3.5M18.5 5 20 6.5" /></>);
export const Calendar = make("calendar", CAL);
export const CalendarDays = make("calendar-days", <>{CAL}<path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" /></>);
export const CalendarClock = make("calendar-clock", <><path d="M11 20.5H3V5h18v6M3 9.5h18M8 2.5V7M16 2.5V7M17.5 15.5v2H19" /><circle cx="17.5" cy="17.5" r="4" /></>);
export const Gauge = make("gauge", <path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0M12 14.5l3.5-4.5" />);

/* Travel and service details */

export const Luggage = make("luggage", <path d="M6 6.5h12v13H6zM9.5 6.5v-3h5v3M9.5 10v6M14.5 10v6M8 21.5h1M15 21.5h1" />);
export const CarryOn = make("carry-on", <path d="M7 9h10v10.5H7zM10 9V6.5h4V9M9.5 21.5h.5M14 21.5h.5M7 13h10" />);
export const SkiGear = make("ski-gear", <path d="M5 21.5 15.5 2.5M9 21.5 19.5 2.5M3.5 20h4M7.5 20h4M7.5 15.5l4.5 2" />);
export const GolfBag = make("golf-bag", <path d="M8 9h8l-1 12.5H9zM10 9 8.5 3M14 9l1.5-5.5M12 9V2.5M7.5 2.5h2M14.5 3.5h2M11 2.5h2M8.5 14h7" />);
export const OversizeItem = make("oversize-item", <path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4zM3.5 7.5 12 11.5l8.5-4M12 11.5v9" />);
export const Utensils = make("utensils", <path d="M4 2.5V8h5V2.5M6.5 2.5v19M17 21.5v-19c2.3 1.3 3.5 3.7 3.5 7.5v3.5H17" />);
export const Wifi = make("wifi", <path d="M2.5 9 7 5.5h10L21.5 9M6 12.5l3-2h6l3 2M9.5 16l1-1h3l1 1M12 19.5v.5" />);
export const Thermometer = make("thermometer", <path d="M10 14V3.5h4V14l1.5 1.5v3.5L14 20.5h-4L8.5 19v-3.5zM12 8v9" />);
export const PawPrint = make("paw", <><path d="M12 12.5c-2.5 0-5 3.2-5 5.2 0 1.8 1.6 2.3 2.8 2.3.9 0 1.5-.4 2.2-.4s1.3.4 2.2.4c1.2 0 2.8-.5 2.8-2.3 0-2-2.5-5.2-5-5.2z" /><circle cx="5.5" cy="10.5" r="1.75" /><circle cx="9.5" cy="6" r="1.75" /><circle cx="14.5" cy="6" r="1.75" /><circle cx="18.5" cy="10.5" r="1.75" /></>);
export const Ruler = make("ruler", <path d="M2 8h20v8H2zM6 8v3M10 8v4.5M14 8v3M18 8v4.5" />);
export const Paintbrush = make("brush", <path d="M21 3l-8 8M8 12l4 4M8 12l-5 5v4h4l5-5" />);
export const Trophy = make("trophy", <path d="M7 3.5h10V9l-2 3h-6L7 9zM7 5.5H3.5v2L7 10.5M17 5.5h3.5v2L17 10.5M12 12v6M7.5 18h9v2.5h-9z" />);
export const Truck = make("truck", <path d="M4 17H2V5.5h12V17H8M14 9.5h4.5L22 13v4h-2M14 17h2M4 15.5h4v3.5H4zM16 15.5h4v3.5h-4z" />);
export const Bus = make("bus", <path d="M3.5 3.5h17V18h-17zM3.5 10.5h17M12 3.5v7M7 20.5V18M17 20.5V18M7 14.5h1M16 14.5h1" />);

/* Aviation */

export const JetProfile = make("jet", JET);
export const JetDeparture = make("departure", <><g transform="translate(0.4 -1.4) rotate(-14 12 12)">{JET}</g><path d="M2.5 20.5h19" /></>);
export const JetArrival = make("arrival", <><g transform="translate(0 -1) rotate(12 12 12)">{JET}</g><path d="M2.5 20.5h19" /></>);
export const JetLive = make("live", <>{jetAt(0, 4)}<path d="M16.5 2.5h5v5M16.5 5H19v2.5" /></>);
export const JetGroup = make("group", (
  <>
    <path d="M1.8 10.9 18.4 10c2.1 0 3.7 1 4.2 2-.4.9-1.8 1.5-3.6 1.5H7.4L2.1 11.8z" strokeLinejoin="round" />
    <path d="M2.1 10.8 2.3 4.6h1.5l3.6 5.7M1 10.6l4.2-.4" strokeLinejoin="round" />
    <path d="M14.6 13.5 9.4 16.7H7.9l3.4-3.2M11 15.1h3.2c.5 0 .9.35.9.8s-.4.8-.9.8H11z" strokeLinejoin="round" />
    <path d="M20 11.2h1.3M7.6 11.6h.3M9.1 11.6h.3M10.6 11.6h.3M12.1 11.6h.3M13.6 11.6h.3M15.1 11.6h.3M16.6 11.6h.3M18.1 11.6h.3" strokeLinecap="round" />
  </>
));
export const JetEmptyLeg = make("empty-leg", <>{jetAt(0, -3.5)}<path d="M21 18.5H4M7 15.5l-3 3 3 3" /></>);
export const JetChauffeur = make("chauffeur", (
  <>
    {jetAt(10.5, 0, 0.55)}
    <path d="M3.5 18.5h-2v-3l2-1 3-3H13l3 3 2.5 1v3H17M8 18.5h4.5M4 17h3.5v3.5H4zM13 17h3.5v3.5H13z" />
  </>
));
export const JetStay = make("stay", <path d="M15 3h5.5v7.5H15zM2.5 16h19M2.5 16v-3.5H7l1 3.5M4 16v4M20 16v4" />);
export const CabinSeat = make("seat", <path d="M6.5 3.5l2 12H17M10 11.5h6.5M12.5 15.5v5M8.5 20.5h8" />);
export const Runway = make("runway", <path d="M9 3 5 21M15 3l4 18M12 4.5v2M12 9.5V12M12 15v3.5" />);
export const BoardingPass = make("pass", <path d="M2.5 6.5h19V10L20 12l1.5 2v3.5h-19V14L4 12l-1.5-2zM16 6.5V8M16 11v2M16 16v1.5M5.5 10.5H12M5.5 13.5H10" />);
export const JetCargo = make("cargo", <>{jetAt(0, -3.5)}<path d="M8.5 16h7v5h-7zM8.5 18.5h7" /></>);
export const JetLease = make("lease", <>{jetAt(0, -3.5)}<path d="M3 16h4.5v4.5H3zM7.5 18.25h13M17.5 18.25v2.25M20.5 18.25V20" /></>);
export const JetFractional = make("fractional", <>{jetAt(0, -3.5)}<path d="M8.5 15h7v6.5h-7zM12 15v3.25h3.5" /></>);
export const JetMember = make("member", <><path d="M2.5 5h19v14h-19zM6 15.5h5M15 15.5h3" />{jetAt(5, 5.5, 0.55)}</>);
export const JetManage = make("manage", <>{jetAt(0, -4)}<path d="M3 21v-3a9 3.5 0 0 1 18 0v3M8.5 21v-2.5h7V21" /></>);
export const JetSale = make("sale", <>{jetAt(0, -3.5)}<path d="M12.5 15H19l2.5 2.75L19 20.5h-6.5zM17.5 17.75h.5" /></>);

export type JetIcon = typeof JetProfile;
/** Any EXJET icon component. */
export type IconType = import("react").ComponentType<JetIconProps>;
