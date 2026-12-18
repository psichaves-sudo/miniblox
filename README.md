# Miniblox

Jogo 3D de blocos para navegador e celular: monte defesas, acenda faróis e afaste a névoa, sozinho ou com até 3 amigos.

**Jogar:** https://psichaves-sudo.github.io/miniblox/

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
