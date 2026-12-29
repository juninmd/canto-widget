import { createElement, type ReactNode } from "react";
import { t, type MessageKey } from "../../i18n";

export type HtmlParts = {
  link: (href: string, children: ReactNode, key: string) => ReactNode;
  /** `linked`: the picture is already inside a link, so it can't be a button of its own. */
  image: (src: string, alt: string, key: string, more: { width?: number; linked: boolean }) => ReactNode;
  /** Text outside a link; without it the text stays as it is. */
  text?: (text: string, key: string) => ReactNode;
  /** A fenced block the caller knows how to draw; null keeps it as code. */
  code: (lang: string, text: string, key: string) => ReactNode;
};

/** Only these become elements, and only with the attributes set below: no class, style, id or event survives. */
const KEEP = new Set("abbr b blockquote br code dd del details div dl dt em h1 h2 h3 h4 h5 h6 hr i ins kbd li mark ol p pre q s samp span strong sub summary sup table tbody td tfoot th thead tr u ul var".split(" "));
/** Gone with their content; any other unknown tag only loses the tag. */
const DROP = new Set("script style iframe object embed template svg math noscript source title head textarea select button form".split(" "));
/** Whitespace between these children is not text, and React refuses it. */
const NO_TEXT = new Set("table thead tbody tfoot tr ul ol dl".split(" "));
const VOID = new Set(["br", "hr"]);
/** Browsers stop nesting at 512; past this a hostile description is only text. */
const DEEPEST = 60;

const NOTES: Record<string, MessageKey> = { NOTE: "forge.md.note", TIP: "forge.md.tip", IMPORTANT: "forge.md.important", WARNING: "forge.md.warning", CAUTION: "forge.md.caution" };
const NOTE = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i;

const wholeNumber = (raw: string | null) => (raw && /^\d{1,4}$/.test(raw) ? Number(raw) : undefined);

function diffLines(text: string) {
  return text.replace(/\n$/, "").split("\n").map((line, i) => (
    <span key={i} data-line={line.startsWith("+") ? "add" : line.startsWith("-") ? "del" : undefined}>{line || " "}</span>
  ));
}

function pre(el: Element, parts: HtmlParts, key: string): ReactNode {
  const lang = /language-([\w-]+)/.exec(el.querySelector("code")?.className ?? "")?.[1] ?? "";
  const text = el.textContent ?? "";
  return parts.code(lang, text, key) ?? <pre key={key} tabIndex={0}><code>{lang === "diff" ? diffLines(text) : text}</code></pre>;
}

function walk(node: Node, parts: HtmlParts, key: string, depth: number, linked: boolean): ReactNode[] {
  const inside = (el: Element, k: string, inLink = linked) => walk(el, parts, k, depth + 1, inLink);
  return [...node.childNodes].map((child, i): ReactNode => {
    const k = `${key}-${i}`;
    if (child.nodeType === 3) {
      const text = child.textContent ?? "";
      return NO_TEXT.has(node.nodeName.toLowerCase()) && !text.trim() ? null : linked || !parts.text ? text : parts.text(text, k);
    }
    if (child.nodeType !== 1) return null;
    const el = child as Element;
    const tag = el.nodeName.toLowerCase();
    if (DROP.has(tag)) return null;
    if (depth > DEEPEST) return el.textContent;
    if (tag === "img") {
      const src = el.getAttribute("src") ?? "";
      return src ? parts.image(src, el.getAttribute("alt") ?? "", k, { width: wholeNumber(el.getAttribute("width")), linked }) : null;
    }
    if (tag === "a") return el.getAttribute("href") ? parts.link(el.getAttribute("href")!, inside(el, k, true), k) : <span key={k}>{inside(el, k)}</span>;
    if (tag === "input") return el.getAttribute("type") === "checkbox" ? <input key={k} type="checkbox" disabled readOnly checked={el.hasAttribute("checked")} /> : null;
    if (!KEEP.has(tag)) return <span key={k}>{inside(el, k)}</span>;
    if (VOID.has(tag)) return createElement(tag, { key: k });
    if (tag === "pre") return pre(el, parts, k);
    if (tag === "table") return <div key={k} data-table tabIndex={0}><table>{inside(el, k)}</table></div>;
    if (tag === "blockquote") {
      const first = el.querySelector(":scope > p")?.firstChild;
      const kind = first?.nodeType === 3 ? NOTE.exec(first.textContent ?? "")?.[1]?.toUpperCase() : undefined;
      if (first && kind) {
        first.textContent = (first.textContent ?? "").replace(NOTE, "");
        if (!first.textContent && first.nextSibling?.nodeName === "BR") first.nextSibling.remove();
        return <div key={k} data-note={kind.toLowerCase()}><strong>{t(NOTES[kind]!)}</strong>{inside(el, k)}</div>;
      }
    }
    const align = el.getAttribute("align")?.toLowerCase();
    const props: Record<string, unknown> = {
      key: k,
      ...(align && /^(left|center|right)$/.test(align) ? { "data-align": align } : {}),
      ...(tag === "details" ? { open: el.hasAttribute("open") } : {}),
      ...(tag === "ol" ? { start: wholeNumber(el.getAttribute("start")) } : {}),
      ...(tag === "td" || tag === "th" ? { colSpan: wholeNumber(el.getAttribute("colspan")), rowSpan: wholeNumber(el.getAttribute("rowspan")) } : {}),
      ...(tag === "li" && el.querySelector(":scope > input, :scope > p > input") ? { "data-task": "" } : {}),
    };
    // A paragraph may hold a picture's viewer, which is a block: `p` would refuse it.
    if (tag === "p") return createElement("div", { ...props, "data-p": "" }, ...inside(el, k));
    return createElement(tag, props, ...inside(el, k));
  });
}

/** Untrusted HTML as React elements. The parsed document is inert: no script runs and no picture is fetched from it. */
export function renderHtml(html: string, parts: HtmlParts): ReactNode[] {
  return walk(new DOMParser().parseFromString(html, "text/html").body, parts, "h", 0, false);
}
