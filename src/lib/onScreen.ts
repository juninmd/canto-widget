type Seen = (seen: boolean) => void;

const watched = new WeakMap<Element, Seen>();
let observer: IntersectionObserver | null = null;

/** Tells whether an element is scrolled into view, one observer for all of them. Without the API nothing is ever "away". */
export function watchOnScreen(el: Element, seen: Seen): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  observer ??= new IntersectionObserver((entries) => {
    for (const e of entries) watched.get(e.target)?.(e.isIntersecting);
  });
  watched.set(el, seen);
  observer.observe(el);
  return () => {
    watched.delete(el);
    observer?.unobserve(el);
  };
}

/** A `ref`: marks the element `data-away` while it is out of view, so CSS can stop what moves inside it. */
export function markAway(el: HTMLElement | SVGElement | null) {
  if (!el) return;
  return watchOnScreen(el, (seen) => el.toggleAttribute("data-away", !seen));
}
