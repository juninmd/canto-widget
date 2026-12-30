# Busca global que abre o item exato — evidência visual

Dados 100% fictícios (`Atualizar a documentação de onboarding`, `Ideias para o onboarding`, `Revisar o PR do filtro de
relatórios`, `Revisão da semana`, `Revisão de arquitetura`, `Contrato revisado` etc., dos fixtures `scripts/media/data-*.ts`).
Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene`, com relógio congelado em `2026-10-09T10:06`
(`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: o `Ctrl+K` com `onboarding` mostra resultados sem indicação de destino, sem realce
  no primeiro resultado e com a dica antiga.
- `after.png` — a branch, mesma busca: o primeiro resultado fica realçado, cada linha ganha `↵` de ação exata e a dica
  vira `↑↓ escolhe um resultado, Enter abre, Esc fecha`.
- `after-opened.png` — na branch, clicar em `Ideias para o onboarding` abre exatamente essa nota no editor, com título,
  checklist e tags.
- `after-sources.png` — na branch, `revis` mostra as fontes novas (Rotinas, Avisos e Gmail) junto de Tarefas, Agenda e
  Notas; cada linha aponta para o item certo.

As capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/globalsearchdeeplink.media.ts`:

```bash
# no main, antes da mudança:
CANTO_MEDIA_PORT=1493 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/globalsearchdeeplink.media.ts

# na branch:
CANTO_MEDIA_PORT=1492 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/globalsearchdeeplink.media.ts
```

O `after-sources.png` também está em `docs/prints/app/228-busca-global-fontes.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: resultados sem indicação de destino e sem realce](before.png) | ![Depois: primeiro resultado realçado, linhas com ação exata e dica nova](after.png) |

| Item aberto | Fontes novas |
|---|---|
| ![Depois: nota exata aberta no editor](after-opened.png) | ![Depois: rotinas, avisos e Gmail entre as fontes](after-sources.png) |
