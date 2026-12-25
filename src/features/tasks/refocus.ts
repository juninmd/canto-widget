/** After a row leaves (delete, defer) focus goes to the next row (or the add field) instead of falling to <body>. */
export function refocusAfterDelete(list: HTMLElement | null, neighborId: string | undefined) {
  if (document.activeElement && document.activeElement !== document.body) return;
  const target = neighborId
    ? list?.querySelector<HTMLElement>(`[data-reorder-id="${neighborId}"] input[type="checkbox"]`)
    : document.querySelector<HTMLElement>('[data-shortcut="new"]');
  target?.focus();
}
