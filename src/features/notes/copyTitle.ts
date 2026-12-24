const MAX_TITLE = 300;

/** A copy keeps the original title plus a localized suffix, never past the vault's title limit. */
export function copyTitle(title: string, suffix: string): string {
  const room = Math.max(0, MAX_TITLE - Array.from(suffix).length);
  return `${Array.from(title).slice(0, room).join("")}${suffix}`;
}
