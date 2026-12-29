import type { ReactNode } from "react";

const base = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** `icon` names the glyphs that move with their button (micro.css). */
const Glyph = ({ children, size = 14, icon }: { children: ReactNode; size?: number; icon?: string }) => (
  <svg data-icon={icon} {...base} width={size} height={size}>
    {children}
  </svg>
);

export const RefreshIcon = ({ size = 14 }: { size?: number }) => (
  <Glyph icon="refresh" size={size}>
    <path d="M21 12a9 9 0 1 1-2.64-6.36M21 4v5h-5" />
  </Glyph>
);

export const SortIcon = ({ size = 14 }: { size?: number }) => (
  <Glyph size={size}>
    <path d="M3 6h13M3 12h9M3 18h5M18 8v12m0 0-3-3m3 3 3-3" />
  </Glyph>
);

export const OrderUpIcon = () => (
  <Glyph icon="up" size={12}>
    <path d="M12 19V5m0 0-5 5m5-5 5 5" />
  </Glyph>
);

export const OrderDownIcon = () => (
  <Glyph icon="download" size={12}>
    <path d="M12 5v14m0 0-5-5m5 5 5-5" />
  </Glyph>
);

export const ListLayoutIcon = () => (
  <Glyph>
    <path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2" />
  </Glyph>
);

export const GridLayoutIcon = () => (
  <Glyph>
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
  </Glyph>
);

export const QueueLayoutIcon = () => (
  <Glyph>
    <path d="M4 7h16M4 12h16M4 17h10" />
    <path d="m17 16 3 3-3 3" transform="translate(0 -2)" />
  </Glyph>
);

export const FilterIcon = () => (
  <Glyph icon="filter">
    <path d="M3 5h18l-7 8v6l-4 2v-8z" />
  </Glyph>
);

export const ExternalGlyph = () => (
  <Glyph icon="external">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Glyph>
);

export const BackGlyph = () => (
  <Glyph icon="chevron-left">
    <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
  </Glyph>
);

export const StarGlyph = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"}>
    <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
  </svg>
);

export const ForkGlyph = () => (
  <Glyph>
    <circle cx="6" cy="5" r="2" />
    <circle cx="18" cy="5" r="2" />
    <circle cx="12" cy="19" r="2" />
    <path d="M6 7v3a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7M12 12v5" />
  </Glyph>
);

export const IssueGlyph = () => (
  <Glyph>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </Glyph>
);

export const WarningGlyph = () => (
  <Glyph>
    <path d="M10.3 4.2 2.2 18a2 2 0 0 0 1.8 3h16a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4m0 4h.01" />
  </Glyph>
);

export const InfoGlyph = () => (
  <Glyph>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5m0-8h.01" />
  </Glyph>
);

export const FolderGlyph = () => (
  <Glyph>
    <path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Glyph>
);

export const FileGlyph = () => (
  <Glyph>
    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6" />
  </Glyph>
);

export const ImageGlyph = () => (
  <Glyph>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m21 16-5-5-9 9" />
  </Glyph>
);

export const SmileGlyph = () => (
  <Glyph>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.5a4 4 0 0 0 7 0M9 9h.01M15 9h.01" />
  </Glyph>
);

export const TreeViewGlyph = () => (
  <Glyph>
    <path d="M4 5h6M8 12h6M8 19h6M6 5v14M6 12h2M6 19h2" />
  </Glyph>
);

export const FlatViewGlyph = () => (
  <Glyph>
    <path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2" />
  </Glyph>
);

export const PlusGlyph = () => (
  <Glyph icon="plus">
    <path d="M12 5v14M5 12h14" />
  </Glyph>
);

export const ChevronGlyph = ({ down = false }: { down?: boolean }) => (
  <Glyph icon={down ? "download" : "chevron-right"}>
    <path d={down ? "m6 9 6 6 6-6" : "m9 6 6 6-6 6"} />
  </Glyph>
);

export const CommentGlyph = () => (
  <Glyph>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </Glyph>
);
