import type { ReactNode } from "react";
import { BellIcon, CalendarIcon, ChecklistIcon, ClipboardIcon, ClockIcon, MailIcon, NoteIcon, PullIcon, PulseIcon, TerminalIcon } from "../../components/Icons";
import type { WidgetContext, WidgetItem } from "../../lib/api";
import { ICONS } from "../strip/stripIcons";

const Line = ({ children }: { children: ReactNode }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

const BotIcon = () => (
  <Line>
    <rect x="4" y="8" width="16" height="12" rx="3" />
    <path d="M12 4v4M9 13v2M15 13v2" />
  </Line>
);
const NoteMusicIcon = () => (
  <Line>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="17.5" cy="16" r="2.5" />
  </Line>
);
export const SlidersIcon = () => (
  <Line>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Line>
);

export const CONTEXT_ICONS: Record<WidgetContext, ReactNode> = {
  day: <CalendarIcon />,
  code: <PullIcon />,
  agents: <BotIcon />,
  pc: <PulseIcon size={14} />,
  dev: <TerminalIcon />,
  inbox: <MailIcon />,
  outside: ICONS.weather,
  music: <NoteMusicIcon />,
  jot: <NoteIcon />,
  blank: <Line><path d="M12 5v14M5 12h14" /></Line>,
};

export const ITEM_ICONS: Record<WidgetItem, ReactNode> = {
  ...ICONS,
  agenda: <CalendarIcon />,
  focus: <ClockIcon />,
  tasks: <ChecklistIcon />,
  prs: <PullIcon />,
  main: <PulseIcon size={14} />,
  sessions: <BotIcon />,
  usage: <BotIcon />,
  ports: <TerminalIcon />,
  docker: <Line><path d="m12 3 8 4.5v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9" /></Line>,
  git: <PullIcon />,
  gmail: <MailIcon />,
  mentions: <Line><circle cx="12" cy="12" r="4" /><path d="M16 8v5a2.500 2.500 0 0 0 5 0v-1a9 9 0 1 0-3.500 7" /></Line>,
  notices: <BellIcon on={false} />,
  hours: <ClockIcon />,
  traffic: <Line><path d="M5 17h14M6 17l1.500-6h9L18 17v3M6 20v-3M8.500 14h.01M15.500 14h.01" /></Line>,
  music: <NoteMusicIcon />,
  capture: <NoteIcon />,
  clips: <ClipboardIcon />,
};
