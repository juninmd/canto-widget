# Reconectar o Google quando o token expira ou é revogado — evidência visual

Dados 100% fictícios dos fixtures `scripts/media/data-ops.ts` (`ana@example.com`, `Ana Exemplo`,
`Marina Lopes`, `Banco Aurora`) e `scripts/media/data-agenda.ts` (`Planejamento da sprint`, `Sala Orion`).
Nenhum cofre real é aberto; todo o IPC é mockado pelo `fullScene`, com relógio congelado em `2026-10-09T10:06`
(`America/Sao_Paulo`, `pt-BR`). Nos dois cenários o comando do Google rejeita com o erro cru que o token endpoint
devolvia antes da correção: `token endpoint respondeu 400: {"error":"invalid_grant"}`. Os testes Rust do mesmo PR
provam que o Rust agora devolve a mensagem de reconexão em pt-BR e inglês, sem ecoar credenciais e limitada a 200
caracteres.

- `before.png` — `main`: o Gmail mostra o banner vermelho com `token endpoint respondeu 400:
  {"error":"invalid_grant"}` e só o botão **tentar de novo**; não há como reconectar ali.
- `after.png` — a branch: o mesmo erro vira o cartão **Falta uma permissão** com o botão **Reconectar Google**,
  que refaz o login com todos os escopos.
- `before-agenda.png` — `main`: a Agenda mostra o mesmo erro cru no banner vermelho sobre os eventos e tarefas.
- `after-agenda.png` — a branch: a Agenda troca o banner pelo mesmo cartão **Reconectar Google**, mantendo os
  controles do dia e a bandeja de tarefas.

As capturas do app usam viewport 420×580 com `deviceScaleFactor: 2` → PNGs 840×1160, geradas por
`scripts/media/googleconnect.media.ts`:

```bash
# no main, antes da mudança (com o mesmo spec copiado para o checkout do main):
CANTO_MEDIA_PORT=1499 CANTO_SHOT=before bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/googleconnect.media.ts

# na branch:
CANTO_MEDIA_PORT=1496 CANTO_SHOT=after bunx playwright test \
  --config scripts/media/playwright.config.ts scripts/media/googleconnect.media.ts
cp docs/evidence/google-reconnect/after.png docs/prints/app/237-google-reconectar.png
```

O `after.png` também está em `docs/prints/app/237-google-reconectar.png` e no `README.md`.

| Antes | Depois |
|---|---|
| ![Antes: Gmail com banner vermelho de invalid_grant e só tentar de novo](before.png) | ![Depois: Gmail com o cartão Falta uma permissão e o botão Reconectar Google](after.png) |

| Agenda antes | Agenda depois |
|---|---|
| ![Antes: Agenda com banner vermelho de invalid_grant sobre os eventos](before-agenda.png) | ![Depois: Agenda com o cartão Falta uma permissão e o botão Reconectar Google](after-agenda.png) |

Os testes de UI e Rust cobrem o mesmo contrato: `googleGate` reconhece o erro cru de grant revogado, `token_refusal`
e `google::api::refusal` devolvem a mesma mensagem de reconexão em pt-BR/inglês sem credenciais, `calendar::page`
passa pelo tratamento compartilhado e a Agenda mostra o cartão de reconexão em vez do banner enquanto uma queda
genérica (`Google fora do ar`) continua no banner com **tentar de novo**.
