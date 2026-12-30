<div align="center">

<img src="../prints/readme/banner.pt-BR.webp" alt="Canto: seu dia inteiro no canto da tela. Tarefas, GitHub e aviso de reunião em janelas do widget." width="100%">

[![Baixar](https://img.shields.io/badge/%E2%AC%87%EF%B8%8F%20Baixar-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4ade80?style=for-the-badge&labelColor=0f172a)](https://github.com/juninmd/canto-widget/releases)

[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/canto-widget/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a)](https://github.com/juninmd/canto-widget/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/juninmd/canto-widget?style=for-the-badge&label=Release&labelColor=0f172a&color=4ade80)](https://github.com/juninmd/canto-widget/releases/latest)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-4ade80?style=for-the-badge&labelColor=0f172a)](../../LICENSE)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0f172a)](https://v2.tauri.app)
[![Rust](https://img.shields.io/badge/Rust-n%C3%BAcleo%20cifrado-f74c00?style=for-the-badge&logo=rust&logoColor=white&labelColor=0f172a)](../../src-tauri)

**[Instalar](#%EF%B8%8F-instalar)** · **[Abas](#-abas-principais)** · **[Widgets e avisos](#-fora-da-janela)** · **[Skins](#-sete-skins)** · **[Segurança](#-segurança-em-uma-tela)** · **[Documentação](#-documentação)**

<sub>[English](../../README.md) · **Português** · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [فارسی](README.fa.md) · [한국어](README.ko.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Magyar](README.hu.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk bokmål](README.nb.md) · [Suomi](README.fi.md) · [Ελληνικά](README.el.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Српски](README.sr.md) · [Slovenščina](README.sl.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [Eesti](README.et.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Kiswahili](README.sw.md) · [Català](README.ca.md)</sub>

<img src="../prints/readme/hero.gif" alt="Canto no layout dock com a skin Aurora: navegando entre as abas e um aviso de reunião aparecendo" width="420">

</div>

> **Seu dia numa janela pequena, presa ao canto da tela:** tarefas, agenda, notas, clipboard e pull requests.
> `Ctrl+Alt+C` mostra e esconde. Tudo fica cifrado na sua máquina, sem conta, servidor ou telemetria.

## ⬇️ Instalar

Baixe a **[última versão](https://github.com/juninmd/canto-widget/releases/latest)**:

| Sistema | Arquivo |
|---|---|
| 🪟 Windows 10/11 | `Canto_x.y.z_x64-setup.exe` (recomendado) ou `.msi` |
| 🍎 macOS | `.dmg` para Apple Silicon (`aarch64`) ou Intel (`x64`) |
| 🐧 Linux | `.AppImage`, `.deb` ou `.rpm` |

No macOS, uma linha instala sem o aviso de quarentena:

```bash
curl -fsSL https://raw.githubusercontent.com/juninmd/canto-widget/main/scripts/install-macos.sh | bash
```

> [!NOTE]
> Os instaladores ainda não têm assinatura de código, então o sistema avisa na primeira abertura. Windows: **Mais
> informações → Executar assim mesmo**. macOS, se disser que o Canto "está danificado": rode
> `xattr -cr /Applications/Canto.app` uma vez. Mais no [guia de instalação](../instalacao.md).

Crie a **senha mestra** na primeira abertura. Não há recuperação: perder a senha é perder os dados. Google, GitHub e GitLab
são opcionais e se conectam em **Ajustes**.

## 🧰 Abas principais

<table>
<tr>
<td align="center" width="25%"><img src="../prints/readme/home-today.webp" alt="Aba Home: os números do dia, a reunião de agora e a próxima" width="200"><br><b>Home</b></td>
<td align="center" width="25%"><img src="../prints/readme/tasks.webp" alt="Aba Tarefas: a próxima tarefa com o timer de foco e as pendentes do dia" width="200"><br><b>Tarefas</b></td>
<td align="center" width="25%"><img src="../prints/readme/agenda-today.webp" alt="Aba Agenda: a reunião atual, um conflito e o dia em uma linha" width="200"><br><b>Agenda</b></td>
<td align="center" width="25%"><img src="../prints/readme/github.webp" alt="Aba GitHub: o PR para começar, contadores e revisões pedidas com o estado do CI" width="200"><br><b>GitHub</b></td>
</tr>
<tr>
<td align="center"><img src="../prints/readme/notes.webp" alt="Aba Notas: tags, uma nota fixada com checklist e as recentes" width="200"><br><b>Notas</b></td>
<td align="center"><img src="../prints/readme/clipboard.webp" alt="Aba Clipboard: filtros por tipo, um link fixado, uma cor e um JSON" width="200"><br><b>Clipboard</b></td>
<td align="center"><img src="../prints/readme/routines.webp" alt="Aba Rotinas: uma rotina em passos, com um webhook que respondeu HTTP 503" width="200"><br><b>Rotinas</b></td>
<td align="center"><img src="../prints/readme/models.webp" alt="Aba Modelos IA: modelos por inteligência, com preço e velocidade" width="200"><br><b>Modelos IA</b></td>
</tr>
</table>

- **Home**: reuniões, tarefas, revisões e e-mails do dia numa tela, mais os relatórios da semana e do mês para copiar.
- **Tarefas**: escreva `Diário às 9:30 !alta` e o lembrete e a prioridade já ficam prontos, com prévia antes do Enter.
  Repetição, subtarefas, adiar, timer de foco e lembrete que espera um app ou uma rede Wi-Fi.
- **Agenda**: Google Calendar e qualquer calendário `.ics`, com aviso um minuto antes e **entrar no Meet** em um clique.
  Mostra horários livres e conflitos, encaixa tarefas neles, responde convites e busca nas transcrições.
- **GitHub**: revisões que você deve, seus PRs e issues, cada um com o estado do CI. Leia a conversa, o diff e o pipeline e
  aprove, comente ou faça merge sem sair da janela.
- **Notas**: editor WYSIWYG sobre markdown, com `#tags`, checklists e imagens. Importa o Google Keep.
- **Clipboard**: histórico cifrado de textos, links, cores, código e imagens. Copia de volta como JSON formatado, em uma
  linha, maiúsculas ou minúsculas. No Windows, ignora o que gerenciadores de senha marcam como sensível.
- **Rotinas**: passos que abrem uma página, um programa ou chamam um webhook, com um clique ou no horário. Horário perdido
  nunca roda atrasado.
- **Modelos IA**: LLMs pelo Intelligence Index da Artificial Analysis, comparados lado a lado.

## 🧩 Mais 16 abas, desligadas até você querer

Ligue cada uma em **Ajustes → Abas**. O que cada aba faz e precisa está no [guia das abas](../abas.md).

<table>
<tr>
<td align="center" valign="top" width="25%"><img src="../prints/readme/planner.webp" alt="Aba Planejador: a semana com tarefas e eventos por dia" width="200"><br><b>Planejador</b><br><sub>a semana, dia a dia</sub></td>
<td align="center" valign="top" width="25%"><img src="../prints/readme/gitlab.webp" alt="Aba GitLab: o MR para começar, contadores e revisões pedidas" width="200"><br><b>GitLab</b><br><sub>GitLab.com e self-hosted</sub></td>
<td align="center" valign="top" width="25%"><img src="../prints/app/102-gmail.png" alt="Aba Gmail: não lidos e mensagens com ações rápidas" width="200"><br><b>Gmail</b><br><sub>e-mails importantes, ações em lote</sub></td>
<td align="center" valign="top" width="25%"><img src="../prints/app/103-drive.png" alt="Aba Drive: armazenamento, filtros e arquivos recentes" width="200"><br><b>Drive</b><br><sub>acha arquivos, nunca lê o conteúdo</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="../prints/app/186-aba-google-tarefas.png" alt="Aba Google Tarefas: lista com prazos e notas" width="200"><br><b>Google Tarefas</b><br><sub>sua lista do Google em aba própria</sub></td>
<td align="center" valign="top"><img src="../prints/app/115-contatos.png" alt="Aba Contatos: aniversário de hoje, os próximos e a busca" width="200"><br><b>Contatos</b><br><sub>busca e aniversários</sub></td>
<td align="center" valign="top"><img src="../prints/app/190-agentes-contas.png" alt="Aba Agentes: agentes trabalhando e quanto do limite de cada conta já foi" width="200"><br><b>Agentes</b><br><sub>limites de uso e quem espera você</sub></td>
<td align="center" valign="top"><img src="../prints/app/132-dev-portas.png" alt="Aba Dev: quem segura cada porta, duas delas expostas na rede" width="200"><br><b>Dev</b><br><sub>portas, Docker, Git, crontab, JSON, JWT</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="../prints/app/123-sistema-geral.png" alt="Aba Sistema: medidores de CPU, memória, disco e GPU, com a memória em 90%" width="200"><br><b>Sistema</b><br><sub>CPU, GPU, memória, disco, bateria</sub></td>
<td align="center" valign="top"><img src="../prints/readme/endpoints.webp" alt="Aba Status API: seus endpoints com latência e disponibilidade" width="200"><br><b>Status API</b><br><sub>serviços públicos e seus endpoints</sub></td>
<td align="center" valign="top"><img src="../prints/readme/activity.webp" alt="Aba Atividade: tempo por categoria hoje e a meta de código" width="200"><br><b>Atividade</b><br><sub>tempo por app, só nesta máquina</sub></td>
<td align="center" valign="top"><img src="../prints/app/92-clima.png" alt="Aba Clima: céu chuvoso a 20 °C e a chuva das próximas duas horas" width="200"><br><b>Clima</b><br><sub>chuva nas próximas 2 horas, 7 dias</sub></td>
</tr>
<tr>
<td align="center" valign="top"><img src="../prints/readme/map.webp" alt="Aba Mapa: trânsito ao vivo, lentidão e seus trajetos" width="200"><br><b>Mapa</b><br><sub>trânsito ao vivo e a hora de sair</sub></td>
<td align="center" valign="top"><img src="../prints/app/94-mercado.png" alt="Aba Mercado: cotação do dólar com o gráfico do dia" width="200"><br><b>Mercado</b><br><sub>moedas, índices, cripto, carteira</sub></td>
<td align="center" valign="top"><img src="../prints/app/119-steam-jogue-agora.png" alt="Aba Steam: o último jogo com o botão Jogar e a biblioteca" width="200"><br><b>Steam</b><br><sub>biblioteca, patches, promoções da lista</sub></td>
<td align="center" valign="top"><img src="../prints/app/96-leituras.png" alt="Aba Leituras: feeds, filtros e artigos não lidos" width="200"><br><b>Leituras</b><br><sub>RSS e Atom</sub></td>
</tr>
</table>

## 🪟 Fora da janela

### Widgets por contexto

Janelas soltas, uma por assunto: seu dia, código, agentes, computador, mensagens, clima, música, anotar. Ponha cada uma em
qualquer lugar, de qualquer monitor, por cima ou atrás das outras janelas, como cartão ou pílula. Conjuntos com nome trocam
tudo de uma vez.

<img src="../prints/app/202-widgets-area-de-trabalho.png" alt="Sete widgets do Canto numa área de trabalho: dia, código, computador, agentes, anotar, música e clima" width="720">

### Mini-dashboard

Uma pílula que mostra o que importa agora e cresce até virar o resumo do dia. Ela passa pelo que está esperando: a próxima
reunião, a tarefa em foco, um código de acesso do Gmail, a imagem que você copiou, a música tocando ou um agente pedindo
aprovação. Tori, o canário que mora nela, diz o que fazer agora, transforma
o texto ou link solto nele em tarefa ou nota, lembra da pausa, avisa da chuva em cima de um compromisso e desmaia quando a
branch principal quebra. Cada função tem a sua chave.

<table>
<tr>
<td align="center"><img src="../prints/app/176-pilula-reuniao.png" alt="Pílula com a reunião que vai começar" width="230"><br><sub>próxima reunião</sub></td>
<td align="center"><img src="../prints/app/176-pilula-codigo.png" alt="Pílula com um código de acesso, quem enviou e o botão copiar" width="230"><br><sub>código de acesso</sub></td>
<td align="center"><img src="../prints/app/176-pilula-agente-espera.png" alt="Pílula avisando que um agente espera aprovação num projeto" width="230"><br><sub>agente esperando</sub></td>
</tr>
<tr>
<td align="center"><img src="../prints/app/176-pilula-captura.png" alt="Pílula com a miniatura de uma captura copiada e o botão abrir" width="230"><br><sub>imagem copiada, pronta para arrastar</sub></td>
<td align="center"><img src="../prints/app/176-pilula-musica.png" alt="Pílula com a música tocando e os botões pausar e próxima" width="230"><br><sub>música (Windows e Linux)</sub></td>
<td align="center"><img src="../prints/app/176-canario-humores.gif" alt="Os doze humores do canário: o que fazer agora, algo guardado, pausa, chuva, aniversário, fim do dia, CI, serviços, PRs e hora do foco" width="230"><br><sub>o canário</sub></td>
</tr>
<tr>
<td align="center"><img src="../prints/app/214-tori-proxima-cartao.png" alt="Pílula aberta em que Tori sugere uma tarefa que cabe antes do próximo compromisso" width="230"><br><sub>o que fazer agora</sub></td>
<td align="center"><img src="../prints/app/214-tori-guardou.png" alt="Pílula dizendo que o texto solto virou tarefa, com o dia, a hora e o botão Desfazer" width="230"><br><sub>texto solto vira tarefa</sub></td>
<td align="center"><img src="../prints/app/214-tori-chuva-cartao.png" alt="Pílula aberta em que Tori avisa que a chuva pega um compromisso com endereço" width="230"><br><sub>chuva no compromisso</sub></td>
</tr>
</table>

### Avisos que não atrapalham

Reuniões, lembretes, CI, revisões, menções, serviços e aniversários dividem uma fila. Cada aviso é uma linha no canto; passe
o mouse e aparecem os detalhes e os botões. Também pode ser um ícone na borda, ficar na pílula ou abrir em cartão completo.
Escolha um som para cada tipo, ou silencie tudo com **não perturbe**.

<img src="../prints/app/203-avisos-linha-detalhes.png" alt="Três avisos em linha no canto, com os detalhes do que está sob o mouse abertos ao lado" width="720">

O pull request abre com a descrição como o GitHub mostra, com tabelas, trechos recolhíveis e diffs, e os checks em chips
que abrem cada job. Um botão amplia para quase a tela toda, com conversa, commits, diff dos arquivos, revisores e
etiquetas. A foto de quem abriu fica à esquerda ou à direita do aviso, ou não aparece.

<img src="../prints/app/218-aviso-pr-ampliado.png" alt="Aviso de pull request ampliado: autor, branches, abas de descrição, conversa, commits e arquivos, e uma coluna com revisores, etiquetas e todos os checks" width="720">

A reunião abre com quem chamou no topo, com a foto, depois a pauta como foi escrita no Google, como foi a última e todos
os convidados, um ou centenas, com filtro por resposta. O convite diz o que você já tem naquela hora.

<img src="../prints/app/220-aviso-reuniao.png" alt="Aviso de reunião: contagem, título, organizador com foto e local no topo, depois a pauta, os anexos, o que houve na última e os convidados em chips com a resposta" width="720">

<table>
<tr>
<td align="center"><img src="../prints/readme/alert-meeting.webp" alt="Aviso de reunião: pauta, organizador, convidados com resposta e os botões entrar no Meet e adiar" width="240"><br><sub>reunião, em cartão completo</sub></td>
<td align="center"><img src="../prints/app/192-aviso-aniversario.png" alt="Aviso de aniversário com o botão que abre o WhatsApp com os parabéns" width="240"><br><sub>aniversário, com os parabéns prontos</sub></td>
<td align="center"><img src="../prints/app/205-avisos-borda.png" alt="Avisos como ícones na borda, um deles com os detalhes abertos" width="240"><br><sub>ícones na borda</sub></td>
</tr>
</table>

### Janelas rápidas

`Ctrl+Alt+H` escolhe algo que você copiou, com prévia, a partir de qualquer app. `Ctrl+Alt+N` captura uma tarefa ou nota.

<img src="../prints/app/177-copiados.png" alt="Janela de copiados: itens à esquerda e o JSON escolhido, formatado, à direita" width="560">

### E também

- **Agentes de IA**: conecte várias contas de Claude Code, Codex, OpenCode, LiteLLM e Antigravity e veja limites e avisos.
- **Servidor MCP**: agentes leem suas tarefas, agenda e PRs. Desligado por padrão, só local e com token; notas e toda
  escrita têm interruptores próprios.
- **Perfis**: abas, skin e não perturbe salvos como *Trabalho* ou *Casa*, trocados pela rede Wi-Fi.
- **Pasta sincronizada**: junta o cofre cifrado entre máquinas por Dropbox, OneDrive ou Syncthing.
- **Qualquer monitor**: de 800x600 a ultrawide, as janelas acompanham a troca de resolução ou um monitor desligado.
- **Atualiza sozinho**, só com pacotes assinados pela chave do projeto. O instalador do Windows tem cerca de 10 MB (Tauri,
  não Electron). [Números medidos](../benchmark.md#footprint-medido).

## 🎨 Sete skins

<table>
<tr>
<td align="center"><img src="../prints/readme/tasks.webp" alt="Skin Padrão" width="116"><br><b>Padrão</b></td>
<td align="center"><img src="../prints/readme/skin-hueco-mundo.webp" alt="Skin Hueco Mundo" width="116"><br><b>Hueco Mundo</b></td>
<td align="center"><img src="../prints/readme/skin-dracula.webp" alt="Skin Drácula" width="116"><br><b>Drácula</b></td>
<td align="center"><img src="../prints/readme/skin-glass.webp" alt="Skin Glass" width="116"><br><b>Glass</b></td>
<td align="center"><img src="../prints/readme/skin-aurora.webp" alt="Skin Aurora" width="116"><br><b>Aurora</b></td>
<td align="center"><img src="../prints/readme/skin-claro.webp" alt="Skin Clara" width="116"><br><b>Clara</b></td>
<td align="center"><img src="../prints/readme/skin-grafite.webp" alt="Skin Grafite" width="116"><br><b>Grafite</b></td>
</tr>
</table>

**Seguir o sistema** alterna entre claro e escuro. As abas ficam em cima, ao lado ou num dock flutuante, em três densidades.
As animações são curtas e param quando o sistema pede menos movimento. Tudo fica em **Ajustes**: seis abas, uma busca.

<img src="../prints/app/209-microanimacoes.gif" alt="Ícones reagindo ao mouse, um menu abrindo e fechando, abas entrando de lado e uma tarefa sendo marcada" width="320"> <img src="../prints/app/195-ajustes-abas.png" alt="Ajustes na primeira das seis abas, com as skins e o tamanho da interface" width="280">

<sub>Os prints são da interface real, com dados fictícios.</sub>

## ⌨️ Atalhos

| Teclas | Ação |
|---|---|
| `Ctrl+Alt+C` | mostra ou esconde o widget, de qualquer app |
| `Ctrl+Alt+N` | captura rápida de tarefa ou nota |
| `Ctrl+Alt+H` | escolhe algo que você copiou, com prévia ao lado |
| `Ctrl+Alt+M` | entra na próxima reunião |
| `Ctrl+K` | busca em tarefas, notas, agenda, transcrições e clipboard |
| `Ctrl+Shift+P` | paleta de comandos: todas as ações pelo nome |
| `Alt+1` a `Alt+9` | troca de aba |
| `Alt+L` / `Alt+P` | tranca o cofre / borra notas e clipboard |

No macOS os globais usam `Ctrl+Cmd`. Aperte `?` no app para ver o resto, ou [todos os atalhos](../atalhos.md).

## 🏗️ Como funciona

```mermaid
flowchart LR
  UI["React UI<br/>src/"] -->|"src/lib/ipc"| CMD["Comandos Tauri<br/>src-tauri/src"]
  CMD --> VAULT[("vault.json<br/>AES-256-GCM")]
  CMD -->|HTTPS| NET["Google, GitHub, GitLab<br/>e feeds públicos"]
  BG["background.rs<br/>lembretes, reuniões, CI"] --> VAULT
  BG --> NET
  BG -.->|"canto:// events"| UI
```

O Rust cuida do que precisa sobreviver à janela fechada: cofre, tokens, rede, timers e avisos. O React só desenha e pede.

## 🔒 Segurança em uma tela

| Camada | Proteção |
|---|---|
| Cofre | Argon2id (19 MiB, t=2) → AES-256-GCM, nonce novo a cada gravação, gravação atômica com `fsync` |
| Chave | só em RAM, zerada ao trancar; tranca sozinho após 15 minutos sem uso, por padrão |
| Rede | só o processo Rust usa; a webview não tem origem remota (CSP) e nunca vê tokens |
| Contas | opcionais; tokens cifrados com a chave do cofre, e o login do Google usa OAuth com PKCE |
| Atualizações | pacote não assinado pela chave do projeto é descartado antes de rodar |

Modelo de ameaça, escopos do Google e arquivos em disco: [Segurança e dados](../seguranca.md). Achou uma falha?
[SECURITY.md](../../SECURITY.md).

## ⚠️ Limitações conhecidas

- **Os instaladores não têm assinatura de código nem notarização**, e os manifestos de winget e Homebrew em
  [`packaging/`](packaging/README.md) ainda não foram publicados.
- **O backup deixa de fora** o histórico do clipboard, as imagens das notas e os tokens de GitHub/GitLab. Eles ficam na máquina.
- **Celular:** o código também compila para Android e iOS, mas não há instalador publicado. Veja [Canto no celular](../mobile.md).
- **Diferenças entre sistemas:** a aba Atividade não funciona no Wayland, e o desbloqueio por biometria só existe no Windows
  nas versões publicadas.
- **Google** precisa de um cliente OAuth: versões sem um embutido pedem o seu. Veja [Integrações](../integracoes.md).

## 📚 Documentação

| Documento | O que tem |
|---|---|
| ⬇️ [Instalação](../instalacao.md) | cada sistema, primeira abertura, atualizações e desinstalar |
| 🗂️ [Abas](../abas.md) | o que cada uma das 25 abas faz e precisa |
| 📖 [Guia de uso](../uso.md) | tarefas, avisos, relatórios, janela, acessibilidade e início com o sistema |
| ⚙️ [Ajustes](../ajustes.md) | todas as seções da aba Ajustes |
| ⌨️ [Atalhos](../atalhos.md) | globais, no app e por aba |
| 🔌 [Integrações](../integracoes.md) | Google, GitHub, GitLab e o servidor MCP |
| 🛡️ [Segurança e dados](../seguranca.md) | modelo de ameaça, backup `.canto`, merge, arquivos em disco |
| 📱 [Celular](../mobile.md) | as versões Android e iOS e o que fica de fora |
| 💬 [FAQ](../faq.md) | dúvidas comuns e soluções |
| 📊 [Benchmark](../benchmark.md) | tamanho medido, testes de volume e comparação com ferramentas parecidas |
| 📝 [CHANGELOG](../../CHANGELOG.md) | o que mudou em cada versão |

## 🛠️ Desenvolvimento

Precisa de [Bun](https://bun.sh) 1.2+, Rust 1.85+ e das [dependências do Tauri v2](https://v2.tauri.app/start/prerequisites/).

```bash
bun install --frozen-lockfile    # dependências
bun run tauri dev                # app com hot reload
bun run lint && bun test         # tipos e testes da interface
bun run e2e                      # interface real no Chromium, com backend simulado
bun run build                    # bundle do frontend, necessário antes dos comandos cargo
bun run tauri build              # instalador da plataforma atual
```

Pull requests são bem-vindos: leia [como contribuir](../../CONTRIBUTING.md), [como um merge vira
release](../../CONTRIBUTING.md#publicar-uma-versão) e o [guia para agentes](../../AGENTS.md), que mapeia o código.

## 🌐 Idiomas

O Canto tem **42 idiomas de interface**, cada um com seu README, e texto da direita para a esquerda em árabe, hebraico e
persa. Ele segue o idioma do sistema até você escolher um em **Ajustes → Idioma**. Português e inglês são os textos
originais; os outros 40 são traduções automáticas sem revisão nativa. Detalhes em [Catálogos de idiomas](../languages.md).

## 📄 Licença

[MIT](../../LICENSE) © Antonio Carlos

<div align="center"><sub>Feito com 🦀 Rust, ⚛️ React e ☕ para quem vive entre reuniões.</sub></div>
