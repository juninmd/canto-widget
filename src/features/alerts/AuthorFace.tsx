import Avatar from "../agenda/Avatar";
import { t } from "../../i18n";
import type { Face } from "./prAuthor";

/** The face of who opened the pull request; the name is in the tooltip and for screen readers. */
export default function AuthorFace({ who, size = "md", ring }: { who: Face; size?: "sm" | "md" | "lg"; ring?: string }) {
  const label = t("alert.pr.author", { name: who.name });
  return (
    <span data-author role="img" aria-label={label} title={label} className={`inline-flex shrink-0 rounded-full ${ring ? `ring-2 ${ring}` : ""}`}>
      <Avatar name={who.name} email={who.login} photo={who.photo} size={size} />
    </span>
  );
}
