---
title: Integrações
---
{% include nav.html %}

# Integrações

[← início](./)

## Agenda do Google (opcional)

**Build com cliente embutido:** baixe o JSON do cliente "App para computador" do Google Cloud e salve como
`src-tauri/google-oauth.json` (fica fora do git). A build embute o Client ID, e em **ajustes** basta
**entrar com o Google**. Sem o arquivo, o app pede as credenciais como abaixo.

1. No Google Cloud Console: **APIs e serviços → Credenciais → Criar credencial → ID do cliente OAuth → App para computador**.
2. Habilite a **Google Calendar API** e a **People API** no mesmo projeto (a People API só busca as fotos dos
   convidados no diretório do Google Workspace; sem ela, os avatares ficam com as iniciais). Para as abas
   **Gmail**, **Drive** e **Contatos** e a seção **Google Tarefas**, habilite também a **Gmail API**, a **Google Tasks API** e a
   **Google Drive API** (a aba Contatos usa a **People API**, a mesma das fotos); uma API desativada aparece na aba como "API desativada no projeto do Google Cloud".
3. Na aba **ajustes**, cole o *Client ID* (e o *client secret*, que o Google emite para apps desktop) e salve.
4. **entrar com o Google** abre o navegador; ao autorizar, o widget captura o code na porta loopback
   e mostra um cartão com foto, nome e e-mail da conta. **sair** revoga o token no Google e apaga a
   conta do cofre; as credenciais do cliente continuam salvas.

Gmail, Google Tarefas, Drive e Contatos usam o mesmo login. Quem conectou antes dessas integrações vê **Reconectar
Google** na aba: o token antigo não tem os escopos novos. O Google Keep não tem API para contas pessoais (só
Workspace com administrador), por isso a captura vai para o Google Tarefas.

Fotos dos convidados: o escopo `directory.readonly` lê só o diretório do Workspace da sua empresa, para
mostrar a foto de cada colega na lista de convidados. Contas Gmail pessoais e convidados de fora ficam com as
iniciais. Quem conectou antes desse escopo vê um aviso nos detalhes do evento: **sair** e entrar de novo.

Quem conectou numa versão anterior (com sync no Drive): a agenda continua funcionando, mas o token
ainda carrega o escopo `drive.appdata`. **sair** e entrar de novo para ficar só com a
agenda. O `vault.enc` antigo (cifrado) segue na pasta oculta do app no Drive até ser apagado em
Drive → Configurações → Gerenciar apps → *Excluir dados ocultos do app*.

### Tempo livre e conflitos

O topo da aba **agenda** mostra a próxima janela livre de pelo menos 15 minutos entre agora e o fim do dia útil
(19:00; depois desse horário, a conta vai até a meia-noite, para quem trabalha à noite ainda ter resposta).
Eventos de dia inteiro e convites recusados não ocupam tempo; eventos sobrepostos ou colados formam um bloco só.
Dois eventos com horário que se sobrepõem (nenhum recusado) recebem o selo **conflito** com o título do outro;
terminar exatamente quando o outro começa não é conflito.

### Anotações e transcrições do Gemini

O Canto não gera transcrições. Quando alguém liga **Take notes for me** (anotações do Gemini) ou a transcrição
no Meet, o Gemini salva um Google Doc no Drive do organizador e o anexa ao evento. A aba **reuniões** lista esses
documentos (anexos cujo título cita Gemini ou transcrição) das reuniões dos últimos 14 dias, e a aba **agenda**
os mostra nos detalhes do evento; clicar abre o documento no navegador. Mostrar o texto dentro do widget exigiria o escopo `drive.readonly`, que o Google classifica como
restrito e que obrigaria uma auditoria de segurança paga para um app público; por isso o Canto fica só com
`calendar.events`. Para pesquisar o texto no Canto, exporte o documento (`.txt` ou `.md`) para a
pasta da aba **reuniões**.

## GitHub (opcional)

A aba **github** lista o que está aberto e é seu: **revisão pedida a mim**, **atribuídos a mim** (issues e PRs),
**PRs que eu abri** e **issues que eu abri**, cada lista com o total no GitHub e 30 itens por vez, do mais recente
para o mais antigo; **mostrar mais** traz a próxima página daquela lista, até o limite de 1.000 resultados da busca.
Clicar abre no navegador.

**Ordenar por** atualização, criação ou comentários, com a seta alternando entre decrescente e crescente. Com
centenas de issues, a ordem vale para a busca inteira, não só para a página na tela.

**Cache e limite de requisições.** As listas ficam na memória por 5 minutos enquanto o cofre está aberto: voltar à
aba, trocar de filtro e voltar, ou abrir o resumo do dia não gasta busca. O cabeçalho mostra há quanto tempo os dados
vieram. **atualizar** ignora o cache. O Canto lê a cota que o GitHub devolve em cada resposta
(`x-ratelimit-remaining`, `x-ratelimit-reset`, `Retry-After`) e para 2 chamadas antes do fim: aí mostra a última
cópia e a hora em que dados novos voltam, sem bater no limite. O cache nunca vai para o disco (os títulos são
privados) e some ao trancar o cofre ou desconectar a conta.

O campo **filtrar** entra na busca do GitHub quando você aperta `Enter`, e aceita texto livre e qualificadores
como `repo:dono/nome`, `label:bug` ou `org:acme`. Os botões **tudo · PRs · issues** escondem as listas que não
têm aquele tipo e não gastam busca com elas.

**CI no card.** Cada PR das listas ganha um selo com o estado do CI do último commit: **✓ CI passou**, **✗ CI
falhou**, **● CI rodando** ou **sem CI**. O Canto pega o `head.sha` do PR e junta os *check runs* (GitHub Actions e
apps) com os *commit statuses* antigos: qualquer falha (inclusive cancelado ou tempo esgotado) vale falhou, algo
na fila ou rodando vale rodando, só verde/neutro/pulado vale passou, e nada reportado vale sem CI. São no máximo 20
PRs por vez, 4 em paralelo, e o resultado fica na memória por sha: o PR é conferido a cada 2 min (um push novo
troca o sha), um CI rodando a cada 1 min e um estado final a cada 15 min. Um PR que ficou de fora (lista longa,
erro, limite da API) mantém o link **ver CI**. Só no GitHub; no GitLab o estado do pipeline segue a um clique.

**Aviso de revisão pedida.** Com o cofre aberto e o GitHub conectado, o Canto confere a lista **revisão pedida a
mim** a cada 5 minutos (pelo mesmo cache) e manda uma notificação do sistema para cada pedido novo: "Revisão pedida"
e `dono/repo#12 título`. A primeira leitura só memoriza o que já estava lá; mais de três pedidos de uma vez viram um
aviso só. Vem ligado e desliga em **Ajustes → Revisões no GitHub** (fica em `revisao_alertas.json`, sem nada
secreto). Enquanto o cofre está trancado não há consulta; o que chegou nesse tempo avisa depois de destrancar.

Duas formas de conectar:

- **Token pessoal** (sempre disponível): crie um *fine-grained token* em
  <https://github.com/settings/personal-access-tokens/new> com **Issues** e **Pull requests** em *Read-only*
  nos repositórios que quiser ver, e cole na aba. Para o selo de CI, some **Checks** e **Commit statuses** em
  *Read-only*.
  Para **aprovar, pedir mudanças, comentar e responder** na prévia do PR, esse token precisa de **Pull requests** (e **Issues**, para comentar)
  em *Read and write*; é opcional e só é usado quando você clica no botão correspondente.
- **Entrar com o GitHub** (device flow): aparece quando a build traz o Client ID de um GitHub App.
  Crie um GitHub App com permissões *Issues*, *Pull requests*, *Checks* e *Commit statuses* em *Read-only*, marque **Enable Device Flow**
  e exporte `CANTO_GITHUB_CLIENT_ID=<client id>` antes do `bun run tauri build` (na CI, variável de repositório
  com o mesmo nome). O Client ID é público; não há client secret na build.

**desconectar** apaga o token deste computador. Para revogar de vez: GitHub → Settings → Applications
(GitHub App) ou Personal access tokens.

## GitLab e GitLab self-hosted (opcional)

A aba **gitlab** (ative em **Ajustes → Abas visíveis**) mostra as mesmas quatro listas para merge requests e issues: **revisão pedida a mim**,
**atribuídos a mim**, **MRs que eu abri** e **issues que eu abri**, com filtro por texto (título e descrição),
**tudo · MRs · issues**, ordem por atualização ou criação (a API do GitLab não ordena por comentários) e o mesmo
cache e controle de limite do GitHub (cabeçalhos `RateLimit-Remaining` e `RateLimit-Reset`).

Para conectar, informe o endereço da instância (`https://gitlab.com` ou o da sua empresa; um caminho como
`https://git.acme.io/gitlab` também vale) e um **token de acesso pessoal** com o escopo **read_api**: em
*Preferences → Access tokens*, ou pelo link **criar token**, que abre a página já preenchida. O Canto confere o token
na instância antes de salvar. Para **aprovar, comentar, responder e resolver** discussões na prévia do MR, o token precisa do escopo **api** (opcional; só é usado quando você clica no botão).

- Só `https://`. Endereço com usuário, senha ou parâmetros é recusado.
- O token só vai para o endereço digitado: o Canto não segue redirecionamentos.
- Um item só abre se o link for da mesma instância.
- Instância com certificado de CA própria (interna) ainda não é suportada.

**desconectar** apaga endereço e token deste computador. Para revogar: GitLab → Preferences → Access tokens.

## Servidor MCP (opcional)

Em **Ajustes → Servidor MCP** (desligado por padrão) o Canto abre um endpoint MCP em
`http://127.0.0.1:47615/mcp` (HTTP, uma requisição por conexão) para agentes de código lerem o app.

- **Só este computador**: escuta apenas `127.0.0.1`; recusa `Host` de outro nome e qualquer requisição com `Origin`
  (uma página web não consegue chamar).
- **Token**: gerado no app (`canto_…`, 256 bits), exigido como `Authorization: Bearer`. O arquivo de configuração
  guarda só o hash; o token em si fica cifrado com a chave do cofre. **Gerar novo token** invalida o antigo.
- **Cofre bloqueado = sem dados**: as ferramentas que leem o cofre ou suas contas respondem que o Canto está
  bloqueado (só os feeds públicos funcionam). Cofre, notificações, agenda, sistema e clima não adiam o bloqueio
  automático; as ferramentas que reaproveitam o comando da aba (Gmail, GitHub, Steam, Modelos...) contam como uso.
- **Permissões por recurso**: ligados por padrão para leitura de notificações, tarefas, agenda, PRs, menções,
  repositórios, sistema, clima, agentes, modelos, status de APIs, mercado, Steam e endpoints. Desligados: notas,
  clipboard, Gmail, contatos e as escritas (criar/concluir tarefa, criar nota/acrescentar texto). Ferramenta
  desligada nem aparece na lista.
- **Rotinas têm interruptor próprio**, desligado: `run_routine` roda só rotinas que você cadastrou (abre as páginas e
  programas e chama os webhooks delas) e devolve como cada passo foi. O agente não cria nem edita o que uma rotina
  abre, e `list_routines` não mostra caminho de programa, endereço nem segredo de webhook.

Ferramentas: `list_notifications`, `list_tasks`, `list_notes`, `get_note`, `list_agenda`, `list_pull_requests`,
`list_mentions`, `list_repositories`, `get_system_status`, `get_weather`, `list_agents`, `get_ai_models`,
`get_api_status`, `get_market`, `list_steam_deals`, `list_steam_trending`, `list_health`, `list_clipboard`,
`list_emails`, `list_contacts`, `list_routines`, e as de escrita `create_task`, `complete_task`, `create_note`,
`append_to_note` (nenhuma apaga nada) e `run_routine`. Respostas longas são cortadas em 60 KB. A tela traz o comando ou o trecho de configuração
com o token para Claude Code, Codex, OpenCode, Gemini CLI, Cursor, VS Code/Copilot, Windsurf e, via `mcp-remote`,
Claude Desktop e outros. **Agentes com token próprio**: além do token compartilhado, cada agente pode ter o seu
(até 10); um agente (ou o token compartilhado) marcado como **somente leitura** nunca escreve, mesmo com os
interruptores de escrita ligados — as ferramentas de escrita nem aparecem na lista dele. Remover um agente revoga só
o token dele. Em **chamadas recentes dos agentes** ficam, só na memória (somem ao fechar o Canto), o agente, a
ferramenta e o resultado (ok, bloqueada, erro) de cada chamada, nunca os argumentos nem o conteúdo devolvido.
O conteúdo devolvido (títulos de PR, notas) vem de terceiros: o agente deve tratá-lo
como dado, não como instrução.
