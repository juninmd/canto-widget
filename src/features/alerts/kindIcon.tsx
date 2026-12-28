import type { ReactNode } from "react";
import { CakeIcon } from "../../components/CakeIcon";
import { CalendarIcon, CheckIcon, ClockIcon, PullIcon, PulseIcon } from "../../components/Icons";

/** What drew the alert, at a glance. Weather is missing: its icon follows the forecast. */
export const KIND_ICON: Record<string, ReactNode> = {
  pr: <PullIcon />,
  meeting: <CalendarIcon />,
  invite: <CalendarIcon />,
  task: <CheckIcon />,
  status: <PulseIcon size={18} />,
  digest: <ClockIcon />,
  birthday: <CakeIcon />,
  model: <PulseIcon size={18} />,
  system: <PulseIcon size={18} />,
  mention: <span className="text-base font-semibold leading-none">@</span>,
};
