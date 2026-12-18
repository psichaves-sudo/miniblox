# Miniblox

Jogo 3D de blocos para navegador e celular: monte defesas, acenda faróis e afaste a névoa, sozinho ou com até 3 amigos.

**Jogar:** https://psichaves-sudo.github.io/miniblox/

## Instalar no celular

- **Android (Chrome):** abra o link e toque em *Instalar app* na tela inicial do jogo, ou no menu do navegador em *Instalar aplicativo*.
- **iPhone (Safari):** abra o link, toque em *Compartilhar* e depois em *Adicionar à Tela de Início*.

Depois da primeira visita, o jogo abre mesmo sem internet (o modo com amigos precisa de conexão).

## Jogar com amigos

1. Uma pessoa toca em *Jogar com amigos* e depois em *Criar sala*. Aparece um código de 4 letras.
2. Os amigos digitam esse código e tocam em *Entrar*.
3. Quem criou a sala toca em *Começar partida*. Os outros podem entrar a qualquer momento.

A conexão é direta entre os aparelhos (WebRTC). O celular de quem cria a sala comanda o mundo. Em algumas redes móveis a conexão direta pode falhar; nesse caso, tente todos na mesma rede Wi-Fi.

## Privacidade e segurança

- Não há chat, cadastro nem coleta de dados pessoais.
- Cada jogador recebe um apelido gerado automaticamente (por exemplo, "Pino Dourado 42").
- Só entra na sala quem tem o código.
- O progresso fica no próprio aparelho. Para levá-lo a outro aparelho, use o *Código de progresso*, que guarda apenas dados do jogo.
- Para combinar quem entra na sala, o jogo usa o servidor público de sinalização do PeerJS, que só repassa os dados técnicos da conexão.

## Bibliotecas

- [three.js](https://threejs.org) r128, licença MIT.
- [PeerJS](https://peerjs.com) 1.5.4, licença MIT.

Todo o resto (modelos, texturas, sons e música) é gerado por código dentro do próprio jogo.
