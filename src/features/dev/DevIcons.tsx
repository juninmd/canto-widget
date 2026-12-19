import type { ReactNode } from "react";

const BASE = {
  width: 14,
  height: 14,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const Glyph = ({ children, size = 14 }: { children: ReactNode; size?: number }) => (
  <svg {...BASE} width={size} height={size}>
    {children}
  </svg>
);

export const RefreshGlyph = () => (
  <Glyph>
    <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5" />
  </Glyph>
);

export const StarGlyph = ({ filled = false }: { filled?: boolean }) => (
  <svg {...BASE} fill={filled ? "currentColor" : "none"}>
    <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
  </svg>
);

export const CopyGlyph = () => (
  <Glyph>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a1 1 0 0 1 1-1h9" />
  </Glyph>
);

export const TerminalGlyph = () => (
  <Glyph>
    <path d="m5 8 5 4-5 4M13 17h6" />
  </Glyph>
);

export const PullGlyph = () => (
  <Glyph>
    <path d="M12 4v12M7 11l5 5 5-5M5 20h14" />
  </Glyph>
);

export const RestartGlyph = () => (
  <Glyph>
    <path d="M20 12a8 8 0 1 1-3-6.2M20 4v4h-4" />
  </Glyph>
);

export const LogsGlyph = () => (
  <Glyph>
    <path d="M4 6l4 4-4 4M11 16h9" />
  </Glyph>
);

export const TrashGlyph = () => (
  <Glyph>
    <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
  </Glyph>
);

export const ExternalGlyph = () => (
  <Glyph>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Glyph>
);

export const DockerGlyph = ({ size = 14 }: { size?: number }) => (
  <Glyph size={size}>
    <path d="M3 12h18v3a5 5 0 0 1-5 5H9a6 6 0 0 1-6-6z" />
    <path d="M7 12V9h3v3M10 12V9h3v3M13 12V9h3v3M10 9V6h3v3" />
  </Glyph>
);

export const PortGlyph = ({ size = 14 }: { size?: number }) => (
  <Glyph size={size}>
    <path d="M4 7h16v10H4z" />
    <path d="M8 11h.01M12 11h.01M16 11h.01M8 14h8" />
  </Glyph>
);

export const GitGlyph = ({ size = 14 }: { size?: number }) => (
  <Glyph size={size}>
    <circle cx="6" cy="5" r="2" />
    <circle cx="6" cy="19" r="2" />
    <circle cx="18" cy="8" r="2" />
    <path d="M6 7v10M8 8h5a3 3 0 0 1 3 3v5" />
  </Glyph>
);

export const ToolsGlyph = ({ size = 14 }: { size?: number }) => (
  <Glyph size={size}>
    <path d="m14.5 6.5 3-3a4 4 0 0 0-5 5L4 17l3 3 8.5-8.5a4 4 0 0 0 5-5l-3 3z" />
  </Glyph>
);

export const ScheduleGlyph = ({ size = 14 }: { size?: number }) => (
  <Glyph size={size}>
    <circle cx="12" cy="13" r="7" />
    <path d="M12 9v4l2.5 2M5 3 2 6M22 6l-3-3" />
  </Glyph>
);

export const ShieldGlyph = () => (
  <Glyph>
    <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z" />
    <path d="m9 12 2 2 4-4" />
  </Glyph>
);
