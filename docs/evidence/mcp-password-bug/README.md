# Trocar a senha mestra sem derrubar MCP nem a pasta sincronizada — evidência real

Dados 100% fictícios (`senha-antiga-forte` → `senha-nova-forte`, tarefas `Organizar as notas da semana` e
`Conferir senha do cofre`). Nenhum cofre real é aberto: o app roda com `HOME`/`XDG_*` descartáveis e o identificador
`com.junin.canto.homolog`.

As duas capturas são do **app Tauri de verdade** em Linux headless (`Xvfb` + `openbox` + `WebKitWebDriver` com
`TAURI_WEBVIEW_AUTOMATION=true`), dirigido pela UI real: Ajustes → Cofre → Segurança → **trocar senha mestra** e depois
Ajustes → Cofre → Backup e pasta → **sincronizar agora**. O cofre tem duas tarefas e uma pasta sincronizada cujo
`canto.canto` é a cópia anterior de outra máquina, ainda selada com a senha antiga (o arquivo é o `vault.json` salvo
antes da última alteração local).

- `before.png` — `main`: depois de trocar a senha mestra, o `canto.canto` da pasta continua selado com a senha antiga;
  ao sincronizar, o app não consegue abri-lo com a chave nova e mostra o erro vermelho
  **“Sincronização com erro (1 falha): o backup foi criado com outra senha mestra”**.
- `after.png` — a branch: a troca de senha regrava `mcp_token.json` e `mcp_agents.json` com a chave nova e reexporta
  `canto.canto` selado com a senha nova na hora; **sincronizar agora** não acha novidade e mostra
  **“Última sincronização: agora”** e **“nada novo para mesclar”**, sem erro.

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

O passo a passo da sessão WebDriver: cria o cofre com `senha-antiga-forte` via IPC, adiciona duas tarefas, aponta
`sincronizacao.json` para uma pasta descartável e deixa nela o `canto.canto` anterior (senha antiga); troca a senha pela
tela de Segurança; abre Backup e pasta e clica em **sincronizar agora**; limpa os toasts e tira a foto da janela
(420×580) pelo próprio WebDriver.

A ponta do MCP é coberta pelos testes Rust de regressão no mesmo PR:

```bash
cd src-tauri
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- password::tests
PATH="$HOME/.cargo/bin:$PATH" cargo test --locked --lib -- sync::tests
```

`mcp_tokens_survive_a_master_password_change` falha no `main` (o token compartilhado e o de agente são revogados) e
passa na branch com os mesmos tokens; `a_password_change_reexports_the_synced_folder_and_clears_the_old_error` idem
para a pasta sincronizada e uma segunda máquina na senha nova.

| Antes (`main`) | Depois (branch) |
|---|---|
| ![Antes: sincronização com erro de outra senha mestra](before.png) | ![Depois: última sincronização agora, nada novo para mesclar](after.png) |
