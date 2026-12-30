# Changelog

Mudanças visíveis para quem usa o Canto. Formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
versões em [SemVer](https://semver.org/lang/pt-BR/).

## [Não publicado]

### Adicionado

- **Visão de semana na Agenda**: a Agenda ganha a aba **Semana**, com os sete dias de segunda a domingo lado a lado num só relance. Cada dia mostra os eventos de dia inteiro em chips e os compromissos com horário, título, local e marca de Meet; o dia de hoje fica destacado com a linha do horário atual e a contagem de eventos. Um clique no cabeçalho do dia abre aquele dia em **Hoje** e um clique no evento abre os detalhes (inclusive o botão do Meet) já no dia certo; as setas e as teclas `[`/`]` andam uma semana por vez e `H` volta para a semana de hoje. O modo privacidade borra títulos e locais da grade mantendo horários e contagens nítidos. Usa os mesmos eventos do Google Calendar e dos outros calendários `.ics`, sem novas permissões nem chamadas de rede além da leitura que a Agenda já faz; semanas cheias são lidas por inteiro (até 500 eventos, acompanhando as páginas do Google) sem cortar os últimos dias.
- **Foto do autor no aviso de PR**: a notificação de um PR ou MR mostra quem o abriu. Em Ajustes > Avisos > Pop-up, **Foto do autor do PR** escolhe **à esquerda** (padrão), **à direita** ou **não mostrar**. Vale para a linha, o ícone na borda, a pílula e o cartão completo; sem foto, ficam as iniciais.
- **Item exato do Ctrl+K em todas as fontes**: cada linha da busca global agora abre o item escolhido de verdade também em Contatos, Gmail, Rotinas, Leituras, Drive e Avisos: o card do contato abre com e-mail, cargo e empresa; o e-mail exato fica selecionado com a barra de ações em lote; a rotina certa abre expandida; a leitura e o arquivo do Drive ficam destacados (limpando filtros, busca ou pasta que os esconderiam); e o aviso exato recebe foco no painel de notificações. A busca por grupo segue filtrando a aba como antes.
- **Tarefa de qualquer dia pelo vínculo da nota e pelo Ctrl+K**: clicar no vínculo de uma nota que aponta para uma tarefa adiada, antiga ou de outro mês agora abre o Planejador no dia exato dela com os detalhes expandidos, em vez de cair numa aba Tarefas sem a tarefa; o `Ctrl+K` também encontra tarefas fora da semana atual (até 5 resultados por título, ignorando acentos e maiúsculas) e cada linha abre o mesmo dia no Planejador. Tarefas concluídas continuam acháveis, as de rotina pausada ficam ocultas, e uma busca que falha não bloqueia os outros resultados nem o "nada encontrado".
- **Vínculo de nota abre o item exato**: clicar no vínculo de uma nota abre a tarefa ou o evento exatamente vinculado em vez de só trocar de aba: a tarefa aparece com os detalhes abertos (inclusive concluídas e, se mudou de dia na semana, no Planejador no dia certo) e o evento da Agenda abre expandido. Se o item foi apagado ou não existe, a aba abre normalmente; o modo privacidade continua borrando o rótulo do vínculo.
- **Abas mostram o que está esperando por você**: a barra de abas, a barra lateral, o dock, a barra do celular e o menu "mais" ganham um contador discreto no canto de cada aba com pendências: revisões atrasadas e CI falhando no GitHub e no GitLab, e-mails não lidos no Gmail, convites e reuniões em aberto na Agenda e agentes de IA esperando você. O contador some com o cofre trancado e no modo privacidade, fica limitado a 99 e o menu "mais" ganha um ponto quando alguma aba escondida tem pendência. Usa os mesmos dados já carregados pelo Resumo do dia e pela pílula, sem novas chamadas de rede nem configurações.
- **Tori, o canário que ajuda no seu dia**: o passarinho da pílula ganhou nome e serviço. Clique nele e ele **diz o que fazer agora**, com uma tarefa que cabe antes do próximo compromisso e os botões **Focar agora**, **Sugerir outra** e **Concluir**. **Solte um texto ou link nele**: texto curto vira tarefa, já com a data e a hora escritas, e link ou texto longo vira nota, com **Desfazer**. Ele também **lembra da pausa** depois de 90 minutos seguidos (a pausa de 5 minutos segura os avisos), **avisa da chuva** só quando ela pega um compromisso com endereço nas próximas 3 horas, **comemora os aniversários** dos seus contatos e, a partir das 18 h, **fecha o dia com você** e passa o que sobrou para amanhã. Quando tem algo a dizer, mostra **uma linha** na pílula, uma vez por assunto e por até 10 minutos; ele nunca abre a pílula sozinho e dorme no foco, em reunião e no não perturbe. Cada animação dura alguns segundos e para, em vez de rodar sem fim. No app, ele aparece com as tarefas do dia feitas, no cofre trancado, quando há versão nova e quando a rede não responde. **Tudo vem ligado para quem já usa o canário**; em Ajustes > App > Mini-dashboard dá para trocar o nome, deixar só a pose, desligar cada função ou o canário inteiro. Nada disso usa IA nem envia dados novos: usa a agenda, as tarefas, os contatos e a previsão que o Canto já lê.
- **Canto sem senha, se você preferir**: ao criar o cofre, **Usar sem senha**; para quem já usa, Ajustes > Cofre > Segurança > **usar sem senha**, que pede a senha atual. O Canto passa a abrir direto e não tranca mais: somem o botão, o atalho e a opção de trancar sozinho. O que se perde: quem usar o computador, ou copiar a pasta do Canto, vê tudo e pode usar as contas conectadas. Exportar backup e usar a pasta sincronizada pedem uma senha, porque sem ela o arquivo só abriria neste computador. **Criar senha mestra**, no mesmo lugar, volta a trancar. Sem mexer em nada, continua tudo como está. Quem só não quer que o Canto tranque sozinho já podia, e pode, escolher "nunca" em "trancar sozinho após".
- **Microanimações no app inteiro**: os ícones respondem ao mouse e ao teclado com um gesto do que fazem (o sino balança, atualizar gira, o + vira), a aba entra do lado em que ela está com as linhas em cascata logo atrás, o sublinhado desliza até a opção escolhida, os contadores rolam quando mudam, a marca de feito se desenha e a tarefa mostra a marca de leve antes do clique. Menus e janelas agora também saem com um esmaecer curto, a mensagem do rodapé mostra numa linha fina quanto falta para sumir, e a senha errada balança o campo. Buscar e filtrar não reanimam a lista, nada fica se mexendo com o app parado, e tudo some quando o sistema pede menos movimento.
- **Som dos avisos à sua escolha**: em Ajustes > Avisos > Pop-up, escolha o toque e o volume dos avisos. Além do bipe de sempre, há seis sons suaves (**Gota, Sino, Marimba, Harpa, Brisa e Cristal**), **sem som** e um **arquivo seu** (MP3, WAV, OGG, M4A, AAC ou FLAC, de até 2 MB e 1 minuto; tocam os 10 primeiros segundos). Reuniões e convites, lembretes de tarefas e falhas graves podem ter um som próprio ou seguir o dos outros. Ao trocar, o som toca na hora. Quando vários avisos chegam juntos, toca um som só, o do mais urgente. O Canto guarda uma cópia do arquivo neste computador, fora do backup; se ela sumir ou não tocar, o aviso volta ao bipe. Sem mexer em nada, continua o bipe.
- **Prévia do que a captura vai criar**: ao digitar no campo de nova tarefa, uma linha logo abaixo mostra o dia, o horário e a prioridade que o Canto entendeu (`será criada: sáb., 10/10 · 14:30 · alta`), sem esperar o Enter. Um token não reconhecido não vira chip, então um erro de digitação fica visível antes de salvar; com texto comum ou o campo vazio a linha continua oculta e nada muda na criação.
- **Widgets por contexto**: o que cabia só no mini-dashboard agora também vira janelas soltas, quantas você quiser: Meu dia, Código, Agentes de IA, Computador, Dev local, Mensagens, Lá fora, Música, Anotar e um em branco para montar do zero. Cada um é um **cartão** ou uma **pílula** que abre ao passar o mouse, vai para **qualquer lugar da tela** e de qualquer monitor (arraste, use as setas ou escolha no mapa), e tem o próprio alfinete: **no topo das janelas ou atrás delas**. Dá para ter dois do mesmo assunto, misturar itens de vários, mudar ordem, tamanho e opacidade, travar a posição e sumir com app em tela cheia. As linhas agem ali mesmo: entrar na reunião, concluir ou anotar uma tarefa, copiar de novo, pausar a música. Tudo em Ajustes > App > Widgets.
- **Arranjos de widgets**: guarde conjuntos com nome e troque com um clique, ou comece por Trabalho, Reunião, Foco ou Uma pílula. **Trazer todos à frente**, em Ajustes e no menu da bandeja, mostra até os que ficam atrás das janelas. Com o cofre trancado, os widgets só mostram o que não é seu: computador, clima, mercado, música e hora. No Linux com Wayland nenhum programa escolhe onde a janela fica, então a página avisa e os widgets pedem uma sessão X11.
- **Avisos discretos, com detalhes ao passar o mouse**: em vez do cartão grande, cada aviso chega como **uma linha** no canto; o mouse em cima abre os detalhes ao lado, com todos os botões, e um clique fixa. Com vários, ficam 3 linhas com as mais graves primeiro, "mais N" e "fechar todos". Em Ajustes > Avisos > Pop-up dá para trocar por **ícone na borda** (o título fica 4 segundos e encolhe), **no mini-dashboard** (nada no canto; a pílula mostra o título, depois um contador, e abre a lista) ou o **cartão completo** de antes, com os dois modos dele. Também dá para escolher o que **já chega aberto**: nenhum, só reunião (o padrão) ou reunião e falha grave. **Quem já usa o Canto passa a ver a linha**; para voltar, escolha "Cartão completo". A linha não pisca nem rouba o teclado, e funciona só com o teclado (`Tab` abre, `Enter` vai aos botões, `Esc` recolhe).
- **Números do Resumo do dia abrem o bloco**: na aba Home, clicar em reuniões, tarefas, revisões ou e-mails agora abre o bloco correspondente mesmo que estivesse recolhido e rola até ele — antes o número podia levar a um cabeçalho vazio. Reuniões passam a contar também os convites sem resposta e revisões contam também as CI falhando, então nenhum atalho fica desabilitado enquanto o bloco está visível; os resumos dos blocos recolhidos de Agenda e Código mostram a mesma contagem. O que você recolheu continua lembrado entre sessões.
- **Busca global que abre o item exato**: no `Ctrl+K`, `Enter` abre o primeiro resultado de verdade, não o cabeçalho do grupo, e cada linha leva ao item certo: tarefa abre os detalhes (inclusive concluídas e as de outros dias no Planejador), nota abre no editor, transcrição abre no leitor com o trecho destacado, copiado foca o card no Clipboard e evento da Agenda abre o evento e o link do Meet quando existe. A busca ganha rotinas, avisos, leituras, Gmail, Drive e contatos (até 5 cada, com falha silenciosa), e "nada encontrado" só aparece depois que todas as fontes respondem. Os trechos que combinam continuam destacados ignorando acentos e maiúsculas, e `#tag` segue sem destaque; as setas pulam os cabeçalhos de grupo, o primeiro resultado fica realçado e a dica `↑↓ escolhe um resultado, Enter abre, Esc fecha` fica sempre visível. Modo privacidade e cofre trancado continuam iguais.
- **Sem horário na Agenda**: as tarefas sem hora na bandeja "Sem horário" mostram o horário exato (`HH:MM`) que um toque vai agendar — antes a hora só ficava no tooltip, invisível no toque e no teclado. Com duas ou mais tarefas, o botão **agendar todas (N)** agenda uma após a outra nos primeiros horários livres e confirma num aviso só; um toque numa tarefa continua agendando só ela, e sem horário livre o chip fica desabilitado como antes.
- **Fila da pílula**: quando mais de uma coisa disputa o mini-dashboard em "uma coisa por vez" — um código de acesso junto de uma reunião em 1 min e uma tarefa em foco, por exemplo — um chip `1/3 ›` aparece ao lado e um clique mostra a próxima com a ação dela (**Copiar**, **Entrar**, **Pausar** ou **Ver**), sem abrir o resumo. Antes a pílula mostrava só a de maior prioridade e escondia as outras. A ordem é a de sempre (código, imagem, reunião, agente, foco, música e calma), o contador volta ao início quando chega algo novo e o chip some quando só há uma coisa; nada é gravado nem sai do cofre, e o modo privacidade continua borrando o conteúdo.
- **Um canário mora na pílula**: um passarinho em pixel art mostra num olhar como andam as coisas. Ele **canta** por um minuto quando a CI de um PR seu ou da main passa, **desmaia** quando a main quebra, põe **capacete** quando um endpoint da aba Status API cai, **bica a pílula** quando um PR seu está sem revisão há mais horas que o limite dos avisos, e **dorme** no modo foco, no não perturbe ou com uma tarefa em foco. A pílula aberta diz o motivo, e um clique leva ao job que falhou, o que já põe o canário de pé. Para isso, com o GitHub conectado, o Canto lê a main de até 6 repositórios em uso (os seus com push nos últimos dois dias e os compartilhados com PR seu aberto) a cada 5 minutos, ou 90 segundos enquanto uma CI roda; os nomes ficam só na memória e somem com o cofre trancado. Fica parado quando o sistema pede menos movimento. **Vem ligado para quem usa o mini-dashboard**; desligue em Ajustes > Mini-dashboard > Itens.
- **Aviso de aniversário**: o Canto avisa a partir das 9 h quem faz aniversário hoje, com **dar parabéns** no WhatsApp já com a mensagem escrita para quem tem número, e a partir das 18 h quem faz aniversário amanhã. Vários no mesmo dia viram um aviso só, com a idade quando o Google sabe o ano. Se o Canto estiver fechado no horário, o aviso toca ao abrir, até a meia-noite. Usa os aniversários dos seus contatos do Google e **vem ligado** para quem tem a conta conectada; em Ajustes > Avisos > Lembretes dá para desligar cada um e mudar os horários. Quem conectou o Google antes da aba Contatos precisa reconectar a conta.
- **Agentes de IA na pílula**: na aba Agentes, adicione as suas contas do **Claude Code, Codex, OpenCode, LiteLLM e Antigravity**, quantas de cada quiser (até 12), cada uma com nome e pasta. A pílula avisa quando um agente **espera a sua aprovação** ou **terminou**, com o projeto e a conta, e um anel mostra quanto do limite já foi. Codex e Antigravity informam o plano, o LiteLLM o orçamento da chave, e o Claude Code depois da primeira resposta nos planos por assinatura; o OpenCode só avisa. O Antigravity não avisa quando espera aprovação. Ao adicionar, o Canto põe os avisos na configuração da ferramenta, na pasta escolhida, sem mexer no que é seu, e tira tudo quando você desliga ou remove a conta. Ele guarda só o nome da pasta do projeto, nunca a conversa. No Codex, confie nos avisos uma vez com `/hooks`.
- **Música na pílula**: com o mini-dashboard em "uma coisa por vez" e nada mais urgente na hora, a pílula mostra a faixa que toca em outro programa, com **pausar** e **próxima** ali mesmo. Pausada, ela some depois de um minuto. Funciona no Windows (10 1809 ou mais novo) e no Linux, com qualquer programa que apareça nos controles de mídia do sistema, vídeos do navegador incluídos; no macOS a Apple não abre isso a outros programas. Nada é guardado nem enviado. Desligue em Ajustes > Mini-dashboard.
- **Outros calendários na Agenda**: em Ajustes > Outros calendários, cole o endereço `.ics` de uma escala, de feriados ou do Outlook, iCloud ou Proton (até 10). Os eventos entram na Agenda com o nome do calendário, tocam o aviso de reunião e funcionam mesmo sem conta Google. O Canto só lê: relê a cada 15 minutos, desligue um calendário sem apagar, e o endereço fica cifrado neste computador, fora do backup.
- **Imagem copiada na pílula, pronta para arrastar**: com o mini-dashboard em "uma coisa por vez", uma captura de tela ou imagem copiada aparece na pílula por 15 segundos. Arraste a miniatura para um chat, um e-mail ou uma pasta; um clique abre a imagem na janela dos copiados. Ao arrastar, a imagem vira um PNG sem cifra numa pasta do Canto, apagado em até 2 minutos, ao trancar o cofre ou ao sair. Sem arrastar, ela continua só cifrada. O modo privacidade borra a miniatura, e nada aparece com o histórico de copiados desligado ou o cofre trancado.
- **Imagens no histórico de copiados**: capturas de tela e imagens copiadas entram na lista com miniatura, na aba Clipboard e na janela do `Ctrl+Alt+H`. `Enter` ou um clique copia a imagem inteira de volta, e dá para fixar, apagar, desfazer e filtrar por "imagem". Cada uma fica num arquivo próprio, cifrado com a chave do cofre, só neste computador. Ficam as 20 mais recentes (até 100 MB somados) e até 20 fixadas; acima de 20 MB ou de 50 megapixels a imagem não entra. Se a mesma cópia traz texto e imagem, vale o texto. O modo privacidade borra as miniaturas, e o servidor MCP não entrega imagens. Dá para desligar em Ajustes → Dados e contas → Histórico do clipboard.
- **Código de acesso na pílula (opcional)**: ligue em Gmail → avisos de e-mail e, quando chegar um e-mail com código, a pílula do mini-dashboard mostra o número e quem mandou, com **Copiar** ao lado, por até 5 minutos. O Canto olha só remetente, assunto e trecho dos e-mails novos, com o cofre aberto. O código fica só na memória e não entra no histórico de copiados, nem se você copiar direto do navegador. Com o modo privacidade ligado, ele aparece borrado.
- **Copiados com prévia, de qualquer app**: `Ctrl+Alt+H` (`Ctrl+Cmd+H` no macOS) abre uma janela rápida com o que você copiou. Digite para buscar, as setas escolhem, a prévia aparece ao lado (cor pintada, JSON com recuo, código em fonte própria), `Enter` copia o original e fecha, `Esc` fecha. O Canto não cola sozinho: depois é só `Ctrl+V`. A janela respeita o modo privacidade, só lê o histórico quando é aberta e o tira da tela ao perder o foco; com o cofre trancado, o atalho mostra a tela de desbloqueio.
- **A pílula do mini-dashboard mostra uma coisa por vez e cresce**: ela mostra a reunião que começa em até 10 minutos (com **Entrar** ali mesmo), senão a tarefa em foco com o cronômetro, senão a hora e dois dos seus itens, com o que precisa de atenção na frente. Ao passar o mouse ou clicar, a própria pílula cresce e vira o resumo do dia: foco, próximos eventos com hora e local, próxima tarefa, revisões pedidas e os outros itens que você escolheu. O movimento é de mola, e some quando o sistema pede menos movimento. **Quem já usa a pílula passa a ver esse formato**; para voltar à linha com todos os itens, use Ajustes → Mini-dashboard → Aparência → "todos os itens".
- **Glass com a cor do seu papel de parede**: a skin Glass agora mostra o papel de parede borrado atrás da janela e tira dele a cor de destaque, sem brilho nem degradê. Vermelho não vira destaque, porque no Canto ele significa erro. Com o sistema no claro, o Glass fica claro. A opacidade sobe sozinha quando o fundo atrapalharia a leitura. A imagem é lida só neste computador e não é guardada. Funciona no Windows, no macOS e no Linux com GNOME; sem papel de parede legível (cor lisa, vídeo, outros ambientes), fica um painel sólido azul. No macOS, uma imagem em Mesa, Documentos ou Downloads não é lida, para não pedir permissão.
- **Aba Google Tarefas (opcional)**: em Ajustes > Abas visíveis, marque "Google Tarefas" para a lista do Google sair de Tarefas e ganhar aba própria, com lista ou grade, notas, edição e o login do Google ali mesmo. Vem desmarcada: sem mexer em nada, ela continua no fim da aba Tarefas. Vale também por perfil; perfis já salvos mantêm a lista dentro de Tarefas.
- **Aba Rotinas**: junte passos que você repete e rode tudo com um clique ou deixe rodar no horário. Cada passo pode **abrir uma página**, **abrir um programa** (com argumentos), **chamar um webhook** (GET, POST, PUT, PATCH ou DELETE, com corpo e um cabeçalho secreto) ou ser marcado à mão. O resultado aparece ao lado de cada passo ("página aberta", "HTTP 503 · ..."); o que falhou continua aberto e pode rodar de novo sozinho. A rotina tem dias (os mesmos de Tarefas, mais "todo mês"), horário com o lembrete de sempre, quatro semanas de histórico, sequência de dias, pausa e edição que não mexe nos dias passados. Tarefas que já se repetem aparecem aqui também. Para rodar sozinha, o Canto precisa estar aberto e destrancado; rotina com horário perdido **não roda atrasada**, a aba avisa. Páginas, programas e webhooks ficam cifrados só neste computador (não sincronizam nem entram no backup) e o endereço e o segredo do webhook não voltam para a tela. A aba já vem visível, depois de Home; quem usa `Alt+6` em diante para trocar de aba vai ver as seguintes andarem uma posição.
- **Rotinas para agentes de IA (MCP)**: `list_routines` mostra a um agente as rotinas, os passos, o dia de hoje, a última execução e a sequência; `run_routine` roda uma rotina que você já cadastrou e devolve o resultado de cada passo. Rodar tem interruptor próprio em Ajustes > MCP, desligado por padrão, e quem já tinha ligado outras ações não libera isto sem querer. O agente não cria nem edita o que uma rotina abre, não vê caminho de programa nem endereço de webhook, não repete uma rotina já feita no dia sem pedir e não roda uma pausada.
- **Duplicar card de nota**: ao passar o mouse sobre um card (ou pelo teclado), o botão de copiar cria na hora uma nota nova com o mesmo conteúdo, tags e vínculo, com o título acrescido de " (cópia)" e sem herdar o alfinete. A cópia aparece no topo das recentes e um aviso confirma a duplicação; o título é cortado para caber no limite do cofre.
- **Marcar todas as leituras como lidas**: a aba Leituras ganha o botão "marcar todas como lidas" ao lado de "atualizar"; um clique marca de uma vez todas as leituras da lista atual (o comando Rust `reads_mark_all` grava as marcas numa única escrita, sem duplicatas e respeitando o limite do histórico) e o botão se desabilita quando não há mais nada não lido.
- **Adiar tarefas**: nos detalhes de uma tarefa (ícone de relógio), os botões "adiar +1 dia" e "+7 dias" e o campo de data movem a tarefa para outro dia em um clique; o menu "⋯" da lista ganha "adiar pendências para o amanhã", que leva todas as tarefas abertas do dia de uma vez. Um aviso com "desfazer" devolve cada tarefa ao dia original, e séries recorrentes continuam no seu dia.
- **Paleta de comandos com histórico**: as últimas cinco ações executadas aparecem numa seção "Recentes" no topo da paleta quando ela abre vazia e desempatam a busca enquanto você digita. O histórico fica neste computador com as outras preferências; ações de abas ocultas não aparecem.
- **Reordenar as abas**: em Ajustes > Abas, a nova lista "Ordem das abas" deixa arrastar cada aba visível pela alça ou mover com as setas (também pelo teclado). A ordem vale para a barra de cima, a lateral e o dock, e Alt+1, Alt+2… seguem a nova ordem; Ajustes fica sempre por último. Uma aba oculta guarda o lugar e volta para ele quando reaparece. A escolha fica neste computador, com as outras preferências, e "restaurar a ordem padrão" desfaz. Na barra lateral, os títulos dos grupos somem quando a ordem mistura os grupos.
- **Aba Planejador**: nova aba (oculta por padrão) com faixa semanal de sete dias (navegação de semana, contagem de tarefas, badges de pendências e indicador de eventos da agenda), lista ordenável do dia reaproveitando as linhas de Tarefas, captura rápida direto no dia selecionado, ação para mover tarefa para outro dia (séries recorrentes recusadas com aviso claro), copiar resumo do dia e estados de carregamento, vazio e erro. Novos comandos Rust `tasks_range` (um IPC por semana, intervalo máximo de 31 dias, com materialização das séries) e `task_move_day`.
- **Aba Agentes**: nova aba (oculta por padrão, só no desktop) que reúne os CLIs de agentes detectados no `PATH` (Claude Code, Codex CLI, Gemini CLI, OpenCode, Copilot, Aider, Antigravity CLI, VS Code e Grok Build) com selo de instalado, caminho do binário, última release do GitHub, notas de release expansíveis e sanitizadas, comando de instalação copiável e erro por agente. Traz cartões-filtro (Todos, Instalados, Não instalados, Com release), busca e o botão **Atualizar releases**. Um cartão compacto mostra o status do servidor MCP (ativo/inativo, endpoint mascarado e últimas chamadas) e abre Ajustes → MCP; a configuração continua só em Ajustes.
- **Ações rápidas nos PRs**: a linha de cada PR/MR em GitHub e GitLab ganha um botão "⋯" ao passar o mouse, com abrir no navegador, mesclar (pede confirmação e usa o método do repositório; entra na fila de merge quando há), virar rascunho ou marcar como pronto, e fechar (pede confirmação). Não precisa abrir o PR.
- **Aviso de nova versão configurável**: em Ajustes > Atualizações, escolha de quanto em quanto tempo o Canto confere se saiu versão nova (1, 6, 12 ou 24 h; padrão 6 h) ou desligue o aviso. A escolha vale na hora e fica só neste computador.
- **Lado e monitor do aviso**: em Ajustes > Avisos, "Onde o aviso aparece" escolhe se o pop-up toca no canto esquerdo ou direito da tela e em qual monitor (com mais de um). Padrão continua sendo o canto direito do monitor onde o mouse estiver; se o monitor escolhido for desconectado, volta ao padrão.
- **Aba Home com o resumo do dia**: nova aba (depois de Agenda) que abre sozinha no horário escolhido em Ajustes, em vez do aviso de 4 linhas. Filtro hoje, semana e mês. Hoje: cumprimento, uma frase do dia e quatro números (reuniões, tarefas, revisões, e-mails) levam a blocos numerados: **Agenda** em eixo de horas (cada reunião com a altura da sua duração, tarefas com hora tracejadas, faixa de chuva e a linha "agora"; o eixo vai das 8 às 18 h e se estende para reunião fora disso), Tarefas (dá para marcar ali), Clima, Código (revisões pedidas, PRs com CI falhando, menções), Caixa de entrada, Mercado e Ontem. Semana e mês usam o mesmo visual (concluídas, reuniões, mergeados, foco; por dia útil, reuniões, PRs, notas). Fonte não conectada ou sem nada para dizer não aparece. O botão "copiar resumo" continua: hoje copia o texto de sempre, semana e mês copiam em markdown. No modo mini, ou com um app em tela cheia na frente, segue o aviso curto. Ajustes > Resumo do dia ganha "ver o resumo agora".
- **"Saia às…" na Agenda**: com endereço no compromisso e a chave TomTom do Mapa, a Agenda mostra "Saia às HH:MM" (trânsito atual + margem) e o Canto avisa na hora de sair. Liga em Mapa > "Aviso de saída" (desligado por padrão; margem de 5 a 30 min). Precisa de origem definida no Mapa; o endereço só vai ao TomTom com o aviso ligado.
- **Carteira no Mercado**: o bloco "Carteira" guarda posições (ativo, quantidade, preço médio) num arquivo selado (`carteira.json`) e mostra o resultado do dia e o total por moeda, sem converter entre moedas.
- **Perfis (Trabalho, Casa, Foco)**: em Ajustes > Aparência, salve a configuração atual (abas ocultas, skin e não perturbe) como perfil e aplique com um clique. Um perfil pode ser ligado a uma rede Wi-Fi: ao entrar nela o Canto troca de perfil sozinho (verificação a cada 60 s), avisa e deixa desfazer. Guardados neste computador, como as abas e a skin.
- **Foco com ciclos de pausa**: em Ajustes > Foco, "Ciclos de foco com pausas" (desligado por padrão) escolhe o bloco (25, 45 ou 50 min) e a pausa curta (5 ou 10 min). Ao fim de cada bloco o cronômetro pausa sozinho, salva o tempo e abre a barra de pausa; a cada quatro blocos no dia a pausa é de 15 min. "Voltar ao foco" retoma a mesma tarefa. A contagem de blocos do dia fica só neste computador.
- **Preço-alvo na lista de desejos da Steam**: cada jogo de Desejos ganha "definir preço-alvo". Com o sino ligado, o Canto avisa quando o preço chega ao valor que você escolheu, mesmo sem 75% de desconto; o corte de 75% continua valendo. O aviso toca uma vez e de novo se o preço subir e voltar ao alvo. O alvo é guardado no arquivo selado dos avisos e só vale para a loja em que foi digitado.
- **Erro de atualização com causa real**: em Ajustes > Atualizações, a falha agora diz o motivo (certificado recusado, DNS, proxy, tempo esgotado, conexão recusada ou sem conexão) e traz os detalhes técnicos. Se for certificado (VPN, proxy corporativo ou antivírus que inspeciona HTTPS), aparece "tentar uma vez sem validar o certificado", com o aviso do risco; a escolha vale só para aquela atualização e o instalador continua sendo conferido pela assinatura do projeto.
- **Blocos recolhíveis nas abas**: em Tarefas (próxima), Agenda (compromisso atual, linha do dia), Clipboard (filtros por tipo, Fixados, Recentes), Status API (resumo, dica), Clima (cada bloco) e Gmail (avisos), clique no título para recolher o bloco até só o título e clique de novo para abrir; o estado fica salvo por aba. Clipboard, Status API e Google Tarefas ganham visão em lista ou grade (2 colunas), lembrada por aba; o cabeçalho do Gmail vira uma linha só. Também em Notas (tags), Contatos (aniversários, filtros), Agentes (resumo, filtros), Drive, Leituras (feeds, filtros), Mercado (cotação e gráfico) e Modelos IA (filtros), além de Mapa (mapa, ritmo, hora de sair, ocorrências) e Atividade (meta, resumo, linha do tempo), GitHub e GitLab ("Comece por aqui" e a faixa de tópicos dos repositórios). Tarefas e Gmail ganham o modo "compacto" (uma linha por item, com o resto à mão ao passar o mouse ou focar).
- **Navegação enxuta em GitHub e GitLab**: busca, ordem, botão "Filtros" e a troca lista/grade/fila ficam numa linha só. Tipo (tudo/PRs/issues), "precisa de mim", "ocultar rascunhos", Itens/Comentários e "Buscar /" ficam atrás do botão, que mostra quantos filtros estão ativos. A lista ganha cerca de 100 px de altura na janela pequena.
- **Notas completas no Google Tarefas**: a seção do Google Tarefas na aba Tarefas agora lê as notas de cada tarefa e mostra o título e as notas inteiros, sem cortar. Dois modos (o seletor Lista | Grade compartilhado), que o app lembra: "Lista" (uma linha por tarefa; tocar abre o texto completo) e "Cards" (grade com o texto sempre inteiro). Também dá para **editar o título e as notas** de uma tarefa (botão "editar"; Ctrl+Enter salva, Esc cancela) e **criar tarefa já com notas** (botão "+ notas" na captura).
- **Fila de merge no PR/MR**: quando a branch de destino usa a fila de merge do GitHub, o botão vira "entrar na fila" (com confirmação), mostra "na fila de merge: posição N" e permite "sair da fila". No GitLab, um MR marcado para mesclar quando o pipeline passar aparece como esperando o pipeline e dá para cancelar. A fila é lida por GraphQL em melhor esforço: sem acesso, o botão de mesclar segue como era.
- **Linha "conversas" na visão Geral do PR/MR**: mostra quantas threads de código ainda estão por resolver (ou "tudo resolvido") e leva direto para a aba Conversa. A conversa agora é lida junto com a visão Geral (uma leitura a mais ao abrir o PR; a aba Conversa não lê de novo).
- **Fixar PRs, MRs e issues**: o botão "★ fixar" de cada linha (GitHub e GitLab) leva o item para uma seção "Fixados" no topo. Com algum filtro ativo a seção some e cada item volta para a sua.
- **Motivo na linha**: um PR de terceiro na lista "PRs de terceiros" agora mostra a pílula "PR de terceiro" (as outras causas de "precisa de mim" já tinham a sua).
- **Repositórios com descrição completa, linguagem e tópicos filtráveis**: cada cartão da aba Repositórios (GitHub e GitLab) mostra o about em até duas linhas, a linguagem, forks e issues abertas, e os tópicos; uma faixa sob a busca lista os tópicos mais usados e tocar em um deles filtra a lista (tocar de novo limpa).
- **Concluir menções**: o botão "concluir" tira a menção da lista (e marca como lida); ela volta sozinha se a thread tiver atividade nova, e "concluídas" lista as que você concluiu para reabrir.
- **Novo atalho padrão de mostrar/esconder: `Ctrl+Alt+C`** (`Ctrl+Cmd+C` no macOS), no lugar de `Ctrl+Alt+Espaço` / `Cmd+Shift+Espaço`; Win+F, Cmd+F e Super+F são do sistema. Quem já escolheu outro atalho em Ajustes > Atalhos mantém o seu.
- **Teclas 1–9 trocam de aba**: fora de campos de texto, apertar `1`…`9` abre a aba da posição correspondente na barra (`Alt+1`…`Alt+9` continuam valendo e funcionam até digitando). Ajustes > Atalhos avisa que Win+F (Windows), Cmd+F (Mac) e Super+F (Linux) são reservados pelo sistema e podem ser recusados; nesse caso o atalho atual é mantido.
- **Agenda de hoje no menu da bandeja**: clicar com o botão direito no ícone da bandeja agora lista no topo os eventos de hoje que ainda não acabaram (horário, título e "Meet" quando há link; o que está em andamento vem com ▸, dia inteiro primeiro, até 8 e "+N"). Clicar num evento entra no Meet ou, sem link, abre o evento no Google Agenda. Some com o cofre trancado.
- **Atalho de mostrar/esconder configurável**: em Ajustes > Atalhos, "trocar o atalho de mostrar/esconder" grava a combinação que você teclar (exige modificador, recusa as de outras ações do Canto e as já usadas por outro app e mantém a anterior) e "voltar ao padrão" restaura. A dica da barra e o item da bandeja passam a mostrar o atalho escolhido.
- **Temas mais ousados**: nova skin **Grafite** (preto neutro e denso, cantos curtos, verde só em estado) e visual renovado para **Glass** (vidro líquido com reflexo na borda e degradê ciano-azul-violeta), **Claro** (blocos de cor chapada: verde para "Agora" na agenda, coral para "Comece por aqui", preto para o resumo do GitHub) e **Aurora** (bordas em degradê rosa-lilás-turquesa e brilho nos botões). As cores seguem checadas por contraste; os efeitos ficam em `src/skins.css`.
- **Avisos acumulados em um cartão por PR** (grupos de Ajustes e ações rápidas abrem ao passar o mouse): o pop-up agrupa os eventos do mesmo PR/MR (CI falhou, mudanças pedidas, CI passou, revisão pedida, mesclado) em uma linha do tempo dentro de um cartão só; o que um evento novo resolve fica riscado. As abas são agrupadas por origem como no Chrome e no Firefox (chip colorido com logo, nome e contagem, que recolhe o grupo), e GitHub, GitLab e Agenda nunca se misturam. O cartão mostra o avatar de quem abriu ou mencionou, a descrição do PR em markdown (com imagens e rolagem), os checks e o logo da origem ao fundo, e ganha **ações rápidas** flutuantes: aceitar, talvez ou recusar convite; aprovar, pedir mudanças, mergear, colocar em draft, fechar, comentar ou reagir. Em Ajustes > Notificações, **Aparência dos avisos** troca para a **pilha com limite** (3 cartões, bandeja para o que é só informativo, alertas resolvidos somem sozinhos), escolhe a disposição horizontal ou vertical e liga o **fechar sozinho** (5 s a 5 min, pausa com o mouse em cima). O pop-up ficou mais largo (520 px) e há dois avisos novos de PR: **CI passou** e **revisão pedida**.
- **Preview de PR/MR completo**: a tela cheia agora dispensa abrir o GitHub ou o GitLab. Descrição em markdown com imagens, reações com emoji, mesclar (merge, squash, rebase; no GitLab, também ao passar o pipeline), fechar, reabrir, rascunho ⇄ pronto, labels, responsáveis, milestone, avatar e @autor. Conversa e Comentar viraram uma aba, Arquivos e Diff viraram uma aba (árvore ou lista, filtro, imagens com lado a lado, antes, depois e mistura). Abas com ícone seguem o layout horizontal ou vertical do app; na vertical a barra se oculta sozinha e tem alfinete.

- **Menção sem comentário agora explica o motivo**: na aba GitHub > menções, quando o comentário não é encontrado, o botão **ⓘ por quê?** abre uma dica com as causas prováveis (comentário apagado, comum em spam que marca vários usuários; repositório removido ou privado; conta suspensa) e sugere marcar como lida ou silenciar a thread.

### Desempenho

- **Convidados do aviso de reunião com menos trabalho por render**: `EventGuests` passou a memorizar a lista de e-mails para fotos (`useMemo`) e a contar respostas (aceitos, talvez, pendentes, recusados) numa única passagem em vez de quatro varreduras por render.
- **Leituras em segundo plano sem clonar nem decifrar o cofre inteiro**: o ajudante da pílula, a lista e o plano de rotinas, a soneca de avisos e a checagem de sincronização deixam de clonar todo o `VaultData` quando só precisam ler (`AppState::peek`), e os vigias do canário (`drive.json` e `github.json`) só relêem e decifram o arquivo quando ele muda no disco. No Planejador, abrir o período ou mover uma tarefa para o mesmo dia evita a comparação profunda inteira do cofre; na regra de chuva, os horários da previsão passam a ser interpretados uma vez só. Na pílula, `useTold` deixou de alocar um novo estado quando nada mudou.
- **Menos CPU com o Canto parado**: na aba Clima, os ícones e a chuva que estão fora da vista param de se mexer, e o céu também quando você rola a página; o marcador de "agora" da Agenda e o anel de aniversário dos Contatos deixaram de redesenhar a tela a cada quadro. O fundo animado do cartão de aviso toca por 20 segundos e para: antes desenhava sem parar enquanto o aviso esperasse. Num monitor de 144 Hz ele também não corre mais rápido.
- **O mini-dashboard só ocupa memória quando está ligado**: a janela dele era criada ao abrir o Canto mesmo desligada. Agora nasce quando você a liga.
- **CSS 62% menor**: cada janela carregava as ~360 kB de estilo de todo o design system; agora só entram os componentes que o Canto usa (510 → 193 kB, 82 → 34 kB com gzip). Um teste avisa se um componente novo for importado sem o seu CSS.
- **Menos trabalho em segundo plano e menos memória**: o resumo de Atividade fica ~13× mais rápido com muitos apps (6,3 → 0,5 ms em 4 000 trechos), miniaturas/ícones de Leituras e curvas do Mercado têm teto e saem da memória ao bloquear, a faixa lateral deixa de reler a configuração a cada 2 s, a lista de tarefas não redesenha todo minuto com o timer ligado, e a cópia diária do cofre espera 1 min depois de abrir.
- **Editor de notas carrega 40 kB a menos**: o editor usava uma segunda cópia do `marked` (17.x); agora compartilha a 18.x do app (chunk do editor 498 → 458 kB, 157 → 145 kB gzip).
- **Abas abrem mais rápido**: os pedaços de cada aba passam a ser baixados em segundo plano quando a janela fica ociosa, e uma aba já carregada abre direto, sem esperar o ~300 ms que o React segura atrás do esqueleto (medido com 80 ms de latência por arquivo: primeira abertura de 730 ms para 440 ms e 0 pedidos de arquivo em vez de 2–6).

### Alterado

- **Aviso de PR ampliado mostra o PR inteiro**: o botão de ampliar agora usa quase a tela toda (até 1360 × 1060) no lugar dos 760 px de antes, com abas de **descrição, conversa, commits e arquivos** (com o diff) e uma coluna com conflitos, revisores, responsáveis, etiquetas, milestone, reações e todos os checks com a duração. Dá para comentar e responder dali. `Esc` volta ao tamanho normal antes de fechar.
- **Aviso de reunião e de convite redesenhado**: quem organiza fica **no topo, com a foto**, junto da contagem, do horário e do local; nada se repete. A contagem mostra os segundos no último minuto e há quanto tempo a reunião começou. A pauta aparece com a formatação do Google (negrito, listas, links com nome), seguida dos anexos, do trecho da última transcrição e das notas anteriores. Os convidados viraram **chips** com foto e resposta, em até três linhas; **+N** abre a lista inteira com **filtro por resposta**, e o Canto agora recebe até 300 nomes, em vez de 50. O **convite** avisa quando você já tem algo na mesma hora e ganhou **talvez** ao lado de aceitar e recusar. O local abre no mapa, **criar nota** foi para os botões e **Ampliar para ler** também vale aqui. No aviso mais curto, o menu de adiar não fica mais cortado.
- **Aviso de pull request para ler de verdade**: a descrição ganhou o espaço da janela e agora aparece como no GitHub, com Markdown e HTML: títulos, tabelas, listas de tarefas, trechos recolhíveis, notas (`[!WARNING]`), teclas, diffs coloridos, imagens e diagramas. O cabeçalho diz uma vez só o repositório, o número, quem e quando, e a linha de baixo mostra as branches e os arquivos. Os checks viraram **chips** que se ajustam à largura, com o que falhou primeiro: um clique abre o job, nomes repetidos viram `×2` e o que passa de duas linhas vira `+N`. O botão **Ampliar para ler** alarga a janela. Vale para linha, ícone na borda, pílula e cartão completo, no GitHub e no GitLab.
- **Mini-dashboard em qualquer lugar**: a pílula não fica mais presa às bordas; solte-a onde quiser na tela (perto de uma borda, ela volta a encostar) e escolha em Ajustes > Mini-dashboard se fica no topo das janelas ou atrás delas. Quem já usa não vê diferença até arrastar.
- **Tarefas: cada resultado mostra por que combinou**: ao filtrar a lista de Tarefas, o trecho que combinou aparece destacado no título (ignorando acentos e maiúsculas, como nas Notas, Transcrições e na busca global) e, quando o termo está numa subtarefa ou no contexto, uma linha compacta `↳ subtarefa:` ou `↳ contexto:` mostra qual texto combinou, com até duas linhas de motivo por tarefa e subtarefas concluídas riscadas. `#tag` continua sem destaque; sem busca o layout não muda, e nada é gravado nem sai do cofre.
- **Busca global leva o texto para Tarefas**: ao escolher uma tarefa de hoje no `Ctrl+K`, a aba Tarefas abre já com o termo digitado no campo de busca e só as tarefas correspondentes à vista. Antes, o texto se perdia e a lista inteira do dia aparecia, obrigando a digitar de novo. Notas, Clipboard e Agenda já faziam isso; Tarefas era a única exceção.
- **Ajustes em abas**: os ajustes agora ficam em seis abas (Visual, Abas, Avisos, App, Contas e Cofre), como na aba Dev, e as longas mostram uma parte por vez. A busca procura em todas as abas, diz quantos ajustes achou, e o caminho acima de cada resultado leva até ele. O Canto lembra a última aba aberta.
- **Movimento de mola nos menus e painéis**: menus, janelas internas, blocos que abrem, avisos de copiado e a barra encolhida na borda passam um pouco do ponto e assentam, com a mesma curva da pílula. O menu abre a partir do botão que o chamou. Fechar e sumir continuam sem mola, e nada disso se mexe quando o sistema pede menos movimento.
- **Aba GitHub/GitLab redesenhada no padrão plano**: "Comece por aqui" e o resumo viram um único bloco "Quem precisa de mim", com barra de progresso, a próxima coisa a abrir e cinco blocos de resumo clicáveis. A barra de busca, ordem, filtros e lista/grade/fila fica numa linha só, com ícones desenhados no lugar dos símbolos de texto. A tela do PR abre como painel sobre a lista. O menu "⋯" de ações rápidas continua em cada PR; no modo grade ele fica no canto de baixo do cartão.
- **Home mostra a reunião de agora e a próxima**: o bloco Agenda da Home deixa de repetir o eixo de horas da aba Agenda. Agora traz um cartão com a reunião em andamento (quanto falta para terminar e o botão "entrar") e outro com a próxima (em quanto tempo começa), mais quantas reuniões ainda vêm depois. Sem mais reuniões no dia, diz isso. O dia hora a hora continua na aba Agenda.
- **CI mais barato**: o CI de PR e push em `main` roda o Rust só no Linux (Ubuntu) e ganhou cache do Bun e do Playwright; macOS e Windows rodam em `cross-platform.yml`, só em tags `v*` ou sob demanda. O `release.yml` deixou de empacotar instaladores a cada push e só roda em tags `v*` ou `workflow_dispatch`; `android-apk` ficou manual. Markdown e `docs/` não disparam mais o CI, e todos os workflows de validação cancelam execuções antigas e têm timeout.
- **Acessibilidade e consistência em overlays, buscas e tabelas**: diálogos e overlays (busca global, preview de PR, lightbox, busca do forge, paleta de comandos, notificações, navegação móvel e dock) agora prendem o Tab, fecham no Esc e devolvem o foco ao gatilho; os fundos usam o token semântico `--color-scrim` nas 7 skins. As buscas de Notas, Clipboard, Gmail, Drive, Contatos, Transcrições e Ajustes passam a usar o `SearchField` único com botão limpar e Esc, e as linhas clicáveis da `DataTable` ganham foco por teclado com Enter/Espaço. Ajustes monta as 28 seções sob demanda ao abrir o grupo (ou ao buscar) e indexa títulos e textos traduzidos dos 42 idiomas na busca; o resumo do Home reaproveita cache entre visitas, respeita a visibilidade da janela e oferece atualização manual. A auditoria E2E cobre todas as abas, com fluxos dedicados para Dev e Ajustes.
- **Temas revisados e sub-abas polidas**: todas as 7 skins (`Padrão`, `Hueco Mundo`, `Drácula`, `Glass`, `Aurora`, `Claro`, `Grafite`) ganharam paletas refinadas com melhor separação de bordas e novos tokens de contraste (`--color-on-danger` e `--color-on-warn`, ambos ≥ 4,5:1 sobre os fundos semânticos). Efeitos de janela (vidro translúcido no `Glass` e brilho ambiente no `Aurora`) agora ficam restritos à moldura principal, evitando perda de legibilidade em menus, popovers e cabeçalhos fixos; cada skin mantém seu próprio raio de canto em cards (`--canto-radius-card`). As sub-abas receberam transição suave, hover legível e anel de foco alinhado ao `accent`; Steam, Agenda e Clima deixaram de usar cores fixas no lugar dos tokens da skin. O mapeamento do Sonido usa `canto`/`canto-claro`, com ponte completa para botões destrutivos e foco. CSS morto removido (`ScrollArea.css`, `Surface.css`, `.canto-shimmer`, `.canto-halo`, `.wx-range` e override duplicado de `.wx-glass`).
- **Sonido 3.19**: o design system @juninmd/sonido sobe da 2.54 para a 3.19 (spinner, skeleton, contador, confirmação, estado vazio, sub-abas e botões). Sem mudança de API para o Canto; só pequenos ajustes de espaçamento nas sub-abas e botões. Comparações em docs/sonido-3/.

- **Componentes do Sonido**: spinner, skeleton, contador animado, botão de confirmação em dois passos, estado vazio e as sub-abas passam a vir do design system @juninmd/sonido, no lugar das cópias locais. A skin escolhida também define o data-theme do Sonido (padrão, Hueco Mundo, Drácula, Glass, Aurora e claro), então as duas camadas andam juntas. Comparações lado a lado em docs/sonido-migration/.
- **Sub-abas e confirmação com o desenho original**: o controle segmentado volta a ter contador laranja de novidade, modo denso e modo só-ícone, e o botão de confirmação volta a ser um chip compacto com a pergunta em uma linha e as duas ações de texto. As duas variações agora vivem no Sonido (`SubTabs` e `ConfirmButton appearance="inline"`), então o app não precisa mais de CSS de ponte.
- **PRs/MRs e issues separados no GitHub e GitLab**: a primeira sub-aba passa a se chamar "PRs" ("MRs" no GitLab) e só lista pull/merge requests; as issues ganham a sub-aba "Issues" própria. Os números do resumo levam à sub-aba certa.
- **Seletor de dias na Atividade**: no modo Dia, uma faixa com os 7 dias da semana (dia da semana, número e uma barra com o tempo de uso) substitui as setas sozinhas; as setas seguem nas pontas.
- **Design da tela de Ajustes renovado**: todas as seções passam a usar grupos de linhas com divisores finos, interruptores consistentes, seletores legíveis em todas as skins e cartões com hierarquia clara; **Tema** ganha miniaturas visuais de cada paleta, **Tamanho da interface** exibe prévia de escala (`Aa`), **Idioma** ganha busca com ícone e limpeza por `Esc`, **Atalhos** destaca teclas em badges e a barra de busca no topo ganha ícone, botão de limpar e evita conflito visual na skin Aurora.

### Removido

- **Aba Agentes**: a lista de CLIs de agentes saiu do app. O servidor MCP continua oferecendo `list_agents`.

### Corrigido

- **Imagens na descrição de PR**: as que apontam para um arquivo do repositório (`github.com/.../blob/...?raw=true`) apareciam como "imagem indisponível" e agora carregam, também em repositório privado, assim como as coladas direto no GitHub. O limite por imagem subiu de 4 para 10 MB, para caber as gravações em GIF.
- **Google revogado oferece reconectar em vez de erro cru**: quando o Google invalida ou revoga o token (troca de senha, inatividade ou limite de dispositivos) ou apaga o consentimento do app, Gmail, Drive, Contatos, Google Tarefas e a Agenda mostram o cartão **Reconectar Google** com o login de todos os escopos em vez de morrer com `token endpoint respondeu 400: {"error":"invalid_grant"}`. As respostas de erro continuam limitadas a 200 caracteres e não repetem tokens nem segredos; na Agenda a recuperação aparece no lugar do banner vermelho, também quando já há eventos na tela.
- **Pasta sincronizada não sobrescreve mais o que a outra máquina salvou**: antes de gravar o `canto.canto` numa pasta compartilhada (Dropbox, Syncthing, OneDrive, iCloud Drive), o Canto agora lê o arquivo que já está lá; se ele veio de outra máquina, mescla tarefas, notas, checklist e histórico no cofre local primeiro e só então exporta o cofre já mesclado. Se o arquivo não puder ser aberto (outra senha mestra, corrompido ou grande demais), nada é sobrescrito, o erro aparece em Ajustes > Pasta sincronizada e a mesma versão não é derivada de novo até mudar. A troca de senha mestra continua reexportando o cofre selado com a senha nova.
- **Modo privacidade cobre o app inteiro**: ligar o `Alt+P` agora borra também o Resumo do dia (reuniões, convites, tarefas, PRs, e-mails e relatórios de semana/mês), a Agenda (títulos, chips de dia inteiro, locais, tarefas, conflitos, convidados, descrição e anexos), o censo de tags das Notas e a pílula/mini-dashboard (reunião, foco, evento e tarefa), em vez de deixar esses títulos em texto claro. Horas, contagens, clima, indicadores e botões continuam nítidos; tooltips, rótulos acessíveis e anúncios que revelavam o texto borrado somem, inclusive o caminho de exportação de uma nota.
- **Grade de abas no dock, menu "mais" e prévia do canário em telas estreitas e altura dinâmica**: o dock (`TabDock`) e o menu "mais" (`TabMore`) passaram de `vh` para `dvh` para acompanhar barras dinâmicas em telas menores/mobile; a grade do dock usa 3 colunas abaixo de 360 px e 4 acima (com abertura ancorada em `origin-bottom`), e a grade de poses do canário em Ajustes passa para 2 colunas abaixo de 360 px. Os selos de pendências (`TabBadge`) ganharam entrada suave com mola (`canto-badge-in`, só `transform`/`opacity` e sob `prefers-reduced-motion: no-preference`), e os chips de checks/convidados ganharam resposta tátil ao clique.
- **Trancar o cofre apaga os avisos privados da tela, do IPC e da bandeja**: ao trancar, o pop-up fecha, a fila de avisos pendentes, o histórico do dia e o fechamento automático são esvaziados, e o menu da bandeja perde na hora o título da próxima reunião em vez de esperar até 90 s. Com o cofre trancado, `alert_payload` e `alert_log` não entregam mais descrição, convidados, anexos, organizador nem histórico; uma reunião nova que toca trancada continua aparecendo, mas enxuta, com horário, título, local e **entrar no Meet**, enquanto lembretes, menções, PRs e convites esperam o destrancar e os avisos públicos (Status API, clima, sistema e modelos) seguem completos.
- **Parar uma repetição libera a tarefa para adiar e mover**: ao trocar a repetição para "não repete" ou encerrar uma rotina, a tarefa e os dias que restaram perdem a marca de série recorrente. Antes ficavam presas: "adiar +1 dia", "adiar pendências para o amanhã" e mover no Planejador recusavam a tarefa com "tarefas de série recorrente não podem ser movidas de dia"; agora ela se move como qualquer tarefa comum, inclusive as que já tinham ficado presas em cofres antigos, enquanto séries que continuam repetindo seguem protegidas.
- **Senha mestra trocada continua abrindo mesmo com um arquivo preso**: se um arquivo já regravado com a senha nova ficar preso em `.next` (antivírus ou pasta sincronizada segurando o arquivo), o Canto abre com a senha nova em vez de recusá-la, e termina a troca no próximo destrancar; vale também para o cofre sem senha.
- **Trocar a senha mestra não derruba mais o MCP nem a pasta sincronizada**: os tokens do servidor MCP (o compartilhado e os de cada agente) são regravados com a nova chave em vez de serem revogados, e a pasta sincronizada recebe na hora o `canto.canto` selado com a nova senha — a outra máquina consegue puxar e o aviso vermelho de sincronização some.
- **Dados do cofre anterior ao trancar**: as abas deixam de reaproveitar o resumo do dia, os detalhes de PR e as pastas do Drive em memória depois de trancar; ao desbloquear outro cofre, nada da sessão anterior aparece nem nos contadores de pendências.
- **Botões do aviso de reunião em janela estreita**: com letras um pouco mais largas, o botão do Calendar passava da borda. Nessa largura, **adiar** mostra só o ícone.
- **Menu de modos no dock fora da margem**: ao abrir o menu de modos no modo dock, a mola da animação de entrada partia do centro e empurrava a borda esquerda para além da margem de 8 px (`7,59 px`). A animação agora nasce no canto superior esquerdo (`origin-top-left`), mantendo o menu firme dentro da janela.
- **Canto inteiro em qualquer monitor**: em telas baixas (800×600, 1024×600, ou 1366×768 com escala de 125% ou mais) a barra de título ficava acima da tela. Agora a janela encolhe até caber e volta ao tamanho que você escolheu quando houver espaço. O mini-dashboard e seus detalhes, os widgets com muitos itens e a fileira de avisos também passam a caber, e o que sobra rola.
- **Trocar a resolução ou tirar um monitor não perde a janela**: o Canto, os avisos e o mini-dashboard se reposicionam em até 2 segundos, e a posição que você tinha escolhido volta junto com o monitor.
- **Barra lateral entre dois monitores**: recolhida na borda que encosta no outro monitor, ela aparecia por cima dele. Agora fica só a faixa de 2 px.
- **Aviso no monitor do mouse**: no Windows e no Linux, a opção "o que o mouse estiver" usava o último monitor do aviso.
- **Modo mini e barra lateral no Linux**: a janela continuava com 420×580 em vez de encolher para a borda.
- **Aba Steam numa janela pequena**: ao ir até o último campo do cadastro, a barra de título sumia para cima.
- **Menu "mais" com todas as abas ligadas**: numa janela baixa, as últimas abas, Ajustes entre elas, ficavam abaixo da janela. Agora o menu rola.
- **Reuniões repetidas de outros calendários no horário certo**: num `.ics` com o início em UTC, cada repetição aparecia e tocava 3 horas mais tarde no horário de Brasília.
- **Tela cheia em ultra-wide**: o conteúdo das abas fica centralizado, com no máximo 1720 px, em vez de esticar cada linha de ponta a ponta.
- **Botões trocavam de cor de uma vez**: a animação de apertar apagava a transição de cor de todos os botões; agora o realce entra e sai com suavidade.
- **Parar de repetir para de vez**: tirar a repetição de uma tarefa, ou trocar os dias ou o horário, agora vale também para os próximos dias que o Planejador já tinha criado. Antes eles guardavam a regra antiga e a série voltava sozinha no dia seguinte. O que você já começou ou concluiu num dia à frente fica como está, e editar um dia que passou muda só aquele dia.
- **Erro 403 ao baixar a atualização**: o instalador vinha da API do GitHub, que aceita só 60 pedidos por hora por endereço de rede sem login. Passado o limite (comum em VPN ou rede compartilhada), a atualização falhava com "403 Forbidden". Agora vem do link direto da release, sem esse limite. Vale também para quem já tem o Canto instalado.
- **Atualizações voltaram a sair**: cada correção ou novidade que entra na versão principal volta a gerar uma versão com instaladores para baixar. Desde 20/12/2026 nenhuma saía, e o Canto dizia que já estava atualizado na 0.144.0.
- **"Trocas de app" na aba Atividade só conta troca de app**: voltar ao mesmo app depois do almoço ou de uma pausa contava como troca, e o número do dia (e o do dia anterior) ficava inflado.
- **Singular quando é um só**: o resumo do Status API ("1 operacional"), a contagem de endpoints ("1 endpoint") e o catálogo de comentaristas ("1 pessoa · 1 comentário em 1 PR") ficavam no plural com 1, em português, inglês e espanhol.
- **Eventos de vários dias no Planejador**: férias, viagens e conferências só apareciam no dia em que começavam, e sumiam da semana quando tinham começado na semana anterior. Agora aparecem em cada dia que cobrem, e um evento com hora mostra "dia inteiro" nos dias do meio e "até 18:00" no último.
- **Clipboard reconhece melhor o tipo do que foi copiado**: endereço IP, data, CEP, CPF, RG, coordenada e número com pontos de milhar apareciam como "Telefone", e frases como "Use o cupom..." ou "Let me know..." como "Código", em fonte de código. Agora ficam em "Texto"; HTML em uma linha passa a contar como código.
- **Dia da semana em inglês e espanhol na tarefa rápida**: "Call mom friday", "Meeting on Monday at 3pm" e "Dentista viernes 10:00" agora marcam o dia certo e tiram o dia do título, como já acontecia com "sexta" e "tomorrow". Abreviações que também são palavras ("sun", "sat", "wed", "mon") só contam como dia quando vêm sozinhas ou antes de um horário, igual a "segunda" e "ter".
- **Expressão cron fora dos limites é recusada no formulário**: em Dev > Agenda, "0,75 * * * *", "0-99 * * * *" ou "1-2-3 * * * *" eram aceitas (com descrição e próximas execuções) e o erro só aparecia no `crontab`. Agora mostram "Expressão cron inválida" e o botão de criar fica desligado, como no próprio cron.
- **Descrição do cron com nomes**: em Dev > Agenda, "0 9 * * mon-fri" agora aparece como "de segunda a sexta" (antes "nos dias da semana mon-fri"), "sat,sun" como "domingo e sábado", "dec" como "dezembro" e "9-18/2" como "a cada 2 horas, entre 9h e 18h" (antes "às 9-18/2h"). Os nomes seguem o idioma do app.
- **Preferências voltam a ser salvas em disco**: tema, idioma, abas e o resto das escolhas só ficavam no navegador interno, porque o comando que grava a cópia ao lado do cofre não estava registrado. Uma atualização que limpasse esse armazenamento levava as escolhas junto.
- **Aviso, mini-dashboard e captura seguem o tema, a densidade e o idioma na hora**: essas janelas ficavam com o que estava valendo na abertura do app até reiniciar.
- **Janela parada na tela**: quando o mini-dashboard se escondia, o widget aberto achava que era ele e parava de atualizar (abas podiam ficar em branco até o mouse passar por cima); e o mini-dashboard congelava quando o widget era escondido.
- **Ações rápidas do PR pedem confirmação para entrar na fila de merge**: um clique em "mesclar" já colocava o PR na fila quando a branch usa fila.
- **Linha de nova tarefa entende melhor o português**: "Segunda via do boleto", "Comprar 1/2 kg de café", "Pagar parcela 3/12" e "Ter paciência" não viram mais data; "na sexta-feira" e "até dia 25/12" saem inteiros do título; "Reunião 9h às 10h" lembra às 9h (era às 10h).
- **Tarefa criada para outro dia diz para onde foi**: aparece "Tarefa criada para qui., 24/12" em vez de a tarefa sumir sem aviso.
- **Agenda sem conta Google com tarefas no dia** mostra o convite para conectar em vez de um erro vermelho com "tentar de novo", e em inglês Gmail, Drive, Contatos e Google Tarefas também reconhecem a falta de login.
- **Mercado**: ativo parado (0,0%) fica neutro, sem seta verde, e não conta como alta.
- **Carteira lê e mostra os valores certos**: "29.000" no preço médio virava 29 (e o total subia 410.577%); agora o ponto antes de três dígitos vale como milhar em português. A quantidade aparece inteira ("0,00025 un.", antes "0,0003 un.") e a porcentagem segue o idioma do app.
- **Home** não diz mais "Dia livre" quando há tarefas abertas. As caixas de marcar da Home, do Status API e do PR usam o mesmo desenho das outras (no Linux, em tema escuro, uma vazia parecia marcada).
- **Singular e plural**: "1 card", "1 tentativa falha", "há 1 ano" e outros 60 textos em português, inglês e espanhol.
- **Busca com `/` no GitHub e no GitLab funciona pelo teclado**: a janela abria, mas o que se digitava ia para o filtro atrás dela. Agora o cursor fica na busca, as setas mantêm o item escolhido à vista e o leitor de tela diz qual é. `Ctrl+K` nessas abas abre só a busca global (antes abria as duas janelas, uma sobre a outra).
- **Notas**: checklist com linha em branco entre os itens não repete "[ ]" na leitura; a mesma tag digitada duas vezes ("Cozinha, cozinha") fica uma só.
- **Desenvolvedor**: o formatador de JSON preserva números maiores que 2^53; o JWT aceita "Bearer ..." colado e, sem segredo, não diz que a assinatura é inválida; o cron `*/2` no dia do mês respeita o dia da semana.
- **Backup** usa a data local no nome do arquivo e na cópia diária (à noite, no Brasil, saía com a data de amanhã).
- **Buscas do GitHub e do GitLab ignoram acentos**: "integracao" agora acha "Integração" no filtro de repositórios, na busca `/`, nas labels, nos arquivos do PR e em quem comentou, como já fazia a busca global (que abria a aba com o mesmo texto e a lista vinha vazia).
- **Perfis**: o perfil ativo pode ser aplicado de novo para desfazer mudanças feitas depois. **Tarefas**: título longo sem espaços não estoura mais a lista compacta.
- **Textos de Ajustes**: a explicação da conta Google diz o que ela realmente acessa (não é só leitura da agenda) e o foco é salvo a cada 5 minutos, não a cada minuto.
- **JWT com número grande**: um claim com id de 64 bits (`"sub":123456789012345678901`) aparecia arredondado e, ao codificar, o token saía assinado com o número errado. Agora vale o que está escrito.
- **Correções na tela de Ajustes**: em **Perfis**, clicar em "Rede atual" agora atualiza o campo de Wi-Fi imediatamente sem ser apagado ao sair do campo; **Tema**, **Tamanho da interface** e **Aparência dos avisos** refletem na hora mudanças vindas de perfis, da paleta de comandos ou de outra janela; saltar para uma seção limpa a busca ativa e evita que o título fique escondido atrás da barra fixa; **Resumo do dia** não sobrescreve edições mais novas quando respostas chegam fora de ordem; **Servidor MCP** restaura a porta ativa ao sair de um valor vazio ou inválido (em vez de enviar porta `0`), não apaga o nome digitado ao remover outro agente, usa tokens da skin e formata o histórico de chamadas no idioma ativo; **Idioma** encontra "Português (Brasil)" ao buscar por "brasil"; **Clipboard** exibe erros de gravação dentro da própria seção; skins escuras passam a declarar `color-scheme: dark` para manter seletores nativos e campos de hora legíveis.
- **Resumo de semana e mês na aba Home**: PRs/MRs encerrados sem merge aparecem na lista, como já apareciam no relatório em markdown, e um período só com eles não é mais mostrado como vazio.
- **Fechar avisos sozinhos no macOS**: o tempo escolhido em Ajustes > Notificações > Aparência dos avisos (5 s a 5 min) agora também fecha o pop-up no Mac. A janela de aviso fica sempre ativa sem roubar o foco (`focusable: false`), e o WKWebView suspende os timers JavaScript de uma janela inativa; o prazo passou a ser controlado pelo Rust, que fecha o cartão pelo mesmo caminho do fechamento manual, respeita a pausa com o mouse em cima e continua encerrando os avisos agrupados por PR. A mudança de configuração também chega ao pop-up por evento do Tauri, sem depender do evento `storage` entre webviews.
- **Pasta de dados do Canto só do dono (0700)** em Linux e macOS: os arquivos do cofre já eram gravados com 0600; agora a pasta que os guarda também deixa de ser legível por outros usuários (#153). O backup automático do Android já estava desligado desde o #201 (#155).

- **Senha mestra (4 a 128 caracteres)**: a tela de criação do cofre (`Lock`) ainda barrava senhas acima de 20 caracteres apesar do teto de 128, exibindo erro contraditório. O limite volta a ser consistentemente de **4 a 128 caracteres** na criação, na troca de senha, no backend Rust e em todos os 42 idiomas.
- **Varredura de bugs (avisos, MCP, preferências)**: um PR de outra pessoa que sai de rascunho para pronto agora avisa (o rascunho não ficava mais "novo"); o pop-up de reunião não toca de novo quando a memória de 500 avisos enche; o MCP recusa dias fora do formato `AAAA-MM-DD` com zeros (`2026-1-5` criava tarefa que nenhuma busca achava); densidade e skin aplicam mesmo se o armazenamento do navegador recusar a gravação.
- **Varredura de bugs (leitura incompleta de listas)**: uma falha ao ler as revisões de um PR não vira mais "sem revisões" (o aviso de aprovação tocava de novo na leitura seguinte); a aba Google Tasks e as menções do GitLab seguem as páginas seguintes em vez de parar nas 100 e 50 primeiras.
- **Bloqueio automático (auto-lock) com GitHub, sincronização ou MCP**: a checagem de revisões pendentes do GitHub na bandeja (a cada 90 s), a sincronização em segundo plano e cinco leituras do servidor MCP zeravam o tempo de inatividade do cofre e impediam o bloqueio automático. Todas passam a rodar em segundo plano sem renovar a sessão, e o sync memoriza arquivos remotos já absorvidos para não repetir Argon2id a cada 5 min.
- **Pilha de avisos**: aceitar convite ou abrir Meet, PR ou menção direto no cartão pequeno agora mostra o erro quando falha, em vez de não fazer nada.
- **Abas verticais dos avisos rolam e a Agenda não quebra com muitas notificações**: com 12 avisos a lista de abas passava do topo do pop-up (cortada, sem rolagem) e o cartão da Agenda esticava, deixando um vazio no meio, o calendário decorativo deslocado e os botões soltos. O cartão agora respeita a altura máxima do pop-up (640 px), a lista rola por dentro as ações ficam sempre no fundo do cartão e numa linha só (⚡ vira ícone no layout vertical).
- **Revisão geral das telas (contraste e estados)**: no tema claro, textos verdes, vermelhos, laranja e os tempos do Mapa passam a ter contraste de 4,5:1 ou mais sobre os fundos coloridos; no tema padrão o vermelho de erro e o texto discreto ficam mais legíveis; a linha do dia da Agenda vira uma lista válida para leitores de tela; a barra de progresso dos Agentes ganha nome; a aba Modelos IA mostra o erro de carregamento com **tentar de novo**, como as outras abas; a aba Dev não diz "Nenhuma porta encontrada" quando a leitura falhou; a prévia de código do Clipboard esmaece a borda cortada; itens lidos em Leituras ficam menos apagados.
- **Revisão de datas e contagens nas telas**: o alerta de serviço com problema diz "desde qui., 08/10 · 19:15" quando a queda começou em outro dia (antes só a hora); o aviso "próxima busca" dos Modelos IA e o "dados de ..." da Atividade fazem o mesmo; o lembrete de tarefa de outro dia (atrasada) mostra o dia, não só a hora; a nota de reunião passa a registrar o dia; o resumo da aba Status API deixa de contar como "operacionais" os serviços cuja página não pôde ser lida; "Já passaram: 1" no lugar de "1 já passaram".
- **Data no pop-up de novo convite**: o convite mostrava só a hora; agora mostra o dia da semana, a data e a hora (ex.: "seg., 23/11 · 21:16"). Outros alertas de reunião seguem só com a hora.

### Segurança

- **Permissões dos arquivos antigos**: no Linux e no macOS, ao destrancar o cofre o Canto volta para só o dono (0600 nos arquivos, 0700 na pasta de dados) o que ficou legível por outros usuários da máquina, por exemplo um `vault.json` copiado à mão ou gravado por uma versão antiga. Se não conseguir corrigir algum arquivo, o desbloqueio segue normal. Pastas que você escolheu (backup, sincronização) não mudam.

### Adicionado

- **Prévia de PR e MR em tela cheia, no GitHub e no GitLab**: clicar em um PR (ou MR) abre uma visão que ocupa a janela do Canto, com as abas **Geral**, **Conversa**, **Pipeline**, **Arquivos**, **Diff**, **Revisores** e **Comentar**. A Conversa agrupa cada thread com o trecho do diff e as respostas, tem filtros (todas, abertas, resolvidas), esconde bots e deixa **responder** e, no GitLab, **resolver ou reabrir** a discussão. O Pipeline mostra os jobs por estágio com o tempo e o link do log; o Diff mostra todos os arquivos com número de linha e as threads nas suas linhas. Em Revisores dá para **aprovar** e, no GitHub, **pedir mudanças** (o motivo é obrigatório), sempre com confirmação. O GitLab ganha a mesma prévia, que antes só existia no GitHub. Conversa, arquivos e diff só são lidos quando a aba abre. Resolver threads no GitHub continua só no site (precisa de GraphQL).
- **GitHub: conversa do PR e botão para abrir no navegador no “espiar”**: o painel ganhou uma seta ↗ que abre o PR no GitHub e o botão **ver conversa**, que carrega só quando você clica (duas leituras, sem gastar a cota antes) e lista os comentários gerais e os de revisão em linha, do mais antigo ao mais novo, com arquivo, linha e um trecho do diff. Cada comentário tem a própria seta para abrir exatamente aquele comentário no GitHub, e dá para ocultar os bots. É só leitura: responder e resolver conversas continuam no site. GitLab segue sem “espiar”.
- **Barra lateral: escolha o lado e o monitor**: Ajustes > Aplicativo ganhou o bloco **Barra lateral** (o interruptor saiu de "Janela"), onde dá para grudar a janela na borda **esquerda** ou **direita** e escolher em qual monitor ela fica (com mais de um). A escolha vale na hora e fica salva em `janela.json`; arquivos antigos continuam na direita. No macOS, o cursor passou a ser lido na escala da tela onde ele está, e não na do monitor principal, o que desencontrava o gatilho de esconder e mostrar com um Retina e um monitor externo juntos.
- **Aba GitHub/GitLab em grade e com "Comece por aqui"**: um seletor **Lista | Grade** troca as linhas por cartões em duas colunas com o trecho da descrição, até 3 labels, CI e barra de diff; a escolha fica salva. Um cartão no topo aponta por onde começar: um PR seu que não consegue avançar (CI falhou ou conflito) ou o pedido de revisão mais antigo acima do prazo. Na linha, o ícone ganha um anel que segue o CI e o conflito, uma faixa vermelha marca o que pede atenção e uma mini barra mostra a proporção de adições e remoções, e a foto real do autor aparece ao lado do @login (baixada pelo Rust, só do domínio de imagens do próprio GitHub ou da instância GitLab). O Rust passa a trazer `labels`, `snippet` e `author_avatar` (descrição de uma linha, até 200 caracteres) de cada item.
- **Aba GitHub/GitLab renovada: grade como padrão, radar, Fila e busca**: a grade passa a ser o modo inicial (a escolha continua salva). Cada cartão ganha uma faixa no topo com o estado por extenso (CI falhou, rodando, passou ou conflito) e o tamanho do PR (PP a GG) pelo diff. O resumo virou um radar: um anel mostra quantos itens pedem você e os números ao lado continuam filtrando as listas. O seletor ganhou **Fila**, que mostra um PR por vez com **J** e **K** para avançar e voltar. **Ctrl+K** (ou **/**) abre a busca por título, repo ou número entre tudo que está carregado. Nada foi removido: espiar, CI, aprovações, soneca e menções seguem iguais.
- **PRs de terceiros**: a aba GitHub ganhou uma seção com os PRs que outras pessoas abriram nos seus repositórios, inclusive os que ninguém pediu para você revisar. Um PR novo toca um pop-up e uma notificação do sistema (ligado por padrão, com interruptor nos Ajustes), o resumo ganhou o número "de terceiros", o "precisa de mim" passa a contá-los e cada linha mostra o autor, o CI e o conflito quando houver.

- **Site de documentação completo**: o GitHub Pages ganhou página inicial, Instalação por plataforma, Abas e recursos (as 21 abas), Ajustes, Atalhos e FAQ, com navegação entre todas as páginas; as imagens dos guias voltam a aparecer (a pasta `prints` estava excluída do site) e o Benchmark passa a ser publicado.
- **Aceitar, talvez e recusar convites na Agenda, e aviso quando chega um convite novo**: um convite sem resposta mostra os botões **Aceitar**, **Talvez** e **Recusar** direto no cartão (nos demais eventos ficam nos detalhes), e a resposta vai para o Google Calendar e avisa o organizador, como nos botões do próprio Google. Convites novos (próximos 30 dias) abrem um pop-up “novo convite” com **aceitar** e **recusar**. Isso exige o escopo `calendar.events` (antes só leitura): quem já estava conectado vê “reconecte o Google em Ajustes” ao responder; desconectar e conectar de novo resolve. A resposta vale só para a ocorrência escolhida, não para a série.
- **Mais ferramentas no servidor MCP**: `get_briefing` (o dia em uma chamada), `search_all` (busca em tarefas, notas e agenda), `get_task`, `update_task` (editar e reabrir), `set_reminder` e `notify` (notificação do sistema, com permissão própria em Ajustes > Servidor MCP). As respostas agora também vão como `structuredContent`. Também: `get_pull_request` (CI, reviews e comentários), `get_contact`, `run_health_check` e `copy_to_clipboard` (permissão própria), prompts prontos (`daily_plan`, `standup`) e filtros novos (`day` na agenda, `tag` nos alertas, `offset` nas listas).

### Alterado

- **Clicar em um PR ou MR abre a prévia**: na aba GitHub e GitLab o clique na linha abre a prévia na janela (antes abria o navegador); a seta ↗ do cabeçalho abre no site. Issues continuam abrindo o navegador. O painel "espiar" de 48% da janela foi substituído pela visão completa.
- **Busca, filtros e visões em mais abas**: Tarefas ganham busca (título, subtarefas e contexto); Agentes, Leituras, Mercado, Modelos e Status API ganham busca com contador “n de total” e “limpar filtros”; Agentes e Leituras filtram por instalado e por lido/feed; Agentes, Leituras, Mercado e Modelos têm visão em tabela com cabeçalho ordenável; Drive e Contatos ganham grade e tabela. A visão escolhida fica salva por aba, `/` foca a busca e Esc limpa.
- **Trancar sozinho pode ser desligado**: em Ajustes > Segurança, “trancar sozinho após” ganhou a opção **nunca (só trancar manualmente)**. Quem escolhe isso mantém o cofre aberto até trancar pelo botão ou pela bandeja; o padrão continua 15 min sem uso.
- **Servidor MCP mais claro e fácil de configurar**: Ajustes > Servidor MCP agora explica o que é e que só este computador acessa; mostra o endereço com botão copiar e o estado (ligado/desligado); em “Conectar um agente” basta escolher o agente (Claude Code, Codex, OpenCode, Gemini, Cursor, VS Code, Windsurf, mcp-remote), escolher o token (compartilhado ou de um agente) e clicar em **copiar configuração**, com o token escondido na tela; e as permissões ficam agrupadas em dados do dia a dia, dados privados e escrita.

### Corrigido

- **Backup: um arquivo estranho na pasta de cópias não derruba mais a lista**: um arquivo terminado em `-import.canto` sem a data no início (por exemplo, com acento no nome) fazia “cópias automáticas” travar em Ajustes > Backup. Agora ele é ignorado, como os outros arquivos que não são cópias.
- **Agenda não volta a mostrar uma lista velha**: quando duas atualizações se sobrepunham (recarga, polling e foco da janela), a resposta mais lenta podia sobrescrever a mais nova; e ao desconectar o Google uma busca em andamento repreenchia a agenda. Agora só a última busca vale.
- **Backup: as cópias diárias não somem mais com a sincronização, e dá para restaurar com um clique**: a poda contava as cópias diárias e as de “antes de importar” juntas (10 no total), então dez mesclagens vindas da outra máquina apagavam todo o histórico de dias anteriores. Agora cada tipo guarda as suas 10, uma importação automática que não muda nada não gera cópia, e rajadas em até 10 minutos dividem uma só. Em Ajustes > Backup, “cópias automáticas” lista as cópias e o botão **restaurar** volta o cofre àquela cópia (sem mesclar); o estado substituído fica na lista como nova cópia, então dá para desfazer. A sincronização lê o arquivo da pasta uma única vez e registra o hash dos bytes que gravou, sem releitura.
- **Cofre: espera após senha errada e tentativas recusadas no histórico**: depois de três senhas erradas seguidas, o app pede uma pausa crescente (1, 2, 4, 8 até 30 s) e nem deriva a chave durante ela; a pausa zera ao acertar ou reiniciar. As tentativas recusadas aparecem em Ajustes > Segurança, com o texto “tentativa recusada” (não só cor), e a tela de bloqueio mostra quantas houve desde o último acesso. Não substitui a proteção contra ataque offline.
- **Cofre: os parâmetros do Argon2id gravados no envelope agora valem**: o app deriva a chave com o custo registrado no próprio arquivo (cofres atuais têm o mesmo valor padrão e abrem sem migração), recusa valores fora de faixa (memória, passes, lanes, algoritmo) antes de alocar qualquer memória e mantém o custo ao trocar a senha.
- **Links externos validados por uma única regra**: abrir link, link do PR na tarefa, entrar na reunião, links de contatos e importação do Keep passam por um parse de URL: só `http(s)` com host, sem usuário/senha (`https://google.com@evil.example/`), sem espaços ou caracteres de controle e com até 2048 bytes. O link é aberto na forma normalizada.
- **Sincronização mostra o estado e recua depois de falhas**: Ajustes → Sincronização agora diz “Última sincronização: há N min” ou o erro atual (pasta indisponível, outra senha mestra…), em vez de falhar em silêncio. Depois de 3 falhas seguidas a checagem automática espera 15, 30 e 60 min (volta a 5 min com “sincronizar agora”), e um arquivo da pasta que não abre com a sua senha não é tentado de novo até mudar.
- **Captura rápida não duplica nem perde a tarefa quando o horário ou a prioridade falham**: o texto agora fica no campo com o aviso “tarefa criada, mas faltou salvar…”, e o Enter seguinte completa a mesma tarefa em vez de criar outra. Também aceita o dia na captura (`amanhã`, `seg`, `25/12`), por exemplo “Pagar boleto amanhã às 9h”.
- **Mini-dashboard: “Ocultar” atualiza os Ajustes na hora, e o hover não depende mais do foco**: ocultar pela pílula (ou pelo menu da bandeja) agora avisa a tela de Ajustes, que desliga o interruptor “mostrar o mini-dashboard” sem precisar reabrir. No macOS a posição do cursor, lida pelo app, é repetida a cada meio segundo, então uma página que ainda não escutava ou estava dormindo alcança o estado certo em vez de ficar sem hover até a janela receber o foco.
- **Mini-dashboard no macOS: abre ao passar o mouse e fecha ao sair**: uma janela inativa do macOS não avisa a página de que o mouse entrou ou saiu, então os detalhes não abriam no hover e, depois de um clique, ficavam abertos para sempre. Agora o app lê a posição do cursor (a cada 80 ms, só com a pílula na tela) e informa a janela; clicar fora de uma pílula fixada também a solta. O item **Próximo evento** mostra o nome do evento (cortado se for longo) junto da contagem, ou “agora” enquanto ele acontece. Os atalhos de abas saíram dos detalhes e a opção correspondente dos Ajustes.
- **Modelos IA: o Intelligence Index voltou a atualizar**: a Artificial Analysis tirou o campo `slug` dos itens da lista e o leitor descartava todos os modelos. Agora usa o `id` quando não há `slug`, e uma lista com notas que não pôde ser lida vira erro de formato em vez de ranking vazio.

### Adicionado

- **Próxima agenda na barra do sistema (desligada por padrão)**: em Ajustes > Agenda na barra do sistema, o próximo evento aparece como “Daily 10:30 · em 12 min (+1)”. No macOS fica na barra de menus; no Linux, ao lado do ícone da bandeja (GNOME e KDE, via AppIndicator); no Windows, numa janela filha da própria barra de tarefas, à esquerda da área de notificação (a primeira versão usava uma janela por cima da barra, que o Windows 11 escondia). Sem barra horizontal (vertical, ou sem área de notificação), o ícone da bandeja passa a mostrar os minutos até o evento. Em todos, a dica do ícone lista de 1 a 3 próximos eventos. Usa a agenda que o app já busca, ignora eventos de dia inteiro, recusados e passados, e some com o cofre trancado.
- **GitHub: perfil também no “espiar”**: no painel do PR, o autor e cada revisor viram botões que abrem o cartão do perfil público (nome, empresa, cidade, bio, repositórios, seguidores) com o link para o GitHub. Bots não têm perfil para abrir.
- **GitHub: perfil de quem comentou**: na aba Comentários, ao escolher uma pessoa aparece o cartão do perfil público dela (nome, empresa, cidade, bio, repositórios, seguidores e desde quando está no GitHub). Só leitura, só o perfil público, e bots não são consultados. GitLab não muda.
- **GitHub: “avisar CI” e adiar por mais tempo**: num PR com CI rodando, o botão “avisar CI” (ao passar o mouse) faz o Canto mostrar um aviso quando o CI terminar, passando ou falhando, enquanto a aba GitHub estiver atualizando. Nas revisões pedidas, além de “adiar 4 h”, dá para adiar por 1 h, até amanhã às 8h ou por 1 semana.
- **GitHub: “espiar” um PR, aprovar e comentar sem sair do widget**: o botão que aparece ao passar o mouse abre, sob as listas, a descrição, as branches, os jobs do CI e quem revisou. Dali dá para comentar e aprovar (com confirmação antes de enviar; seu próprio PR não mostra “aprovar”). É a única escrita do app no GitHub e só acontece quando você clica: precisa de um token com permissão de escrita em *Pull requests* (e *Issues*, para comentar); sem ela o Canto continua só leitura e avisa o que mudar. GitLab segue só leitura.
- **MCP: agentes com token próprio, modo somente leitura e log das chamadas**: em Ajustes > Servidor MCP dá para criar agentes (cada um com o seu token), marcar um deles ou o token compartilhado como **somente leitura** (as escritas ficam bloqueadas e somem da lista de ferramentas, mesmo com os interruptores ligados) e remover um agente sem trocar o token dos outros. “Chamadas recentes dos agentes” lista agente, ferramenta e resultado (ok, bloqueada, erro), só na memória e sem argumentos nem conteúdo.
- **Mini-dashboard: arraste a pílula pela borda**: segure a pílula e arraste na horizontal para tirá-la de cima de um botão ou de outro item da barra. Ela acompanha o cursor, nunca sai da área de trabalho do monitor (respeitando a distância da borda), mantém o centro no lugar quando os detalhes abrem e a posição fica salva em `minipainel.json`. Um clique simples continua fixando os detalhes; escolher esquerda, centro ou direita em Ajustes desfaz o arraste. Arquivos antigos continuam valendo.
- **Mini-dashboard: “Concluir” a próxima tarefa**: o cartão de Tarefas dos detalhes ganhou um botão que conclui a primeira tarefa aberta do dia sem abrir o widget; a aba Tarefas atualiza sozinha. O título só fica na memória e some ao trancar.
- **Mini-dashboard: “Pausar alertas 1 h” nos detalhes**: um botão no rodapé do mini-dashboard liga o Não perturbe por uma hora e, com ele ligado, vira “Retomar alertas”. Entrar na reunião já tinha botão no cartão do próximo evento.
- **Modo foco**: nos Ajustes, o Não perturbe pode ligar sozinho num horário (com início e fim, só em dias úteis se quiser, inclusive atravessando a meia-noite) e durante reuniões com link de chamada. Quando o silêncio acaba, um aviso mostra quantos alertas foram segurados e os primeiros títulos. Os títulos ficam só na memória.
- **Busca global também acha repositórios**: o atalho de busca agora inclui os repositórios do GitHub e do GitLab que a aba Repositórios já guardou (por nome ou descrição), sem fazer nenhuma requisição.
- **GitHub: aprovações, tamanho do diff e “precisa de mim” nas listas**: cada PR mostra, junto do selo de CI, quantas pessoas aprovaram (“✓ 2 aprov.”), se alguém pediu mudanças e as linhas adicionadas e removidas (`+182 −41`). O Canto lê isso no mesmo lote do CI (o `pulls/{n}` já traz o diff; o estado dos reviews custa uma chamada a mais por PR, guardada junto da cabeça do PR). O novo botão **precisa de mim · N** reduz as listas ao que está parado: pedidos de revisão com mais de 48 h e PRs seus com CI falhando, conflito ou mudanças pedidas (rascunhos não contam). Aparece só quando há algo parado; no GitLab vale para revisões atrasadas e conflitos.

- **GitHub e GitLab: comentários novos na linha, ocultar rascunhos e repositórios fixados**: um PR, MR ou issue que ganhou comentários desde a última vez que você o abriu mostra o selo “+3 comentários” (a primeira vez que um item aparece serve só de base, então nada acende sem motivo; some ao abrir o item). O botão **ocultar rascunhos** esconde PRs e MRs em rascunho das listas, sem nova chamada à API, e a escolha fica lembrada. Em Repositórios, a estrela nos detalhes **fixa** o repositório e o filtro **fixados** mostra só eles. Tudo fica no armazenamento local do app, sem novas chamadas ao GitHub ou ao GitLab.
- **Mini-dashboard: posição, aparência e comportamento à sua maneira, e Ajustes mais bonito**: a seção virou quatro páginas (**Itens**, **Posição**, **Aparência**, **Comportamento**) com interruptores, controles segmentados e uma prévia que mostra a pílula já na posição escolhida. Novas opções: lado da borda (esquerda, centro ou direita), distância da borda, zoom de 80 a 140 %, fundo sólido, vidro ou só contorno, linhas entre os números, abrir os detalhes só com clique, ficar visível sobre apps em tela cheia, intervalo de leitura (1 a 10 s) e uma ou duas colunas nos detalhes. Três modelos de um clique (Minimalista, Monitor, Dia a dia) trocam itens e aparência sem mexer na posição. Os grupos de Ajustes ganharam ícone colorido e os títulos das seções ficaram mais claros. Arquivos antigos de `minipainel.json` continuam valendo, com os padrões de antes.
- **Servidor MCP local (Windows, macOS e Linux)**: em Ajustes → Servidor MCP (desligado por padrão), o Canto passa a atender agentes de código como Claude Code, Codex, OpenCode, Gemini CLI, Cursor, VS Code/Copilot e Windsurf. Só aceita conexões deste computador (`127.0.0.1`, com checagem de Host e Origin), exige um token gerado no app (regenerável; só o hash fica em claro) e responde apenas com o cofre desbloqueado. Cada recurso tem a sua chave: notificações do dia, tarefas, agenda, PRs do GitHub, status do sistema e clima vêm ligados para leitura; notas, clipboard, Gmail, contatos e todas as escritas começam desligados. Ferramentas para notas, tarefas, agenda, PRs, menções, repositórios, sistema, clima, agentes, modelos (Intelligence Index), status de APIs, mercado, Steam, endpoints, clipboard, Gmail e contatos, mais escrita opcional (criar/concluir tarefa, criar nota, acrescentar texto; nada apaga). A tela traz o comando ou trecho pronto, já com o token, para cada agente

- **Mini-dashboard: mais itens, ordem livre e aparência personalizável**: sete itens novos, **Relógio**, **GPU**, **Temperatura da CPU**, **Disco do sistema**, **Rede** (download e upload), **Endpoints** (quantos estão no ar, vermelho se algum cair) e **Mercado** (a cotação em destaque e a variação do dia), todos lidos de caches em RAM, sem rede nova. Em Ajustes → Mini-dashboard cada item tem seu interruptor e setas para mudar a ordem, com uma **prévia ao vivo** da pílula; a aparência escolhe tamanho compacto ou confortável, ícones e nomes na pílula, gráficos do último minuto nos cartões (CPU, memória e rede), atalhos para as abas e a opacidade em repouso (40 a 100 %; volta a 100 % ao passar o mouse). Os detalhes viraram uma grade de cartões com ícone colorido por tipo e ganharam **Personalizar** (abre os Ajustes) e **Ocultar**; o menu da bandeja também liga e desliga o mini-dashboard.
- **Mini-dashboard: monitor à escolha, teclado, bateria, tarefas e atalho para cada aba**: em Ajustes → Mini-dashboard, quem tem mais de um monitor escolhe em qual a pílula fica (se ele for desconectado, ela volta ao monitor do widget). Dois itens novos, **Bateria** (fica amarela em 20 % e vermelha em 10 %, nunca enquanto carrega) e **Tarefas abertas**, lidos do que o app já mantém. Os detalhes ganharam **Abrir aba**, um botão para cada aba que você mantém na barra (as ocultas não aparecem). Ao fixar a pílula com um clique ela passa a aceitar o teclado: setas, Home e End percorrem os cartões e os atalhos, Enter abre e Esc fecha. Só uma pílula fixada toma o foco; passar o mouse nunca rouba o teclado do app da frente.
- **Mini-dashboard na borda da tela (Windows, macOS e Linux)**: em Ajustes → Mini-dashboard (desligado por padrão), uma pílula sempre visível no topo ou na base da tela, numa janela própria sem foco e fora da barra de tarefas, com CPU, memória, clima, próximo evento (contagem regressiva), revisões pedidas e avisos pendentes, um interruptor para cada. A cor só aparece quando algo pede atenção (CPU acima de 65 %, reunião em menos de 15 min, revisão esperando). Passe o mouse para ver os detalhes e clique para fixar; cada cartão abre a aba correspondente e **Entrar** faz o mesmo que o item do tray. Lê só caches em RAM que o app já mantém (a CPU é a única leitura ao vivo, a cada 2 s e só com a pílula na tela), não usa a rede e some enquanto um app está em tela cheia. A escolha fica em `minipainel.json`, sem dados sensíveis.
- **Repositórios em escala (GitHub e GitLab)**: a sub-aba agora aguenta milhares de grupos e repositórios. A lista virou uma **árvore** (pessoais, organizações/grupos e subgrupos aninhados pelo caminho, como `acme/infra`) ou uma lista plana, **virtualizada**: só as linhas visíveis existem na tela, com navegação pelo teclado (setas, Home/End, → e ← abrem e fecham grupos, Enter mostra os detalhes). Cada linha mostra ícone, sobre (descrição), tópicos, estrelas e atividade; ao selecionar, o painel de detalhes traz o sobre, os tópicos, issues abertas e o **README** (só buscado ao pedir, renderizado sem HTML e guardado por 30 min). A busca é local e cobre nome, sobre, tópicos e linguagem (todas as palavras), com ordem por mais recentes, nome ou estrelas. A carga é **paginada** (100 por página, até 10 mil) e incremental: a primeira tela aparece logo e o resto chega em segundo plano, sem páginas repetidas ou perdidas (a ordem das requisições é estável). O **cache** vale também entre execuções: as páginas ficam num arquivo selado com a chave do cofre (re-selado na troca de senha, apagado ao desconectar) e, vencido o TTL de 10 min, o Canto pergunta ao GitHub/GitLab "mudou?" com ETag (304 não gasta limite de requisições), então reabrir após reiniciar pinta na hora. Ícones de grupos e repositórios são baixados em Rust e entregues como `data:` URL (a CSP segue bloqueando imagens remotas). Substitui os layouts lista/cards/grade.
- **Sub-aba Repositórios (GitHub e GitLab)**: ao lado de Menções, lista os repositórios (GitHub) ou projetos (GitLab) a que a conta tem acesso, organizados por organização/grupo e, na raiz, os pessoais, em lista, cards ou grade (a escolha fica lembrada), com filtro por nome, descrição ou linguagem e grupos que recolhem. O botão "estatísticas" (desligado por padrão) mostra os totais e o mosaico de contribuições dos últimos 6 meses; só então o calendário é buscado (GraphQL no GitHub; no GitLab, os eventos do último ano contados por dia). As listas ficam em RAM por 10 min no Rust, com carregando, vazio, erro e limite de requisições tratados como nas outras sub-abas.
- **Agentes: Antigravity CLI, VS Code e Grok Build**: a aba Agentes agora detecta no PATH (`agy`, `code`, `grok`), mostra a última release do GitHub (VS Code e Grok) e o comando de instalação para copiar. O Antigravity não publica releases no GitHub: o cartão mostra só a detecção e o link do site.
- **Barra lateral com auto-hide (Windows, macOS e Linux)**: em Ajustes → Janela, a janela gruda no canto direito da tela em altura total, some deixando só uma faixa fina quando o mouse sai dela e volta ao encostar o mouse na borda direita. O modo mini e a tela cheia têm prioridade.
- **Menos conexões e handshakes TLS**: status, agentes, modelos, saúde dos endpoints, leituras (RSS) e agenda do Google agora reutilizam um único cliente HTTP (conexões keep-alive) em vez de criar um novo a cada atualização, reduzindo CPU, memória e latência nos refreshes periódicos.

### Desempenho

- **Novo atalho padrão de mostrar/esconder: `Ctrl+Alt+C`** (`Ctrl+Cmd+C` no macOS), no lugar de `Ctrl+Alt+Espaço` / `Cmd+Shift+Espaço`; Win+F, Cmd+F e Super+F são do sistema. Quem já escolheu outro atalho em Ajustes > Atalhos mantém o seu.
- **Listas mais leves**: avatares, miniaturas, capas e ícones de listas (Agenda, Contatos, Repositórios, Leituras, Steam, Notas) decodificam fora da thread principal e as miniaturas carregam só perto da tela; a lista da Área de transferência não refaz o filtro por tipo a cada ciclo de atualização.

### Corrigido

- **PATH completo ao abrir pelo Finder, Dock ou menu de aplicativos (macOS e Linux)**: apps abertos pela interface recebem um `PATH` mínimo, então `git`, `docker` e as CLIs de agentes (Homebrew, `~/.local/bin`, cargo, bun, npm) apareciam como não instalados. O Canto agora acrescenta esses diretórios ao fim do `PATH`. A pasta no terminal também tenta tilix, foot e wezterm no Linux.
- **Revisão multiplataforma (Windows, macOS e Linux)**: corrigida a detecção e o posicionamento da janela em telas com fatores de escala distintos e monitores secundários (incluindo barra lateral em macOS/Linux/Windows); corrigida a leitura de SSID/Wi-Fi em macOS, Linux e Windows; supervisão e recuperação de travamentos em threads de fundo e mutexes (`lock_safe`); parsers de `ss`/`netstat`/`lsof`, `docker`, `git` e `crontab` endurecidos para caminhos Windows, caracteres CRLF, caminhos com espaços/aspas e entradas inválidas; proteção contra saltos de relógio em caches e limitação do idle do cofre; cálculo correto de limites de dia em DST/eventos que atravessam a meia-noite, cronômetros concorrentes em tarefas, watches UDP em Portas e atalhos reais no navegador/menu de abas.

- **macOS: mini e maximizar sem a barra nativa**: a tela cheia usa o modo "simples" do macOS (sem Space novo) e a janela reafirma que não tem decoração a cada troca de modo, então a barra superior nativa não aparece mais por cima do layout.

- **Aba Dev (Windows, macOS e Linux)**: Portas (quem segura cada porta, com encerrar processo/árvore e aviso de exposição na rede), Docker (só aparece com o engine rodando; containers por projeto, logs, imagens, volumes e redes com limpeza dos não usados), Git (você escolhe as pastas; limpeza em lote de worktrees já sincronizadas com o remoto), nove Utilitários locais (JSON, JWT com codificar/decodificar/verificar, Base64, URL, UUID e segredos, Hash/HMAC, Tempo, Regex, Diff) e Agenda (crontab no Linux/macOS com criar, pausar, executar e remover; Agendador de Tarefas no Windows, somente leitura). Parsers testados com saídas reais de `netstat`, `ss`, `lsof`, `docker` e `git` em cada S.O. A aba começa oculta e é só desktop. Closes #242.

### Corrigido

- **Aba Dev**: todas as sub-abas rolam quando há muita informação; o Git mostra um indicador de carregamento enquanto lê os repositórios e ganhou um botão para abrir o terminal na pasta do repositório (Windows Terminal/cmd, Terminal.app ou o emulador do Linux); os Utilitários começam vazios, sem dados de exemplo, e suas sub-abas agora parecem abas; em Portas, os totais "em uso", "TCP" e "expostas na rede" filtram a lista e o "só dev" virou um chip.

### Documentação

- **README com GIF principal e prints novas**: o GIF logo após o cabeçalho mostra o layout Dock com a skin Aurora, a navegação entre abas e um aviso de reunião aparecendo (`scripts/media/hero.media.ts`); prints das abas regeneradas com dados fictícios, skin Aurora na galeria, atalho `Alt+1…Alt+9` corrigido e selo da última versão.

### Corrigido

- **Janela com erro não mostra o erro técnico**: uma falha de renderização exibia a mensagem crua do motor (ex.: "Cannot read properties of null") no painel em português. Agora mostra um texto simples e o erro vai para o console.

- **"Disco do sistema" sem repetição**: o painel de disco mostrava "Disco disco do sistema"; agora mostra "Disco sistema".

- **Contador de palavras encontra números em qualquer plataforma**: "são 24 h" voltou a contar 3 palavras mesmo
  quando o ICU da máquina não marca números como palavras; a contagem do editor agora é igual no Windows e no
  Linux, sem custo no caminho normal.

- **Tarefa só com prioridade não vira "!alta"**: digitar apenas `!alta` na captura rápida ou na lista criava uma
  tarefa chamada "!alta" e jogava a prioridade fora. Agora o campo pede um título, mantém o texto digitado e não
  cria nada.

- **Widget escondido para de animar**: o céu do Clima, o fundo animado do pop-up de avisos e as animações
  infinitas das abas param assim que a janela vai para a bandeja ou o pop-up se fecha. O WebView2 continua
  dizendo que a página está visível depois de `hide()`, então o céu seguia desenhando a 60 fps atrás da janela
  escondida (CPU e GPU em cima, janela translúcida recomposta à toa) e o aviso pendente animava por horas num
  pop-up invisível.

- **Aba Clipboard gasta bem menos CPU parada**: a checagem a cada 2,5 s agora só lê um carimbo do arquivo
  (~1 µs) e só decifra e recarrega o histórico quando algo foi copiado; antes refazia leitura, AES-GCM e JSON
  do histórico inteiro (~2 ms com 1,3 MB) e o envio da lista ao app 24 vezes por minuto.

### Adicionado

- **Layout "Dock" e tema Aurora**: em Ajustes > Aparência, o layout das abas ganhou uma terceira opção ao lado de Horizontal e Vertical: uma barra flutuante embaixo com as quatro abas principais (mais a aba aberta, se for outra) e um botão que abre uma grade com todas as abas, com ícones e contadores de pendências. O tema Aurora (violeta escuro com brilhos rosa, verde-água e lilás) entra ao lado dos demais e passa pelas mesmas checagens de contraste. As abas horizontais e verticais, o modo mini e a janela de avisos seguem como antes.

- **Aba Sistema redesenhada**: uma faixa de saúde no topo diz se está tudo em ordem ou quais partes pedem
  atenção (cada uma abre a sua sub-aba); a Geral virou medidores em anel para CPU, memória, disco e GPU; as
  sub-abas ganharam ícones; o menu `···` pausa e retoma a leitura, lê na hora, copia um resumo da máquina e leva
  aos avisos; a lista de apps tem filtro por nome, troca CPU/Memória e "ver todos"; os volumes filtram por SSD, HD
  e removíveis. Números e arcos animam a cada leitura (sem animação com movimento reduzido).

- **Lembrete de backup**: Ajustes → Dados e contas mostra há quantos dias você exportou o último `.canto` e avisa
  quando nunca exportou ou passou de 30 dias. A cópia diária fica na pasta do app, então só a exportação protege
  contra perder o disco. Só o horário da exportação fica guardado na máquina; nada vai para o cofre.

- **Aba Sistema** (inspirada no MangoDisk): uma aba só, com sub-abas **Geral, CPU, GPU, Memória, Disco, Rede e
  Energia**, em vez de seis abas novas na barra. Geral mostra um cartão por parte da máquina (cada um abre a sua
  sub-aba); CPU traz uso e temperatura do último minuto, frequência, média e pico; Memória mostra a pressão e os
  apps que mais ocupam, com os processos somados ("Navegador (61)"); Disco traz o volume do sistema, leitura e
  escrita com totais e os outros volumes; Rede, download e upload; Energia, carga, estado, potência, temperatura,
  ciclos, tensão e saúde da bateria. Lê a cada 2 s só com a aba na tela; nada sai da máquina nem vai para o disco.
  Começa escondida (Ajustes → Abas) e só existe no desktop.
- **Avisos do sistema** no mesmo pop-up do clima, desligados por padrão: memória acima de 90%, disco do sistema
  quase cheio, CPU no limite por 5 min, CPU acima de 85 °C, bateria abaixo de 20% fora da tomada e bateria
  desgastada. Cada tipo espera um tempo antes de repetir (de novo antes só se piorar); "silenciar" desliga o tipo.

- **Efeitos em todos os avisos do pop-up**: o céu animado do clima agora vale para cada tipo de aviso, com entrada
  própria e fundo em canvas. Reunião: anéis que se expandem do ícone (mais rápidos nos últimos 2 minutos). Tarefa:
  ticks flutuando. PR: blocos vermelhos caindo e faixa piscando no CI que falhou, ramos que se separam no conflito,
  estrelas na aprovação, bolhas nos comentários. Status: batimento cardíaco (acelera quando o serviço cai). Modelo
  novo: estrelas. Menção: bolhas. Resumo do dia: sol nascendo. Todo aviso vermelho pulsa a borda. Respeita
  "reduzir movimento" do sistema.

- **Avisos do clima**: a aba Clima ganhou um cartão "Avisos do clima" com 11 tipos para ligar um a um —
  tempestade (evitar sair), chuva (levar guarda-chuva), calor (beber água; calor extremo: evitar sair das 11h às
  16h), frio (agasalho), vento forte, UV alto, ar poluído, neblina, ar seco, neve e virada de tempo amanhã. O aviso
  chega pelo pop-up de alertas, no máximo uma vez por dia por tipo (de novo só se piorar), e à noite só os graves.
  "silenciar" no pop-up desliga aquele tipo. Tudo vem da previsão que a aba já busca, sem chamada extra.
- **Pop-up do clima animado**: cada aviso ganha um céu em canvas atrás do cartão (chuva, raios, neve, calor, vento,
  raios UV, fumaça e névoa), um ícone do céu e uma chegada própria (chuva cai, tempestade treme, frio congela...).
  O aviso grave é bem mais intenso: chuva forte vira **alagamento** (a água sobe no cartão com ondas e respingos),
  tempestade com raios em sequência, vento com folhas, calor avermelhando as bordas, e a borda pulsa no tom de
  perigo. O número principal (41°, 62 km/h, UV 9...) aparece sob o ícone, a faixa de pendentes mostra o ícone de
  cada aviso e quantos são graves, e os botões ganharam ícones e "ver previsão" abre a aba Clima. Respeita
  "reduzir movimento" do sistema e pausa com a janela oculta.

### Desempenho

- **Novo atalho padrão de mostrar/esconder: `Ctrl+Alt+C`** (`Ctrl+Cmd+C` no macOS), no lugar de `Ctrl+Alt+Espaço` / `Cmd+Shift+Espaço`; Win+F, Cmd+F e Super+F são do sistema. Quem já escolheu outro atalho em Ajustes > Atalhos mantém o seu.
- **Abertura mais leve**: a paleta de comandos, a busca global, a ajuda de atalhos, o tour inicial, a tela de avisos e o interpretador de markdown saíram do código que roda antes da primeira tela; são buscados com a janela ociosa. No Chromium com CPU 4× mais lenta, o tempo de script até a janela aparecer caiu de 186 para 156 ms (−16%) e, no pop-up de aviso, de 232 para 163 ms (−30%). Medição e método em [docs/benchmark.md](docs/benchmark.md#inicialização-da-interface).

- **Build do frontend ~10× mais rápido**: o Tailwind varria os ~1,8 MB de READMEs traduzidos e o CHANGELOG atrás
  de classes que só existem em `src/` e `index.html`. Com as fontes declaradas explicitamente, o `vite build` caiu
  de 162 s para 16 s neste Windows, e o CSS final só perdeu duas classes mortas (`shadow` e `!visible`, que nenhuma
  tela usa).

- **Busca de notas ~40× mais rápida quando o termo está no texto**: a busca comparava cada nota dobrando acentos de
  todo o corpo (~11 MB no cofre de 5 mil notas) mesmo quando o termo ASCII estava lá. Agora tenta primeiro a
  comparação no lugar e só dobra o texto quando pode haver acento escondendo a palavra; "planejamento" caiu de
  75,5 ms para 1,9 ms, e termos ausentes mantêm o mesmo tempo e o mesmo resultado.

- **Importar backup não congela mais as outras telas**: abrir um `.canto` deriva a chave com Argon2id (~200–500 ms)
  segurando o lock da sessão, então qualquer leitura ou gravação esperava por ela. A senha agora é copiada para fora
  do lock antes da derivação: uma leitura concorrente caiu de **535 ms para 32 µs** enquanto o backup abre.

- **Canvases dos avisos gastam até 75% menos VRAM em tela retina/4K**: o fundo animado do aviso e o do aviso de
  clima usavam o `devicePixelRatio` sem teto; num monitor 3× o canvas de 420×380 virava 1,44 milhão de pixels
  (5,5 MB) e num 4× 2,55 milhões (9,7 MB). Agora os três canvases dividem o mesmo teto de 2× já usado pelo céu do
  Clima: o mesmo aviso fica em 638 mil pixels (2,4 MB), com a mesma aparência.

- **Edição que não muda nada não reescreve o cofre**: salvar uma tarefa sem alterar nada, ou o cronômetro de
  foco devolver os mesmos segundos, re-selava o cofre inteiro (~120 ms com 22 MB) e congelava a janela. Agora o
  dado é comparado com o que já está em memória e o arquivo só é reescrito quando muda de verdade.
- **Tarefas e avisos sem redesenho à toa**: voltar à aba Tarefas (ou outra janela salvar algo) relia o dia e
  redesenhava todas as linhas mesmo sem mudança (~50–85 ms a mais com 1000 tarefas), e cada foco da janela trocava
  a lista de avisos e redesenhava o app inteiro. Agora uma resposta idêntica mantém a lista atual e o React pula
  o redesenho.
### Removido

- **Abas de protótipo Hábitos e Snippets**: saíram as duas telas de maquete, os rótulos nos 42 idiomas, os prints e
  os testes delas. **Mercado** continua como protótipo; o mecanismo de protótipo fica para a próxima ideia.
### Alterado

- **Código Rust agrupado por funcionalidade**: `src-tauri/src` tinha 271 arquivos numa pasta só; 166 deles foram para 21 pastas (`steam/`, `github/`, `clipboard/`, `window/`, ...), sem o prefixo repetido (`steam_lists.rs` virou `steam/lists.rs`, os comandos ficam em `<funcionalidade>/cmd.rs`). Nomes de comandos IPC, arquivos em disco e AADs não mudam. Os testes que varrem o código-fonte (não perturbe, arquivos selados) passaram a percorrer as pastas.

- **Código da interface organizado por funcionalidade**: os 360 arquivos de `src/components` e os 242 de `src/lib` foram para `src/features/<nome>/` (componentes, lógica e testes lado a lado), `src/shell/` (o que emoldura as abas) e um núcleo compartilhado pequeno. Nada muda para quem usa; um teste impede que o código compartilhado volte a depender de uma funcionalidade e que dois arquivos da mesma pasta difiram só por maiúsculas (o que quebra no Windows e no macOS).

- **Código dividido, sem mudar o comportamento**: `lib.rs` virou `boot.rs` (estado e watchers) e `tray.rs` (bandeja
  e eventos da janela); `App.tsx` ganhou `TabContent` e `useAppEvents`. Um teste novo (`sealed_files`) falha se um
  arquivo selado novo ficar fora da troca de senha mestra, e um e2e novo cobre destrancar, trocar a senha e o
  lembrete de backup. Um workflow semanal (`perf.yml`) roda o harness de carga em release.

- **Modelos IA seguem a versão do Intelligence Index sozinhos**: a versão (hoje v5.0) é lida da própria página
  da Artificial Analysis e aparece no cabeçalho da aba. Quando sai uma versão nova, a primeira leitura só
  re-semeia o top 10, sem disparar alertas nem selos "novo"/"subiu" pela mudança de escala, e sem precisar de PR.
- **Menos CPU, bateria e rede com o widget escondido**: no Windows, esconder o widget pela bandeja, pelo atalho
  ou pelo botão agora pausa de verdade as atualizações que só desenham a tela (Endpoints, Atividade, Mapa,
  Área de transferência e o relógio do foco), que voltam na hora ao reabrir. A bandeja deixa de pedir a agenda
  ao Google a cada 90 s e reaproveita a leitura do aviso de reuniões. Avisos e notificações seguem iguais.
- **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **Agenda redesenhada**: as visões Lista e Dia viram uma só, **Hoje** (a escolha anterior cai nela). No topo, um
  cartão com a reunião em andamento (tempo que falta, andamento, aviso de conflito e **entrar no Meet**) ou a
  próxima; abaixo, **o dia em uma linha** (reuniões, tarefas e tempo livre ao longo do expediente, com o tempo em
  reuniões, o tempo livre e os conflitos contados) e uma linha do tempo única em que reuniões, tarefas com horário e
  janelas livres são linhas próprias. Uma janela livre oferece encaixar uma tarefa sem horário, o que já passou fica
  recolhido e a linha vermelha marca o agora. Reuniões e os detalhes de cada evento seguem como antes.
- **GitHub e GitLab com resumo no topo**: quatro números antes das listas (revisões pedidas, meus PRs/MRs, CI que falhou
  e minhas issues). No GitLab não há o número de CI, porque os MRs só consultam o CI sob demanda.
- **Tarefas com a tarefa da vez**: no topo, um cartão mostra a tarefa em foco (ou a próxima em aberto) com horário,
  prioridade, cronômetro, barra da estimativa e um botão para iniciar ou pausar o foco. A lista ganha os grupos
  **pendentes** e **concluídas**.
- **Aba Steam**: o nome da conta no cabeçalho virou um atalho para o perfil, e quem não tem a chave da Web API pode
  colá-la ali mesmo, sem desconectar e reconectar a conta.
- **Aba Agentes**: os CLIs de agente mais usados (Claude Code, Codex CLI, Gemini CLI, OpenCode, GitHub Copilot CLI e
  Aider) num só lugar. Cada linha diz se o CLI está instalado nesta máquina — e onde —, mostra a **última release** do
  GitHub com a data e um resumo do que mudou, e, quando o CLI não está instalado, traz o comando de instalação
  **pronto para copiar**. O Canto só copia: nada é instalado nem executado por ele. A lista de releases é pública,
  não precisa de conta nem de chave, e fica 30 min em memória antes de consultar o GitHub de novo. A aba começa
  desligada, a um clique nos Ajustes.
- **Aba Agentes mais legível**: cada CLI virou um cartão com a inicial, o repositório de onde vem, a última release
  e as notas de versão num bloco próprio; o comando de instalação ganhou destaque e o botão de copiar.
- **Aba Agentes com os logos dos providers**: cada CLI ganhou o ícone da sua marca (Claude, Codex, Gemini, OpenCode,
  Copilot e Aider) num cartão com a cor do provider, o indicador de instalado com brilho e a versão como etiqueta,
  seguida de há quanto tempo foi publicada. O topo ganhou uma faixa com os logos (apagados quando o CLI não está
  instalado) e uma barra de progresso; um agente novo, que a interface ainda não conhece, cai para a inicial.
- **Ofertas da Steam paginadas**: a lista terminava num aviso ("há mais ofertas na sua lista de desejos") que não
  levava a lugar nenhum. Agora ela pagina como o catálogo, com **ver mais jogos** e sem reler a lista de desejos a
  cada página.
- **Sub-abas da Steam roláveis**: com cinco seções, a régua estourava a largura da janela e cortava a última; agora
  ela rola na horizontal. O tempo de jogo também passa a usar o separador de milhar do idioma ("2.140 h"), que só
  aparecia em contas grandes.
- **Desconectar a Steam pergunta antes**: o botão no cabeçalho abre uma confirmação (a chave da Web API sai do cofre
  no processo), com cancelar do lado.
- **Varredura da lista de desejos com limites**: a varredura de preços passou a ter um teto de jogos por vez e a
  esperar antes de repetir um pedido que a Steam recusou por excesso de requisições, em vez de desistir na primeira
  resposta 429. O alerta de preço também passou a guardar **de qual conta** são os preços: trocar de conta não
  compara a lista nova com os preços da anterior, como já acontecia ao trocar de loja.
- **O texto dos avisos em markdown**: a caixa de detalhes da janela de avisos passa a renderizar markdown — negrito,
  listas, código e **links que abrem no navegador** — em vez de mostrar tudo como texto corrido. O que vem de uma
  menção do GitHub/GitLab é markdown de verdade, então é ali que a mudança aparece. Uma quebra de linha sozinha
  continua sendo uma quebra, para o resumo do dia seguir linha a linha.
- **Mercado deixou de ser protótipo e mostra cotações reais**: dólar e euro contra o real, bitcoin, Ibovespa,
  S&P 500 e Nasdaq, com a variação do dia sobre o fechamento anterior, vindos do Yahoo Finance (sem chave, buscados
  pelo Rust e guardados na memória por 15 min; ↻ força uma nova leitura). A cotação em destaque ganhou um cartão
  grande com o valor, a variação numa pílula com seta e a curva do pregão com área em degradê que se desenha ao
  abrir; as demais viram cartões em grade com mini gráfico, e **clicar num cartão leva a curva dele para o
  destaque**. Uma falha mostra o motivo com "tentar de novo" e mantém as últimas cotações na tela. Alta e baixa
  usam as cores de sucesso e perigo do tema. Saíram o selo de protótipo, a lista de acompanhamento fictícia e o
  mecanismo de abas de protótipo.
- **Busca fixa em Ajustes**: o campo de busca acompanha a rolagem.
- **Atividade com a meta de foco em pílula**: o tempo de código aparece grande com "faltam N min" (ou "Meta
  cumprida"), as pausas aparecem hachuradas na faixa do dia e a semana marca a coluna de hoje.
- **Modelos IA com chips de ordenação e posição em destaque**: Inteligência, Preço e Velocidade ficam sempre à vista,
  a métrica escolhida acende em cada linha e o líder ganha o bloco em destaque.
- **Status API: serviços por gravidade e endpoints com o que importa primeiro**: quem caiu vem primeiro, com resumo
  ("N com problema · M operacionais"), barra proporcional, filtros com contagem e o estado escrito num selo. Em "meus
  endpoints", "+ endereço" fica ao lado das abas, selos resumem fora/lentos/a vencer e os piores sobem. Tocar num
  serviço continua abrindo os incidentes, e adicionar endereço, gráfico de latência, verificar agora e remover seguem
  como antes.
- **GitHub e GitLab: os quatro números do topo filtram a lista**: toque em revisões, meus PRs, CI falhou ou minhas
  issues para ver só aquele grupo, e de novo para voltar. A ordenação virou um menu compacto, "atualizar" um ícone e
  "desconectar" foi para o menu "⋯", ainda com a confirmação. O CI aparece como selo colorido, "aguardando há N d"
  fica vermelho a partir de 2 dias, os títulos das seções ficam fixos e "adiar 4 h" e "ver CI" aparecem ao passar o
  mouse ou focar.
- **Agenda com os controles numa linha só**: Hoje/Reuniões, dia anterior/data/próximo, atualizar e o menu "···"
  (testar aviso, antecedência, última atualização) dividem uma linha, e a reunião em andamento ganhou um anel de
  contagem regressiva com os minutos que faltam.
- **Clipboard filtra por tipo com chips e contagem**: Todos, Link, Cor, JSON... no lugar do seletor. O limite de
  fixados foi para Ajustes > Dados e contas, "limpar" ficou no menu "···" (ainda com a confirmação) e o aviso de
  privacidade virou um selo de cadeado. Cada cartão ganhou o ícone colorido do tipo, os fixados vêm primeiro e clicar
  no cartão copia.
- **Notas filtráveis por tag e em lista ou grade**: uma fileira de chips com a contagem faz a mesma busca de digitar
  `#tag`, os cards ficam em "Fixadas" e "Recentes", e um alternador mostra os cards em duas colunas, lembrado entre
  as sessões. A busca sem resultado diz o que fazer.
- **Tarefas mais limpas e rápidas de filtrar**: o progresso virou um anel com "2 de 6", a prioridade é um seletor em
  chips (Todas, Alta, Média, Baixa), "resumo do dia", "puxar pendências" e "limpar concluídas" foram para um menu
  "⋯", e as concluídas ficam recolhidas atrás de um cabeçalho com a contagem. A prioridade aparece como etiqueta
  colorida na linha, e os chips "hora", "!alta", "!média" e "!baixa" sob o campo inserem o trecho que o parser já
  entende, então ninguém precisa decorar a sintaxe.
- **Abas na vertical ou na horizontal, à sua escolha**: em Ajustes > Aparência, "Layout das abas" troca a barra de
  cima por uma barra lateral com todas as abas, em grupos (Meu dia, Código, Explorar) e Ajustes no fim. Ela mostra só
  os ícones, abre por cima do conteúdo ao passar o mouse ou navegar pelo teclado, e pode ficar aberta. As setas
  seguem a direção da barra (cima e baixo na vertical) e o padrão continua horizontal. As abas passaram a seguir a
  ordem dos grupos; Alt+1 a Alt+4 não mudam.
- **Releases e CI mais rápidos**: o binário de release usa LTO thin (otimiza em paralelo, em vez de num só
  passo), o `cargo-audit` vem pronto em vez de compilado a cada execução e os testes e2e no CI
  rodam sobre o bundle pronto (`vite preview`) em vez do servidor de desenvolvimento, na metade do tempo.
- **Pop-up de notificações compacto.** A janela do aviso agora tem a altura do cartão (antes ficava fixa em
  420 × 380, com espaço vazio entre o título e os botões), então o resto do canto da tela continua clicável. Foto
  de quem mandou (ou ícone do tipo) à esquerda, uma linha de contexto (repo#número · há quanto tempo), título,
  motivo e autor numa linha só, e as ações logo abaixo. **Fechar** vira um ✕ no canto (Esc continua valendo) e
  **fechar todos** fica sempre visível com a contagem da fila. Reuniões e descrições longas deixam a janela maior
  para mostrar tudo, com a lista de **convidados** em duas colunas.
- **Chamadas de rede mais rápidas e leves**: GitHub, GitLab, Google, Steam, Mercado, Clima e Mapa passam a usar
  um cliente HTTP por serviço durante toda a sessão, em vez de criar um novo (com thread e certificados) a cada
  pedido; as conexões ficam abertas entre as páginas e atualizações, sem refazer o handshake TLS toda vez.
- **Abertura mais leve.** Ajustes e as abas fora do dia a dia (GitHub, GitLab, Gmail, Drive, Contatos, Status API,
  Modelos, Agentes, Atividade, Clima, Mapa, Mercado, Steam e Leituras) passam a ser carregadas só na primeira vez
  que são abertas: o JavaScript lido na abertura caiu de 1.081 KiB para 745 KiB (307 → 228 KiB com gzip).
### Adicionado

- **Tokens copiados ficam fora do histórico do Clipboard.** Uma cópia que é só um token de formato conhecido
  (GitHub, GitLab, Google, Anthropic, Slack, AWS, JWT) ou um bloco de chave privada não entra no histórico, como já
  acontecia com o que gerenciadores de senha marcam como oculto; um texto que só menciona o token continua sendo
  guardado. Erros de rede do Google, da TomTom e dos feeds não repetem mais a URL (onde vão chave e dados da busca),
  e os tokens do GitHub e do Google não aparecem mais em nenhuma saída de depuração.
- **Gmail pelo teclado, sem ação em dobro.** Com o foco num e-mail, **J/K** (ou as setas) andam pela lista, **X** seleciona, **S** dá estrela, **U** alterna lido, **E** arquiva, **#** manda para a lixeira e **O** abre no Gmail; o foco passa para o vizinho quando o e-mail sai. Um clique duplo em "marcar como lido", estrela, arquivar ou lixeira agora envia um pedido só: as ações do e-mail esperam a resposta. **/** também foca a busca no Gmail, no Drive e nos Contatos.
- **Ajustes pedem confirmação antes de desfazer uma conta ou a sincronização.** **Sair** da conta Google (que
  revoga o acesso) e **parar** a pasta sincronizada agora perguntam ali mesmo antes de agir; **cancelar** ou **Esc**
  devolve o foco ao botão. Os botões do **Não perturbe** e as opções de **tela cheia** e **pedidos de revisão** ficam
  travados enquanto salvam, então um clique duplo não manda dois pedidos nem deixa o estado invertido.
- **Busca global em mais fontes**: além de tarefas de hoje, notas e clipboard, o `Ctrl+K` agora busca na agenda de hoje (já carregada, sem chamada ao Google) e nas transcrições de reunião. Cada resultado é clicável e as setas ↑/↓ percorrem o campo e todos os resultados; uma transcrição abre Agenda › Reuniões com a busca preenchida. Uma pasta de transcrições ilegível vira grupo vazio, não aviso de erro.
- **Lembrete por contexto**: nos detalhes da tarefa, em vez de um horário ela pode esperar o app em foco ("ao abrir o app", ex.: Slack) ou a rede Wi‑Fi ("ao entrar no Wi‑Fi"). Com o cofre aberto, o Canto confere a cada 15 s e toca o aviso (com som e notificação, como os de horário) uma vez por dia por tarefa aberta de hoje ou atrasada. Nada é consultado enquanto nenhuma tarefa aberta tem contexto, e o nome do app fica só no cofre criptografado (campo novo `context`, ignorado por versões antigas). O nome do app segue o do registro de atividade (`Code`, `Slack`, `Safari`; sem diferença de maiúsculas nem de `.exe`). Wi‑Fi: Windows (`netsh`), Linux (`nmcli`/`iwgetid`) e macOS (`networksetup`; o macOS 14.4+ só informa a rede com a permissão de localização). Em Linux com Wayland o app em foco não é visível, então só o Wi‑Fi funciona. A linha da tarefa mostra “ao abrir Slack” ou “no Wi‑Fi Escritorio”.
- **Blocos de código nas notas**: trechos entre
- **Checklist nas notas**: linhas `- [ ]` e `- [x]` viram caixas de seleção na visualização; marcar uma
  atualiza o texto da nota.
- **Aviso quando um serviço cai**: o sino de cada card (serviços com status ao vivo do Statuspage) liga uma
  notificação do sistema quando o serviço fica instável ou fora do ar, inclusive com o cofre trancado. A escolha
  fica em `status_alertas.json`, fora do cofre (é só a lista de páginas públicas a consultar, a cada 3 min).
- **Status API em mini cards**: grade de dois por linha, cada card com a cor e a palavra do estado (operacional,
  instável, fora do ar, manutenção, incidente recente, sem resposta), o último incidente e a descrição ao vivo;
  o cabeçalho resume quantos estão com problema. Clicar abre o histórico do serviço na largura toda.
- **Convidados em mini cards**: nos detalhes do evento, cada convidado vira um card numa grade de dois, com
  avatar, resposta (ícone e palavra: aceitou, talvez, recusou, aguardando), etiquetas de organizador, opcional e
  você; quem recusou aparece esmaecido. "Aceitou" usa a cor de sucesso da skin, não o destaque (que é vermelho na Hueco Mundo).
- **Foto dos convidados**: nos detalhes do evento, colegas do Google Workspace aparecem com a foto do
  diretório (People API, escopo `directory.readonly`); quem não tem foto, contas pessoais e convidados de fora
  seguem com as iniciais. As fotos ficam só na memória e somem ao trancar o cofre. Quem já tinha conectado o
  Google vê um aviso para sair e entrar de novo (o escopo é novo).
- **Aviso de revisão pedida**: com o cofre aberto e o GitHub conectado, uma notificação do sistema avisa
  quando alguém pede sua revisão ("Revisão pedida: dono/repo#12 título"), conferido a cada 5 min. A primeira
  leitura só memoriza o que já estava lá. Vem ligado; desliga em Ajustes → Revisões no GitHub.
- **CI no card do PR**: na aba GitHub, cada PR mostra um selo com o CI do último commit (passou, falhou,
  rodando ou sem CI), juntando GitHub Actions/check runs e commit statuses. São até 20 PRs por vez, com cache
  por commit na memória (1 min enquanto roda, 15 min quando termina) para não gastar o limite da API; o link
  "ver CI" segue para os PRs que ficaram de fora. O selo de CI pede as permissões *Checks* e *Commit statuses*
  (leitura) no token. Só GitHub por enquanto.
- **Imagens nas notas**: cole (Ctrl+V), arraste ou use "anexar imagem" no editor; ela aparece no meio do
  texto. PNG, JPEG, GIF ou WebP de até 2 MB, cada uma cifrada num arquivo próprio em
  `note-images/` (o cofre não fica mais pesado de gravar). Acompanham a troca de senha; **não entram no backup
  `.canto` nem na pasta sincronizada**, então a nota restaurada em outra máquina mostra "imagem indisponível".
  Imagens que nenhuma nota usa mais são apagadas depois de um dia.
- **Modo não perturbe**: em Ajustes (30 min, 1 h, 2 h, até amanhã às 8h ou até desligar), pelo tray (1 h) ou pela paleta de comandos,
  silencia avisos de reunião, lembretes de tarefa, alertas de status e toda notificação do sistema. Uma lua na
  barra do topo mostra até quando vai; um clique desliga. O estado fica em `nao_perturbe.json`, fora do cofre,
  sobrevive a reinício e expira sozinho.
- **Paleta de comandos** (`Ctrl+Shift+P`, `Cmd+Shift+P` no macOS): todas as ações do app pelo nome, com busca
  aproximada que ignora acentos — ir para cada aba visível, nova tarefa, nova nota, busca global, entrar na
  próxima reunião, copiar o resumo do dia, abrir ajustes, trocar de tema, modo privacidade, tela cheia, esconder e
  trancar o cofre. Setas escolhem, `Enter` executa, `Esc` fecha e devolve o foco. `Ctrl+K` segue sendo a busca
  global de conteúdo. Aparece na ajuda de atalhos (`?`).
- **Conflito na agenda**: eventos com horário que se sobrepõem ganham o selo "conflito", com o título do outro
  evento na dica e no nome acessível. Eventos que só encostam (um termina quando o outro começa) não contam.
- **Próximo tempo livre na agenda**: no topo da aba, "próximo tempo livre: 14:30–16:00 (1 h 30 min)",
  "livre agora até 15:00" ou "livre pelo resto do dia". Conta só janelas de 15 min ou mais até as 19:00 (depois
  disso, até a meia-noite) e ignora eventos de dia inteiro e convites que você recusou.
- **Resumo do dia mais completo**: além dos PRs/MRs abertos, lista os **mergeados** e os **revisados/aprovados
  por mim** no dia (GitHub e GitLab), e o título das reuniões traz o **tempo total** (sobreposições contam uma
  vez; eventos de dia inteiro ficam fora).
- **Relatório da semana e do mês**: o resumo ganhou um seletor **hoje / semana / mês**. A semana vai de segunda
  até hoje e o mês do dia 1º até hoje; o relatório sai em markdown, com panorama, uma linha por dia útil (na
  semana), tarefas concluídas, notas criadas ou editadas, reuniões agrupadas por título com o tempo total e
  os PRs/MRs abertos, mergeados e revisados no período, com link. A agenda do período é paginada (até 1.000
  eventos) e listas longas dizem quantos itens ficaram de fora. Como o Canto não guarda a hora da conclusão, uma
  tarefa concluída conta no dia a que pertence.
- **Editor de notas visual (WYSIWYG)**: as abas "escrever"/"visualizar" deram lugar a um editor que já mostra a
  nota formatada, com uma barra compacta (negrito, itálico, código, título, lista, lista numerada, checklist, bloco
  de código, link e anexar imagem), atalhos `Ctrl+B`/`I`/`E`, `Ctrl+K` para link e os atalhos de markdown ao
  digitar (`# `, `- `, `[ ] `, ` ``` `). Checklists marcam direto no texto, blocos de código mantêm o realce e as
  imagens aparecem no lugar. O botão **MD** mostra o markdown cru para editar à mão. A nota continua salva em
  markdown (busca, card, sync, backup e exportação `.md` não mudam), e abrir e salvar sem editar não altera nem
  um caractere; o que o editor não conhece (tabelas, HTML) fica como texto. Links só abrem com `Ctrl`+clique e
  só http(s); HTML colado passa pelo filtro do editor (sem estilos, scripts ou imagens remotas).
- **Notas renderizadas na lista**: o card mostra o começo da nota formatado (títulos, checklists, código, links,
  listas numeradas) em vez do markdown cru; nada de HTML cru, e o texto longo esmaece no fim do card.
- **Prioridade direto na tarefa**: `!alta`, `!média` ou `!baixa` (ou `!1`, `!2`, `!3`) no texto da nova tarefa
  definem a prioridade; a bolinha na linha agora é um botão que alterna alta → média → baixa → sem. Antes a
  prioridade só existia escondida no ⏰ da tarefa.
- **Alertas da Magalu Cloud**: o status page da Magalu (Site24x7) não tem indicador ao vivo, então o estado atual
  sai do feed, pelo último item de cada componente ("Block Storage - Degraded Performance"). O card mostra
  "instável"/"fora do ar" com os componentes afetados e ganha o sino 🔔 para avisar quando algo piora.
- **Resumos com PRs/MRs encerrados**: o resumo do dia e o relatório da semana e do mês listam também os PRs/MRs
  seus **encerrados sem merge** (GitHub e GitLab), ao lado dos abertos, mergeados e revisados/aprovados, e ganham o
  **tempo focado** (por tarefa no resumo do dia, total no relatório).
- **Aba Atividade** (oculta por padrão, desligada até você ativar): registra só o nome do aplicativo em foco, com
  detecção de ausência (2 min sem teclado ou mouse), e mostra linha do tempo por aplicativo, tempo por categoria
  (código, reuniões, documentos, comunicação, navegador), os mais usados e os últimos 7 dias. Os dados ficam num
  arquivo selado local (`atividade.json`, 35 dias), fora do backup e da sincronização, e acompanham a troca da senha
  mestra; Ajustes → Atividade liga, desliga e apaga o histórico. Windows usa a API do sistema; macOS, `lsappinfo` e
  `ioreg`; Linux, `xprop` (X11, com `xprintidle` opcional). No Wayland a coleta fica indisponível.
- **Agenda em blocos do dia**: um seletor **Lista | Dia** na Agenda mostra o dia por hora, com as reuniões e as
  tarefas com horário (do tamanho da estimativa, 30 min sem ela); tarefa que atropela reunião ou outra tarefa
  ganha o selo "conflita". As tarefas sem horário ficam acima da grade e um clique agenda a tarefa no primeiro
  horário livre (o horário vira o lembrete dela). A lista continua sendo o padrão.
- **Timer de foco por tarefa**: cada tarefa ganha **estimativa** (15, 25, 45, 60 ou 90 min, no painel ⏰) e um
  botão ▶ que aparece ao passar o mouse. Uma barra fixa sob qualquer aba mostra o relógio contra a estimativa, com
  **Pausar** e **Concluir**; a linha da tarefa mostra "gasto/estimado" e fica vermelha ao estourar, e um aviso
  (desligável em Ajustes → Foco) sugere uma pausa. O tempo é contado pelo relógio e gravado no cofre a cada minuto
  e ao pausar, em segundo plano: um timer esquecido ligado não impede o bloqueio automático. Tarefas recorrentes
  herdam a estimativa e começam o dia com o tempo zerado. Campos novos `estimate_min` e `tracked_secs` na tarefa,
  ambos com valor padrão para cofres antigos.
- **Aba Modelos IA** (visível por padrão, **sem chave de API**): ranking de LLMs pelo **Intelligence Index**
  da [Artificial Analysis](https://artificialanalysis.ai), lido da página pública de leaderboard, com barra proporcional à nota, criador, preço
  (`$x,xx / 1M tokens`, média 3:1 entrada/saída) e velocidade (`tok/s`). O botão de ordem alterna inteligência →
  preço (mais barato primeiro) → velocidade (mais rápido primeiro); mostra os 50 primeiros. Não pede conta nem chave. Para
  não sobrecarregar a página, o Canto busca no máximo uma vez a cada 3 h, mesmo no
  "atualizar", e diz quando a próxima busca é permitida. O sino 🔔 (desligado por padrão) avisa quando um modelo
  **entra no top 10** ou **sobe dentro dele**, conferindo a cada 6 h com o cofre aberto, mesmo com a janela
  escondida; a primeira leitura só registra, sem avisar. Muitas mudanças de uma vez viram um aviso só.
- **Aviso de modelo novo no popup**: quando um modelo entra no top 10 da aba Modelos IA (ou sobe nele), o
  Canto abre o mesmo popup da agenda, com o nome, o provedor e a posição, e um botão para abrir a aba Modelos.
  Antes era só uma notificação do sistema. Mais de 3 mudanças de uma vez viram um aviso-resumo só. Selos "novo" e "subiu" ficam por 7 dias.
- **Radar de revisão**: em "Revisão pedida a mim" o pedido mais antigo vem primeiro, a espera aparece em horas até 48 h e fica vermelha quando passa de 48 h. "adiar 4 h" esconde o item, com um contador para trazê-lo de volta; o adiamento fica nesta máquina, fora do cofre.
- **Preparo no aviso de reunião**: o aviso lista até 3 notas anteriores com o mesmo título da reunião e traz
  "criar nota da reunião", que cria uma nota com horário, convidados e a pauta do convite e leva à aba Notas. Com o
  cofre trancado essa parte não aparece.
- **Copiar o clipe reescrito**: ao passar o mouse num item do clipboard aparecem as reescritas que cabem no tipo:
  JSON formatado ou compacto (as chaves mantêm a ordem), texto em uma linha, MAIÚSCULAS e minúsculas. A reescrita
  vai para a área de transferência e o histórico continua como estava; cópias cortadas pelo limite não são
  reescritas. Link, cor, e-mail e telefone seguem copiados como estão.
- **Adiar por 1, 5 ou 10 minutos**: o aviso de reunião e o lembrete de tarefa trocam o "adiar 10 min" por um botão
  dividido: o principal adia pelo último valor escolhido (10 min no começo) e a seta à direita abre a lista de 1, 5
  e 10 min; escolher um valor já adia e vira o valor do botão principal nesta máquina. Esc fecha a lista antes de
  fechar o aviso. O aviso volta a tocar quando o prazo passa.
- **Aviso de menção no GitHub e no GitLab**: um pop-up quando alguém te marca (@usuário), com o texto da menção no
  GitLab e o link da conversa. No GitHub vale a menção direta ao seu usuário em issues e PRs abertos de outras
  pessoas (menção a time não entra); no GitLab, o to-do de menção pendente. A primeira leitura só registra, e mais de
  3 de uma vez viram um aviso só. Cada aviso liga e desliga em Ajustes → Avisos do GitHub e do GitLab.
- **Avisos dos seus PRs no GitHub**: um pop-up quando o **CI de um PR seu falha** e outro quando um **PR seu fica
  sem nenhuma revisão** por 24, 48 ou 72 h (48 por padrão, contados desde a abertura; rascunhos não contam). O aviso
  de CI avisa uma vez por falha (e de novo se ele voltar a falhar depois de passar) e **lista os jobs que quebraram**,
  com o passo que falhou quando o GitHub Actions informa, e cada job abre a própria página. Mais de 3 PRs sem revisão
  de uma vez viram um aviso só. Conferido a cada 5 min com o cofre aberto, mesmo com a janela escondida; a primeira
  leitura só registra o CI, sem avisar de falhas antigas.
- **Animações do trilho**: os traços entram em cascata com uma mola leve, o menu de modos surge com o mesmo
  movimento da janela de aviso, e só tamanho e posição passam do alvo; com movimento reduzido sobra apenas o fade.
- **Modo mini**: a janela encolhe para um trilho colado na borda direita da tela, centralizado na vertical, com um
  traço colorido por aviso pendente (reunião, lembrete de tarefa, PR, menção, serviço com problema, modelo novo). Ao
  passar o mouse o trilho mostra os ícones; sobre um aviso, o texto. Um aviso novo aparece por um instante e o
  trilho volta a ser só traços. Clicar num aviso abre o Canto normal já com ele no topo, com as mesmas ações do
  pop-up (entrar no Meet, adiar, concluir, fechar). No modo mini o aviso não abre mais o pop-up por cima da tela; a
  notificação do sistema continua. O modo é lembrado entre as aberturas e a posição e o tamanho da janela normal
  ficam intactos.
- **Quatro modos para o widget**: um ícone novo no topo (ao lado do olho) abre o menu **Mini, Escondido, Normal e
  Maximizado**. O mesmo menu aparece no ícone do trilho do modo mini e na paleta de comandos ("Modo mini"), e o
  modo mini também liga e desliga pelo menu da bandeja. O Escondido é o `–` de sempre (volta pelo atalho global ou
  pela bandeja) e o Maximizado é a tela cheia, agora com uma **coluna de notificações** ao lado da lista de tarefas.
- **Divisória arrastável no Maximizado**: arraste a barra entre a lista de tarefas e as notificações (as setas movem
  16 px, com Shift 64 px; Home e End vão aos limites; duplo clique ou Enter restaura). A lista nunca fica abaixo de
  360 px nem a coluna da direita abaixo de 300 px, e a largura fica lembrada nesta máquina.
- **Notificações no modo Maximizado**: a coluna da direita lista os avisos pendentes como cartões, com as mesmas
  ações do pop-up (entrar no Meet, abrir PR, concluir, adiar, silenciar, fechar) e "dispensar todas", e mostra abaixo
  **o que foi resolvido hoje** (entrou no Meet, adiado, fechado, tarefa concluída…) com a hora. O registro vem do
  Rust (ações no pop-up também contam), fica só na memória, sem ir para o disco, e recomeça a cada abertura do app.
  Substitui a agenda e as notas recentes, que já têm abas próprias.
- **Atividade mostra o tempo por tarefa**: o dia ganha o bloco **Tempo por tarefa**, com quanto o cronômetro de foco
  correu em cada tarefa naquele dia (tarefas apagadas aparecem como "Tarefa removida" e **Copiar resumo** leva a
  lista). O tempo só é registrado com a coleta de atividade ligada, fica no mesmo arquivo cifrado e local (35 dias,
  fora do backup e da sincronização) e guarda só o identificador da tarefa; **Apagar histórico** também o limpa. O
  total que cada tarefa já tinha continua igual.
- **Agenda de qualquer dia**: setas de dia anterior e próximo, um seletor de data e o botão **hoje** na aba Agenda,
  como na Atividade. Ontem, amanhã ou outra data mostram as reuniões, o dia em uma linha e as tarefas com horário
  daquele dia; sem a linha do agora nem o aviso de próximo horário livre. Os avisos de reunião seguem só no dia de hoje.
- **Meus endpoints na aba Status API**: uma subaba ao lado de **serviços** para acompanhar o que é seu. Cada endpoint é
  um **endereço** (http ou https), um **DNS + certificado** (mede a resolução do nome e lê a validade do certificado que o
  servidor apresenta na porta) ou um **TCP + porta**. Os blocos da grade mostram a latência atual e as últimas leituras;
  ao clicar, o bloco ocupa a linha inteira com o **gráfico de latência** (limite tracejado, quedas sombreadas), mediana,
  p95, pico, disponibilidade e os ajustes (intervalo de 30 s, 1 min ou 5 min, limite de latência e os avisos).
  Chegam avisos quando o endpoint **cai** (2 falhas seguidas), quando a **latência passa do limite** (2 leituras seguidas)
  e quando o **certificado vence em 14 dias** ou já venceu; cada um avisa uma vez e volta a avisar só depois de
  recuperar. A lista fica cifrada no cofre (também na troca da senha mestra) e as verificações só rodam com o cofre
  aberto; as leituras ficam na memória e recomeçam a cada abertura.
- **Quem mencionou você, com nome e foto**: o aviso de menção no GitHub e no GitLab mostra a foto, o nome e o @usuário
  de quem escreveu (iniciais quando não há foto), e a faixa de avisos traz o nome em cada cartão. No GitHub o Canto
  procura o comentário que cita você; se não achar, o aviso aparece como antes, sem rosto. Nos resumos (mais de 3
  menções) cada linha começa com o nome. A foto só vem do próprio GitHub, da instância do GitLab ou do Gravatar.
- **Subaba de menções no GitHub e no GitLab**: ao lado de "PRs e issues" (ou "MRs e issues"), a subaba **menções** lista
  onde você foi marcado: a foto, o nome e o @usuário de quem escreveu, uma prévia do texto (uma linha, recortada em
  volta do seu @usuário) e o link que abre a conversa no navegador. No GitHub entram as menções diretas ao seu usuário
  em issues e PRs abertos (menção a time não entra); no GitLab, os to-dos de menção ainda pendentes. A lista só é
  buscada na primeira vez que a subaba abre, e "atualizar" no topo recarrega a subaba que está aberta. Se o Canto não
  achar o comentário no GitHub, a linha mostra a conversa sem autor nem prévia.
- **Respostas e menções a times, opcionais**: avisa quando respondem numa conversa em que você comentou (GitHub; fica
  desligado, é o aviso mais barulhento; se a resposta já cita você, vale só o aviso de menção) e, com a opção ligada,
  inclui no aviso e na subaba de menções os threads que citam um time seu (GitHub, precisa do escopo `read:org` no
  token; no GitLab a menção a um grupo já chega como menção).
- **Mais avisos do seu trabalho no GitHub e no GitLab**, cada um com a sua chave nos Ajustes: PR/MR **aprovado** ou com
  **mudanças pedidas** (no GitHub com a foto, o nome e o texto de quem revisou; no GitLab só o pedido de mudanças, que é
  o que a lista informa), PR/MR **pronto para merge** ou com **conflito**, **comentário novo** no seu PR/MR (com a
  prévia no GitHub), algo **atribuído a você** (issue, PR ou MR de outra pessoa), **revisão pedida no GitLab** (como
  no GitHub, uma notificação do sistema) e **pipeline que falhou** em MR seu no GitLab (o aviso de CI). Uma aprovação que
  também deixou o PR pronto vira um aviso só, e mais de três novidades de uma vez viram um resumo. A primeira
  leitura de cada tipo só registra, e a checagem segue a cada 5 min com o cofre aberto.
- **Filtro, prévia expandida e concluídas nas menções**: um campo filtra por texto, repositório ou autor (sem
  diferenciar maiúsculas nem acentos), "só não lidas" estreita a lista, a prévia abre inteira em "ver mais" (até 1000
  caracteres; o aviso continua com o trecho curto), e no GitLab "incluir concluídas" traz também os to-dos já feitos.
  Se o limite de requisições do GitHub segura a lista, a subaba diz até quando mostra a última cópia.
- **Menções lidas, não lidas e silenciadas**: a subaba **menções** marca com um ponto o que você ainda não leu, abrir uma
  menção a marca como lida (também dá para marcar e desmarcar à mão, ou "marcar todas como lidas"), e dá para
  **silenciar uma conversa** ou **uma pessoa** (some da lista e do aviso; "silenciadas (n)" mostra de novo para
  reativar). O número de não lidas aparece no nome da subaba (`menções · 3`) e entra na contagem do ícone da barra de
  tarefas, junto com as revisões pedidas e as tarefas. O estado fica no cofre (selado com a senha mestra, porque cita
  repositórios e pessoas) e acompanha a troca da senha.
- **Resumo do dia**, nos Ajustes (desligado por padrão): um aviso só por manhã com quantas reuniões você tem (e a hora da
  primeira que ainda vem), as tarefas abertas, as revisões pedidas e as menções não lidas. O que for zero fica de fora e
  um dia sem nada não avisa. Você escolhe a hora (das 6 às 12 h) e se vale só em dias úteis; o aviso vale até 4 h depois
  do horário, então abrir o Canto à tarde não traz o resumo da manhã, e um reinício no mesmo dia não repete. Dispara do
  Rust (webview escondido não acorda) e respeita o "não perturbe".
- **Idioma espanhol**: a interface ganha o espanhol em Ajustes → Idioma, e o modo automático usa o espanhol em sistemas
  configurados para ele. As notificações e o ícone da bandeja seguem em inglês nessa língua por enquanto.
- **Captura rápida**: `Ctrl+Alt+N` (`Ctrl+Cmd+N` no macOS) abre uma janelinha no meio da tela, de qualquer app, para
  anotar uma tarefa de hoje (Enter) ou uma nota (Ctrl+Enter), sem mostrar o widget. Esc esc sem salvar, e a tarefa
  aceita a mesma sintaxe da lista ("Daily às 9h30 !alta"). Com o cofre trancado, o atalho abre o widget na tela de
  senha.
- **Catálogo de comentaristas e comentários em PRs**: na aba GitHub, o seletor permite alternar entre **Itens** e **Comentários**. Exibe uma grade de comentaristas com avatar, tags diferenciando pessoas de bots, contadores de comentários e PRs, busca em tempo real, filtro para ocultar bots, paginação para listas extensas e listagem contextual dos comentários por autor.
- **42 idiomas na interface**: 40 novos catálogos com 926 mensagens cada, seletor com busca por nome nativo ou
  código, detecção de variantes regionais, datas e números no idioma escolhido e texto da direita para a esquerda
  em árabe, hebraico e persa. Os novos catálogos são carregados sob demanda. Bandeja e títulos de notificações
  acompanham o idioma; alguns detalhes de alertas ainda usam inglês e os erros do Rust continuam em português.
  Cada idioma tem seu README, com 31 novas traduções completas e navegação entre os 42 documentos.
  Os novos catálogos e READMEs usam tradução automática, ainda sem revisão por falantes nativos.
- **Tema Glass**: novo tema com estética de vidro translúcido, superfícies semi-transparentes
  com desfoque de fundo (backdrop blur), azul vivo, reflexo especular na borda superior e contraste
  acessível em conformidade com WCAG AA.
- **Erros no idioma escolhido**: as mensagens de erro que o Rust devolve à interface deixam de ser sempre em
  português: seguem o idioma escolhido em Ajustes, com o inglês como texto de reserva nos idiomas que ainda não
  têm tradução — o mesmo critério já usado pela bandeja e pelos avisos.
- **Manifestos de winget e Homebrew gerados da release**: `bun scripts/packaging.ts write vX.Y.Z` reescreve os
  quatro arquivos com a versão e os `sha256` lidos dos próprios assets da release, e `check vX.Y.Z` falha quando
  algum ficou para trás — antes, uma release nova podia deixar o pacote instalando a versão antiga.
- **Início mais leve das três janelas.** Cada janela carrega só o próprio código: o pop-up de alerta e a captura
  rápida não analisam mais o widget inteiro (de 1085 kB para 405 kB e 331 kB de JS), e só o catálogo do idioma
  escolhido é carregado, não os três (a janela principal cai de 1085 kB para 921 kB). Somando as três webviews
  criadas ao abrir o app, o JS lido na partida cai de 3255 kB para 1656 kB.
- **Busca sem acento e sem caixa.** "acao" acha "Ação" e "reuniao" acha "Reunião" (e o contrário) nas notas, no histórico do clipboard, nas transcrições, na busca global de tarefas, nos docs do Gemini e nas notas ligadas a uma reunião; o destaque `<mark>` marca a palavra acentuada inteira.
- **Android não envia o cofre para a nuvem.** O Backup Automático do Google e a transferência entre aparelhos deixam de copiar o diretório de dados (cofre cifrado e tokens selados); a cópia de segurança continua sendo o `.canto` exportado.
- **Aba Leituras (RSS e Atom)**: cole os endereços dos feeds e leia tudo num só lugar, com **contagem de não
  lidos**, o mais novo primeiro, o **favicon** da origem, a idade e um resumo em cada cartão — e a **miniatura**
  quando a entrada tem uma. Tudo é baixado pelo Rust e entregue à interface como `data:`, então a janela nunca
  fala com uma origem remota; só **https** e hosts públicos são aceitos numa imagem. Os cartões abrem no navegador
  e podem ser marcados como lidos/não lidos; um feed que falha fica visível em vermelho, sem esconder os outros.
  Sem chave, cache de 15 min, e a lista fica ao lado do cofre (são só endereços públicos).
- **Aba Clima**: escreva o nome da cidade uma vez e o Canto guarda só as coordenadas. A aba mostra **agora**, as
  **próximas horas numa curva** com a chance de chuva, os **próximos dias** e o aviso de **chuva a partir das
  HH:MM**. Os dados vêm da Open-Meteo, que é aberta e **não pede chave** — nenhuma conta e nenhum endereço seu sai
  da máquina —, com cache de 30 min. A aba começa desligada, a um clique nos Ajustes.
- **Loja Steam da sua região**: um seletor no cabeçalho da aba escolhe a loja — Brasil, Estados Unidos, Euro ou
  Reino Unido. Preços, moeda e o texto das análises passam a vir dela, e a economia de cada oferta é escrita na
  moeda escolhida. O padrão segue o idioma da interface (português abre no Brasil), a escolha fica guardada com a
  conta e sobrevive a desconectar e reconectar.
- **Alertas de queda de preço na Steam**: um sino no cabeçalho da aba liga os avisos da lista de desejos. Quando um
  jogo fica mais barato do que a última vez que o Canto olhou, chega uma notificação do sistema com o nome, o novo
  preço e o desconto — mesmo com a janela escondida, porque quem varre é o Rust. A primeira varredura só anota:
  nada toca para um preço que o jogo já tinha antes de você ligar os avisos. Desligado por padrão; o estado (a
  escolha e o último preço de cada jogo) viaja selado, é lido a cada 30 min com o cofre aberto e some da memória ao
  trancar. Um jogo que fica gratuito toca como a maior queda de todas: a loja não informa preço nenhum para ele,
  então o aviso diz "Grátis".
- **Biblioteca da Steam**: uma quinta sub-aba lista **todos os jogos que a conta tem**, do mais jogado para o menos,
  com capa, o **tempo total** de cada um e uma linha de resumo que diz quantos jogos e quantas horas a lista soma.
  Tem **busca por nome** e pagina de 100 em 100, como o catálogo, então uma conta de mil jogos continua navegável.
  Precisa da chave da Steam Web API, como o "jogue agora".
- **Catálogo da Steam com filtros**: além da busca, a seção ganhou **só em promoção** e a escolha da ordem —
  melhor avaliados, menor preço ou mais recentes. São os três critérios que a própria loja aceita; "maior
  desconto" não é um deles, então essa ordem continua sendo a da lista de desejos.
- **"Fechar todos" na janela de avisos**: quando a fila de avisos passa de um, a janela do alerta ganha **fechar
  todos** no canto, ao lado da régua. Antes era um clique em "fechar" por aviso, com a janela ficando aberta até o
  último; agora a fila inteira sai numa chamada só (o Rust derruba a fila de uma vez, e cada aviso continua deixando
  o seu registro na lista de resolvidos do dia).
- **Escolher a cidade ficou mais fácil**: os resultados aparecem **enquanto você digita** (setas e Enter funcionam,
  com `combobox` e lista acessíveis), as **últimas cidades** e uma fileira de **cidades populares** entram com um
  clique — sem buscar —, e **trocar de cidade** abre o seletor sem esquecer a atual, com **voltar** (o "esquecer a
  cidade" mudou para dentro dele). Uma busca de uma letra não sai, e uma resposta lenta nunca sobrescreve a mais nova.
- **Clima com céu animado e mais detalhes**: o cartão de cima agora é um céu que acompanha o tempo — azul limpo,
  noite estrelada, chuva, neve, neblina, trovoada com relâmpago —, com gotas e flocos caindo, nuvens passando e um
  ícone desenhado e animado para cada condição (tudo parado quando o sistema pede menos movimento). Abaixo: **umidade,
  vento com a direção, índice UV, nascer e pôr do sol** e a chance de chuva de hoje; as **próximas 24 horas** numa
  curva suave que rola de lado, com ícone e chance de chuva (as horas depois do pôr do sol ganham a lua); e **sete
  dias**, cada um com uma barra de mínima a máxima dentro da faixa da semana. O horário da última leitura aparece
  no rodapé.
- **PR/MR com conflito de merge em destaque** nas abas GitHub e GitLab: o cartão ganha borda vermelha e o selo
  **⚠ conflito** enquanto houver conflito com a branch base a resolver. No GitLab vem da própria lista; no GitHub,
  da mesma consulta que já traz o selo de CI, sem chamada extra.
- **Aviso de PR mais direto**: o pop-up de pull request e de menção diz o tipo, o repositório e há quanto tempo numa
  linha só, traz o motivo (atribuído, CI falhou, aprovado...) num selo colorido e mostra quem abriu o PR com avatar.
  O bloco "detalhes" só aparece quando tem algo a dizer, e "fechar" ficou mais discreto para não competir com
  "abrir PR".
- **Colar uma lista cria uma tarefa por linha.** Cole várias linhas no campo de nova tarefa vazio e cada uma vira
  uma tarefa, na ordem; marcadores de lista (`-`, `*`, `[ ]`, `[x]`, `1.`, `•`) somem e hora e `!alta` de cada
  linha continuam valendo. Até 50 linhas por vez (um aviso diz quantas ficaram de fora); se uma linha falhar, ela
  volta ao campo com as seguintes na fila e **Enter** tenta de novo. Uma linha só continua colando como antes.
- **Primeiro uso sem telas enganosas.** Status API sem nenhuma página lida e Mercado sem nenhuma cotação agora dizem
  isso com um **tentar de novo**, em vez de "0 com problema · 0 operacionais" ou um esqueleto que nunca some; o dia
  sem tarefas some com o "0 de 0"; e o botão **abrir Ajustes** da Agenda sem Google (e o aviso de atualização) abre
  o grupo certo e rola até a seção.
- **Alt+↑/↓ move a tarefa de qualquer ponto da linha.** Antes só a alça de arrastar aceitava as setas; agora, com o
  foco na caixa de marcar (ou em qualquer botão da linha), Alt+↑/↓ sobe ou desce a tarefa, e a ajuda de atalhos (?) mostra o atalho.
- **Atalho J para entrar na reunião.** Na Agenda de hoje, **J** abre o Meet da reunião em andamento ou da que começa
  em até 15 minutos; nada acontece enquanto você digita, em outro dia ou com reunião ainda distante. Está na ajuda (**?**).

- **Contador de palavras no editor de notas.** Abaixo do texto aparece quantas palavras o card tem e, a partir de
  um minuto, o tempo estimado de leitura. Marcação Markdown, números de lista, caixas de tarefa, imagens e
  endereços de links ficam de fora da conta.
- **Trocar a senha mestra ficou mais à prova de erro.** O formulário em **Segurança** avisa quando o **Caps Lock**
  está ativado, recusa na hora uma senha nova curta demais ou igual à atual, marca e foca o campo com problema (a
  senha atual errada volta selecionada para redigitar), fecha com **Esc** devolvendo o foco ao botão e informa ao
  gerenciador de senhas qual campo é a senha atual e qual é a nova.
- **Drive com todos os arquivos e pastas, página a página.** O novo filtro **Todos** (o padrão) mostra o Meu Drive
  inteiro, pastas primeiro; uma pasta abre ali mesmo, com o caminho de volta no topo. Todas as listas carregam a
  **próxima página** ao rolar (ou em **carregar mais**), em vez de parar nos 30 primeiros, e pastas já vistas voltam
  na hora do cache.
- **Fotos dos contatos na aba Contatos.** A lista, os aniversariantes do dia e os próximos aniversários mostram a
  foto que o contato tem no Google, no lugar das iniciais; quem não tem foto (ou só tem o avatar genérico do Google)
  continua com as iniciais. As fotos ficam guardadas em memória enquanto o Canto está desbloqueado e chegam já
  embutidas, sem abrir a política de segurança para imagens externas. Usa o mesmo escopo de Contatos de antes.
- **Google Keep na aba Notas.** O botão de importar ao lado do **+** traz as notas do Keep a partir de um
  export do [Google Takeout](https://takeout.google.com): escolha os `.json` da pasta Keep e cada nota chega com
  a lista de verificação, os marcadores (como tags), o fixado e as datas, marcada com `#keep`; importar de novo
  não duplica e a lixeira fica de fora. A API do Keep só atende contas Google Workspace por conta de serviço,
  então contas pessoais não têm sincronização direta.
- **Aba Steam refeita, animada e com sete sub-abas.** **Jogue agora** pagina **todos os seus jogos**, do último
  jogado ao mais antigo, com um destaque do último jogo e o botão **Jogar**, filtros **recentes** e **instalados**
  (lidos das bibliotecas locais da Steam) e três visualizações: **lista**, **cards** e **grade** com a arte do jogo.
  **Atualizações** traz o **changelog** de cada patch dos jogos recentes ou instalados, com contador de não lidas.
  **Desejos** pagina a lista inteira com preços, ordenada por desconto, preço ou ordem da lista, e destaca
  promoções de **75% ou mais**. **Mais jogados** mostra os jogos com mais jogadores agora, o pico do dia, quem subiu
  ou caiu e quais são seus. O seletor de região ganha bandeiras, busca e **12 moedas** (BRL, USD, EUR, GBP, JPY,
  CNY, AUD, CAD, CHF, KRW, INR e MXN). Com o sino ligado, uma promoção de 75% ou mais na lista de desejos e uma
  atualização nova dos seus jogos avisam uma vez cada. As animações param com "reduzir movimento".

- **Mercado redesenhado e mais completo**, a partir de um benchmark de Google Finance, Yahoo Finance,
  TradingView, Investing e Status Invest. Agora são **24 ativos**: dez moedas (dólar, euro, libra, iene, franco suíço, dólares
  canadense e australiano, yuan e peso argentino em reais, mais euro/dólar), sete índices (Ibovespa, S&P 500, Nasdaq, Dow Jones, DAX, FTSE 100,
  Nikkei 225) e sete criptos (Bitcoin, Ethereum, Solana, XRP, BNB, Dogecoin, Cardano). No topo, se o pregão está
  **aberto ou fechado** e quando muda, e uma **barra de altas e baixas**. O destaque mostra o preço com a unidade,
  a **variação em valor e em %**, o **fechamento anterior como linha tracejada**, um **cursor** que diz preço e
  hora em qualquer ponto da curva, os períodos **1D, 5D, 1M, 6M e 1A** (buscados sob demanda, com cache de 15
  min), a abertura e réguas da **faixa do dia** e de **52 semanas**. Os cartões viram uma **lista de
  acompanhamento** com mini-curva, filtro **Moedas / Índices / Cripto** e ordem por **maiores altas ou baixas**.
- **Aba Mapa, com o trânsito da sua região.** Um mapa com as ruas **coloridas pela velocidade ao vivo** (de
  livre a parado), a rota do trajeto escolhido desenhada por cima e pinos para **acidentes, lentidão, obras e vias
  interditadas**; dá para arrastar, aproximar e ligar ou desligar as camadas. Abaixo, um **termômetro** de quanto a
  região está mais lenta que no trânsito livre, com a linha das leituras do dia; **seus trajetos** (trabalho,
  academia...) com o tempo agora, os **minutos a mais** e a distância; a **melhor hora para sair** nas próximas 2
  horas, de 15 em 15 min; e as **ocorrências num raio de 5 km**, das mais próximas, com filtro por tipo. Os dados
  vêm da **TomTom com a sua chave grátis** (2.500 pedidos por dia, sem cartão), selada no cofre junto com o ponto de
  partida e os trajetos; sem chave, a aba mostra só o mapa do OpenStreetMap. O ponto de partida pode ser a cidade da
  aba Clima. Tudo passa pelo Rust e os blocos do mapa chegam como imagem embutida, então a CSP continua sem origem
  remota. Atualiza a cada 5 min com a janela visível. A aba começa escondida, a um clique em Ajustes.
- **Modelos de IA com ficha completa e comparação lado a lado.** Tocar num modelo abre a **ficha** ali mesmo:
  lançamento, contexto, pesos abertos ou fechados, raciocínio, preço de **entrada**, **saída** e combinado,
  velocidade, **tempo até o 1º token**, índices de **inteligência**, **programação** e **matemática** com a
  posição de cada um, e o que o modelo entende (texto, imagem, áudio, vídeo); o site continua a um toque, em "Ver
  no site". O ranking ganha as ordens **Contexto** e **Lançamento** e os filtros **pesos abertos** e **com
  raciocínio**. O **⊕** marca até 4 modelos e a nova sub-aba **Comparar** mostra um **resumo em frases** (quem
  lidera, quantas vezes mais barato, quantas vezes mais rápido), um **radar**, uma **barra por métrica** com o
  melhor marcado ★ e a **tabela completa**, com a opção "só diferenças"; atalhos Top 3, Mais baratos, Mais
  rápidos e Abertos, e a seleção fica salva. Tudo vem da mesma página pública da Artificial Analysis, sem conta
  nem chave; o que a página não trouxer aparece como "—".
- **Gmail, Drive e Contatos renovados, com mais ações e animações novas.** **Gmail**: quatro visões
  (**Importantes**, **Não lidos**, **Com estrela**, **Entrada**) com busca no próprio Gmail; cada e-mail ganha
  **estrela** (que gira ao marcar), **arquivar** (desliza para a esquerda), **lixeira** (afunda e some), marcar
  como lido ou **não lido**, e "virar tarefa"; tocar no avatar **seleciona** e uma barra sobe com as **ações em
  lote** (ler, arquivar, lixeira, todos). No topo, **escrever** abre a janela de novo e-mail do Gmail. **Drive**:
  o **armazenamento usado** com uma barra que cresce, atalhos para criar **Doc, Planilha ou Apresentação** em
  branco, o filtro **Meus arquivos**, filtro por **tipo** (Docs, Planilhas, Apresentações, PDFs), arquivos
  agrupados por **Hoje / Ontem / Nesta semana / Antes**, tamanho dos arquivos que ocupam espaço, **copiar link** e
  **abrir a pasta**. **Contatos**: **próximos aniversários** (30 dias, "amanhã", "em 5 dias"), filtro **Com
  aniversário**, **índice A–Z** que pula para a letra e a destaca, botão **escrever** no Gmail para cada e-mail,
  **copiar ficha** inteira, **novo contato** e o bolo 🎂 que balança. Tudo com os mesmos escopos de antes
  (`gmail.modify`, `drive.metadata.readonly`, `contacts.readonly`) e parado quando o sistema pede menos movimento.
- **Contatos renovada**: os **aniversariantes do dia** aparecem no topo, com a idade quando o Google sabe o ano e
  um botão de **parabéns pelo WhatsApp** com a mensagem já escrita (o bolo 🎂 também marca a pessoa na lista).
  Abrir um contato agora mostra **tudo** o que o Google guarda: apelido, setor, aniversário, endereços, sites,
  relações e notas. Cada telefone ganha um botão **WhatsApp** que abre a conversa direto (`wa.me`), com o número
  normalizado: `+` ou `00` contam como internacional e um número com DDD sem código de país é lido como do Brasil.
  A busca também acha pelo apelido e pelo setor.
- **Animações nas outras abas**, no espírito do Clima: movimento que diz o que mudou, curto e parado quando o
  sistema pede menos movimento. O sublinhado da aba (e a barra da lateral) **desliza** até a aba escolhida; o
  carregamento ganha um **brilho correndo** no lugar do pulso. **Tarefas**: o risco atravessa o texto ao marcar e
  zerar o dia solta **confete** no anel. **Notas**: "salva" aparece depois de salvar, a nota fixada **desliza** para
  o topo e trocar lista/grade assenta suave. **Clipboard**: o item copiado em outro app **cai do topo**, "copiado"
  estoura e o alfinete inclina ao fixar. **Agenda**: a linha do agora anda e pulsa, a próxima reunião ganha um
  **halo** quando faltam 15 min, Hoje/Reuniões e a troca de dia deslizam. **Gmail**: marcar como lido **varre** o
  e-mail para o lado e o contador rola. **Drive** e **Contatos**: os ícones e avatares surgem em cascata.
  **GitHub/GitLab**: a CI rodando gira e, quando o resultado chega na tela, pulsa (passou) ou treme (falhou).
  **Status**: serviço no ar com um radar discreto, incidente piscando, barra de resumo crescendo e a latência
  **desenhada**. **Agentes**: ícones surgem, o instalado pulsa e a versão de até 3 dias brilha. **Modelos**: barras
  crescem, a nota **conta** até o valor e reordenar desliza cada modelo ao novo lugar. **Atividade**: a rosca gira
  fatia por fatia, as colunas da semana sobem e o mapa de horas acende em onda. **Mercado**: o preço **pisca**
  verde ou vermelho quando muda e o fim da curva pulsa. **Steam**: a capa inclina ao passar o mouse. **Leituras**:
  os cartões entram em cascata. **Ajustes**: o ✓ das caixas estala e trocar o tema faz as cores **fundirem**.

- **Aba Clima com o céu de verdade**: o cartão de cima agora é desenhado num canvas, com chuva que cai com o vento
  e respinga no chão, raio ramificado com clarão na tempestade, raios de sol girando, nuvens em camadas, neve,
  neblina e, à noite, estrelas e estrelas cadentes (tudo parado quando o sistema pede menos movimento ou a janela
  some). Abaixo dele: **próximas 2 horas** em blocos de 15 min dizendo quando a chuva começa ou para; **oito
  leituras** (sensação, umidade, vento com rajada, pressão, visibilidade, ponto de orvalho, UV e qualidade do ar);
  o **gráfico por hora** com a faixa de chuva animada, a chance de chuva em cada hora, a linha de sensação térmica
  e os modos chuva (mm) e vento; **dias clicáveis**, que trocam o gráfico para as horas daquele dia; um aviso em
  destaque para tempestade, rajadas fortes ou UV muito alto; e o **arco do sol** com a **fase da lua** desenhada
  como se vê do hemisfério da cidade. Tudo do Open-Meteo, sem chave: a qualidade do ar vem da API de ar do mesmo
  serviço e, se ela falhar, só esse quadro fica vazio.

- **Canto para Android e iOS**, a partir do mesmo código (Tauri v2 Mobile). O cofre, as abas e os avisos são os
  mesmos; a janela vira tela cheia, as abas ficam numa barra embaixo (com uma folha "mais" para as demais), o
  cabeçalho ganha a busca global e o que só existe no computador (janela, bandeja, atalhos globais, Atividade,
  pasta sincronizada, início com o sistema, atualização pelo app) some de Ajustes. No celular o Clipboard captura
  o que foi copiado quando a aba aparece, o backup e a exportação de nota usam o seletor de arquivos do sistema e
  o Canto pede a permissão de notificações na primeira abertura. O CI passa a compilar o crate para Android e iOS.
  Ainda não há desbloqueio biométrico no celular. Veja [docs/mobile.md](docs/mobile.md).

- **Aba Contatos, com a sua agenda do Google**: a People API, somente leitura (`contacts.readonly`), com o mesmo
  login da Agenda. Mostra o total de contatos, busca ao digitar (nome, empresa, cargo, e-mail ou telefone, sem
  ligar para acentos), filtros com contagem (Todos, Favoritos, Com e-mail, Com telefone), seções de A a Z com
  avatar em iniciais e, ao abrir um contato, copiar e-mail ou telefone com um clique e abrir no Google Contatos.
  Começa oculta, a um clique em Ajustes. Quem já estava conectado precisa **reconectar o Google** para liberar o
  escopo novo, e a **People API** precisa estar ativa no projeto do Google Cloud.

- **Gmail, Google Tarefas e Drive no Canto**, com o mesmo login Google da Agenda (o token continua no cofre e
  nunca chega à webview). A aba **Gmail** mostra quantos e-mails estão sem ler na caixa de entrada e os não lidos
  que o próprio Gmail marcou como importantes, com abrir no Gmail, marcar como lido e virar tarefa; o aviso
  opcional **só dos importantes** toca uma notificação do sistema para cada e-mail importante novo (checado a cada
  2 min). A aba **Drive** lista arquivos recentes, com estrela ou compartilhados comigo, com busca por nome e
  abertura no navegador, lendo só os metadados. A aba **Tarefas** ganha a seção **Google Tarefas**, com as tarefas
  abertas da lista padrão, a data (vencidas em vermelho), captura direta no Google e concluir com um clique; sem
  login Google ela não aparece. O Keep ficou de fora: não há API para contas pessoais. Gmail e Drive começam
  ocultas, a um clique em Ajustes. Quem já estava conectado precisa **reconectar o Google** para liberar os escopos
  novos (`gmail.modify`, `tasks`, `drive.metadata.readonly`).

### Corrigido

- **O widget volta a aparecer ao clicar na bandeja depois de um Win+D.** Minimizar a janela (Win+D ou "mostrar área
  de trabalho") a deixava visível para o sistema e invisível na tela: o clique da bandeja, do atalho ou do ícone do
  app escondia em vez de trazer de volta e, como o widget não tem botão na barra de tarefas, não havia de onde
  recuperá-lo. A janela também voltava no tamanho da miniatura (160x28), gravado como se fosse a sua escolha. Agora o
  clique restaura a janela minimizada, ela aparece mesmo que o reposicionamento falhe e um tamanho impossível volta
  ao padrão.
- **Modelos IA voltam a trazer o ranking atual**: a Artificial Analysis passou a mandar a lista com notas em
  `initialModels` e deixou em `models` só nomes, então a aba não achava o ranking novo (sem Gemini 4 Carbon nem
  GPT-6 Astra). Agora vale a maior lista com Intelligence Index sob qualquer chave terminada em "models".
- **Modelos IA buscam o ranking logo depois de atualizar o app**: a lista salva por uma versão com o leitor antigo
  ficava na tela (até "atualizado há 15 d") esperando o intervalo de 3 h. Agora um ranking lido por um leitor anterior
  é buscado de novo na hora; depois disso o intervalo volta a valer.
- **Modelos IA avisam quando a lista está velha**: se a busca falha porque a página mudou de formato, a aba diz
  isso ("atualize o Canto", e não mais "sem resposta") e o aviso fica visível sobre o ranking salvo até uma busca dar
  certo, em vez de sumir e deixar a lista antiga parecendo atual.
- **Clima e - **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **Contatos- **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **Lockfile do Flatpak sem o happy-dom vulnerável.** O `packaging/flatpak/yarn.lock` foi regerado a partir do
  `bun.lock` e deixa o happy-dom 20.14.5 (GHSA-834v-8h66-3h79, execução de código pelo alias de import) pelo
  21.0.4, voltando a bater versão a versão com o que o CI testa.
- **Horas e - **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **Busca gl- **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **"Mostrar- **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **Pop‑up de notificação sem a borda de cima:** a janela media o cartão no meio da animação de entrada (ainda em 98%) e ficava alguns pixels mais baixa; agora usa a altura real do cartão.
- **Teclad- **Avisos em tela própria**: a coluna de notificações do modo Maximizado vira a tela que o **sino** do cabeçalho
  (sempre visível, com o contador quando há pendentes) abre sobre a janela inteira, no Normal e no Maximizado, com um
  card por aviso pendente em grade, **dispensar todas** e o que foi **resolvido hoje** embaixo (`Esc` ou **voltar**
  fecha e devolve o foco ao sino). O modo Maximizado passa a dar a janela inteira à aba aberta: a divisória que
  arrastava a largura da lista saiu.
- **Carrossel de notificações navegável:** com muitos avisos, a tira do topo do pop-up cortava os últimos sem jeito de chegar a eles. Agora tem setas ‹ ›, contador ("2 de 5"), ← → no teclado, rolagem com a roda do mouse e arrastando, e o aviso escolhido sempre rola para a vista.
- **Pop-up de notificação sem a borda de cima:** a janela media o cartão no meio da animação de entrada (ainda em 98%) e ficava alguns pixels mais baixa; agora usa a altura real do cartão.
- **O filtro "buscar ajuste" não cobre mais o menu das abas:** a barra lateral expandida passou a ficar acima do campo fixo de busca de Ajustes.
- **Falhas TCP no Windows:** conexão recusada e tempo esgotado usam o tipo do erro, mantendo a mensagem pt-BR esperada independentemente do idioma do sistema operacional.
- **Janela deslizando de lado**: escolher uma aba pelo menu **mais** empurrava o cabeçalho 112 px para a esquerda; a
  cópia invisível da barra, usada só para medir as abas, agora fica recortada.
- **Trancar com falha**: se o Rust não conseguir trancar o cofre, a tela avisa e relê o estado real em vez de fingir
  que trancou. Com o cofre trancado, o cache do GitHub/GitLab e o dia escolhido na Agenda deixam de ficar na memória.
- **Fechamento ao abrir no Windows**: as janelas só carregam depois de inicializar os estados do Rust e a
  bandeja, evitando o encerramento provocado por comandos da interface durante a inicialização.
- **Jogo sem título na Steam**: quando a loja não devolvia o nome de um jogo em promoção, a linha mostrava um texto
  fixo em português ("jogo 900999"). Agora ela mostra o appid do jogo, que não depende do idioma e não finge ser um
  título.
- **Escolher a cidade no Clima**: o campo de busca herdava o estilo da caixa de seleção (`canto-box`), que tem
  18 px por 18 px — dava para digitar, mas não para ver o que se digitava. O campo volta a ser um campo de texto
  de verdade, e a busca passa a **mostrar os candidatos com estado e país** para você escolher: antes ela aceitava
  o primeiro resultado e "Londres" ia parar na Argentina, sem como corrigir. O mesmo campo errado saiu da aba
  **Leituras**, que o escondia atrás do "+".
- **Desativar abas em Ajustes** não faz mais a janela inteira sumir: a barra de abas lia a lista antiga por um
  instante e derrubava a tela.
- **Cliques bloqueados por uma janela invisível no canto da tela**: o pop-up de avisos ficava aberto e transparente
  quando o último aviso saía só da tela (ou era fechado pelo widget), o dock do modo mini continuava largo quando o
  menu de modos ou o mouse saíam para outro app, a captura rápida ficava por cima depois de perder o foco, e um erro
  de desenho deixava qualquer janela vazia e transparente. Agora a janela vazia se esconde, o dock encolhe, a captura
  fecha ao perder o foco e um erro mostra um painel com "tentar de novo" e "fechar".
- **A busca de notas mostra o trecho onde o termo aparece.** Quando a palavra buscada está no meio de uma nota
  longa, o card passa a exibir a linha do resultado (com "…" no início) em vez das primeiras linhas, e o termo
  fica destacado mesmo com acento ou maiúscula diferentes: buscar "acao" mostra e marca "Ação".
- **Teclado no menu de adiar e na folha "mais" do celular.** O menu ▾ de adiar um aviso abre já no tempo atual,
  as setas percorrem as opções e Esc devolve o foco ao botão; a folha de abas do celular abre na aba atual, mantém
  o Tab dentro dela e, ao fechar, devolve o foco ao botão **mais** em vez de perdê-lo.
- **Horas e durações no idioma escolhido.** Eixos e dicas de Atividade, Agenda e Mapa, o pico do dia, o anel da
  próxima reunião, o tempo de sol, o foco, os intervalos de Saúde e as horas jogadas na Steam deixam de escrever
  "14h" e "1h30" fixos: em inglês aparecem "14:00" e "1h 30m", em espanhol "14 h". O uptime usa a vírgula ou o
  ponto do idioma e o símbolo da moeda em Mercado vem do idioma ("US$" em português, "$" em inglês).
- **Leituras: remover um feed pede confirmação.** O ✕ de um feed agora vira **remover o feed** e só remove no segundo
  clique (Esc ou sair do botão desiste); um erro ao remover aparece em vez de sumir em silêncio. O **+** ganhou nome
  para leitores de tela e foca o endereço ao abrir, um clique duplo em **marcar como lido** não desfaz a marcação, e os
  botões dos cartões voltaram ao tamanho do resto do texto.
- **Steam e Mercado mais firmes.** Na Steam, uma resposta lenta de uma busca, página ou filtro anterior não
  sobrescreve mais a lista que você pediu por último (nem um **ver mais** antigo entra na busca nova); **marcar como
  lidas** e a confirmação de **desconectar** mandam um pedido só, mesmo com clique duplo, e o **tentar de novo** de
  uma marcação que falhou marca de novo. No Mercado, o período que não carregou ganha **tentar de novo** ali mesmo.
- **Gmail abre na Entrada e diz quando a API está desligada.** A aba começava en **Importantes**, que só lista os
  não lidos marcados como importantes e por isso costumava parecer vazia; agora abre em **Entrada**. Quando a Gmail
  API (ou outra API do Google) está desativada no projeto do Google Cloud, o aviso traz o botão **ativar a API**, que
  abre a página certa do console.
- **Carrossel de notificações navegável**: com muitos avisos, a tira do topo do pop-up cortava os últimos sem
  jeito de chegar a eles. Agora tem setas ‹ ›, contador ("2 de 5"), ← → no teclado, rolagem com a roda do mouse
  e arrastando, e o aviso escolhido sempre rola para a vista.
- **Atualizar o Canto não apaga mais as suas escolhas.** Antes só as abas visíveis e o layout tinham cópia no
  arquivo `preferencias.json`; agora **todas** as preferências da interface vão para lá (tema, densidade, idioma,
  modo mini, vista da agenda e das notas, lembretes, grupos de Ajustes...). E quando o webview volta da
  atualização com uma cópia **antiga** (não vazia), vale a mais recente, em vez de a antiga apagar a do arquivo.
- **Pop-up de notificação sem a borda de cima**: a janela media o cartão no meio da animação de entrada (ainda
  em 98%) e ficava alguns pixels mais baixa; agora usa a altura real do cartão.
- **A atualização não apaga mais as abas que você deixou visíveis.** A escolha das abas (e o layout) só ficava no
  armazenamento da webview, que pode voltar vazio depois de uma atualização, e então voltava o padrão. Agora ela
  também é gravada em `preferencias.json`, ao lado do cofre, e restaurada na abertura quando a webview perdeu a
  cópia; quando as duas existem, vale a da webview. Quem já usa a versão com a correção fica protegido da próxima
  atualização em diante.
- **O filtro "buscar ajuste" não cobre mais o menu das abas**: a barra lateral expandida passou a ficar acima do
  campo fixo de busca de Ajustes.
- **Falhas TCP no Windows**: conexão recusada e tempo esgotado usam o tipo do erro, mantendo a mensagem pt-BR
  esperada independentemente do idioma do sistema operacional.
### Corrigido

- **Pop-up de avisos no Linux**: a janela não diminuía até o tamanho do aviso e parte dele ficava abaixo da tela.
