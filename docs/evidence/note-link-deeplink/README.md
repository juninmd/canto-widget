# Vínculo de nota abre a tarefa ou evento exato — evidência visual

Dados 100% fictícios dos fixtures `scripts/media/data-vault.ts` e `scripts/media/data-agenda.ts`
(`Ideias para o onboarding`, `Retro da sprint 42`, `Enviar relatório semanal`, `Planejamento da sprint`,
`Revisar o PR do filtro de relatórios` etc.). Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene`,
com relógio congelado em `2026-10-09T10:06` (`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: clicar no vínculo **Enviar relatório semanal** da nota só troca para a aba
  Tarefas; a lista abre com a tarefa sem detalhes selecionados.
- `after.png` — a branch: o mesmo clique abre os detalhes exatos da tarefa vinculada em Tarefas (`lembrar às 04:30 PM`,
  `toda sexta`, `baixa`, `sem estimativa`, `sem lugar`).
- `after-evento.png` — a branch: clicar no vínculo **Planejamento da sprint** da nota **Retro da sprint 42** abre a
  Agenda com o evento exato expandido (pauta, endereço e convidados).

As capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/notelink.media.ts`:

```bash
# no main, antes da mudança (com o mesmo spec copiado para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/notelink.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/notelink.media.ts
cp docs/evidence/note-link-deeplink/after.png docs/prints/app/230-notas-vinculo-exato.png
```

O `after.png` também está em `docs/prints/app/230-notas-vinculo-exato.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: clicar no vínculo só abre Tarefas sem detalhes](before.png) | ![Depois: a tarefa vinculada abre com seus detalhes](after.png) |

| Vínculo de evento |
|---|
| ![Depois: o evento vinculado abre na Agenda com pauta e convidados](after-evento.png) |
