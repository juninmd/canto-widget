import { useEffect } from "react";
import type { GmailSummary, GmailView } from "../../lib/api";
import { useJumpTarget } from "../../lib/useJumpTarget";

type Args = {
  item?: string;
  query?: string;
  seq?: number;
  summary: GmailSummary | null;
  view: GmailView;
  search: string;
  shownFor: string;
  setView: (view: GmailView) => void;
  setSelected: (ids: ReadonlySet<string>) => void;
};

/** A global-search hit opens on the inbox query global search ran, with that exact mail selected and in view. */
export function useGmailJump({ item, query, seq, summary, view, search, shownFor, setView, setSelected }: Args) {
  useEffect(() => {
    if (item) setView("inbox");
  }, [item, seq, setView]);
  const expected = query ?? "";
  const current = summary !== null && view === "inbox" && search === expected && shownFor === `inbox\u0000${expected}` ? summary : null;
  const found = !!item && !!current && current.important.some((mail) => mail.id === item);
  useJumpTarget(item, seq, found, (id) => {
    setSelected(new Set([id]));
    requestAnimationFrame(() => {
      const row = Array.from(document.querySelectorAll<HTMLElement>("[data-gmail-mail]")).find((el) => el.dataset.gmailMail === id);
      row?.scrollIntoView?.({ block: "nearest" });
      row?.querySelector<HTMLElement>("[data-gmail-focus]")?.focus();
    });
  });
}
