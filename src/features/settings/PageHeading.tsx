type Props = { path: string; onOpen?: () => void };

/** "Avisos › Foco": the tabs already show it, so only readers get it; over search results it is the way to that page. */
export default function PageHeading({ path, onOpen }: Props) {
  if (!onOpen) return <h2 className="sr-only">{path}</h2>;
  return (
    <h2 className="-mb-3 text-[11px]">
      <button type="button" onClick={onOpen} className="canto-hit text-muted underline underline-offset-2 hover:text-fg">
        {path}
      </button>
    </h2>
  );
}
