# Trocar a senha mestra não tranca mais o cofre quando um arquivo fica preso — evidência real

Dados 100% fictícios (`senha-antiga-forte` → `senha-nova-forte`, tarefas `Organizar as notas da semana` e
`Conferir senha do cofre`). Nenhum cofre real é aberto: o app roda com `HOME`/`XDG_*` descartáveis e o identificador
`com.junin.canto.homolog`.

As duas capturas são do **app Tauri de verdade** em Linux headless (`Xvfb` + `openbox` + `WebKitWebDriver` com
`TAURI_WEBVIEW_AUTOMATION=true`), dirigido pela UI real: cria o cofre com duas tarefas, deixa uma pasta
`drive.json.next` no lugar do arquivo preparado (equivalente a um antivírus ou pasta sincronizada segurando o arquivo),
troca a senha mestra em Ajustes → Cofre → Segurança (o aviso diz que falta destrancar para terminar), tranca pelo
botão **trancar** e tenta abrir com a senha nova correta `senha-nova-forte`.

- `before.png` — `main`: depois da troca, trancar e digitar a senha nova correta mostra o erro vermelho
  **“erro de arquivo: Is a directory (os error 21)”** e o cofre continua trancado; as tarefas ficam inacessíveis.
- `after.png` — a branch: o mesmo cofre abre com a senha nova correta e mostra as duas tarefas; a cópia presa em
  `drive.json.next` é apenas registrada e continua sendo tentada nos próximos destrancares.

## Como reproduzir

```bash
# binário homolog (funciona nos dois lados: no main para o before.png e na branch para o after.png)
PATH="$HOME/.cargo/bin:$PATH" CARGO_BUILD_JOBS=4 bun run tauri build --debug --no-bundle \
  --config '{"identifier":"com.junin.canto.homolog"}'

# sessão real headless (o script de captura usa HOME e XDG descartáveis, nunca o cofre real)
Xvfb :94 -screen 0 1280x800x24 &
openbox &
TAURI_WEBVIEW_AUTOMATION=true WebKitWebDriver --port=4459 &
```

O passo a passo da sessão WebDriver: cria o cofre com `senha-antiga-forte` via IPC, adiciona as duas tarefas, cria a
pasta `drive.json.next` na pasta de dados do cofre homolog, troca a senha pela tela de Segurança, tranca pelo botão da
barra, digita `senha-nova-forte` na tela de desbloqueio e tira a foto da janela (420×580) pelo próprio WebDriver.

Os testes Rust de regressão no mesmo PR cobrem os três caminhos:

```bash
cd src-tauri
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- password::tests
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- unlock::passwordless::tests
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- vault_tests
```

`a_leftover_that_cannot_be_settled_does_not_block_the_next_unlock`, `a_staged_copy_whose_swap_fails_is_reported_and_retried_on_a_later_unlock`
e `a_stuck_staged_copy_does_not_lock_a_passwordless_vault` falham no `main` (o destranque com a senha nova recebe o erro
do arquivo preso antes de instalar a sessão) e passam na branch.

| Antes (`main`) | Depois (branch) |
|---|---|
| ![Antes: senha nova correta recusada com erro de arquivo e cofre trancado](before.png) | ![Depois: senha nova correta abre o cofre e mostra as tarefas](after.png) |
