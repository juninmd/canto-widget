---
title: Segurança e dados
---
{% include nav.html %}

# Segurança e dados

[← início](./)

## Modelo de segurança

| Item | Decisão |
|---|---|
| Derivação de chave | Argon2id (19 MiB, t=2, p=1), salt aleatório de 16 bytes por cofre |
| Parâmetros do KDF | lidos do envelope e validados antes de derivar (`alg = argon2id`, 8–256 MiB, t 1–10, p 1–4); fora disso o arquivo é recusado sem alocar memória. A troca de senha mantém o custo do cofre |
| Tentativas de desbloqueio | recusas ficam em `desbloqueios.json` (sem selo, até 20 sucessos e 20 falhas) e, depois de 3 seguidas, o app impõe pausa crescente de 1 a 30 s em memória. É só contra uso interativo: **não** substitui a proteção offline acima |
| Links externos | `web_url::parse_web_url` é a única porta antes de abrir ou gravar um link: http(s) com host, sem usuário/senha, sem controle/espaço, até 2048 bytes (fronteira webview/Rust) |
| Permissões Unix | arquivos do cofre são criados 0600 e a pasta de dados 0700; ao destrancar, o app volta para 0600/0700 o que ficou mais aberto (cópia manual, versão antiga), sem impedir o desbloqueio se não conseguir; no Windows vale a ACL herdada do perfil. Pastas escolhidas pelo usuário (backup, sincronização) não têm a permissão alterada |
| Senha mestra | mínimo de 4 caracteres (`MIN_SENHA`). O envelope fica em disco e sai da máquina em todo backup exportado, então a senha é atacável **offline**: nenhum limite de tentativas protege, e o Argon2id encarece cada palpite, não o total deles. Senha curta é uma escolha consciente de conveniência sobre resistência |
| Cifra | AES-256-GCM, nonce novo a cada gravação, AAD fixando o domínio (`canto.vault.v1`) |
| Chave | só existe em RAM enquanto o cofre está destrancado; zeroizada ao trancar/sair |
| Backup | o `.canto` exportado é o próprio envelope cifrado; a fusão do import acontece local, em claro, na RAM. O caminho vem do diálogo nativo aberto pelo Rust, nunca da webview |
| Escopo OAuth | opcional: `calendar.events` (ler a agenda e responder convites: só a sua resposta é gravada; o Canto não cria, move nem apaga evento), `directory.readonly` (foto dos colegas do Workspace na lista de convidados; fica só na memória e some ao trancar), `gmail.modify` (contador de não lidos, e-mails importantes e marcar como lido; o Canto não envia nem apaga e-mail), `tasks` (Google Tarefas), `drive.metadata.readonly` (nome, tipo e link dos arquivos do Drive; o conteúdo nunca) `contacts.readonly` (nome, e-mail e telefone dos seus contatos, só leitura; o Canto não cria nem altera contato) e `openid email profile` (nome, e-mail e foto da conta; a foto só é baixada de `*.googleusercontent.com` e fica no cofre). Os ids que a webview devolve (e-mail, tarefa) são validados antes de entrar numa URL; links do Drive só abrem se forem `https://docs.google.com/` ou `https://drive.google.com/` |
| Clipboard | histórico fica **só na máquina** (`clipboard.json`, cifrado), fora do `vault.json` — nunca entra no backup. No Windows, o que um gerenciador de senhas marca como sensível (`ExcludeClipboardContentFromMonitorProcessing` ou `Clipboard Viewer Ignore`, convenção do Windows seguida por gerenciadores como o KeePass) nem chega a ser lido |
| Imagens copiadas | cada uma em dois arquivos (imagem e miniatura) em `clip-images/`, selados com a chave do cofre e AAD `canto.clip-image.v1`, fora do backup e da sincronização. A webview só recebe a miniatura; a imagem inteira só sai do Rust para a área de transferência ou, quando você arrasta a miniatura da pílula, para um PNG **sem cifra** em `clip-drag/` (no Linux e no macOS, pasta só do seu usuário), que o outro programa precisa ler; ele é apagado em até 2 minutos, ao soltar fora de um destino, ao trancar o cofre, ao sair e ao abrir o Canto. Uma imagem apagada tem os arquivos removidos quando não dá mais para desfazer: na cópia seguinte ou no próximo destrancar. Dá para desligar em Ajustes |
| Imagens das notas | cada imagem colada, arrastada ou anexada numa nota fica num arquivo próprio em `note-images/<id>.json`, selado com a chave do cofre e AAD `canto.note-image.v1` — nunca dentro do `vault.json`. Só PNG, JPEG, GIF e WebP (conferidos pelos bytes do arquivo, não pela extensão), até 2 MB cada; o id é hexadecimal e validado contra travessia de caminho. A webview recebe a imagem só como URL `data:` (a CSP não aceita outra origem). **Não entram no backup `.canto` nem na pasta sincronizada**: a nota restaurada ou vinda de outra máquina mostra "imagem indisponível" no lugar. Imagens que nenhuma nota (nem a lixeira de desfazer) cita são apagadas ao excluir uma nota ou destrancar, depois de 24 h — o prazo protege a imagem colada num rascunho ainda não salvo |
| Transcrições | leitura restrita à pasta configurada, extensões `txt/md/vtt/srt`, nome de arquivo validado contra travessia de caminho |
| OAuth | Authorization Code + **PKCE (S256)** com loopback em `127.0.0.1:porta-efêmera` e checagem de `state` |
| Tokens | `refresh_token` guardado cifrado com a mesma chave do cofre (`drive.json`, nome mantido por compatibilidade) |
| GitHub | token em `github.json`, cifrado com a chave do cofre e nunca enviado à webview. Token pessoal validado por formato antes de sair da máquina; token de GitHub App que expira é renovado 1 min antes do vencimento, uma renovação por vez. Links só abrem se forem `https://github.com/` |
| GitLab | endereço e token em `gitlab.json`, cifrados e nunca enviados à webview. Só `https://`, sem seguir redirecionamentos, e links só abrem se forem da instância configurada. As listas de GitHub e GitLab ficam em cache só na RAM, apagado ao trancar |
| Troca de senha | exige a senha atual. Tudo é lido com a chave antiga e selado com a nova **antes** de gravar: senha errada ou arquivo ilegível não alteram nada. As cópias novas esperam como `<arquivo>.next` e só substituem as antigas depois que o cofre é gravado; se a troca for interrompida, o próximo destrancar termina ou desfaz. As cópias em `backups/` e as imagens das notas e dos copiados acompanham a senha nova. `.canto` exportados antes continuam com a senha antiga |
| Desfazer | remoções recentes ficam só em RAM (últimas 20) e somem ao trancar; a webview só conhece uma chave opaca, nunca reenvia o conteúdo |
| Windows Hello | opcional. A senha mestra é cifrada (AES-256-GCM) com uma chave derivada da assinatura RSA de um desafio aleatório, feita por um par de chaves do Windows Hello preso ao TPM e liberado só por rosto, digital ou PIN. `biometria.json` não serve sem esse chip e esse gesto, e nunca entra em backup. A ativação assina, grava e reabre na hora (o Windows pede o gesto duas vezes): hardware com assinatura instável é recusado ali, não descoberto na tela de bloqueio. Cofre recriado com outra senha desliga a biometria sozinho. macOS/Linux: indisponível por enquanto |
| Lembretes | o vigia de lembretes de tarefa roda em fundo e não adia o auto-lock nem regrava o cofre à toa |
| Sem senha | opcional, ao criar o cofre ou em Ajustes (pede a senha atual). O cofre passa a ser selado com um segredo aleatório de 256 bits guardado **sem cifra** em `sem-senha.json`, na mesma pasta, só legível pelo seu usuário (no Windows, pela ACL do perfil). A cifra em disco deixa de proteger contra quem lê essa pasta: tarefas, notas, copiados e tokens das contas ficam ao alcance de qualquer programa ou pessoa com acesso ao seu usuário, ou de quem copiar a pasta. O Canto abre sozinho e não tranca. Exportar backup e configurar a pasta sincronizada são recusados até criar uma senha, porque o arquivo só abriria com esse segredo. Perder o `sem-senha.json` é perder os dados. Para importar um `.canto` feito com senha, crie antes essa mesma senha. Criar a senha regrava tudo e apaga o segredo |
| Auto-lock | 15 min sem uso deliberado do cofre e o widget se tranca sozinho, avisando na tela. Polling de fundo (clipboard, agenda) não conta como uso |
| Gravação | escrita em arquivo temporário com `fsync` antes do `rename`: queda de energia não deixa envelope pela metade |
| Atualização | o app só instala o que foi assinado pela chave privada do projeto (minisign, chave pública embutida em `tauri.conf.json`); download adulterado ou de outra origem é recusado antes de rodar. O manifesto vem de `releases/latest` no GitHub por HTTPS. A webview não recebe permissão do plugin de atualização, só os comandos `update_check`/`update_install`, e no Windows o cofre é trancado antes de o instalador fechar o app |
| CSP | sem origens remotas; toda a rede sai pelo processo Rust, nunca pela webview |

Perder a senha mestra significa perder os dados: não há recuperação, nem local nem pelos backups.
Para trocá-la: **ajustes → Segurança → trocar senha mestra**. A biometria, se estava ativa, é desligada
(guardava a senha antiga) e precisa ser ativada de novo.

| Cofre trancado | Senha errada |
|---|---|
| ![Cofre trancado](prints/13-cofre-trancado.png) | ![Senha incorreta](prints/14-senha-errada.png) |

## Backup e outra máquina

Aba **ajustes → Backup**:

- **exportar** abre o diálogo de salvar e grava `canto-AAAA-MM-DD.canto` — o envelope já cifrado
  com a senha mestra. Pode ir para pendrive, e-mail ou qualquer nuvem: sem a senha é ilegível.
- **importar** abre o diálogo, decifra com a senha da sessão e **mescla** no cofre atual
  (last-write-wins por item, com lápides). Reimportar o mesmo arquivo não muda nada. Antes de
  mesclar, o estado anterior é guardado em `backups/`.
- Backup criado com outra senha mestra é recusado sem tocar no cofre local.

Levar para outra máquina: crie o cofre lá **com a mesma senha mestra** e importe o `.canto`.

Além disso, o widget grava sozinho **uma cópia por dia** (data UTC) em `backups/`, mantendo as
últimas 10 somando as de antes de importar. Não precisa do cofre destrancado.

### Pasta sincronizada (ajustes → Pasta sincronizada)

Alternativa ao exportar/importar manual: apontar para uma pasta já sincronizada por outra
ferramenta (Dropbox, OneDrive, Syncthing) automatiza os dois lados.

- Ao escolher a pasta, o Canto grava lá o envelope cifrado como `canto.canto` (nome fixo, para a
  ferramenta de sync ver uma edição do mesmo arquivo, não um arquivo novo a cada vez). Se a pasta já
  tiver um `canto.canto` de outra máquina, ele é mesclado antes — apontar para uma pasta existente
  nunca sobrescreve o que já está lá.
- Toda alteração no cofre reexporta para a pasta na hora (mesmo caminho do `persist` interno).
- Ao destrancar, e a cada ~5 minutos com o cofre destrancado, o Canto confere se o arquivo na pasta
  mudou desde a última vez que ele mesmo escreveu ali (por hash, não por data) e mescla se mudou —
  mesma regra de last-write-wins com lápides do import manual, e a mesma cópia de segurança em
  `backups/` antes de mesclar. Cofre trancado nunca lê a pasta.
- **parar** só desliga a sincronização; não apaga o arquivo que já está na pasta.
- `sincronizacao.json` guarda o caminho da pasta e o hash do último envio — não é segredo, mas nunca
  entra em backup (é local à máquina, como `autolock.json`).

Merge (coberto por `tests/merge.rs` e `tests/backup.rs`):

- item editado nos dois lados → vence a edição mais recente;
- item apagado em A e editado em B → vence quem tem o carimbo mais novo;
- merge é idempotente e comutativo nos casos acima.

## Onde ficam os arquivos

`app_data_dir` da plataforma (ex.: `%APPDATA%\com.junin.canto` no Windows):

- `vault.json` — envelope cifrado com tarefas e notas;
- `backups/*.canto` — cópias diárias e de antes de importar, cifradas (últimas 10 diárias e últimas 10 de antes de importar, cada tipo com a sua contagem; nomes fora desses dois padrões nunca são apagados). Uma importação automática da sincronização não gera cópia quando não muda nada, e várias em até 10 minutos dividem uma só. A pasta sincronizada é lida uma vez, com o mesmo teto de 32 MiB do import manual, e o hash registrado ao exportar é o dos bytes gravados (não de uma releitura);
- `drive.json` — credenciais OAuth da agenda, cifradas com a mesma chave;
- `calendarios.json` — endereços dos outros calendários (`.ics`), cifrados com a mesma chave (fora do backup). O endereço costuma valer como senha: a webview só recebe o nome e o servidor, o pedido sai só por HTTPS e os eventos ficam na memória até trancar;
- `agentes.json` — contas de agentes de IA (nome, pasta e, no LiteLLM, endereço e chave), cifradas com a mesma chave (fora do backup). A webview não recebe a chave; o pedido ao LiteLLM sai só por HTTPS (ou para este computador) e não segue redirecionamento;
- `agentes/` — recados que as ferramentas deixam para o Canto, sem cifra e só legíveis pelo seu usuário: evento, hora, o nome da pasta do projeto e a porcentagem de uso. Nunca o que você pediu, a resposta ou o comando. O recado some assim que é lido; o de uso fica até a conta sair. Quem o escreve é o próprio executável do Canto (`--agent-note`), chamado pela ferramenta, sem abrir janela, cofre ou rede;
- `github.json` — token do GitHub, cifrado com a mesma chave (fora do backup);
- `gitlab.json` — endereço da instância e token do GitLab, cifrados com a mesma chave (fora do backup);
- `clipboard.json` — histórico da área de transferência, cifrado e nunca sincronizado;
- `clip-images/*.json` — imagens copiadas e suas miniaturas, cifradas com a mesma chave (fora do backup e da sincronização);
- `note-images/*.json` — imagens anexadas às notas, uma por arquivo, cifradas com a mesma chave (fora do backup e da sincronização);
- `settings.json` — preferências não sensíveis (pasta de transcrições, skin);
- `janela.json` — posição, tamanho e "sempre no topo";
- `sem-senha.json` — segredo que abre o cofre sem senha (só se você escolheu usar sem senha); nunca entra em backup;
- `biometria.json` — senha mestra cifrada pela chave do Windows Hello (só se ativado);
- `autostart.json` — marca que a escolha de iniciar com o sistema já foi feita;
- `sincronizacao.json` — caminho da pasta sincronizada e hash do último envio, se configurada.
- `nao_perturbe.json` — fim do modo não perturbe (`until_ms`, ou `null` para até desligar); some ao desligar ou expirar.
