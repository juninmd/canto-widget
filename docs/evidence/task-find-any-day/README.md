# Tarefa de qualquer dia pelo vínculo da nota e pelo Ctrl+K — evidência visual

Dados 100% fictícios dos fixtures `scripts/media/data-vault.ts` (`Ideias para o onboarding`, `Retro da sprint 42`,
`Enviar relatório semanal`, `Revisar o PR do filtro de relatórios` etc.) mais uma tarefa fictícia adiada para
**18/12/2026**: `Renovar o certificado SSL`, com horário `11:00`, prioridade alta, 30 min de estimativa e duas
subtarefas. Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene`, com relógio congelado em
`2026-10-09T10:52` (`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: clicar no vínculo **Renovar o certificado SSL** da nota só troca para a aba
  Tarefas, que fica vazia no dia 09/10; a tarefa adiada para dezembro não aparece e nada fica expandido.
- `after.png` — a branch: o mesmo clique abre o **Planejador** já em 18/12/2026 com os detalhes da tarefa expandidos
  (`lembrar às 11:00 AM`, `alta`, `30 min`, `1/2 subtarefas`).
- `before-busca.png` — `main`: no `Ctrl+K`, buscar `certificado` responde `nada encontrado`; a tarefa adiada para
  dezembro não entra na janela de uma semana da busca global.
- `after-busca.png` — a branch: a mesma busca mostra **TAREFAS DE OUTROS DIAS →** com a linha
  `Renovar o certificado SSL` realçada.
- `after-busca-aberta.png` — a branch: clicar nessa linha abre o Planejador em 18/12/2026 com os mesmos detalhes
  expandidos.

As capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/taskfindjump.media.ts`:

```bash
# no main, antes da mudança (com o mesmo spec e o helper de vault copiados para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/taskfindjump.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/taskfindjump.media.ts
cp docs/evidence/task-find-any-day/after.png docs/prints/app/233-tarefa-qualquer-dia.png
```

O `after.png` também está em `docs/prints/app/233-tarefa-qualquer-dia.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: o vínculo abre Tarefas vazias no dia 09/10, sem a tarefa de dezembro](before.png) | ![Depois: o vínculo abre o Planejador em 18/12 com os detalhes da tarefa](after.png) |

| Busca global antes | Busca global depois |
|---|---|
| ![Antes: Ctrl+K com certificado responde nada encontrado](before-busca.png) | ![Depois: Ctrl+K mostra a tarefa de dezembro em tarefas de outros dias](after-busca.png) |

| Tarefa aberta pela busca |
|---|
| ![Depois: clicar na linha abre o Planejador em 18/12 com os detalhes expandidos](after-busca-aberta.png) |

Os testes Rust do mesmo PR (`task::find`) cobrem o comando real que o Playwright mocka: id exato primeiro, título
ignorando acentos e maiúsculas, vazio, teto de resultados, tarefas concluídas, tarefas pausadas ocultas e instâncias
de série recorrente. Os testes de UI e e2e cobrem o `resolveNoteLink`, o `useGlobalSearch` e o caminho até o
Planejador com os detalhes expandidos.
