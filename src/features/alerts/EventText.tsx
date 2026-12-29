import { useMemo, type ReactNode } from "react";
import { api } from "../../lib/api";
import { renderHtml, type HtmlParts } from "../forge/prHtml";
import AlertDescription from "./AlertDescription";

const WEB = /^https?:\/\//i;
/** An address written in the text, without the punctuation that closes the sentence. */
const LOOSE = /(https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]])/gi;

const link = (href: string, children: ReactNode, key: string) =>
  WEB.test(href) ? (
    <a key={key} href={href} onClick={(e) => (e.preventDefault(), void api.openLink(href).catch(() => {}))}>
      {children}
    </a>
  ) : (
    <span key={key}>{children}</span>
  );

const PARTS: HtmlParts = {
  link,
  image: (_src, alt) => alt || null,
  code: () => null,
  text: (text, key) => text.split(LOOSE).map((part, i) => (i % 2 ? link(part, part, `${key}-${i}`) : part)),
};

/** Google keeps typed line breaks as they are when the text has no blocks of its own. */
export const withBreaks = (html: string) => (/<(br|p|div|li|table|h[1-6])\b/i.test(html) ? html : html.replace(/\r?\n/g, "<br>"));

/** An event's description: Google's own formatting through the same filter as a pull request, or its plain text. */
export default function EventText({ html, text, className }: { html?: string; text: string; className: string }) {
  const content = useMemo(() => (html ? renderHtml(withBreaks(html), PARTS) : null), [html]);
  return content ? <div className={`gh-md ${className}`}>{content}</div> : <AlertDescription text={text} className={`space-y-2 ${className}`} />;
}
