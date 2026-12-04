const MODIFIER_CODES = /^(Control|Shift|Alt|Meta|OS)(Left|Right)?$/;

type KeyLike = { code: string; ctrlKey: boolean; altKey: boolean; shiftKey: boolean; metaKey: boolean };

/** "Ctrl+Alt+Space" from a key press, in the text Rust parses; null while only modifiers are down or none is held. */
export function acceleratorFromEvent(e: KeyLike): string | null {
  if (!e.code || MODIFIER_CODES.test(e.code)) return null;
  const mods = [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Super"].filter(Boolean);
  if (mods.length === 0) return null;
  return [...mods, e.code].join("+");
}

/** What the user reads: "KeyM" is "M", "Super" is the platform's own key name. */
export function prettyAccelerator(accel: string, mac: boolean): string {
  return accel
    .split("+")
    .map((part) => {
      if (part === "Super") return mac ? "⌘" : "Win";
      if (part === "Alt" && mac) return "⌥";
      return part.replace(/^(Key|Digit)(.)$/, "$2");
    })
    .join("+");
}
