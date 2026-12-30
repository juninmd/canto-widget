# Item exato do Ctrl+K em contatos, Gmail, rotinas, leituras, Drive e avisos — evidência visual

Dados 100% fictícios dos fixtures `scripts/media/data-ops.ts` (`Álvaro Teixeira`, `Banco Aurora`,
`Fatura de outubro fechada: R$ 1.284,90`, `Marina Lopes`, `Equipe Vértice`) e `scripts/media/data-routines.ts`
(`Começar o dia`, `Encerrar o expediente`). Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene`,
com relógio congelado em `2026-10-09T10:06` (`America/Sao_Paulo`, `pt-BR`).

- `before.png` — `main` sem a mudança: `Ctrl+K` → `Álvaro` → `Enter` abre Contatos com a busca preenchida, mas o
  card do contato continua recolhido (sem e-mail, cargo ou empresa).
- `after.png` — a branch: o mesmo caminho abre Contatos com o card de **Álvaro Teixeira** expandido, mostrando
  `alvaro@example.com`, `Gerente de contas · Banco Aurora` e as ações de escrever, copiar e abrir no Google Contatos.
- `before-gmail.png` — `main`: `Ctrl+K` → `fatura` → `Enter` abre o Gmail com a busca preenchida, mas nenhuma
  mensagem fica selecionada e o Gmail não tem ação em lote.
- `after-gmail.png` — a branch: a mesma busca abre o Gmail com **Fatura de outubro fechada: R$ 1.284,90** selecionada
  (avatar com marca de seleção, linha destacada e a barra `1 selecionado` com todos, marcar como lido, arquivar e
  lixeira).

As capturas usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/ctrlkexact.media.ts`:

```bash
# no main, antes da mudança (com o mesmo spec copiado para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/ctrlkexact.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/ctrlkexact.media.ts
cp docs/evidence/ctrlk-exact-items/after.png docs/prints/app/234-busca-item-exato.png
```

O `after.png` também está em `docs/prints/app/234-busca-item-exato.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: Contatos filtrado por Álvaro, com o card recolhido](before.png) | ![Depois: card de Álvaro Teixeira expandido com e-mail, cargo e empresa](after.png) |

| Gmail antes | Gmail depois |
|---|---|
| ![Antes: Gmail com a busca fatura, nenhuma mensagem selecionada](before-gmail.png) | ![Depois: mensagem Fatura de outubro selecionada com a barra de ações em lote](after-gmail.png) |

Os testes de UI e e2e do mesmo PR cobrem o mesmo caminho para as seis fontes: contatos expandem o card exato, Gmail
seleciona a mensagem e volta para a busca da entrada, rotinas abrem o card certo, leituras e Drive destacam o item
exato (limpando filtros que o esconderiam) e avisos focam o card escolhido no painel.
