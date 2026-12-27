import { expect, test } from "@playwright/test";
import { agentsAt } from "./agentsFixture";
import { calls, goTab, mockTauri } from "./mock";

test("the Agentes tab links an account and shows how much of each plan is used", async ({ page }) => {
  const view = agentsAt(new Date());
  await mockTauri(page, { hiddenTabs: [], knownTabs: ["agents"], fixed: { agents_list: { accounts: [], sessions: [] }, agents_add: view, harness_list: [] } });
  await page.goto("/");
  await goTab(page, "Agentes");
  await page.getByRole("button", { name: "Adicionar conta" }).click();
  await page.getByLabel("Ferramenta").selectOption("codex");
  await page.getByLabel("Nome da conta").fill("trabalho");
  await page.getByLabel("Pasta da conta").fill("~/.codex-trabalho");
  await page.getByRole("button", { name: "Adicionar", exact: true }).click();
  await expect(page.getByText("6 contas ligadas")).toBeVisible();
  const add = (await calls(page)).find((c) => c.cmd === "agents_add");
  expect(add?.args).toEqual({ tool: "codex", draft: { name: "trabalho", folder: "~/.codex-trabalho", url: "", key: "" } });
  await expect(page.getByRole("meter", { name: "Orçamento" })).toHaveAttribute("aria-valuenow", "57");
  await expect(page.getByText("espera você", { exact: true })).toBeVisible();
});
