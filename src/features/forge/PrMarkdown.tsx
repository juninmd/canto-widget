import { useMemo } from "react";
import { api } from "../../lib/api";
import { useMarkdownHtml } from "../../lib/markdown";
import type { PrBackend } from "./prApi";
import PrImage from "./PrImage";
import MermaidLite from "./MermaidLite";
import { layoutMermaid } from "./mermaidLayout";
import { renderHtml, type HtmlParts } from "./prHtml";

/** A description or comment the way its forge shows it: markdown and the harmless part of its HTML; links open in the browser. */
export default function PrMarkdown({ back, text, className = "text-xs" }: { back: PrBackend; text: string; className?: string }) {
  const toHtml = useMarkdownHtml();
  const content = useMemo(() => {
    if (!toHtml) return <div className="whitespace-pre-wrap">{text}</div>;
    const parts: HtmlParts = {
      link: (href, children, key) =>
        /^https?:\/\//i.test(href) ? (
          <a key={key} href={href} onClick={(e) => (e.preventDefault(), void api.openLink(href).catch(() => {}))}>
            {children}
          </a>
        ) : (
          <span key={key}>{children}</span>
        ),
      image: (src, alt, key, more) => <PrImage key={`${key}:${src}`} back={back} src={src} alt={alt} {...more} />,
      code: (lang, code, key) => (lang === "mermaid" && layoutMermaid(code) ? <MermaidLite key={key} code={code} /> : null),
    };
    return renderHtml(toHtml(text, back.forge !== "gitlab"), parts);
  }, [toHtml, text, back]);
  return <div className={`gh-md ${className}`}>{content}</div>;
}
