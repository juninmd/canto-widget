import { api } from "../../lib/api";
import { block, useLexer, type Render } from "../../lib/markdown";

/** What a mention or a service writes: rendered as markdown (bold, lists, code) with its links openable. */
export default function AlertDescription({ text }: { text: string }) {
  const lexer = useLexer("inline");
  const render: Render = {
    text: (plain) => plain,
    // Only web links are buttons; anything else (javascript:, file:) stays plain text.
    link: (href, children, key) =>
      !/^https?:\/\//i.test(href) ? (
        <span key={key}>{children}</span>
      ) : (
      <button
        key={key}
        type="button"
        onClick={() => void api.openLink(href)}
        className="break-all text-left text-accent-text underline decoration-dotted"
      >
        {children}
      </button>
      ),
  };
  return (
    <div className="space-y-1 break-words text-xs text-fg">
      {lexer(text)
        .filter((tok) => tok.type !== "space")
        .map((tok, i) => block(tok, render, `d${i}`))}
    </div>
  );
}
