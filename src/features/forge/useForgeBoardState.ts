import { useEffect, useState } from "react";
import type { ForgeItem } from "../../lib/api";
import type { ForgeLayout } from "./forgeLayout";
import { savedLayout, saveLayout } from "./forgeLayout";
import { savedHideDrafts, saveHideDrafts } from "./forgeDrafts";
import { loadPins, togglePin as togglePinInSet } from "./forgePins";
import { savedStats } from "./ReposList";
import type { SummaryFocus } from "./forgeFocus";

export type ForgeSub = "lists" | "issues" | "mentions" | "repos";
export type ForgeView = "items" | "commenters";

/** Transient board state and the saved preferences it owns, kept out of the rendering component. */
export function useForgeBoardState(initialText: string) {
  const [sub, setSub] = useState<ForgeSub>("lists");
  const [view, setView] = useState<ForgeView>("items");
  const [pressed, setPressed] = useState<SummaryFocus | null>(null);
  const [hideDrafts, setHideDrafts] = useState(savedHideDrafts);
  const [attention, setAttention] = useState(false);
  const [peeked, setPeeked] = useState<ForgeItem | null>(null);
  const [layout, setLayoutState] = useState<ForgeLayout>(savedLayout);
  const [searching, setSearching] = useState(false);
  const [text, setText] = useState(initialText);
  const [pins, setPins] = useState(loadPins);
  const [stats, setStats] = useState(savedStats);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName);
      // Ctrl+K stays with the global search: answering it here too stacked two dialogs.
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setSearching(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const setLayout = (l: ForgeLayout) => {
    saveLayout(l);
    setLayoutState(l);
  };
  const toggleHideDrafts = () => {
    const next = !hideDrafts;
    saveHideDrafts(next);
    setHideDrafts(next);
  };
  const togglePin = (url: string): void => setPins((p) => togglePinInSet(p, url));

  return {
    sub, setSub, view, setView, pressed, setPressed, hideDrafts, toggleHideDrafts,
    attention, setAttention, peeked, setPeeked, layout, setLayout, searching, setSearching,
    text, setText, pins, togglePin, stats, setStats,
  };
}
