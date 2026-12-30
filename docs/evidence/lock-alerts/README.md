# Trancar o cofre não deixa avisos privados na tela — evidência visual

Dados 100% fictícios do fixture `scripts/media/data-alerts.ts` (`Revisão de arquitetura`, `Ana Exemplo`,
`Sala Orion`, `Pauta: 1. Decisão sobre a fila de eventos…` e os convidados de `roster`). Nenhum cofre real é aberto;
todo o IPC é mockado pelo `openScene`, com relógio congelado em `2026-10-09T13:59` (`America/Sao_Paulo`, `pt-BR`) e
`vault_status.unlocked = false`.

- `before.png` — `main` sem a mudança: com o cofre trancado, o pop-up de aviso continua na tela mostrando o cartão
  completo da reunião, com descrição, organizador, local e a lista de convidados.
- `after.png` — a branch: o mesmo cofre trancado e o mesmo payload cheio de detalhes privados; a janela de aviso não
  desenha nada, porque o aviso já foi apagado ao trancar e o portão de leitura do webview só aceita avisos sem dados
  privados.
- `after-slim.png` — a branch: uma reunião nova que toca com o cofre trancado ainda aparece, mas só com o cartão
  enxuto que o Rust envia para reuniões trancadas: contagem, horário, título, local e **entrar no Meet**, sem descrição,
  convidados, anexos nem organizador.

As capturas usam viewport 420 de largura com `deviceScaleFactor: 2` (PNG 840 de largura), geradas por
`scripts/media/lockalerts.media.ts`. O `after.png` fica sem cartão de propósito; o fundo escuro é só o pano de fundo
da janela transparente para a ausência ficar visível.

```bash
# no main, antes da mudança (com o mesmo spec copiado para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/lockalerts.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/lockalerts.media.ts
cp docs/evidence/lock-alerts/after-slim.png docs/prints/app/232-aviso-trancado.png
```

O `after-slim.png` também está em `docs/prints/app/232-aviso-trancado.png` e no `README.md`.

| Antes (`main`) | Depois (branch) |
|---|---|
| ![Antes: cartão confidencial da reunião continua sobre o cofre trancado](before.png) | ![Depois: nenhum cartão privado aparece com o cofre trancado](after.png) |

| Reunião nova com o cofre trancado (branch) |
|---|
| ![Depois: o aviso da reunião trancada mostra só horário, título e entrar no Meet](after-slim.png) |

Os testes Rust no mesmo PR cobrem o lado do IPC e dos processos de fundo, que o mock do Playwright não reproduz:
`alerts::lock::tests` (o `scrub` enxuga reuniões trancadas, a leitura trancada descarta cartões cheios e mantém os
enxutos, os três caminhos de trancar chamam o wipe), `alert_log_tests` (limpar o histórico e recusar entradas
trancadas), `alert_auto_close_tests` (cartões de fechamento automático apagados no trancar), `vault_tests` (o payload
do aviso sai da memória no `lock`), além dos testes de `window`, `do_not_disturb` e `fullscreen_guard` que garantem a
ordem do portão e a janela escondida.
