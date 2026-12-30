# Modo privacidade no app inteiro — evidência visual

Dados 100% fictícios dos fixtures `scripts/media/data-vault.ts` (`Revisar o PR do filtro de relatórios`,
`Responder o time sobre a estimativa da migração`, `Ideias para o onboarding`, tags `#produto`, `#ux`, `#time`,
`#dev`, `#pessoal`), `scripts/media/data-agenda.ts` (`Planejamento da sprint`, `Café com fornecedor`, `Sala Orion`,
`Home office`) e `scripts/media/data-forge.ts` (`acme/atlas`). Nenhum cofre real é aberto; todo o IPC é mockado pelo
`fullScene`, com relógio congelado em `2026-10-09T10:06` (`America/Sao_Paulo`, `pt-BR`). A pílula usa um snapshot
fictício próprio (`Planejamento da sprint`, `em 1 min`).

- `before.png` — `main` com `Alt+P` ligado: o Resumo do dia continua mostrando em texto claro o título e o local das
  reuniões (`Planejamento da sprint`, `Sala Orion`, `Café com fornecedor`, `Recepção`).
- `after.png` — a branch com `Alt+P` ligado: os mesmos títulos e locais ficam borrados, enquanto o horário, a contagem
  de convidados, os números do resumo, o botão **entrar** e **copiar resumo** continuam nítidos.
- `before-agenda.png` — `main` com `Alt+P` ligado: a Agenda mostra em texto claro o compromisso atual, o local, o aviso
  de conflito com o outro evento, o chip de dia inteiro e o card da linha do dia.
- `after-agenda.png` — a branch: títulos de eventos, local, conflito, chip de dia inteiro e título do card ficam
  borrados; horas, contagem de convidados, selos (`agora`, `você aceitou`, `conflito`), cronômetro e botões seguem
  nítidos, e o aviso de conflito não tem mais tooltip com o nome do outro evento.
- `before-notes.png` — `main` com `Alt+P` ligado: os cards já ficam borrados, mas os chips de tags do censo ainda
  mostram `#dev`, `#pessoal`, `#produto`, `#time` e `#ux` em texto claro (com a contagem).
- `after-notes.png` — a branch: só o nome das tags fica borrado, mantendo `todas 4` e as contagens dos chips nítidas;
  os chips deixam de expor o nome da tag em `title`/`aria-label` e os anúncios de fixar/exportar somem.
- `before-strip.png` — `main` com privacidade ligada: a pílula mostra o título da reunião em texto claro (`Planejamento
  da sprint`) com `em 1 min` e **Entrar**.
- `after-strip.png` — a branch: o título fica borrado e o tempo, o indicador e **Entrar** continuam nítidos.

As capturas do app usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160; a pílula é a mesma janela em
420×220 recortada em `[data-pill-view]` (PNG 612×68), geradas por `scripts/media/privacymode.media.ts`:

```bash
# no main, antes da mudança (com o mesmo spec copiado para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/privacymode.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/privacymode.media.ts
cp docs/evidence/privacy-full-app/after.png docs/prints/app/235-privacidade-todo-app.png
```

O `after.png` também está em `docs/prints/app/235-privacidade-todo-app.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: Home com títulos e locais de reunião em texto claro mesmo com privacidade ligada](before.png) | ![Depois: Home com títulos e locais borrados e horários e números nítidos](after.png) |

| Agenda antes | Agenda depois |
|---|---|
| ![Antes: Agenda com título, local, conflito, dia inteiro e card em texto claro](before-agenda.png) | ![Depois: Agenda com textos privados borrados e horas, selos e botões nítidos](after-agenda.png) |

| Notas antes | Notas depois |
|---|---|
| ![Antes: chips de tags do censo mostram os nomes das tags mesmo com privacidade ligada](before-notes.png) | ![Depois: nomes das tags borrados e contagens nítidas](after-notes.png) |

| Pílula antes | Pílula depois |
|---|---|
| ![Antes: pílula mostra o nome da reunião em texto claro](before-strip.png) | ![Depois: nome da reunião borrado, tempo e Entrar nítidos](after-strip.png) |

Os testes de UI cobrem o mesmo contrato: Home, Agenda, Notas e pílula borram os títulos privados mantendo tempos,
números, ações e clima nítidos, removem `title`/`aria-label` que revelariam o texto borrado e suprimem anúncios com
título da nota e caminho de exportação.
