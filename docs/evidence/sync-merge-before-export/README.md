# Salvar sem apagar o cofre da outra máquina na pasta sincronizada — evidência real

Dados 100% fictícios: tarefa `Revisar contrato` (gravada pela "máquina B") e tarefa `Enviar relatório` (gravada pela
"máquina A"). Nenhum cofre real é aberto: o app roda com `HOME`/`XDG_*` descartáveis (um para cada máquina) e o
identificador `com.junin.canto.homolog`; a pasta compartilhada é `/tmp/opencode/sync-shared`.

As duas capturas são do **app Tauri de verdade** em Linux headless (`Xvfb` + `openbox` + `WebKitWebDriver` com
`TAURI_WEBVIEW_AUTOMATION=true`), dirigidas pela UI/commands reais. A pasta sincronizada é apontada pelo arquivo local
`sincronizacao.json` (o mesmo que o botão de escolher pasta grava); a máquina B cria o cofre com
`senha-forte-teste` e adiciona `Revisar contrato` pelo comando real `task_add`, que exporta o `canto.canto` para a
pasta. A máquina A cria o cofre e exporta a versão vazia; então o `canto.canto` da máquina B é colocado na pasta
enquanto A continua aberta (como se B tivesse salvado depois); A então adiciona `Enviar relatório` pelo `task_add` real,
recarrega a janela e a aba Tarefas é fotografada em 420×580.

- `before.png` — `main`: ao salvar `Enviar relatório`, a máquina A sobrescreve o `canto.canto` da pasta com o próprio
  cofre; `Revisar contrato`, que estava na pasta, some do cofre compartilhado e a tarefa da máquina B não aparece.
- `after.png` — a branch: antes de exportar, a máquina A mescla o cofre da pasta; a tela mostra `Revisar contrato` e
  `Enviar relatório`, e o `canto.canto` exportado já contém as duas tarefas.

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

O roteiro da sessão WebDriver (Python com `requests` sobre `/session`) abre duas vezes o binário, cada uma com
`HOME`/`XDG_*` próprios e `sincronizacao.json` apontando para a pasta: na fase B cria o cofre e chama `task_add`
`Revisar contrato`, copiando o `canto.canto` resultante; na fase A apaga a pasta, cria o cofre (que exporta a versão
vazia), coloca o `canto.canto` de B na pasta, chama `task_add` `Enviar relatório` e recarrega a janela. A captura é
`GET /session/<id>/screenshot` na aba Tarefas.

Os testes Rust de regressão no mesmo PR cobrem o mesmo caminho (`sync_export` e `sync`):

```bash
cd src-tauri
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- sync::
```

`concurrent_mutates_do_not_drop_a_write_or_corrupt_the_synced_hash`,
`saving_on_a_merges_the_other_machines_vault_before_overwriting_the_folder`,
`a_foreign_password_destination_refuses_export_and_keeps_the_remote_file`,
`an_oversized_destination_is_refused_without_overwriting_or_reading_whole` e os testes puros de `plan_export` passam na
branch; no `main`, o teste da máquina A falha porque `Revisar contrato` é apagado da pasta.

| Antes (`main`) | Depois (branch) |
|---|---|
| ![Antes: só Enviar relatório, a tarefa Revisar contrato da máquina B foi apagada](before.png) | ![Depois: Revisar contrato e Enviar relatório juntas na aba Tarefas](after.png) |
