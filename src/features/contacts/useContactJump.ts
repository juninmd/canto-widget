import type { Contact } from "../../lib/api";
import { useJumpTarget } from "../../lib/useJumpTarget";
import { filterContacts, type ContactFilter } from "./contacts";

type Args = {
  item?: string;
  query?: string;
  seq?: number;
  ready: boolean;
  items: Contact[];
  setFilter: (filter: ContactFilter) => void;
  setSearch: (search: string) => void;
  setOpen: (id: string) => void;
};

/** Opens the contact a global search hit picked, clearing a filter or search that would hide the row. */
export function useContactJump({ item, query, seq, ready, items, setFilter, setSearch, setOpen }: Args) {
  useJumpTarget(item, seq, ready, (id) => {
    setFilter("all");
    if (!filterContacts(items, "all", query ?? "").some((contact) => contact.id === id)) setSearch("");
    setOpen(id);
    requestAnimationFrame(() => {
      const row = Array.from(document.querySelectorAll<HTMLElement>("[data-contact]")).find((el) => el.dataset.contact === id);
      row?.scrollIntoView?.({ block: "nearest" });
    });
  });
}
