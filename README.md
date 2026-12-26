# Miniblox

Jogo 3D de blocos para navegador e celular: monte defesas, acenda faróis e afaste a névoa, sozinho ou com até 3 amigos.

**Jogar:** https://psichaves-sudo.github.io/miniblox/

## Competição · Conquista das Sete Vilas

Abra [a arena](https://psichaves-sudo.github.io/miniblox/conquista/) ou [treine com Lume](https://psichaves-sudo.github.io/miniblox/conquista/?treino=1). A competição é independente do progresso no jogo original.

1. Uma pessoa cria a sala e compartilha o convite com até três amigos. Todos devem abrir **Competição**. Os convidados marcam **Estou pronto** antes da largada. O criador mantém a aba aberta e em primeiro plano.
2. Escolha uma vila pelo mapa ou pelas teclas 1 a 7. Para caminhar manualmente, arraste o dedo pela ilha ou use WASD ou as setas. M abre o mapa. Cada jogador começa com 8 peças e pode pegar suas próprias caixas douradas pelo caminho.
3. Toque em **Instalar farol** na praça ou pressione E. Fique ali por 5 segundos. A chave reduz o tempo para 3 segundos. O primeiro a concluir fica com a vila até o final. Se duas obras terminarem juntas, ambos podem tentar de novo sem perder peças. Quando as sete vilas tiverem dono, vence quem tiver mais. A vitória pode ser compartilhada.
4. Q troca o equipamento. B monta uma pista de impulso que todos podem usar. A cada 4 XP, escolha uma das três habilidades ou guarde a escolha. Para mudar de capacete, abra o menu em uma praça ou no acampamento.

### Uma pausa durante a disputa

- **Menu** ou Esc abre as opções enquanto a corrida continua. O mapa também mantém o jogo em andamento.
- **Entrar no Refúgio** interrompe sua construção e preserva vilas, peças e XP. Você sai da ilha e deixa de receber recompensas. Volte à última praça sua que visitou ou ao acampamento caso ainda não tenha conquistado uma vila. Ocultar a aba durante a corrida também ativa o Refúgio.
- **Pedir pausa para todos** abre uma votação de 15 segundos. A corrida para se todos os conectados aceitarem. Qualquer um pode retomá-la com uma contagem de 3 segundos. Há um intervalo de 60 segundos de corrida entre pedidos.
- A cada 5 minutos de corrida, o **Conselho dos Construtores** congela o jogo por até 30 segundos. Prepare uma rota, uma pista ou seu equipamento. Se todos os jogadores ativos marcarem **Estou pronto**, a contagem começa mais cedo. No treino, use **Menu → Testar Conselho agora**.
- Em caso de queda, o convidado pode tentar voltar pela mesma aba e código em até 90 segundos. A sala depende do aparelho do criador e da conexão direta entre os jogadores. Fechar a aba do criador encerra a sala. O modo online não usa um servidor pago de retransmissão.

Para conferir as regras localmente, execute `node conquista/test.cjs`.

## Instalar no celular

- **Android (Chrome):** abra o link e toque em *Instalar app* na tela inicial do jogo, ou no menu do navegador em *Instalar aplicativo*.
- **iPhone (Safari):** abra o link, toque em *Compartilhar* e depois em *Adicionar à Tela de Início*.

Depois da primeira visita, o jogo abre mesmo sem internet (o modo com amigos precisa de conexão).

## Jogar com amigos

1. Quem vai criar a partida escolhe **Jogar com amigos** e **Criar sala** na tela inicial. Espere a sala ficar pronta. Uma partida iniciada em modo solo não tem código.
2. Use **Copiar convite** ou compartilhe os quatro caracteres da sala apenas com amigos. O convite também está no menu do anfitrião.
3. Os convidados abrem o link ou digitam o código em **Jogar com amigos**. Ao receber a confirmação, selecionam **Entrar na partida**. O grupo comporta uma pessoa anfitriã e até três convidados.
4. O anfitrião escolhe **Começar partida** e mantém a aba aberta. É possível entrar depois do início da partida.

A conexão usa WebRTC. Se o jogo não conseguir conectar após duas tentativas, confira se todos abriram a mesma versão do jogo, se a sala está aberta e se o código confere. Tentem a mesma rede Wi-Fi doméstica, fora da rede de visitantes, e usem **Tentar novamente**. Algumas redes móveis ou redes que isolam os dispositivos podem impedir a conexão direta.

## Pausa e controles

O menu reúne a oficina, as plantas, a bancada de armas, os ajustes de áudio, a tela cheia e o progresso. No celular, ele também contém o zoom. No computador, use Esc ou P para o menu, K para a oficina, B para plantas e V para armas.

Durante a montagem, os menus e a escolha de habilidades, a partida fica pausada para toda a equipe. Ainda é possível posicionar peças. Para sair da montagem, pressione Esc ou toque em Cancelar. Se outro jogador estiver com um painel aberto, a partida continua pausada até ele voltar.

## Privacidade e segurança

- Não há chat, cadastro nem coleta de dados pessoais.
- Cada jogador recebe um apelido gerado automaticamente (por exemplo, "Pino Dourado 42").
- Só entra na sala quem tem o código.
- O progresso fica no próprio aparelho. Para levá-lo a outro aparelho, use o *Código de progresso*, que guarda apenas dados do jogo.
- Para combinar quem entra na sala, o jogo usa o servidor público de sinalização do PeerJS, que repassa os dados técnicos da conexão. O jogo também usa os serviços STUN do Google e da Cloudflare para estabelecer a conexão direta.

## Bibliotecas

- [three.js](https://threejs.org) r128, licença MIT.
- [PeerJS](https://peerjs.com) 1.5.4, licença MIT.

Todo o resto (modelos, texturas, sons e música) é gerado por código dentro do próprio jogo.
