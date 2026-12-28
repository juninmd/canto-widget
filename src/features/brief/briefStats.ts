export type BriefStatId = "agenda" | "tasks" | "code" | "mail";

export type BriefStat = {
  id: BriefStatId;
  n: number;
  danger?: boolean;
  shown: boolean;
};

/** The four Home numbers: each one counts what its own block shows, and enables only when that block is on screen. */
export function briefStats(input: {
  meetings: number;
  invites: number;
  openTasks: number;
  reviews: number;
  ciFailing: number;
  mine: number;
  mentions: number;
  unread: number;
}): BriefStat[] {
  const { meetings, invites, openTasks, reviews, ciFailing, mine, mentions, unread } = input;
  const code = reviews + ciFailing;
  return [
    { id: "agenda", n: meetings + invites, shown: meetings + invites > 0 },
    { id: "tasks", n: openTasks, shown: openTasks > 0 },
    { id: "code", n: code, shown: code + mine + mentions > 0, ...(ciFailing > 0 ? { danger: true } : {}) },
    { id: "mail", n: unread, shown: unread > 0 },
  ];
}
