# Parar uma repetição libera a tarefa para adiar e mover — evidência real

Dados 100% fictícios: tarefa `Enviar relatório semanal` (criada repetindo todos os dias e depois trocada para
"não repete" pela própria tela de detalhes) e tarefa `Revisar o PR do filtro de relatórios`. Nenhum cofre real é aberto:
o app roda com `HOME`/`XDG_*` descartáveis e o identificador `com.junin.canto.homolog`.

As duas capturas são do **app Tauri de verdade** em Linux headless (`Xvfb` + `openbox` + `WebKitWebDriver` com
`TAURI_WEBVIEW_AUTOMATION=true`), dirigido pela UI real: cria o cofre com `senha-forte-teste`, adiciona as duas tarefas
de hoje pelo IPC e deixa a primeira repetindo todos os dias; abre os detalhes da tarefa, troca a repetição para
**não repete** no controle real e clica em **adiar +1 dia**.

- `before.png` — `main`: o clique em **adiar +1 dia** mostra o aviso vermelho
  **“tarefas de série recorrente não podem ser movidas de dia”** e a tarefa continua presa no dia de hoje, com os
  botões de adiar ainda à vista.
- `after.png` — a branch: a mesma troca para **não repete** limpa a série guardada no cofre; o clique em **adiar +1 dia**
  move a tarefa para amanhã e mostra o aviso **`tarefa "Enviar relatório semanal" adiada para amanhã`** com **desfazer**.

## Como reproduzir

```bash
# binário homolog (funciona nos dois lados: no main para o before.png e na branch para o after.png)
PATH="$HOME/.cargo/bin:$PATH" CARGO_BUILD_JOBS=4 bun run tauri build --debug --no-bundle \
  --config '{"identifier":"com.junin.canto.homolog"}'

# sessão real headless (HOME e XDG descartáveis, nunca o cofre real)
Xvfb :95 -screen 0 1280x800x24 &
openbox &
TAURI_WEBVIEW_AUTOMATION=true WebKitWebDriver --port=4460 &
```

O passo a passo da sessão WebDriver: cria o cofre via IPC, adiciona `Enviar relatório semanal` e
`Revisar o PR do filtro de relatórios` para hoje, chama `task_set_schedule` com `repetir: diaria` na primeira, recarrega
a janela, abre os detalhes da tarefa, seleciona **não repete** no controle de repetição (dispara `task_set_schedule` e
`task_set_extended_repeat` reais), clica no botão **adiar +1 dia** e tira a foto da janela (420×580) pelo WebDriver.

Os testes Rust de regressão no mesmo PR cobrem os três caminhos (`set_schedule`/`set_extended_repeat` limpam a série,
`edit::end` limpa a série do dia mantido, `planner::move_task`/`planner::carry_over` aceitam séries paradas e protegem
séries vivas, inclusive o merge sincronizado convergindo para a cópia sem série):

```bash
cd src-tauri
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- routine::schedule
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- routine::edit
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- planner::tests
```

`stopping_a_repeat_clears_the_series_and_lets_the_task_be_carried_over`,
`stopping_an_extended_repeat_clears_the_series_and_keeps_it_while_any_rule_remains`,
`stopping_a_repeat_on_an_instance_closes_the_series_and_lets_the_day_move`,
`ending_a_routine_clears_the_series_of_the_day_it_kept`,
`clearing_the_series_wins_the_merge_against_the_old_copy` e
`a_stopped_series_is_movable_and_carried_but_a_live_template_still_protects_its_instances` falham no `main` e passam
na branch.

| Antes (`main`) | Depois (branch) |
|---|---|
| ![Antes: aviso de erro ao adiar tarefa que parou de repetir](before.png) | ![Depois: tarefa adiada para amanhã com aviso e desfazer](after.png) |
