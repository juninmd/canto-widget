import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

let calls: { cmd: string; args: unknown }[] = [];
let responses: Record<string, () => Promise<unknown>> = {};

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push({ cmd, args });
    return (responses[cmd] ?? (() => Promise.resolve(null)))();
  },
}));

const { default: GithubTab } = await import("./GithubTab");
const { default: GitlabTab } = await import("./GitlabTab");
const { clearForgeCache } = await import("./forgeCache");

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const pr = (n: number, title: string, extra = {}) => ({
  repo: "acme/atlas",
  number: n,
  reference: `acme/atlas#${n}`,
  title,
  url: `https://github.com/acme/atlas/pull/${n}`,
  created_at: hoursAgo(3),
  updated_at: hoursAgo(1),
  comments: 0,
  is_pr: true,
  draft: false,
  author: "ana",
  ...extra,
});
const issue = (n: number, title: string) => pr(n, title, { is_pr: false, url: `https://github.com/acme/atlas/issues/${n}` });

const board = {
  review_requested: { total: 9, items: [pr(1, "Revisar o cofre")] },
  others_prs: { total: 1, items: [pr(10, "PR de terceiros")] },
  assigned: { total: 1, items: [issue(2, "Atribuída a mim")] },
  my_prs: { total: 4, items: [pr(3, "Meu PR verde"), pr(4, "Meu PR vermelho")] },
  my_issues: { total: 2, items: [issue(5, "Minha issue")] },
};
const checks = [
  { repo: "acme/atlas", number: 1, status: "running" },
  { repo: "acme/atlas", number: 3, status: "success" },
  { repo: "acme/atlas", number: 4, status: "failure" },
  { repo: "acme/atlas", number: 10, status: "success" },
];

const empty = { total: 0, items: [] };

async function mountGithub(lists: unknown = board, batch: unknown[] = checks) {
  responses.github_status = () => Promise.resolve({ connected: true, login: "voce", source: "pat", device_flow: false });
  responses.github_lists = () => Promise.resolve(lists);
  responses.github_prs_checks = () => Promise.resolve(batch);
  render(<GithubTab onError={() => {}} />);
  for (let i = 0; i < 6; i++) await act(async () => {});
}

const regions = () => screen.queryAllByRole("region").map((r) => r.getAttribute("aria-label"));
const tile = (name: RegExp) => within(screen.getByRole("group", { name: "resumo" })).getByRole("button", { name });
const press = async (name: RegExp) => {
  await act(async () => {
    fireEvent.click(tile(name));
  });
};

beforeEach(() => {
  clearForgeCache();
  calls = [];
  responses = {};
  localStorage.clear();
});
afterEach(cleanup);

test("the summary tiles are toggles that keep their numbers and narrow the board to one group", async () => {
  await mountGithub();
  const strip = screen.getByRole("group", { name: "resumo" });
  const tiles = within(strip).getAllByRole("button");
  expect(tiles.map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "false", "false", "false", "false"]);
  // The PRs sub-tab opens first: the issues-only section waits in its own sub-tab.
  expect(regions()).toHaveLength(4);

  await press(/de terceiros/);
  expect(regions()).toEqual(["PRs de terceiros"]);
  expect(strip.textContent).toContain("1de terceiros");
  await press(/de terceiros/);
  expect(regions()).toHaveLength(4);

  await press(/revisões/);
  expect(tile(/revisões/).getAttribute("aria-pressed")).toBe("true");
  expect(regions()).toEqual(["Revisão pedida a mim"]);
  expect(strip.textContent).toContain("9revisões");
  expect(strip.textContent).toContain("4meus PRs");

  await press(/meus PRs/);
  expect(regions()).toEqual(["PRs que eu abri"]);
  expect(tile(/revisões/).getAttribute("aria-pressed")).toBe("false");

  await press(/minhas issues/);
  expect(regions()).toEqual(["Issues que eu abri"]);

  await press(/minhas issues/);
  expect(tile(/minhas issues/).getAttribute("aria-pressed")).toBe("false");
  // The issues tile moved the board to the issues sub-tab: assigned and my issues.
  expect(regions()).toEqual(["Atribuídos a mim", "Issues que eu abri"]);
});

test("pressing a tile filters in place, without asking GitHub again", async () => {
  await mountGithub();
  const before = calls.filter((c) => c.cmd === "github_lists").length;
  await press(/revisões/);
  await press(/revisões/);
  expect(calls.filter((c) => c.cmd === "github_lists").length).toBe(before);
});

test("the CI falhou tile keeps only my PRs whose CI failed, and drops 'mostrar mais'", async () => {
  await mountGithub();
  expect(screen.getByText("mostrar mais (2 restantes)")).toBeTruthy();
  await press(/CI falhou/);
  const mine = screen.getByRole("region", { name: "PRs que eu abri" });
  expect(regions()).toEqual(["PRs que eu abri"]);
  expect(within(mine).getByText("Meu PR vermelho")).toBeTruthy();
  expect(within(mine).queryByText("Meu PR verde")).toBeNull();
  expect(mine.querySelector("h3")?.textContent).toBe("PRs que eu abri1");
  expect(screen.queryByText(/mostrar mais/)).toBeNull();
});

test("a tile works with the kind chips: a group the chip hides leaves an explained empty board", async () => {
  await mountGithub();
  responses.github_lists = () => Promise.resolve({ ...board, review_requested: { total: 0, items: [] } });
  await press(/revisões/);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "issues" }));
  });
  for (let i = 0; i < 3; i++) await act(async () => {});
  expect(regions()).toEqual([]);
  expect(screen.getByText("nada neste recorte com o filtro atual")).toBeTruthy();
  expect(tile(/revisões/).getAttribute("aria-pressed")).toBe("true");
});

test("the CI pill says passou, rodando or falhou in its own color", async () => {
  await mountGithub();
  const failed = screen.getByRole("img", { name: "CI falhou" });
  const passed = screen.getAllByRole("img", { name: "CI passou" })[0];
  const running = screen.getByRole("img", { name: "CI rodando" });
  expect(failed.className).toContain("text-danger");
  expect(passed.className).toContain("text-ok");
  expect(running.className).not.toContain("text-danger");
  expect(running.className).not.toContain("text-ok");
  expect(failed.textContent).toBe("CI falhou");
});

test("the waiting badge turns danger-colored exactly when the 48 h SLA is passed", async () => {
  await mountGithub({
    ...board,
    review_requested: { total: 2, items: [pr(1, "Quase", { created_at: hoursAgo(47) }), pr(2, "Vencido", { created_at: hoursAgo(49) })] },
  });
  expect(screen.getByText("aguardando há 47 h").className).not.toContain("text-danger");
  expect(screen.getByText("aguardando há 2 d").className).toContain("text-danger");
});

test("section headings stick while the list scrolls", async () => {
  await mountGithub();
  for (const h of document.querySelectorAll("section[aria-label] h3")) expect(h.className).toContain("sticky");
});

test("row actions appear on hover or focus but stay in the tab order, snooze included once the CI is known", async () => {
  await mountGithub();
  const snooze = screen.getByRole("button", { name: "adiar Revisar o cofre por 4 horas" });
  const bar = snooze.parentElement as HTMLElement;
  expect(bar.className).toContain("opacity-0");
  expect(bar.className).toContain("group-hover:opacity-100");
  expect(bar.className).toContain("group-focus-within:opacity-100");
  expect(snooze.getAttribute("tabindex")).toBeNull();
  expect(snooze.closest("[hidden],[inert]")).toBeNull();
  expect(bar.closest("li")?.className).toContain("group");
  expect(screen.queryByText("ver CI")).toBeNull();
});

test("ver CI sits in the hover actions and its answer stays on the row", async () => {
  responses.github_pr_checks = () => Promise.resolve("failure");
  await mountGithub({ ...board, review_requested: empty, others_prs: empty, assigned: empty, my_issues: empty, my_prs: { total: 1, items: [pr(9, "Sem lote")] } }, []);
  const btn = screen.getByText("ver CI");
  expect(btn.parentElement?.className).toContain("opacity-0");
  await act(async () => {
    fireEvent.click(btn);
  });
  expect(screen.getByRole("img", { name: "CI falhou" })).toBeTruthy();
  expect(screen.queryByText("ver CI")).toBeNull();
});

test("atualizar is an icon button and desconectar hides in the '···' menu behind the same confirmation", async () => {
  await mountGithub();
  const refresh = screen.getByRole("button", { name: "atualizar" });
  expect(refresh.textContent).toBe("");
  expect(refresh.querySelector("svg")).toBeTruthy();
  const more = screen.getByRole("button", { name: "mais ações" });
  expect(more.getAttribute("aria-haspopup")).toBe("menu");
  expect(more.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(more);
  expect(more.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("menuitem", { name: "desconectar" })).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(more);
  expect(calls.some((c) => c.cmd === "github_disconnect")).toBe(false);
});

test("GitLab keeps three toggle tiles (no CI) and narrows the same way", async () => {
  responses.gitlab_status = () => Promise.resolve({ connected: true, username: "bia", base_url: "https://gitlab.acme.io" });
  responses.gitlab_lists = () => Promise.resolve({ ...board, review_requested: { total: 1, items: [pr(1, "Revisar MR")] } });
  render(<GitlabTab onError={() => {}} />);
  for (let i = 0; i < 6; i++) await act(async () => {});
  const tiles = within(screen.getByRole("group", { name: "resumo" })).getAllByRole("button");
  expect(tiles).toHaveLength(3);
  await press(/revisões/);
  expect(regions()).toEqual(["Revisão pedida a mim"]);
  expect(screen.getByRole("button", { name: "ordenar por: atualização" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "mais ações" })).toBeTruthy();
});

test("ocultar rascunhos hides draft PRs in place, remembers the choice and keeps the counts", async () => {
  const lists = { ...board, review_requested: empty, others_prs: empty, assigned: empty, my_issues: empty, my_prs: { total: 2, items: [pr(3, "Pronto"), pr(4, "Ainda rascunho", { draft: true })] } };
  await mountGithub(lists, []);
  expect(screen.getByText("Ainda rascunho")).toBeTruthy();
  const toggle = screen.getByRole("button", { name: "ocultar rascunhos" });
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  expect(screen.queryByText("Ainda rascunho")).toBeNull();
  expect(screen.getByText("Pronto")).toBeTruthy();
  expect(localStorage.getItem("canto.forge.hideDrafts")).toBe("1");
  cleanup();
  await mountGithub(lists, []);
  expect(screen.getByRole("button", { name: "ocultar rascunhos" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.queryByText("Ainda rascunho")).toBeNull();
});

test("a PR that got new comments since the last look shows a badge that clears once it is opened", async () => {
  const lists = (comments: number) => ({ ...board, review_requested: empty, others_prs: empty, assigned: empty, my_issues: empty, my_prs: { total: 1, items: [pr(3, "Com conversa", { comments })] } });
  await mountGithub(lists(2), []);
  expect(screen.queryByText(/^\+\d+ comentários$/)).toBeNull();
  cleanup();
  clearForgeCache();
  await mountGithub(lists(5), []);
  expect(screen.getByText("+3 comentários")).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByText("Com conversa").closest("button") as HTMLElement);
  });
  expect(screen.queryByText("+3 comentários")).toBeNull();
});

test("the CI batch also brings approvals, changes requested and the diff size onto the row", async () => {
  const batch = [
    { repo: "acme/atlas", number: 3, status: "success", conflict: false, additions: 120, deletions: 34, approvals: 2, changes_requested: false },
    { repo: "acme/atlas", number: 4, status: "success", conflict: false, additions: 5, deletions: 1, approvals: 1, changes_requested: true },
  ];
  await mountGithub({ ...board, review_requested: empty, others_prs: empty, assigned: empty, my_issues: empty }, batch);
  const green = screen.getByText("Meu PR verde").closest("button") as HTMLElement;
  expect(within(green).getByText("2 aprov.")).toBeTruthy();
  expect(green.textContent).toContain("+120");
  expect(green.textContent).toContain("−34");
  const red = screen.getByText("Meu PR vermelho").closest("button") as HTMLElement;
  expect(within(red).getByText("mudanças pedidas")).toBeTruthy();
  expect(within(red).queryByText(/aprov\./)).toBeNull();
});

test("precisa de mim narrows the board to overdue reviews and my stalled PRs, and only shows up when something is stuck", async () => {
  const lists = {
    ...board,
    review_requested: { total: 2, items: [pr(1, "Pedido novo"), pr(6, "Pedido antigo", { created_at: hoursAgo(80) })] },
    my_issues: empty,
    assigned: { total: 1, items: [issue(2, "Atribuída a mim")] },
  };
  await mountGithub(lists, checks);
  const chip = screen.getByRole("button", { name: "precisa de mim · 3" });
  expect(chip.getAttribute("aria-pressed")).toBe("false");
  fireEvent.click(chip);
  expect(chip.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("Pedido antigo")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: "PRs que eu abri" })).getByText("Meu PR vermelho")).toBeTruthy();
  expect(screen.getByText("PR de terceiros")).toBeTruthy();
  expect(screen.queryByText("Pedido novo")).toBeNull();
  expect(screen.queryByText("Meu PR verde")).toBeNull();
  expect(screen.queryByText("Atribuída a mim")).toBeNull();
  fireEvent.click(chip);
  expect(screen.getByText("Pedido novo")).toBeTruthy();
});

test("without anything stuck there is no precisa de mim button", async () => {
  await mountGithub(
    { ...board, others_prs: empty, my_prs: { total: 1, items: [pr(3, "Meu PR verde")] } },
    [{ repo: "acme/atlas", number: 3, status: "success" }],
  );
  expect(screen.queryByRole("button", { name: /precisa de mim/ })).toBeNull();
});

test("clicking a PR opens its view over the window; espiar does the same and ← closes it", async () => {
  responses.github_pr_detail = () => Promise.resolve({ body: "Detalhes do cofre", head_branch: "fix/cofre", base_branch: "main", changed_files: 2, jobs: [], reviewers: [] });
  await mountGithub();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "espiar Revisar o cofre" }));
  });
  for (let i = 0; i < 3; i++) await act(async () => {});
  const view = screen.getByRole("dialog", { name: "PR acme/atlas#1" });
  expect(within(view).getByText("Detalhes do cofre")).toBeTruthy();
  expect(calls.find((c) => c.cmd === "github_pr_detail")?.args).toEqual({ repo: "acme/atlas", number: 1 });
  fireEvent.click(within(view).getByRole("button", { name: "voltar à lista" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  calls = [];
  await act(async () => {
    fireEvent.click(within(screen.getByRole("region", { name: "PRs que eu abri" })).getByText("Meu PR vermelho"));
  });
  expect(screen.getByRole("dialog", { name: "PR acme/atlas#4" })).toBeTruthy();
  expect(calls.some((c) => c.cmd === "open_link")).toBe(false);
});

test("an issue row still opens the browser; only PRs and MRs get the view", async () => {
  await mountGithub({ ...board, my_issues: { total: 1, items: [issue(9, "Issue do cofre")] } });
  await act(async () => {
    fireEvent.click(screen.getByRole("tab", { name: "issues" }));
  });
  await act(async () => {
    fireEvent.click(screen.getByText("Issue do cofre"));
  });
  expect(calls.find((c) => c.cmd === "open_link")?.args).toEqual({ url: "https://github.com/acme/atlas/issues/9" });
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("GitLab MRs open the same view, read from GitLab and without request-changes", async () => {
  responses.gitlab_status = () => Promise.resolve({ connected: true, username: "voce", base_url: "https://gitlab.com" });
  responses.gitlab_lists = () => Promise.resolve(board);
  responses.gitlab_mr_detail = () => Promise.resolve({ body: "MR do cofre", head_branch: "fix/cofre", base_branch: "main", changed_files: 1, jobs: [{ name: "lint", state: "success", url: "", stage: "test", seconds: 42, label: "" }], reviewers: [{ login: "bia", state: "approved" }] });
  render(<GitlabTab onError={() => {}} />);
  for (let i = 0; i < 6; i++) await act(async () => {});
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "espiar Revisar o cofre" }));
  });
  for (let i = 0; i < 3; i++) await act(async () => {});
  const view = screen.getByRole("dialog", { name: "MR acme/atlas#1" });
  expect(calls.find((c) => c.cmd === "gitlab_mr_detail")?.args).toEqual({ project: "acme/atlas", iid: 1 });
  expect(calls.some((c) => c.cmd.startsWith("github_"))).toBe(false);
  fireEvent.click(within(view).getByRole("tab", { name: /Revisores/ }));
  expect(within(view).queryByRole("button", { name: "pedir mudanças" })).toBeNull();
  expect(within(view).getByRole("button", { name: "aprovar" })).toBeTruthy();
});

test("the grid is the default; the choice is kept and Lista goes back to rows", async () => {
  const rich = pr(4, "Meu PR vermelho", { snippet: "Troca o cache de checks por uma versão incremental.", labels: ["performance", "forge"] });
  await mountGithub({ ...board, my_prs: { total: 1, items: [rich] } });
  expect(screen.getByText("Troca o cache de checks por uma versão incremental.")).toBeTruthy();
  expect(screen.getByText("performance")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Lista" }));
  expect(screen.queryByText("performance")).toBeNull();
  expect(localStorage.getItem("canto.forge.layout")).toBe("list");
  fireEvent.click(screen.getByRole("button", { name: "Grade" }));
  expect(localStorage.getItem("canto.forge.layout")).toBe("grid");
});

test("a card's top band spells the state out and the radar counts what needs me", async () => {
  await mountGithub();
  const card = within(screen.getByRole("region", { name: "PRs que eu abri" })).getByText("Meu PR vermelho").closest("button") as HTMLElement;
  expect(within(card).getByRole("img", { name: "CI falhou" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: /\d+ de \d+ pedem você/ })).toBeTruthy();
});

test("the queue shows one PR at a time and J and K move through it", async () => {
  await mountGithub();
  fireEvent.click(screen.getByRole("button", { name: "Fila" }));
  const q = screen.getByRole("region", { name: "Fila" });
  expect(within(q).getByText(/^1 de \d+$/)).toBeTruthy();
  expect(within(q).getByText("Meu PR vermelho")).toBeTruthy();
  fireEvent.keyDown(document, { key: "j" });
  expect(within(q).getByText(/^2 de \d+$/)).toBeTruthy();
  fireEvent.keyDown(document, { key: "k" });
  expect(within(q).getByText(/^1 de \d+$/)).toBeTruthy();
});

test("/ searches the loaded items and Enter opens the peek; Ctrl+K is left to the global search", async () => {
  await mountGithub();
  fireEvent.keyDown(document, { key: "k", ctrlKey: true });
  expect(screen.queryByRole("dialog", { name: "Buscar PR, MR ou issue" })).toBeNull();
  fireEvent.keyDown(document, { key: "/" });
  const box = screen.getByRole("dialog", { name: "Buscar PR, MR ou issue" });
  fireEvent.change(within(box).getByLabelText("Buscar PR, MR ou issue"), { target: { value: "cofre" } });
  expect(within(box).getByText("Revisar o cofre")).toBeTruthy();
  expect(within(box).queryByText("Meu PR verde")).toBeNull();
  fireEvent.keyDown(within(box).getByLabelText("Buscar PR, MR ou issue"), { key: "Enter" });
  expect(screen.queryByRole("dialog", { name: "Buscar PR, MR ou issue" })).toBeNull();
});

test("the jump search finds a PR with accents typed without them", async () => {
  await mountGithub({ ...board, review_requested: { total: 1, items: [pr(1, "Correção da migração de sessões")] } });
  fireEvent.keyDown(document, { key: "/" });
  const box = screen.getByRole("dialog", { name: "Buscar PR, MR ou issue" });
  fireEvent.change(within(box).getByLabelText("Buscar PR, MR ou issue"), { target: { value: "migracao" } });
  expect(within(box).queryByText("Correção da migração de sessões") !== null).toBe(true);
});

test("the single attention block names my failing PR and hides the PR next step on the issues sub-tab", async () => {
  await mountGithub();
  expect(screen.getByText("Comece por aqui")).toBeTruthy();
  const card = screen.getByText("seu PR não consegue avançar").closest(".rounded-lg") as HTMLElement;
  expect(within(card).getByText("Meu PR vermelho")).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "issues" }));
  expect(screen.queryByText("seu PR não consegue avançar")).toBeNull();
});

test("a failing PR gets the red urgency stripe and its icon ring says why", async () => {
  await mountGithub();
  const row = within(screen.getByRole("region", { name: "PRs que eu abri" })).getByText("Meu PR vermelho").closest("li") as HTMLElement;
  expect(row.querySelector("span.w-0\\.5.bg-danger")).toBeTruthy();
  expect(within(row).getByRole("img", { name: "PR" }).className).toContain("text-danger");
});

test("the author's real picture replaces nothing but sits beside @login once Rust embeds it", async () => {
  const url = "https://avatars.githubusercontent.com/u/1?v=4";
  const photo = "data:image/png;base64,iVBORw0KGgo=";
  responses.repo_avatars = () => Promise.resolve({ [url]: photo });
  await mountGithub({ ...board, review_requested: { total: 1, items: [pr(1, "Revisar o cofre", { author_avatar: url })] } });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 200));
  });
  const row = screen.getByText("Revisar o cofre").closest("li") as HTMLElement;
  expect(within(row).getByText("@ana")).toBeTruthy();
  expect(row.querySelector(`img[src="${photo}"]`)).toBeTruthy();
});

test("a pinned PR leads the board in its own section and leaves its original one; unpinning puts it back", async () => {
  await mountGithub();
  expect(regions()).not.toContain("Fixados");
  fireEvent.click(screen.getByRole("button", { name: "fixar Meu PR verde no topo" }));
  expect(regions()[0]).toBe("Fixados");
  const pinned = screen.getByRole("region", { name: "Fixados" });
  expect(within(pinned).getByText("Meu PR verde")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: /PRs que eu abri/ })).queryByText("Meu PR verde") === null).toBe(true);
  expect(JSON.parse(localStorage.getItem("canto.forge.prPins") ?? "[]")).toEqual(["https://github.com/acme/atlas/pull/3"]);
  fireEvent.click(within(pinned).getByRole("button", { name: "desafixar Meu PR verde" }));
  expect(regions()).not.toContain("Fixados");
  expect(within(screen.getByRole("region", { name: /PRs que eu abri/ })).getByText("Meu PR verde")).toBeTruthy();
});

test("while a tile narrows the board the pinned section steps aside and every PR stays in its own section", async () => {
  localStorage.setItem("canto.forge.prPins", JSON.stringify(["https://github.com/acme/atlas/pull/3"]));
  await mountGithub();
  expect(regions()[0]).toBe("Fixados");
  fireEvent.click(screen.getByRole("button", { name: /meus PRs/ }));
  expect(regions()).not.toContain("Fixados");
  expect(within(screen.getByRole("region", { name: /PRs que eu abri/ })).getByText("Meu PR verde")).toBeTruthy();
});

test("a section folds on click, not on hover, and stays folded on the next visit", async () => {
  await mountGithub();
  const mine = () => screen.getByRole("region", { name: "PRs que eu abri" });
  const head = () => within(mine()).getByRole("button", { name: /PRs que eu abri/ });
  fireEvent.pointerEnter(head());
  fireEvent.mouseOver(head());
  expect(head().getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(head());
  expect(head().getAttribute("aria-expanded")).toBe("false");
  expect(localStorage.getItem("canto.forge.closedSections")).toBe('["github:my_prs"]');
  cleanup();
  await mountGithub();
  expect(head().getAttribute("aria-expanded")).toBe("false");
});

test("the attention block is one flat block with no separate summary fold or filter sheet", async () => {
  await mountGithub();
  expect(screen.queryByRole("button", { name: /^resumo/ })).toBeNull();
  expect(screen.queryByRole("button", { name: /^Filtros/ })).toBeNull();
  expect(screen.getByRole("heading", { name: "Quem precisa de mim" })).toBeTruthy();
  await press(/revisões/);
  expect(regions()).toEqual(["Revisão pedida a mim"]);
  expect(screen.getByText("Comece por aqui")).toBeTruthy();
});

test("the layout switch and filters are inline SVG buttons with pressed state", async () => {
  await mountGithub();
  const group = screen.getByRole("group", { name: "modo de exibição" });
  expect(within(group).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Lista", "Grade", "Fila"]);
  for (const b of within(group).getAllByRole("button")) expect(b.querySelector("svg")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Grade" }).getAttribute("aria-pressed")).toBe("true");
});


test("the redesigned toolbar has inline filters, no filter sheet, and renders no textual glyph icons", async () => {
  await mountGithub();
  expect(screen.queryByRole("button", { name: /^Filtros/ })).toBeNull();
  expect(screen.getByRole("group", { name: "Tipo" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "ocultar rascunhos" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Comentários/ })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: /pedem você/ })).toBeTruthy();
  expect(document.body.textContent).not.toMatch(/[⛉☰▦⇶★☆✓✗●ⓘ⚠↗←▾▸]/);
});

test("search submits on Enter through the search form and keeps the previous filter on failure", async () => {
  await mountGithub();
  const input = screen.getByLabelText("Filtrar issues e PRs");
  fireEvent.focus(input);
  expect(screen.getByText("Enter para buscar")).toBeTruthy();
  fireEvent.change(input, { target: { value: "repo:acme/atlas" } });
  responses.github_lists = () => Promise.reject("github: limite de requisições");
  await act(async () => {
    fireEvent.submit(screen.getByRole("search"));
  });
  expect(calls.filter((c) => c.cmd === "github_lists").at(-1)?.args).toMatchObject({
    filter: { text: "repo:acme/atlas", kind: "all", sort: "updated", order: "desc" },
    force: false,
  });
  expect(screen.getByRole("alert").textContent).toContain("limite de requisições");
});

test("a PR row's ⋯ menu merges after asking, marks as draft at once and opens the browser", async () => {
  responses.github_pr_meta = () => Promise.resolve({ title: "x", state: "open", draft: false, conflict: false, merge_methods: ["squash", "merge"], labels: [], assignees: [], reactions: [] });
  await mountGithub();
  const menu = () => screen.getByRole("button", { name: "ações rápidas de Meu PR verde" });
  fireEvent.click(menu());
  const items = screen.getAllByRole("menuitem").map((i) => i.textContent);
  expect(items.some((x) => x?.includes("GitHub"))).toBe(true);
  expect(items).toContain("virar rascunho");
  fireEvent.click(screen.getByRole("menuitem", { name: "virar rascunho" }));
  await act(async () => {});
  expect(calls.find((c) => c.cmd === "github_pr_act")?.args).toEqual({ repo: "acme/atlas", number: 3, action: { kind: "draft", on: true } });
  calls = [];
  fireEvent.click(screen.getByRole("status")); // dismiss the result
  fireEvent.click(menu());
  fireEvent.click(screen.getByRole("menuitem", { name: "mesclar" }));
  await act(async () => {});
  expect(calls.some((c) => c.cmd === "github_pr_act")).toBe(false); // asks first
  expect(document.activeElement?.textContent).toBe("confirmar mesclagem"); // focus follows the step
  fireEvent.click(screen.getByRole("button", { name: "confirmar mesclagem" }));
  await act(async () => {});
  expect(calls.find((c) => c.cmd === "github_pr_act")?.args).toEqual({ repo: "acme/atlas", number: 3, action: { kind: "merge", method: "squash" } });
});

test("the ⋯ menu asks before joining a merge queue: once in, the PR merges by itself", async () => {
  responses.github_pr_meta = () => Promise.resolve({ title: "x", state: "open", draft: false, conflict: false, queueable: true, queue: null, merge_methods: ["squash"], labels: [], assignees: [], reactions: [] });
  await mountGithub();
  fireEvent.click(screen.getByRole("button", { name: "ações rápidas de Meu PR verde" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "mesclar" }));
  await act(async () => {});
  expect(calls.some((c) => c.cmd === "github_pr_act")).toBe(false);
  expect(screen.getByRole("group", { name: /fila de merge/ })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "confirmar entrada" }));
  await act(async () => {});
  expect(calls.find((c) => c.cmd === "github_pr_act")?.args).toEqual({ repo: "acme/atlas", number: 3, action: { kind: "enqueue" } });
});
