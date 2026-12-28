---
title: Abas e recursos
---
{% include nav.html %}
{% assign p = '/prints/app/' | relative_url %}

# Abas e recursos

O Canto tem 25 abas. Nem todas aparecem de início: **Ajustes → Abas visíveis** liga e desliga cada uma (os dados
continuam no cofre) e o layout da barra pode ser horizontal ou vertical. `Alt+1`…`Alt+9` seguem a ordem das abas
visíveis. Todas as telas abaixo usam dados fictícios.

| Aba | Começa | Precisa de | Só desktop |
|---|:-:|---|:-:|
| [Tarefas](#tarefas) | visível | nada (Google Tarefas opcional) | |
| [Rotinas](#rotinas) | visível | nada | programas |
| [Planejador](#planejador) | oculta | nada | |
| [Notas](#notas) | visível | nada | |
| [Clipboard](#clipboard) | visível | nada | |
| [Agenda](#agenda) | visível | conta Google ou um endereço `.ics` | |
| [Home](#home) | sempre | nada | |
| [Google Tarefas](#google-tarefas) | oculta | conta Google | |
| [Gmail](#gmail) | oculta | conta Google | |
| [Drive](#drive) | oculta | conta Google | |
| [Contatos](#contatos) | oculta | conta Google (API People) | |
| [GitHub](#github-e-gitlab) | visível | token ou login pelo navegador | |
| [GitLab](#github-e-gitlab) | oculta | token `read_api` | |
| [Status API](#status-api) | oculta | nada | |
| [Agentes](#agentes) | oculta | nada (contas opcionais) | ✔ |
| [Modelos IA](#modelos-ia) | visível | nada | |
| [Atividade](#atividade) | oculta | nada | ✔ |
| [Clima](#clima) | oculta | nada | |
| [Mapa](#mapa) | oculta | chave TomTom grátis (opcional) | |
| [Mercado](#mercado) | oculta | nada | |
| [Sistema](#sistema) | oculta | nada | ✔ |
| [Dev](#dev) | oculta | nada | ✔ |
| [Steam](#steam) | oculta | SteamID64 (chave opcional) | |
| [Leituras](#leituras) | oculta | endereços de feeds | |
| [Ajustes](ajustes.html) | sempre | nada | |

## Tarefas

Checklist do dia com horário e repetição (todo dia, dias úteis ou semanal). Escreva **`Diário às 9:30`** e o lembrete
já fica pronto; **`!alta`** (ou `!média`, `!baixa`) define a prioridade, e o ponto na linha alterna. Cole uma lista
no campo vazio e cada linha vira uma tarefa. Subtarefas, link de PR, lembrete por contexto (esperar um app ou uma
rede Wi-Fi), **timer de foco** com estimativa (uma barra fixa sob todas as abas), busca e reordenação com
`Alt+↑/↓`. Excluir não pede confirmação: o aviso do rodapé oferece **desfazer** por 6 s. A lista vira sozinha à
meia-noite. Nos detalhes da tarefa, **adiar** leva para amanhã, para a outra semana ou para uma data; o menu "⋯" adia
de uma vez o que ficou aberto no dia, com desfazer. Logado no Google, a seção **Google Tarefas** aparece abaixo do dia; quem prefere
separar liga a aba [Google Tarefas](#google-tarefas).

![Tarefas]({{ p }}01-tarefas.png) ![Google Tarefas]({{ p }}104-google-tarefas.png)

## Rotinas

Uma rotina é um grupo de passos que se repete, como "Começar o dia". Cada passo faz uma coisa:

| Passo | O que faz |
|---|---|
| **Página** | abre um endereço `http(s)` no navegador padrão |
| **Programa** | abre o programa que você escolher no diálogo do sistema, com argumentos opcionais (aspas agrupam; o Canto não usa um shell, então `~` e `&&` não são interpretados) |
| **Webhook** | GET, POST, PUT, PATCH ou DELETE, com corpo e um cabeçalho secreto; espera até 15 s, não segue redirecionamento e mostra o código e o começo da resposta |
| **À mão** | só um item para marcar |

**Rodar** executa os passos em ordem. O que deu certo fica marcado, o que falhou mostra o motivo e não impede os
seguintes; toque no ícone de um passo para rodar só ele. A rotina do dia é uma tarefa comum com subtarefas: aparece em
Tarefas e no Planejador, toca o lembrete no horário e conta no resumo. Tarefas que você já repete aparecem em Rotinas.

**Rodar sozinha**: com horário e pelo menos um passo com ação, marque "Rodar sozinha às ...". O Canto precisa estar
aberto e destrancado. Se o computador estava desligado, suspenso ou o cofre trancado, a rotina **não roda atrasada**: a
aba avisa e você decide. Ela roda sozinha no máximo uma vez por dia, e passo já feito não se repete. Mudar
o horário fora da aba (em Tarefas, por exemplo) desliga o "rodar sozinha" até você confirmar de novo na rotina.

**Onde fica**: nome, dias e passos vão no cofre, como as tarefas, e sincronizam. O que cada passo abre fica num arquivo
cifrado só deste computador, fora da sincronização e do backup: dois computadores não chamam o mesmo webhook, e o
caminho de um programa só existe em uma máquina. Endereço e segredo do webhook não voltam para a tela depois de
salvos; ao trocar o servidor ou o nome do cabeçalho, o segredo é pedido de novo.

**Pausar** esconde a rotina e guarda a sequência; **excluir** apaga o que vinha pela frente e mantém os dias já feitos.

No Windows abre `.exe`, atalhos (`.lnk`, só sem argumentos), `.bat` e `.cmd` (que o Windows roda pelo `cmd`); no macOS, `.app` e
executáveis; no Linux, executáveis, AppImage e `.desktop` (pelo `gio`). No celular, páginas e webhooks funcionam e programas não.

![Rotinas]({{ p }}../readme/routines.webp) ![Editar rotina]({{ p }}../readme/routines-form.webp)

## Planejador

Visão semanal para distribuir tarefas entre os próximos dias: faixa de sete dias com contagem, badge de pendências
e marcador de eventos da agenda, navegação de semana e atalho **hoje**. Escolha um dia para ver seus eventos e a
lista ordenável com as mesmas ações de Tarefas, escreva na captura rápida para adicionar direto naquele dia,
mova uma tarefa para outro dia (séries recorrentes são recusadas com aviso claro) e copie o resumo do dia. Os
dados da semana chegam em uma única chamada IPC (`tasks_range`, até 31 dias).

![Planejador]({{ p }}planner.png) ![Planejador no tema claro]({{ p }}planner-claro.png)

## Notas

Cards pesquisáveis com `#tags`, fixar no topo, filtro por tag e duplicar num clique (mesmo corpo, tags e vínculo); cada card mostra o começo da nota já renderizado.
Editor **WYSIWYG** com barra compacta (negrito, itálico, código, títulos, listas, checklists, blocos de código com
realce, links, imagens) e atalhos de markdown; o botão **MD** mostra o markdown cru, que é como a nota é guardada.
Imagens (PNG, JPEG, GIF, WebP até 2 MB) ficam cifradas, só neste computador. Aguenta milhares de notas. Importa o
Google Keep de um export do Takeout (`#keep`).

![Notas]({{ p }}02-notas.png) ![Editor de notas]({{ p }}24-notas-markdown.png)

## Clipboard

Histórico cifrado, com busca, fixar e filtro por tipo (link, cor, JSON, e-mail, telefone, código, texto, imagem). Passe o
mouse num item para **copiá-lo reescrito**: JSON formatado ou compacto, texto numa linha, MAIÚSCULAS ou minúsculas.
Cópias gigantes guardam só o começo e avisam. No Windows, ignora o que gerenciadores de senha marcam como sensível.
Imagens e capturas de tela entram com miniatura: as 20 mais recentes e até 20 fixadas, de até 20 MB cada
(dá para desligar em Ajustes → Cofre → Históricos). Nunca é sincronizado. `Ctrl+Alt+V` tira a formatação do clipboard atual. `Ctrl+Alt+H` abre os copiados numa janela
rápida, sem mostrar o widget: setas escolhem, a prévia fica ao lado e `Enter` copia.

Com o mini-dashboard ligado, uma imagem recém-copiada aparece na **pílula** por 15 segundos: arraste a miniatura para um chat, um
e-mail ou uma pasta, ou clique para abri-la na janela rápida. Para o outro programa receber a imagem, ela vira um PNG sem cifra
numa pasta do Canto, apagado em até 2 minutos, ao trancar o cofre ou ao sair.

![Imagem copiada na pílula]({{ p }}176-pilula-captura.png) ![Clipboard]({{ p }}03-clipboard.png) ![Copiados com prévia]({{ p }}177-copiados.png) ![Imagem na aba]({{ p }}179-copiados-imagem.png) ![Imagem na janela rápida]({{ p }}180-copiados-imagem-janela.png)

## Agenda

Eventos do dia do Google Calendar e de outros calendários em três visões: **Hoje** (reunião em andamento ou a próxima, o dia em uma linha
e a linha do tempo com reuniões, tarefas e janelas livres), **Lista** e **Reuniões**. Um minuto antes, o widget salta
na tela com **entrar no Meet**, som e notificação, em qualquer aba. Cada evento mostra sua resposta; convite sem
resposta traz **Aceitar**, **Talvez** e **Recusar** direto no card, e convite novo também avisa por pop-up. Mostra o
**próximo horário livre** de 15 min ou mais e marca **conflitos** entre eventos. Detalhes do evento: organizador,
convidados com avatar e resposta, anexos e as notas do Gemini. A sub-aba **Reuniões** lista notas e transcrições
(Gemini dos últimos 14 dias e arquivos `.vtt`, `.srt`, `.txt`, `.md` de uma pasta local).

![Agenda]({{ p }}04-agenda.png) ![Detalhes do evento]({{ p }}22-agenda-detalhes-evento.png)

Na linha do tempo, cada janela livre oferece encaixar uma tarefa sem horário, e o que já passou fica recolhido. O
aviso da reunião também traz as **notas anteriores** com o mesmo título e o botão para criar a nota de hoje.

**Outros calendários.** Em Ajustes > Outros calendários, cole o endereço `.ics` (`https://` ou `webcal://`) de uma
escala, de feriados ou de outra agenda, como Outlook, iCloud e Proton; cabem até 10. Os eventos aparecem com o nome do
calendário e também tocam o aviso. É só leitura: o Canto relê a cada 15 minutos, então uma mudança pode demorar isso
para chegar (e o serviço de origem pode atrasar mais). O botão de entrar reconhece só links do Google Meet.

![Agenda com outros calendários]({{ p }}189-agenda-outros-calendarios.png) ![Outros calendários em Ajustes]({{ p }}188-ajustes-outros-calendarios.png)

**Hora de sair.** Com endereço no evento e a sua chave da TomTom, a Agenda mostra *"saia às 12:00 · 28 min de carro"* e
avisa na hora. Ligue em **Mapa → Avisar a hora de sair** (desligado por padrão, folga de até 20 min). O endereço só vai
para a TomTom enquanto o aviso está ligado.

![Hora de sair]({{ '/prints/novidades/agenda-saia-as.png' | relative_url }})

Configuração: [Integrações → Agenda do Google](integracoes.html#agenda-do-google-opcional).

## Home

O resumo do dia numa tela: saudação, os números do dia (reuniões, tarefas, revisões e e-mails), a reunião em andamento e
a próxima. As visões **semana** e **mês** trazem o relatório em markdown, e **copiar resumo** leva tudo para o clipboard.

![Home]({{ '/prints/readme/home-today.webp' | relative_url }})

## Google Tarefas

A lista do Google Tarefas em aba própria: adicionar (com notas), editar, concluir e ver em lista ou grade. Ligue em
**Ajustes → Abas visíveis**. Com a aba visível, a seção sai de Tarefas; ocultando a aba, ela volta para lá.

![Google Tarefas em aba própria]({{ p }}186-aba-google-tarefas.png) ![A opção em Ajustes]({{ p }}187-ajustes-aba-google-tarefas.png)

## Gmail

Contagem de não lidas e quatro visões (**Importante**, **Não lidas**, **Com estrela**, **Entrada**), busca com a
sintaxe do Gmail. Por e-mail: estrela, arquivar, lixeira, lido/não lido, abrir no Gmail ou virar tarefa (Google
Tarefas); selecione vários pelos avatares para agir em lote. **Escrever** abre a janela de novo e-mail do Gmail.
Opcional: notificação só de e-mail importante e **código de acesso na pílula** do mini-dashboard, pronto para copiar por
5 minutos (o código fica só na memória e não entra no histórico de copiados).

![Gmail]({{ p }}102-gmail.png) ![Código de acesso na pílula]({{ p }}176-pilula-codigo.png)

## Drive

Uso do armazenamento, criação de Doc, Planilha e Apresentação em branco, e todo o Meu Drive com pastas, ou
**recentes**, **com estrela**, **compartilhados** e **meus**, agrupados por período, filtráveis por tipo e com busca.
As listas chegam página por página ao rolar, e pastas já vistas voltam de um cache curto.
Por arquivo: abrir, copiar link, abrir pasta. O Canto lê só **metadados** (`drive.metadata.readonly`), nunca o conteúdo.

![Drive]({{ p }}103-drive.png)

## Contatos

Sua agenda do Google (somente leitura): busca sem acento, filtros com contagem, índice A–Z, **aniversários de hoje**
com saudação em um clique pelo WhatsApp e os próximos do mês. A ficha mostra tudo que o Google guarda e permite copiar,
escrever no Gmail e abrir o telefone no WhatsApp. Exige a API People habilitada no seu projeto Google Cloud.

O Canto também avisa quem faz aniversário hoje e, no fim do dia, quem faz amanhã. Os horários ficam em Ajustes >
Avisos > Lembretes.

![Contatos]({{ p }}115-contatos.png) ![Aviso de aniversário]({{ p }}192-aviso-aniversario.png) ![Aviso da véspera]({{ p }}193-aviso-aniversario-vespera.png) ![Ajustes de aniversários]({{ p }}194-ajustes-aniversarios.png)

## GitHub e GitLab

**Revisão pedida a mim**, atribuídos a mim e PRs/issues que abri, com selo de **CI**, destaque para rascunhos, PRs
**esperando sua revisão** e PRs **parados** há uma semana. Notificação do sistema quando alguém pede sua revisão.
Filtros por texto, `repo:` e `label:`, ordenação e **mostrar mais**. A visão **Comentários** mostra quem comentou nos
seus PRs (humanos e bots). A aba **GitLab** faz o mesmo para GitLab.com e instâncias próprias, com cache de 5 min que
respeita o limite de requisições.

- **Comece por aqui**: um cartão aponta o seu PR que não consegue avançar ou a revisão mais antiga que você deve. As
  revisões vêm da mais antiga para a mais nova, em vermelho depois de 48 h, e podem ser adiadas (1 h, 4 h, até amanhã ou
  uma semana). **precisa de mim** deixa só as revisões atrasadas e os seus PRs parados.
- **Lista, grade ou fila**: a grade mostra o começo da descrição, os rótulos e o tamanho do diff. Conflito de merge
  ganha borda vermelha e selo.
- **Ações rápidas**: o **⋯** da linha abre no navegador, faz merge (pergunta antes e respeita a fila de merge), vira
  rascunho ou pronto e fecha (pergunta antes), sem abrir o PR.
- **PR na janela inteira**: clicar abre as abas Geral, Conversa, Pipeline, Arquivos, Diff, Revisores e Comentar, com as
  threads nas linhas do diff e os vereditos **aprovar** e **pedir mudanças**, sempre com confirmação.
- **PRs de terceiros**: os que outras pessoas abriram nos seus repositórios, mesmo sem pedido de revisão; um novo abre
  pop-up e notificação (ligado por padrão, com interruptor em Ajustes).
- **Novidades**: selo de comentários novos desde a última visita, botão para ocultar rascunhos e **avisar CI**, que
  avisa quando o CI em andamento termina.
- **Menções**: autor, trecho do texto e link, com marcar como lida e silenciar a conversa ou a pessoa.
- **Repositórios**: árvore por organização ou lista, com descrição, tópicos, README, busca local e fixados.
- **Pessoas**: escolher quem comentou mostra o perfil público.

![PR na janela inteira]({{ p }}169-forge-pr-conversa.png) ![Repositórios]({{ p }}148-aba-repositorios.png)

![GitHub]({{ p }}05-github.png) ![GitLab]({{ p }}21-gitlab.png)

Configuração: [Integrações → GitHub](integracoes.html#github-opcional) e [GitLab](integracoes.html#gitlab-e-gitlab-self-hosted-opcional).

## Status API

Status de serviços públicos ordenados por gravidade (caídos, degradados, em manutenção, operacionais) e **seus endpoints**: latência, limite, dias de validade do certificado e verificação de DNS, com sino para avisar quando algo piora.

![Status API]({{ p }}111-status-servicos.png) ![Endpoints]({{ p }}112-status-endpoints.png)

## Agentes

CLIs de agentes detectados no computador (Claude Code, Codex CLI, Gemini CLI, OpenCode, Copilot, Aider, Antigravity
CLI, VS Code e Grok Build) com selo de instalado, caminho do binário, última release do GitHub, notas de release
expansíveis e sanitizadas, comando de instalação copiável e erro por agente. Os cartões-filtro (Todos, Instalados,
Não instalados, Com release), a busca e o botão **Atualizar releases** estreitam a lista. Um cartão compacto mostra
o status do servidor MCP local, o endpoint mascarado e as últimas chamadas, com atalho para Ajustes → MCP.

No topo ficam as **suas contas**: Claude Code, Codex, OpenCode, LiteLLM e Antigravity, quantas de cada quiser (até 12), cada
uma com nome e pasta de configuração. Cada conta mostra quanto do limite já foi e quando ele volta, e a lista mostra
os agentes que esperam você, trabalham ou terminaram na última meia hora. O mesmo aparece na [pílula](#além-das-abas).

| Ferramenta | Uso | Avisos |
|---|---|---|
| Claude Code | janelas de 5 h e semanal, nos planos por assinatura, depois da primeira resposta | espera você, terminou |
| Codex | limites do plano, lidos do próprio `codex` | espera você, terminou |
| OpenCode | não informa | espera você, terminou |
| LiteLLM | gasto e orçamento da chave | não tem; se usa com o OpenCode, adicione também a conta dele |
| Antigravity | limites da conta, lidos do próprio `agy` | só terminou |

Para avisar, o Canto acrescenta uma entrada na configuração da ferramenta, dentro da pasta da conta, e deixa o resto do
arquivo como está. Desligar ou remover a conta tira só o que ele pôs. Se você já tem uma linha de status no Claude Code,
ela fica, e o uso daquela conta não aparece. Antes de desinstalar
o Canto ou voltar a uma versão antiga, remova as contas aqui, para não sobrar chamada a ele nas ferramentas. O **Codex só roda os avisos depois que você confia neles**: abra o Codex e
use `/hooks` uma vez. O interruptor da conta controla os avisos e a presença na pílula; o uso continua nesta aba.

![Contas de agentes]({{ p }}190-agentes-contas.png) ![Adicionar uma conta]({{ p }}191-agentes-adicionar.png)

![Agentes]({{ p }}agents.png) ![Agentes no tema claro]({{ p }}agents-claro.png)

## Modelos IA

LLMs ranqueados pelo **Intelligence Index** da [Artificial Analysis](https://artificialanalysis.ai), sem chave nem
conta: barra de nota, criador, preço por 1M de tokens, velocidade e contexto. Ordene por inteligência, preço,
velocidade, contexto ou data; filtre por pesos abertos ou raciocínio. Abra a ficha completa de um modelo e marque
até quatro para **comparar** lado a lado. Busca no máximo a cada 3 h; o sino opcional avisa quando um modelo entra
no top 10 ou sobe dentro dele (confere a cada 6 h com o cofre destrancado), com selos "novo" e "subiu" por uma semana.
A comparação traz um resumo em uma linha, radar, uma barra por métrica e a opção de ver só as diferenças.

![Modelos]({{ p }}106-modelos-chips.png) ![Comparar]({{ p }}117-modelos-comparar.png)

## Atividade

Quanto tempo você passou em cada app (só desktop, lido localmente): visões **Dia** e **Semana**, meta diária,
linha do tempo, mapa de calor por hora, categorias com cores por skin e o tempo por tarefa do timer de foco. Nada
sai da máquina; o histórico pode ser limpo em **Ajustes → Atividade**.

O registro só começa quando você liga. Guarda apenas o nome do app em foco, num arquivo local cifrado que nunca entra em
backup nem na sincronização. Depois de 2 minutos sem teclado ou mouse o tempo conta como ocioso. No Wayland a aba fica
indisponível, porque o sistema não informa a janela em foco. Tocar num app muda a categoria dele.

![Atividade]({{ p }}107-atividade-meta.png)

## Clima

Céu animado que acompanha o tempo, as **próximas 2 horas** em passos de 15 min, oito leituras (sensação, umidade,
vento, pressão, visibilidade, orvalho, UV, qualidade do ar), gráfico por hora, sete dias, arco do sol e fase da lua.
Busca de cidade enquanto você digita. Usa Open-Meteo, sem chave, com cache de 30 min; o app guarda só as coordenadas
da cidade escolhida. Um selo avisa de temporal, rajadas fortes ou sol forte; as cidades já escolhidas e as populares
ficam a um clique. Com "reduzir movimento" no sistema, o céu fica parado.

![Clima]({{ p }}92-clima.png) ![Previsão]({{ p }}93-clima-previsao.png)

## Mapa

Mapa das ruas ao seu redor colorido pela velocidade ao vivo, com a rota escolhida e pinos de **acidentes,
congestionamentos, obras e bloqueios**; medidor de quanto a região está mais lenta que o fluxo livre, suas
**viagens** (trabalho, academia) com tempo e atraso, **melhor hora de sair** e ocorrências em 5 km. Os dados vêm da
**TomTom com a sua chave grátis** (2.500 requisições/dia, sem cartão), guardada no cofre; sem chave, a aba mostra as
ruas do OpenStreetMap.

As leituras se renovam a cada 5 min com a janela visível, e dá para ligar ou desligar as camadas de trânsito,
ocorrências e rota. O ponto de partida e as viagens ficam cifrados. O Rust baixa os blocos do mapa e os entrega como
imagens embutidas, então a janela não fala com nenhuma origem remota.

![Mapa]({{ p }}100-mapa.png)

## Mercado

24 cotações ao vivo: 10 moedas contra o real (mais euro/dólar), 7 índices (Ibovespa, S&P 500, Nasdaq, Dow Jones,
DAX, FTSE 100, Nikkei 225) e 7 criptomoedas. Destaque com gráfico (1D, 5D, 1M, 6M, 1Y), abertura, fechamento
anterior e faixa de 52 semanas, mais lista filtrável por tipo. Dados do Yahoo Finance, sem chave, em memória por 15 min.
O topo diz se o mercado em destaque está aberto e quantos ativos sobem ou caem.

**Carteira**: informe ativo, quantidade e preço médio e veja o resultado do dia e o total por moeda, sem conversão entre
moedas. Fica num arquivo cifrado neste computador. Não é recomendação de investimento.

![Mercado]({{ p }}94-mercado.png)

## Sistema

CPU, GPU, memória, disco, rede e energia em sub-abas, lidos a cada 2 s só enquanto a aba está na tela. Mostra
temperatura, pressão de memória, os apps que mais consomem e a saúde da bateria. **Alertas do sistema** (desligados
por padrão, um interruptor por tipo): memória acima de 90%, disco quase cheio, CPU no máximo por 5 min, CPU acima de
85 °C, bateria abaixo de 20% fora da tomada e bateria gasta (menos de 80% da capacidade de projeto). Cada tipo espera
um intervalo antes de repetir, menor só se piorar. Nenhuma leitura é gravada em disco nem sai da máquina.

![Sistema]({{ p }}123-sistema-geral.png)

## Dev

Para quem desenvolve, só no desktop: **Portas** (quem segura cada porta, com opção de encerrar o processo),
**Docker** (contêineres por projeto Compose, logs, imagens, volumes e limpeza), **Git** (branch, mudanças e
ahead/behind dos repositórios que você adicionar, mais worktrees já sincronizadas para remover), **Ferramentas**
(JSON, JWT, Base64, URL, UUID e segredos, hashes com HMAC, timestamps, regex e diff, tudo local) e **Agenda**
(lista e edita o crontab no Linux/macOS e lista o Agendador de Tarefas no Windows).

- As portas vêm de `netstat` (Windows), `ss`/`lsof` (Linux) e `lsof` (macOS), com aviso quando o processo escuta na rede.
  Só dá para encerrar um processo que segura uma porta, nunca o sistema nem o próprio Canto.
- O Docker só aparece com o motor rodando; a limpeza remove o que está sem uso.
- O Git lê só as pastas que você adiciona. Uma worktree só entra na lista de remoção com o trabalho já no remoto e nada
  por commitar, e o Rust confere de novo antes de apagar.
- Antes de cada gravação do crontab o Canto guarda um backup.

![Dev]({{ p }}132-dev-portas.png)

## Steam

Sub-abas animadas: **Jogue agora** (todos os seus jogos, com botão Jogar, filtros e três visões), **Atualizações**
(changelogs dos patches), **Lista de desejos** (com destaque para promoções de 75% ou mais), **Mais jogados**,
**Ofertas**, **Em alta** e **Catálogo**; seletor de região com 12 lojas e moedas. O sino avisa promoção da lista e
atualização dos seus jogos. As listas públicas só precisam do seu **SteamID64**; uma chave da Steam Web API é opcional
e acrescenta a biblioteca e o tempo de jogo. Os jogos instalados são lidos das bibliotecas locais da Steam. Na lista de
desejos, defina um **preço-alvo** por jogo: com o sino ligado, o Canto avisa uma vez quando o preço chega lá, mesmo com
desconto menor que 75%.

![Steam]({{ p }}119-steam-jogue-agora.png)

## Leituras

Leitor de RSS/Atom: cole os endereços e leia tudo num lugar, com contagem de não lidas, favicon, resumo e
miniatura, tudo baixado pelo Rust. Marque como lido/não lido; um feed quebrado fica em vermelho. Cache de 15 min. A lista de feeds fica ao lado do cofre, sem
cifra, porque são só endereços públicos. **Marcar todas como lidas** limpa a lista num clique.

![Leituras]({{ p }}96-leituras.png)

## Ajustes

Seis abas (Visual, Abas, Avisos, App, Contas e Cofre), com busca em todas. Veja [Ajustes](ajustes.html).

## Além das abas

- **Mini-dashboard**: pílula opcional, na borda ou em qualquer lugar da tela, que mostra uma coisa por vez: a reunião que começa em até 10
  minutos, a tarefa em foco, ou a hora com dois dos seus itens. Passe o mouse e ela cresce até virar o resumo do dia;
  clique para fixar, e uma linha abre a aba dela. Prefere ver tudo? Em Ajustes → Mini-dashboard → Aparência, "todos os
  itens" mostra em linha até 15 itens (relógio, CPU, memória, bateria, tarefas, clima, próximo evento, revisões,
  avisos, mercado...), com um cartão para cada. A cor só aparece quando algo está errado. Lê o que o app já tem em
  memória (só a CPU é medida, a cada 2 s, com a pílula na tela), não acessa a rede e some com um app em tela cheia.
  Com contas na aba [Agentes](#agentes), avisa também quando um **agente de IA** espera a sua aprovação ou termina, e um
  anel mostra o limite mais gasto; no resumo do dia aparecem todas as contas.
  Em "uma coisa por vez", quando não há nada mais urgente, mostra a **música** que toca em outro programa, com pausar e
  próxima (Windows 10 1809 ou mais novo e Linux; no macOS, não). Vale para tudo que aparece nos controles de mídia do
  sistema, vídeos do navegador incluídos. Desligue em Ajustes → Mini-dashboard → Itens.
- **Widgets por contexto**: janelas soltas, uma para cada assunto (Meu dia, Código, Agentes de IA, Computador, Dev local,
  Mensagens, Lá fora, Música, Anotar ou uma em branco), em qualquer lugar da tela e de qualquer monitor, por cima das
  outras janelas ou atrás delas. Cada uma é um cartão ou uma pílula que abre ao passar o mouse. Arraste para mover (gruda
  nas bordas e nos vizinhos; `Alt` solta), use as setas (10 px; com `Shift`, 1 px) e `Delete` para ocultar. Conjuntos com
  nome trocam tudo de uma vez. No Linux, só em sessão X11. Ajustes → App → [Widgets](ajustes.html).
- **Barra lateral que se esconde**: encosta a janela na altura toda, à esquerda ou à direita do monitor escolhido, e a
  recolhe quando o mouse sai. Desligada por padrão. Ajustes → App → Barra lateral.
- **Próximo evento na barra do sistema**: `Daily 10:30 · em 12 min (+1)` na barra de menus (macOS), ao lado do ícone da
  bandeja (Linux) ou na barra de tarefas (Windows; sem barra horizontal, o ícone conta os minutos). Ignora eventos de
  dia inteiro, recusados e encerrados, e some com o cofre trancado. Desligado por padrão.
- **Avisos**: o sino do cabeçalho abre todos os alertas pendentes (descartar todos, resolvidos hoje).
- **Não perturbe**: silencia alertas por 30 min, 1 h, 2 h, até amanhã ou até você desligar; a lua no topo mostra
  quando termina.
- **Modos de janela**: Mini (trilho na borda), Escondido, Normal e Maximizado.
- **Layout das abas**: horizontal, vertical (barra lateral em grupos) ou **dock** (barra flutuante embaixo, com as outras
  abas numa grade).
- **Skins**: padrão, Hueco Mundo, Drácula, Glass, Aurora, Claro, Grafite e Sistema.

![Agente esperando você]({{ p }}176-pilula-agente-espera.png) ![Agentes no resumo do dia]({{ p }}176-pilula-agentes-dia.png) ![Música na pílula]({{ p }}176-pilula-musica.png) ![Pílula em foco]({{ p }}176-pilula-foco.png) ![Resumo do dia na pílula]({{ p }}176-pilula-dia.png) ![Mini-dashboard em linha]({{ p }}150-mini-dashboard.png) ![Modos]({{ p }}62-modos-menu.png)
