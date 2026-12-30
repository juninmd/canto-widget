# Visão de semana na Agenda — evidência visual

Dados 100% fictícios dos fixtures `scripts/media/data-agenda.ts` (`Revisão semanal`, `Reunião de produto`,
`Feira de tecnologia`, `Alinhamento com o cliente`, `Workshop de arquitetura`, `Planejamento da sprint`,
`Sala Orion`, `Sala Atlas`, `Centro de convenções`, `Auditório`) e `scripts/media/data-vault.ts` (tarefas do dia).
Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene`, com relógio congelado em `2026-10-09T10:06`
(`America/Sao_Paulo`, `pt-BR`). A janela usa viewport 720×580 com `deviceScaleFactor: 2` → PNGs 1440×1160 para que
os sete dias da semana caibam lado a lado; na largura padrão de 420 px a grade rola na horizontal.

- `before.png` — `main`: a Agenda só tem **Hoje | Reuniões** e mostra um dia por vez; não há como ver a semana inteira.
- `after.png` — a branch: a Agenda ganha **Hoje | Semana | Reuniões**; a grade mostra segunda 5 a domingo 11 de
  outubro, com os eventos em cada coluna, os chips de dia inteiro (`Feira de tecnologia`, `Home office`), horários,
  locais, marcas de Meet, contagem por dia, o dia 9 destacado com a linha vermelha de "agora" às 10:06 e a seta de
  navegação de semana com o rótulo `05 de out. – 11 de out.`.
- `after-privacidade.png` — a branch com `Alt+P`: títulos e locais da grade ficam borrados, enquanto horários,
  contagens, marcas de Meet e a linha de "agora" continuam nítidos; os `title`/`aria-label` dos chips não expõem o
  título borrado.

As capturas do app foram geradas por `scripts/media/agendaweek.media.ts`:

```bash
# no main, antes da mudança (com o mesmo spec copiado para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/agendaweek.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/agendaweek.media.ts
cp docs/evidence/agenda-week-view/after.png docs/prints/app/238-agenda-semana.png
```

O `after.png` também está em `docs/prints/app/238-agenda-semana.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: Agenda só com Hoje e Reuniões, mostrando um único dia](before.png) | ![Depois: Agenda com a aba Semana e os sete dias lado a lado, com eventos, chips de dia inteiro e a linha de agora](after.png) |

| Depois com modo privacidade |
|---|
| ![Depois: títulos e locais da semana borrados, horários e marcas de Meet nítidos](after-privacidade.png) |

Os testes de UI e e2e cobrem o mesmo contrato: `AgendaWeek` desenha sete colunas de segunda a domingo com cada evento
no seu dia, chip de dia inteiro primeiro, linha de "agora" só em hoje e privacidade borrando título/local sem vazar em
`title`/`aria-label`; a integração em `AgendaTab` confirma a janela `agenda_today` de segunda 00:00 a domingo 23:59:59,
não lê tarefas do dia na aba Semana, abre o dia ou o evento em Hoje no dia certo, anda a semana de sete em sete dias e
lembra a aba escolhida; o e2e repete o fluxo no navegador real com IPC mockado.
