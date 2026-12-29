---
title: Ajustes
---
{% include nav.html %}
{% assign p = '/prints/' | relative_url %}

# Ajustes

A aba **Ajustes** nunca some. Ela tem seis abas: **Visual**, **Abas**, **Avisos**, **App**, **Contas** e **Cofre**; as longas
têm uma segunda linha de botões, que mostra uma parte por vez. O campo **buscar ajuste** (aceita português e inglês)
procura em todas, e o caminho acima de cada resultado leva até ele. O Canto lembra a última aba aberta. O que é só do
desktop não existe no celular.

![Ajustes em abas]({{ p }}app/195-ajustes-abas.png) ![Avisos, na parte Foco]({{ p }}app/196-ajustes-avisos-foco.png) ![Busca em todas as abas]({{ p }}app/197-ajustes-busca.png)

## Visual

| Ajuste | O que controla |
|---|---|
| **Skin** | padrão, Hueco Mundo, Drácula, Glass, Aurora, Claro, Grafite e Sistema (segue o claro/escuro do SO). Glass mostra o papel de parede borrado atrás da janela, tira dele a cor de destaque e também segue o claro/escuro. Todas passam contraste AA. |
| **Tamanho da interface** | compacta, padrão ou confortável: escala texto e espaçamento juntos. |
| **Idioma** | 42 idiomas de interface; segue o idioma do sistema até você escolher. |

## Abas

Partes: **Visíveis**, **Ordem** e **Layout e perfis**.

| Ajuste | O que controla |
|---|---|
| **Abas visíveis** | liga/desliga cada aba. Os dados ficam no cofre. |
| **Ordem das abas** | arraste pela alça ou use as setas; vale para a barra, a lateral e o dock. |
| **Layout das abas** | horizontal, vertical ou dock. |
| **Perfis** | guarda abas visíveis, skin e Não perturbe com um nome (*Trabalho*, *Casa*, *Foco*). Vincule a uma rede Wi-Fi e o Canto troca ao entrar nela, com desfazer. |

## Avisos

### Lembretes

| Ajuste | O que controla |
|---|---|
| **Lembretes** | antecedência do aviso de reunião (na hora, 5, 10, 15 ou 30 min antes). |
| **Aniversários** | aviso dos aniversariantes do dia (a partir das 9 h) e, na véspera, de quem faz aniversário amanhã (a partir das 18 h), cada um com interruptor e horário. Usa os contatos do Google. |
| **Resumo do dia** | um aviso pela manhã com reuniões, tarefas abertas, revisões pedidas e menções não lidas. Itens zerados ficam de fora. |

### Foco

| Ajuste | O que controla |
|---|---|
| **Não perturbe** | silencia por 30 min, 1 h, 2 h, até amanhã às 8h ou até desligar. |
| **Modo foco** | liga o Não perturbe sozinho, num horário ou durante reuniões, e mostra um resumo do que foi silenciado. |
| **Jogos e tela cheia** | segura pop-up e notificação enquanto um app está em tela cheia (Windows). |
| **Foco** | estimativa e timer de foco das tarefas; **ciclos** de 25, 45 ou 50 min com pausa de 5 ou 10 min (15 min a cada quarto bloco do dia). O timer pausa sozinho e salva o tempo. |

### GitHub e GitLab

| Ajuste | O que controla |
|---|---|
| **Avisos de revisão** | notificação quando pedem sua revisão no GitHub/GitLab. |
| **Meus PRs** | CI com falha, PR parado, aprovação, conflito, comentário, atribuição e menção nos seus PRs. |

### Pop-up

| Ajuste | O que controla |
|---|---|
| **Aparência dos avisos** | **um cartão por PR** (linha do tempo num cartão só) ou **pilha com limite** (até 3 cartões); disposição horizontal ou vertical; fechar sozinho depois de 5 s a 5 min, com pausa enquanto o mouse está no cartão. |

## App (desktop)

### Geral

| Ajuste | O que controla |
|---|---|
| **Iniciar com o sistema** | abre só na bandeja, com o cofre trancado. |
| **Atalhos** | lista os atalhos globais do app. Veja [Atalhos](atalhos.html). |
| **Atualizações** | versão instalada e a última publicada, com **atualizar e reiniciar**. O aviso de versão nova confere a cada 1, 6 (padrão), 12 ou 24 h, ou fica desligado. |

### Janela

| Ajuste | O que controla |
|---|---|
| **Janela** | sempre na frente, voltar ao canto e ao tamanho original. |
| **Barra lateral** | encosta a janela num lado do monitor e a recolhe quando o mouse sai (desligada por padrão). |
| **Próxima agenda na barra** | texto do próximo evento na barra de menus (macOS), ao lado do ícone (Linux) ou na barra de tarefas (Windows), e quantos eventos (1 a 3) a dica da bandeja lista. |

### Mini-dashboard

| Ajuste | O que controla |
|---|---|
| **Mini-dashboard** | a pílula na tela: itens, ordem, posição (uma borda ou onde você soltar), monitor, no topo das janelas ou não, tamanho, fundo e opacidade, com prévia ao vivo. |
| **Canário** | o passarinho da pílula: canta quando a CI passa, desmaia quando a main quebra, põe capacete com um serviço fora do ar, bica quando um PR seu está sem revisão e dorme na hora de foco. Ligado por padrão. |

### Widgets

| Ajuste | O que controla |
|---|---|
| **Arranjos** | conjuntos de widgets com nome; um está em uso, os outros esperam. Comece por Trabalho, Reunião, Foco ou Uma pílula. |
| **Lista** | o alfinete diz se o widget fica no topo das janelas ou atrás; a chave mostra ou oculta; o nome abre os ajustes dele. |
| **Trazer todos à frente** | mostra até os que ficam atrás das janelas; de novo, cada um volta ao seu lugar. Também no menu da bandeja. |
| **Adicionar por contexto** | cria um widget num canto livre. Cabem 12 por arranjo, e o mesmo assunto pode se repetir. |
| **De cada widget** | nome, posição (mapa de cada monitor, horizontal e vertical), travar, sumir em tela cheia, pílula ou cartão, abrir ao passar o mouse, tamanho, opacidade, e quais itens em que ordem. |

![Mini-dashboard]({{ p }}app/151-mini-dashboard-ajustes.png)
![Widgets]({{ p }}app/202-widgets-ajustes.png)
![Um widget]({{ p }}app/202-widgets-editar.png)
![Atualizações]({{ p }}app/18-atualizacoes.png)

## Contas

| Ajuste | O que controla |
|---|---|
| **Google** | conectar/desconectar a conta (Agenda, Gmail, Drive, Tarefas, Contatos). |
| **Outros calendários** | endereços `.ics` que entram na [Agenda](abas.html#agenda), só leitura; ligue, desligue ou remova cada um. |
| **Servidor MCP** | endpoint local para agentes de código lerem o Canto (desligado por padrão). Veja [Integrações](integracoes.html#servidor-mcp-opcional). |

![Servidor MCP]({{ p }}mcp/mcp-ligado.png)

## Cofre

### Segurança

| Ajuste | O que controla |
|---|---|
| **Segurança** | trocar a senha mestra ou **usar sem senha** (abre direto e nunca tranca); **trancar sozinho** após 5, 15 (padrão), 30 ou 60 min, ou **nunca**; Windows Hello e Touch ID; lista dos últimos 20 desbloqueios. |

O Touch ID no macOS só aparece quando o app tem o entitlement necessário; a versão atual distribuída é ad-hoc.

### Backup e pasta

| Ajuste | O que controla |
|---|---|
| **Backup** | exportar e importar o arquivo `.canto` cifrado; mostra há quanto tempo foi o último export e avisa com 30+ dias. Cópias diárias automáticas ficam na pasta do app. |
| **Sincronização** | pasta sincronizada (Dropbox, OneDrive, Syncthing...) com merge automático; mostra a última sincronização ou o erro atual. |

![Backup]({{ p }}app/130-backup-lembrete.png)

Detalhes de backup e merge: [Segurança e dados](seguranca.html).

### Históricos

| Ajuste | O que controla |
|---|---|
| **Clipboard** | tamanho do histórico, máximo de fixados (100 por padrão, até 1.000). |
| **Atividade** | liga o registro de apps em uso (desktop) e limpa o histórico. |
