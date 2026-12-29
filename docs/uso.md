---
title: Guia de uso
---
{% include nav.html %}

# Guia de uso

[← início](./)

Na primeira vez que o cofre é criado, uma tela de boas-vindas mostra os atalhos essenciais (mostrar/esconder,
trocar de aba, busca global, nova tarefa, trancar, ajuda). Aparece só uma vez — destrancar o cofre depois
nunca mostra de novo.

## Abas locais

- **clipboard** — o Rust observa a área de transferência, guarda os últimos itens (com dedupe,
  fixar e limite de tamanho) e permite copiar de volta. Local por definição, nunca sincronizado.
  Cada card mostra o tipo (link, cor com amostra, JSON, e-mail, telefone, código com fonte monoespaçada ou
  texto), há quanto tempo foi copiado e o tamanho quando é grande. O filtro **por tipo**, ao lado da busca,
  mostra só um tipo por vez. Cópias acima de 32 mil caracteres guardam só o começo, e o card diz quanto
  foi copiado e quanto ficou; copiar de volta devolve esse trecho. O histórico inteiro tem um teto de 1 milhão de
  caracteres fora os fixados, e no Windows o Canto só lê o clipboard quando ele muda. **Máx. fixados**, ao lado
  do filtro, limita quantos itens você pode fixar (100 por padrão, até 1.000); fixar além do limite é recusado,
  desafixar sempre funciona. O atalho global **Ctrl+Alt+V** (`Ctrl+Cmd+V` no macOS) tira a formatação da área de
  transferência atual (nunca cola sozinho: o Canto não envia teclas para outros programas), então um `Ctrl+V`
  seu logo depois cola só texto puro.
- **reuniões** — lista as transcrições da pasta configurada (padrão `~/Documents/Transcricoes`),
  limpando numeração/timestamps de `vtt`/`srt` para virar texto corrido pesquisável. Acima dos arquivos, a seção
  **Do Gemini** lista as anotações e transcrições que o Gemini anexou às reuniões dos últimos 14 dias (exige a
  conta Google conectada); clicar abre o documento no navegador, e a busca da aba filtra pelo nome da reunião.
- **agenda** — eventos do dia do Google Calendar. Um minuto antes do início, o widget aparece,
  toca um aviso sonoro, manda uma notificação do sistema e abre um overlay com título, horário, local e o botão **entrar no Meet**
  quando o evento tem link. O relógio do aviso vive no App, não na aba: dispara com você em
  qualquer aba ou com o widget escondido. `Esc` fecha o overlay.
  Clicar num evento abre os detalhes: quem organizou, quem criou (quando é outra pessoa), quantos convidados,
  a descrição em texto puro, os anexos e **abrir no Calendar**.
  As **anotações do Gemini** ("Take notes for me" no Meet) viram um Google Doc anexado ao evento depois da
  chamada e aparecem ali como anexo; clicar abre o documento no navegador.
  Tarefas sem horário ficam na bandeja **Sem horário**, cada chip mostrando o `HH:MM` exato que um toque vai agendar;
  com duas ou mais, **agendar todas (N)** agenda todas de uma vez nos primeiros horários livres e confirma num aviso só.

| Agenda do dia | Alerta de reunião |
|---|---|
| ![Agenda do dia](prints/24-agenda.png) | ![Alerta de reunião começando](prints/26-popup-alerta.png) |

## Tarefas, notas e resumo

- **Horário e lembrete** — o ⏰ da tarefa define um horário: na hora, o widget aparece com
  **lembrete de tarefa** e o botão **concluir tarefa**, e o sistema mostra uma notificação com o título da tarefa. Funciona em qualquer aba ou com o widget escondido.
- **Antecedência do lembrete** — em **Ajustes → Lembretes**, escolha avisar 5, 10, 15 ou 30 min antes do
  horário (padrão: na hora).
- **Não perturbe** — em **Ajustes → Não perturbe**, silencie por 30 min, 1 h, 2 h, até amanhã às 8h ou até
  desligar (o tray tem um atalho de 1 h). Enquanto ativo, nenhum aviso de reunião, lembrete de tarefa ou alerta de
  status aparece e nenhuma notificação do sistema é enviada; o que tocaria nesse intervalo não volta depois. A lua
  na barra do topo mostra até quando vai e desliga com um clique.
- **Vincular PR/MR** — no ⏰ da tarefa, cole o link de um pull/merge request; a linha ganha um ícone que abre o
  link no navegador. Só aceita `http(s)://`.
- **Subtarefas** — no ⏰ da tarefa, um checklist: adicione, marque e apague itens. A linha mostra `feitas/total`.
- **Prioridade** — escreva `!alta`, `!média` ou `!baixa` (ou `!1`, `!2`, `!3`) ao criar a tarefa, clique na
  bolinha da linha para alternar (alta → média → baixa → sem) ou escolha no ⏰; a linha ganha uma bolinha colorida. Filtro de
  prioridade acima da lista mostra só as tarefas daquele nível.
- **Reordenar arrastando** — segure a alça (⠿) que aparece ao passar o mouse e solte sobre outra tarefa. Só
  funciona com "todas as prioridades" selecionado no filtro.
- **Horário direto no título** — "Daily às 9h30", "às 14h ligar para o banco" ou "Deploy 18:00" criam a
  tarefa já com o lembrete. "14h" sozinho não conta: "Estudar 2h de Rust" é duração, não horário.
- **Adiar** — o aviso de reunião ou de tarefa tem **adiar 10 min** (a seta ao lado oferece 1, 5 e 10): ele some e volta depois. Tarefa concluída
  ou apagada nesse meio-tempo não volta a tocar.
- **Recorrência** — todo dia, dias úteis, toda semana no mesmo dia, todo mês (no mesmo dia do mês; um mês
  sem esse dia simplesmente não gera tarefa) ou em dias específicos da semana. A tarefa do dia é criada
  quando o dia chega, com id determinístico (`<série>-<dia>`): duas máquinas geram a mesma e o merge
  não duplica. Excluir o dia de hoje não apaga a série; "não repete" encerra. "Puxar pendências"
  ignora tarefas recorrentes, que já ganham a sua própria.
- **Timer de foco**: dê uma estimativa e aperte ▶: uma barra fixa sob todas as abas conta o tempo, em vermelho quando
  passa da estimativa. O tempo é gravado no cofre a cada minuto e entra no resumo do dia.
- **Ciclos de foco**: em **Ajustes → Foco**, blocos de 25, 45 ou 50 min com pausa de 5 ou 10 min (15 min a cada quarto
  bloco do dia). O timer pausa sozinho, salva o tempo e abre a barra da pausa.
- **Lembrete por contexto**: em vez de um horário, a tarefa espera um app vir para a frente ou uma rede Wi-Fi ("quando
  eu abrir o Slack", "quando eu chegar ao escritório"). Toca uma vez por dia, e nada é verificado enquanto nenhuma
  tarefa aberta usa isso.
- **Notas fixadas** — o alfinete leva o card para o topo; clicar numa `#tag` filtra só por ela.
- **Muitas notas** — a aba mostra 50 cards por vez (fixados primeiro) e **mostrar mais** traz os próximos; a busca
  procura em todos. Um card aceita até 100 mil caracteres e o título, 300.
- **Visualizar markdown** — no editor de uma nota, alterne entre **escrever** e **visualizar** para ver
  `**negrito**`, `*itálico*`, `` `código` ``, listas e links renderizados. Só links `http(s)://` abrem no navegador.
- **Busca destacada** — o termo buscado aparece marcado dentro do título e do corpo dos cards encontrados.
- **Vincular nota a tarefa ou evento** — no editor, "vincular a uma tarefa ou evento" mostra as tarefas do
  dia e os eventos da agenda; a nota ganha um selo que leva direto para a aba correspondente.
- **Exportar nota como .md** — o ícone de download no card abre o diálogo nativo de salvar e grava o título,
  o corpo e as tags num arquivo `.md`.
- **Resumo do dia** — texto com o que foi concluído, o que ficou pendente, as reuniões e os **PRs/MRs que você
  abriu hoje** no GitHub e no GitLab conectados (inclusive os já mergeados), os revisados, os fechados sem merge e o
  tempo de foco por tarefa, pronto para copiar. Se uma das contas
  não responder, o resumo diz qual e traz o resto. Uma reunião com anotações do Gemini leva o link delas na
  mesma linha.
- **Aba Home** — no topo do resumo do dia, os quatro números (reuniões, tarefas, revisões, e-mails) abrem o bloco
  correspondente mesmo que esteja recolhido e rolam até ele; o que você recolheu continua lembrado entre sessões.
  Reuniões contam também os convites sem resposta e revisões contam também as CI falhando, então o atalho não fica
  desabilitado enquanto o bloco está na tela e o resumo do bloco recolhido mostra a mesma contagem.
- **Relatório da semana e do mês** — no topo do resumo, escolha **hoje**, **semana** (de segunda até hoje) ou
  **mês** (do dia 1º até hoje). O relatório, em markdown, traz um panorama com os totais, as tarefas concluídas,
  as notas criadas ou editadas, as reuniões agrupadas por título com o tempo total (sobreposições contam uma vez;
  eventos de dia inteiro e reuniões recusadas ficam fora) e os PRs/MRs abertos, mergeados e revisados no período,
  com link. Na semana, uma linha por dia útil resume tarefas e tempo em reuniões. O Canto não guarda a hora em
  que uma tarefa foi concluída: ela conta no **dia a que pertence** (quem puxa pendências leva a tarefa para o dia
  em que foi feita). Listas muito longas mostram as primeiras e dizem quantas ficaram de fora; a agenda vem
  inteira até 1.000 eventos.
- **Abas visíveis** — em **Ajustes → Abas visíveis**, desmarque as abas que você não usa. Os dados continuam no
  cofre, e `Alt+1`, `Alt+2`… seguem a ordem das abas que ficaram. Ajustes nunca some.
  Em janela estreita, as abas que não cabem vão para o botão **mais ▾** (a aba aberta fica sempre na barra), em vez
  de serem cortadas.

| Horário e repetição | Resumo do dia | Lembrete |
|---|---|---|
| ![Detalhes da tarefa](prints/produtividade/1-tarefa-horario-repeticao.png) | ![Resumo do dia](prints/produtividade/2-resumo-do-dia.png) | ![Lembrete de tarefa](prints/produtividade/8-lembrete-tarefa.png) |
| ![Nota fixada](prints/produtividade/3-notas-fixada.png) | ![Filtro por tag](prints/produtividade/4-notas-filtro-tag.png) | ![Windows Hello](prints/produtividade/5-trancado-windows-hello.png) |

## GitHub e GitLab

- **Abas github e gitlab** — issues e PRs/MRs abertos, em quatro listas: revisão pedida a mim, atribuídos a
  mim, PRs/MRs que eu abri e issues que eu abri. Filtro por texto (ou qualificador do GitHub, como `repo:` e
  `label:`), tipo, ordenação e **mostrar mais** em cada lista. As listas ficam 5 min guardadas em memória
  para poupar a cota da API; **atualizar** força uma busca nova.
- **Status do CI** — em cada PR/MR, o botão **ver CI** busca sob demanda a combinação dos checks (GitHub) ou
  o pipeline (GitLab) do último commit e mostra passou/falhou/rodando/sem CI. Só busca quando você clica,
  nunca ao abrir a lista.
- **Tempo aguardando revisão** — na lista "revisão pedida a mim", cada PR/MR mostra há quanto tempo foi aberto;
  passados 3 dias o texto fica em vermelho.

## Avisos

- **Discretos por padrão**: cada aviso é uma linha no canto da tela. Passe o mouse e os detalhes abrem ao lado, com todos
  os botões; um clique fixa, `Esc` solta. Com vários, ficam 3 linhas (as mais graves primeiro), **mais N** e **fechar
  todos**. Pelo teclado, `Tab` abre os detalhes e `Enter` leva aos botões.
- **Quatro formas**, em **Ajustes → Avisos → Pop-up → Aparência dos avisos**: **Linha**, **Ícone na borda** (o título fica 4
  segundos e encolhe para um ícone), **No mini-dashboard** (nada no canto; a pílula mostra o título, depois um contador) e
  **Cartão completo** (o formato antigo). Com o mini-dashboard desligado, os avisos dele voltam para a linha.
- **Já chega aberto**: escolha **nenhum**, **só reunião** (o padrão) ou **reunião e falha grave**. O que chega aberto
  recolhe depois que o mouse passa por ele e sai.
- **Som**: em **Ajustes → Avisos → Pop-up → Som dos avisos**, escolha o toque e o volume: o bipe (o padrão), seis sons
  suaves, sem som ou um arquivo seu. Reuniões e convites, lembretes de tarefas e falhas graves podem ter um som próprio. O
  arquivo é copiado para a pasta do Canto neste computador e não entra no backup.
- **Um cartão por PR**: CI que falhou, mudanças pedidas, CI que passou e revisão pedida do mesmo PR dividem um cartão com
  linha do tempo; o que um evento mais novo resolve aparece riscado. O cartão mostra autor, descrição e checks.
- **Reunião e convite**: quem organiza fica no topo, com a foto, junto da contagem (em segundos no último minuto), do
  horário e do local, que abre no mapa. Abaixo vêm a pauta com a formatação do Google, os anexos, o trecho da última
  transcrição e as notas anteriores. Os convidados aparecem em até três linhas e **+N** abre a lista inteira, com filtro
  por resposta. O convite avisa quando você já tem algo na hora e aceita **aceitar**, **talvez** ou **recusar**.
- **Fila por origem**: com vários avisos, as abas do pop-up se agrupam por origem (GitHub, GitLab, agenda) e cada grupo
  recolhe. A seta ao lado de **fechar** fecha a fila inteira.
- **Ações rápidas**: aceitar, talvez ou recusar um convite; aprovar, pedir mudanças, fazer merge, virar rascunho,
  fechar, comentar ou reagir num PR, sem sair do aviso.
- **Pilha**: no **Cartão completo**, troque para a pilha com limite (até 3 cartões,
  informativos na bandeja, resolvidos somem sozinhos), escolha a disposição e ligue o fechamento automático.
- **Texto**: o conteúdo do aviso sai em markdown, e os links abrem no navegador.

| Linha, com os detalhes ao passar o mouse | Reunião já aberta |
|---|---|
| ![Três avisos em linha com os detalhes de um deles ao lado](prints/app/203-avisos-linha-detalhes.png) | ![Aviso de reunião aberto com pauta e convidados](prints/app/204-avisos-reuniao-aberta.png) |

| Ícone na borda | No mini-dashboard |
|---|---|
| ![Avisos como ícones na borda da tela](prints/app/205-avisos-borda.png) | ![Mini-dashboard aberto na lista de avisos](prints/app/206-avisos-pilula.png) |

| Onde escolher |
|---|
| ![Ajustes com as quatro formas de aviso e o que já chega aberto](prints/app/207-ajustes-avisos-discretos.png) |

| Som de cada tipo de aviso |
|---|
| ![Ajustes com o som de cada tipo de aviso, o volume e um som próprio](prints/app/208-ajustes-som-avisos.png) |

| Convite na hora de outro compromisso | Reunião com 150 convidados |
|---|---|
| ![Convite dizendo o que já ocupa aquela hora](prints/app/225-aviso-convite.png) | ![Lista de 150 convidados com filtro por resposta](prints/app/224-aviso-150-convidados-lista.png) |

| Um cartão por PR | Ações rápidas |
|---|---|
| ![Aviso com um cartão por PR](prints/app/170-alerta-cartao-por-pr.png) | ![Ações rápidas pedindo confirmação de merge](prints/app/171-alerta-acoes-rapidas.png) |

## Aparência e atalho

- Skins, escolhidas em **Ajustes → Visual**: **padrão**, **Hueco Mundo** (Bleach), **Drácula**, **Glass** (mostra o papel de parede borrado, usa a cor dele e segue o claro/escuro do sistema), **Aurora** (violeta e rosa, pensada para o layout Dock), **Claro**, **Grafite** e **Sistema**, que segue o tema
  claro/escuro do sistema operacional e troca sozinha quando ele muda. Todas passam AA em todo texto.
- **Tamanho da interface**, em **Ajustes → Tamanho da interface**: **compacta**, **padrão** ou **confortável** —
  escala texto e espaçamento juntos, como um zoom do widget inteiro. A janela pode ser redimensionada pelas
  bordas se o conteúdo não couber na densidade escolhida.
- **Atalhos** — `Alt+1`…`Alt+9` trocam de aba, `F11` entra e sai da tela cheia, `N` cria tarefa ou card, `/` busca na aba
  atual, `Ctrl+K` abre a busca global, `Ctrl+Shift+P` abre a paleta de comandos, `Alt+L` tranca e `?` mostra a lista. Teclas soltas não valem dentro de campos de texto.
- **Busca global** (`Ctrl+K`) busca ao mesmo tempo nas tarefas de hoje, nas notas e no clipboard; escolher um resultado
  troca de aba e já leva o texto buscado para o campo de busca daquela aba. `Enter` abre o primeiro resultado sem
  precisar descer com as setas, os trechos que combinam aparecem destacados em todas as fontes (ignorando acentos e
  maiúsculas) e a dica `↑↓ escolhe, Enter abre o primeiro resultado, Esc fecha` fica sempre visível. Tarefas de outros
  dias ficam de fora: hoje o app não tem como navegar até outro dia, então um resultado assim não teria para onde ir.
  Na aba Tarefas, o campo de busca destaca o trecho que combinou e mostra abaixo de cada tarefa qual subtarefa
  (`↳ subtarefa:`) ou contexto (`↳ contexto:`) explicou o resultado.
- **Paleta de comandos** (`Ctrl+Shift+P`, `Cmd+Shift+P` no macOS) lista as ações do app pelo nome: ir para cada aba
  visível, nova tarefa, nova nota, busca global, buscar na aba atual, entrar na próxima reunião, copiar o resumo do dia,
  abrir ajustes, trocar de tema, modo privacidade, tela cheia, esconder o widget e trancar o cofre. A busca é
  aproximada e ignora acentos (`ntrf` acha "Nova tarefa"); `↑`/`↓` escolhem, `Enter` executa e `Esc` fecha.
  As últimas cinco ações voltam em **Recentes** quando ela abre vazia.
  `Ctrl+K` continua sendo a busca de conteúdo; a paleta é para ações.
- Atalho global **Ctrl+Alt+C** (`Ctrl+Cmd+C` no macOS) mostra/esconde o widget; troque a combinação em **Ajustes > Atalhos**.
- Botão direito no ícone da bandeja: no topo do menu ficam os eventos de hoje; clique para entrar no Meet (ou abrir no Agenda).
- **tarefas** — clique duplo no título renomeia a tarefa; `Enter` confirma, `Esc` cancela.
- **notas** — no editor, `Ctrl+Enter` salva e `Esc` cancela.
- A lista de tarefas vira sozinha à meia-noite, sem precisar reabrir o widget.
- **Teclado** — as abas seguem o padrão do WAI-ARIA: `Tab` entra na barra, `←`/`→` trocam de aba,
  `Home`/`End` vão às pontas. Todo controle mostra anel de foco, e o excluir aparece também no foco.
- **Senha** — "mostrar senha" na tela do cofre; ao criar, o mínimo de 4 caracteres fica visível.
- **Agenda** — cada evento diz em texto se é **agora**, **em 1h35** ou **encerrado**, sem depender só da cor.
- **Desfazer** — excluir tarefa, card ou item do clipboard (e limpar o histórico) não pede confirmação:
  um aviso no rodapé oferece **desfazer** por 6 s, com o prazo pausado enquanto o mouse ou o foco
  estão nele. Erros ficam até serem fechados; erro de pasta de transcrições aparece na própria aba.

### Acessibilidade das skins

Critérios aplicados, com o antes/depois em [`docs/prints/ux`](prints/ux):

| Regra | Fonte | Como ficou |
|---|---|---|
| Texto ≥ 4.5:1 | WCAG 2.2 — 1.4.3 | token `faint` clareado nas 3 skins; `on-accent` branco no Hueco Mundo |
| Borda de campo ≥ 3:1 | WCAG 2.2 — 1.4.11 | token `line` só para bordas de input |
| Alvo ≥ 24×24 px | WCAG 2.2 — 2.5.8 | skins, esconder, trancar, links e excluir com área de 24 px |
| Foco visível | WCAG 2.2 — 2.4.7 | `:focus-visible` global na cor de destaque |
| Abas por teclado | WAI-ARIA APG — Tabs | `TabBar` com `tablist`/`tab`/`tabpanel` e setas |
| Divulgação progressiva | NN/g | credenciais OAuth recolhidas quando a conta já está conectada |

### Movimento

Animações só onde mostram causa e efeito: item criado, item excluído, aviso chegando, troca de aba e cofre abrindo. Quadros de 0 a 200 ms, antes e depois, em [`docs/prints/ux-animacoes`](prints/ux-animacoes).

| Regra | Fonte | Como ficou |
|---|---|---|
| Entrar em 150–250 ms, sair mais rápido | NN/g — Animation Duration; Card, Moran & Newell (ciclo perceptivo ~100 ms) | tokens `--animate-*` em `styles.css`: aba 150, item 200, cofre 250, saída 150 |
| Desacelerar ao entrar, acelerar ao sair | Dragicevic et al., CHI 2011; Heer & Robertson, 2007 | `--ease-entrar` / `--ease-sair` |
| Só `transform` e `opacity` | web.dev — High-performance animations | nenhuma animação de layout; auditado com `document.getAnimations()` |
| Animar só o que muda | Tversky, Morrison & Bétrancourt, 2002 | lista não reanima a cada recarga, só itens que surgiram depois dela (`useNovos`) |
| Respeitar "reduzir movimento" | WCAG 2.2 — 2.3.3; `prefers-reduced-motion` | sem deslocamento: fade de 100 ms, e exclusões somem na hora |

| padrão | Hueco Mundo | Drácula |
|---|---|---|
| ![Skin padrão](prints/30-skin-padrao.png) | ![Skin Hueco Mundo](prints/31-skin-hueco-mundo.png) | ![Skin Drácula](prints/32-skin-dracula.png) |

Atalho global escondendo e trazendo o widget de volta:

| Ctrl+Alt+C | Ctrl+Alt+C de novo |
|---|---|
| ![Widget escondido](prints/33-atalho-escondeu.png) | ![Widget de volta](prints/34-atalho-voltou.png) |

## Segurança

- **Auto-trava** — em **Ajustes → Segurança**, escolha destrancar por 5, 15 (padrão), 30 ou 60 min sem uso;
  passado esse tempo o cofre tranca sozinho e a chave sai da memória. Também dá para escolher **nunca (só trancar manualmente)**.
- **Destravar com Windows Hello** (quando o computador tem o suporte), em **Ajustes → Segurança**. A senha
  mestra continua sendo o único jeito de abrir um backup em outra máquina.
- **Destravar com Touch ID no macOS** — mesmo lugar, mesma ideia: a senha mestra fica guardada no Chaveiro do
  sistema, protegida por biometria; o macOS mostra o prompt do Touch ID sozinho ao ler o item. Melhor esforço:
  sem um Mac para compilar e testar, só a CI de macOS confirma que funciona de fato.
- **Últimos desbloqueios** — em **Ajustes → Segurança**, a lista "últimos desbloqueios" mostra quando (e por
  senha, Windows Hello ou Touch ID) o cofre foi destrancado nas últimas 20 vezes, para notar um acesso que você
  não fez.
- **Modo privacidade** — o ícone de olho no topo (ou `Alt+P`) borra o texto dos cards de clipboard e notas na
  hora, sem apagar nada; os botões continuam funcionando. Útil antes de compartilhar a tela. Não persiste entre
  aberturas do app: cada abertura começa sem o modo ativo.

## Janela

- Ancorada na **work area** do monitor atual (fora da barra de tarefas/dock), margem de 16 px.
- Sem decoração e fora da barra de tarefas; arraste pelo cabeçalho e redimensione pelas bordas.
- Fundo fora dos cantos arredondados totalmente transparente no Windows, macOS e Linux. No macOS isso usa a
  API privada de transparência (`macOSPrivateApi`), o que impede publicar na Mac App Store; no Linux depende de
  um compositor ativo.
- **Tela cheia** pelo botão ⤢ do topo ou `F11`. Em tela cheia a posição e o tamanho do canto não são
  sobrescritos: ao sair, o widget volta ao que era. É o modo **Maximizado**: a aba aberta ocupa a janela inteira.
- **Avisos** pelo sino do topo, que fica sempre no cabeçalho (preenchido e com o número quando há pendentes): em
  qualquer modo (Normal ou Maximizado) ele abre a tela de avisos sobre a janela, com um card por aviso pendente e suas
  ações, **dispensar todas** e, embaixo, o que foi **resolvido hoje** — sem nada pendente é por ele que se chega ao
  que foi resolvido. `Esc` ou **voltar** fecha e devolve o foco ao sino.
- **Modos** pelo ícone de painel no topo (ao lado do olho), pela paleta (`Ctrl+Shift+P`) ou pelo menu da bandeja:
  **Mini** (só um trilho na borda direita da tela, com um traço por aviso pendente; passe o mouse para ver os
  ícones e o texto, clique para abrir o Canto já nesse aviso), **Escondido** (só na bandeja), **Normal** e
  **Maximizado**. O Mini é lembrado entre as aberturas e não mexe na posição e no tamanho salvos da janela normal.
  Com o Mini ligado os avisos aparecem no trilho em vez do pop-up; a notificação do sistema continua.
- **Jogos em tela cheia**: com um app em tela cheia na frente (Windows), o Canto segura o pop-up e a notificação do
  sistema para não tirar o jogo da tela cheia, e avisa quando você sai. Desligue em **Ajustes → Jogos e tela cheia**.
- **Sem rede**, o topo mostra o selo "sem conexão". Uma janela que falha ao desenhar mostra a mensagem com **tentar de
  novo** e **fechar**, em vez de ficar invisível bloqueando cliques.
- Posição e tamanho ficam em `janela.json`. Se o monitor sumir ou a janela não couber mais, ela volta ao canto.
  Em **ajustes**: "sempre na frente das outras janelas" e "voltar ao canto e ao tamanho original".
- Fechar apenas esconde. Ícone na bandeja: mostrar/esconder, **entrar na próxima reunião com Meet** (atualiza
  sozinho a cada ~90 s enquanto o cofre está destrancado), trancar cofre, sair. O atalho global
  **Ctrl+Alt+M** (`Ctrl+Cmd+M` no macOS) faz a mesma coisa sem abrir o menu; se ele já estiver em uso por outro
  aplicativo, o Canto usa **Ctrl+Alt+Shift+M** (`Ctrl+Cmd+Shift+M` no macOS). Sem reunião em breve, não faz nada.
- **Indicador no ícone**: soma tarefas de hoje ainda não concluídas com PRs/MRs com revisão pedida a você.
  No macOS aparece o número exato no Dock; no Windows e Linux, um ponto vermelho (a API do sistema não dá
  para desenhar números sem depender de uma fonte).

## Atualizações

**Ajustes → Atualizações** mostra a **versão instalada** e a **última publicada** (com a data), verificadas ao abrir
a aba ou em **verificar agora**. Havendo versão nova, aparecem as notas do release e o botão **atualizar para X e
reiniciar**: o Canto baixa mostrando o progresso, confere a assinatura, instala e abre de novo com o cofre trancado.
Em fundo, o app verifica 5 s depois de abrir e a cada 6 h (ou 1, 12 ou 24 h, ou nunca, em Ajustes), e avisa uma vez por versão nova com um atalho para
Ajustes. Sem internet, o aviso de fundo fica quieto; a seção mostra o erro quando você pede para verificar.

No Windows, o instalador roda em modo passivo (só a barra de progresso) e usa o mesmo formato da instalação
original, `.exe` ou `.msi`. No macOS e no Linux, o app se reinicia sozinho depois de instalar.

| Versão nova disponível | Depois de atualizar |
|---|---|
| ![Seção Atualizações com versão nova](prints/app/15-atualizacao-disponivel.png) | ![Seção Atualizações em dia](prints/app/16-atualizado.png) |

## Iniciar junto com o computador

Ligado por padrão na primeira execução do app instalado e controlável na aba **ajustes** ("abrir o Canto ao ligar o
computador"). A partir daí a escolha do usuário manda: o padrão não volta a ligar o que ele
desligou. Quando o sistema abre a app no boot, ela sobe com `--autostart` e fica **apenas na
bandeja**, sem pular na tela; o cofre continua trancado até a senha ser digitada.
Builds de debug (`tauri dev`) não registram nada no boot.

Só roda **uma instância**: abrir o Canto de novo com ele na bandeja apenas traz o widget para a
frente.

No Windows a entrada vive em `HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Run` (valor
`Canto`); no macOS/Linux, no launcher de sessão do usuário.
