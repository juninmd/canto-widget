/** Line icons in currentColor: they follow the skin, unlike colored emoji. */
const base = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const ClockIcon = () => (
  <svg data-icon="clock" {...base}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" />
  </svg>
);

export const PinIcon = ({ filled, className }: { filled: boolean; className?: string }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"} className={className}>
    <path d="M12 17v5M9 10.76V4h6v6.76l2.5 2.74H6.5z" />
  </svg>
);

export const IssueIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

export const GripIcon = () => (
  <svg data-icon="grip" {...base}>
    <circle cx="9" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="18" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const EyeIcon = () => (
  <svg data-icon="eye" {...base}>
    <path d="M1.6 12c1.4-4 5.4-8 10.4-8s9 4 10.4 8c-1.4 4-5.4 8-10.4 8s-9-4-10.4-8Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const EyeOffIcon = () => (
  <svg data-icon="eye-off" {...base}>
    <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.4 4.6A10.4 10.4 0 0 1 12 4c5 0 9 4 10.4 8a13 13 0 0 1-3.2 4.6M6.3 6.3A13 13 0 0 0 1.6 12c1.4 4 5.4 8 10.4 8 1.4 0 2.7-.3 4-.8" />
  </svg>
);

export const DownloadIcon = () => (
  <svg data-icon="download" {...base}>
    <path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" />
  </svg>
);

export const PullIcon = () => (
  <svg data-icon="pull" {...base}>
    <circle cx="6" cy="5" r="2" />
    <circle cx="6" cy="19" r="2" />
    <circle cx="18" cy="19" r="2" />
    <path d="M6 7v10M18 17V9a3 3 0 0 0-3-3h-4m2-2-2 2 2 2" />
  </svg>
);

export const BellIcon = ({ on }: { on: boolean }) => (
  <svg data-icon="bell" {...base} fill={on ? "currentColor" : "none"}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export const BellOffIcon = () => (
  <svg data-icon="bell-off" {...base}>
    <path d="M6 8a6 6 0 0 1 9.5-4.9M18 8c0 4 1.5 6 2 7H5.5M10.3 21a1.94 1.94 0 0 0 3.4 0M3 3l18 18" />
  </svg>
);

export const ForecastIcon = () => (
  <svg data-icon="forecast" {...base}>
    <path d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 .5 9z" />
    <path d="M12 12v4m0 0 2-2m-2 2-2-2" />
  </svg>
);

export const MoonIcon = () => (
  <svg data-icon="moon" {...base}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

export const PlayIcon = () => (
  <svg data-icon="play" {...base}>
    <path d="M7 4v16l13-8z" fill="currentColor" />
  </svg>
);

export const PauseIcon = () => (
  <svg data-icon="pause" {...base}>
    <path d="M8 5v14M16 5v14" />
  </svg>
);

export const PlusIcon = () => (
  <svg data-icon="plus" {...base}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const HelpIcon = () => (
  <svg data-icon="help" {...base}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.9M12 17.2v.1" />
  </svg>
);

export const LockIcon = () => (
  <svg data-icon="lock" {...base}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

export const ExpandIcon = () => (
  <svg data-icon="expand" {...base}>
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </svg>
);

export const ShrinkIcon = () => (
  <svg data-icon="shrink" {...base}>
    <path d="M20 10h-6V4M4 14h6v6M14 10l7-7M3 21l7-7" />
  </svg>
);

export const MinimizeIcon = () => (
  <svg data-icon="minimize" {...base}>
    <path d="M5 12h14" />
  </svg>
);

export const ChecklistIcon = () => (
  <svg data-icon="checklist" {...base}>
    <path d="m4 7 2 2 3-4M4 17l2 2 3-4M13 8h7M13 18h7" />
  </svg>
);

export const ClipboardIcon = () => (
  <svg data-icon="clipboard" {...base}>
    <rect x="6" y="4" width="12" height="17" rx="2" />
    <path d="M9 4h6v3H9z" />
  </svg>
);

export const SearchIcon = () => (
  <svg data-icon="search" {...base}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const NoteIcon = () => (
  <svg data-icon="note" {...base}>
    <path d="M6 3h9l4 4v14H6z" />
    <path d="M14 3v5h5M9 13h7M9 17h5" />
  </svg>
);

export const LayoutIcon = () => (
  <svg data-icon="layout" {...base}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M14 4v16" />
  </svg>
);

export const DockIcon = () => (
  <svg data-icon="dock" {...base}>
    <rect x="3" y="4" width="18" height="16" rx="3" opacity="0.4" />
    <path d="M21 8v8" strokeWidth={3.5} />
  </svg>
);

export const WindowIcon = () => (
  <svg data-icon="window" {...base}>
    <rect x="5" y="3" width="14" height="18" rx="3" />
    <path d="M5 8h14" />
  </svg>
);

export const SplitIcon = () => (
  <svg data-icon="split" {...base}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M12 4v16" />
  </svg>
);

export const CheckIcon = () => (
  <svg data-icon="check" {...base}>
    <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} />
  </svg>
);

export const ChevronIcon = ({ dir }: { dir: "left" | "right" }) => (
  <svg data-icon={`chevron-${dir}`} {...base}>
    <path d={dir === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
);

export const MoreIcon = () => (
  <svg data-icon="more" {...base} fill="currentColor" stroke="none">
    <circle cx="5" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="19" cy="12" r="1.7" />
  </svg>
);

export const PulseIcon = ({ size = 14 }: { size?: number }) => (
  <svg data-icon="pulse" {...base} width={size} height={size}>
    <path d="M3 12h4l2.2-6 4 12 2.3-6H21" />
  </svg>
);

export const CrossIcon = () => (
  <svg data-icon="cross" {...base}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const LinkIcon = () => (
  <svg data-icon="link" {...base}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </svg>
);

export const ImageIcon = () => (
  <svg data-icon="image" {...base}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m21 16-5-5-9 9" />
  </svg>
);

export const CalendarIcon = () => (
  <svg data-icon="calendar" {...base}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);

export const VideoIcon = () => (
  <svg data-icon="video" {...base}>
    <rect x="2.5" y="6" width="13" height="12" rx="2" />
    <path d="m15.5 10.5 6-3.5v10l-6-3.5" />
  </svg>
);

export const ListIcon = () => (
  <svg data-icon="list" {...base}>
    <path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2" />
  </svg>
);

export const GridIcon = () => (
  <svg data-icon="grid" {...base}>
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
  </svg>
);

export const TableIcon = () => (
  <svg data-icon="table" {...base}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 10h18M3 15h18M9 4v16" />
  </svg>
);

export const ArchiveIcon = () => (
  <svg data-icon="archive" {...base}>
    <rect x="3" y="4" width="18" height="5" rx="1" />
    <path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4" />
  </svg>
);

export const TrashIcon = () => (
  <svg data-icon="trash" {...base}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);

export const MailIcon = ({ open = false }: { open?: boolean }) => (
  <svg data-icon="mail" {...base}>
    {open ? <path d="M3 10l9-6 9 6v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 10l9 6 9-6" /> : <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>}
  </svg>
);

export const CopyIcon = () => (
  <svg data-icon="copy" {...base}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a1 1 0 0 1 1-1h9" />
  </svg>
);

export const RefreshIcon = () => (
  <svg data-icon="refresh" {...base}>
    <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5" />
  </svg>
);

export const TerminalIcon = () => (
  <svg data-icon="terminal" {...base}>
    <path d="m5 8 5 4-5 4M13 17h6" />
  </svg>
);

export const ExternalIcon = () => (
  <svg data-icon="external" {...base}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
