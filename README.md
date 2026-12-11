# 💍 Marry Me

Jogo de plataforma 2D em pixel art, com visual de RPG clássico e clima romântico. Você corre até o seu amor, desvia de boletos, chefes e parentes chatos, coleta alianças e faz o pedido de casamento no final.

Feito com HTML, CSS e JavaScript puro. Os personagens, vilões, itens, vegetação e construções usam imagens em pixel art (pasta `src/img`), e alguns desenhos ficam por código, como o cartão de crédito e a bola de fogo. O som é sintetizado, sem arquivos de áudio.

## Como jogar

1. Abra `src/index.html` no navegador. Não precisa de servidor nem de instalação.
2. Escolha o casal (hétero, gay ou lésbico) e clique em **Começar o pedido**.
3. Alcance o parceiro(a) que corre na sua frente antes de perder todas as vidas.

A internet é necessária só para carregar a fonte (Google Fonts) e o Tone.js (CDN), usado nos sons.

### Controles

| Ação | Teclado | Tela / mouse |
|------|---------|--------------|
| Mover | Setas ou `A` / `D` | Botões ◀ ▶ |
| Pular | `Espaço`, `W` ou seta para cima | Botão **PULAR** |
| Enviar beijo | `Z`, `X` ou `Shift` | Botão **BEIJO** |
| Pular a cena final | `Enter` | — |

## Regras

- **Vidas:** você começa com 3, até o máximo de 5. Tomar dano de um vilão ou cair em um abismo custa uma vida.
- **Pulo em cima:** pular na cabeça de um vilão o derrota, como no Mario.
- **Beijo:** o beijo derrota vilões à distância. Se acertar seu amor, ele(a) fica encantado(a) e diminui o passo, o que ajuda a alcançar.
- **Barra "Distância do amor":** mostra o seu progresso até o altar.

### Itens

| Item | Efeito |
|------|--------|
| 💍 Aliança | +100 pontos |
| 💐 Buquê | Poder por 10 segundos: mais velocidade (+25%), invencibilidade e derrota vilões ao encostar |
| ❤️ Coração | +1 vida (se as vidas já estiverem cheias, +500 pontos) |

### Vilões

| Vilão | Pontos | Resistência |
|-------|--------|-------------|
| Boleto (fase 1) | 200 | 1 golpe |
| Cartão de crédito (fase 2) | 300 | 1 golpe (atira bolas de fogo) |
| Parente chato | 300 | 1 golpe (dá pulinhos e solta frases como "Vai convidar seu primo?") |
| Chefe de trabalho | 500 | 2 golpes |

### Pontuação

Além dos pontos por aliança e vilão, cada vida que sobrar ao final vale **1.000 pontos** de bônus.

## Fase 2

Depois da comemoração da fase 1, o jogo pergunta se você quer jogar a Fase 2 ou sair.

- **História:** o pedido já foi aceito. Agora é hora de economizar para a festa, e o encontro no fim é para comemorar que deu certo.
- **Novo vilão:** o **cartão de crédito** (no lugar do boleto). Ele para, carrega e atira uma **bola de fogo** em linha reta quando você chega perto, e depois espera um pouco antes do próximo tiro. Dá para pular a bola, apagá-la com um beijo, ou ficar imune com o buquê. Derrota-se com o pisão ou com o beijo.
- **Parceiro(a):** espera na frente do castelo, em vez de correr na sua frente.
- **Vidas e pontos continuam** da fase 1.
- **Derrotas:**
  - na fase 1, você recomeça o jogo do zero;
  - na fase 2, você recomeça a fase 2 com 3 vidas (mantendo os pontos que trouxe);
  - se perder de novo na fase 2, o jogo volta ao início.
- **Visual:** o cenário da fase 2 é um entardecer mais tardio, com estrelas.

## Fase 3 (busca por fornecedores)

O noivo procura fotógrafo, salão de festas e buffet.

- **Cenário:** céu noturno estrelado com lua, véu azul escuro sobre tudo.
- **Buracos:** mais largos, com até duas nuvens cada.
- **Câmera:** no lugar do buquê há uma mini câmera de fotógrafo. Ao pegá-la, todos os inimigos ficam parados por cerca de 5 segundos (`FREEZE_DURATION`). Parados, não machucam por contato, mas ainda podem ser pisados. Bolas de fogo e garrafas também congelam.
- **Convidado inconveniente:** substitui o chefe. Bebe, faz uma pausa de preparo e arremessa garrafas em arco raso na direção do jogador. O beijo quebra a garrafa.
- **Arte:** tudo desenhado em código por enquanto (câmera, convidado e garrafa), para trocar por PNG depois.

## Fase 4 (o grande dia)

De manhã cedo, o noivo esqueceu de comprar o terno (gancho no final da fase 3).

- **Cenário:** manhã cedo, céu azul claro com o sol baixo e um brilho dourado.
- **Percurso:** o noivo corre sozinho e, no fim, um terno espera por ele no lugar do(a) parceiro(a) (`suit: true` nos dados da fase).
- **Vilões:** os mesmos da fase 3, com o chefe no lugar da tia. O cartão atira 20% mais rápido (`cardCool`).
- **Plataformas móveis:** o campo `move: { axis, range, speed, phase }` de uma plataforma a faz ir e voltar (`axis: 'x'`) ou subir e descer (`axis: 'y'`). Quem está em cima é levado junto, e as alianças dela também.
- **Bloco flutuante e vilão em plataforma:** uma plataforma com `type: 'block'` é um bloco de terra solto no ar (com `h` próprio). O campo `platY` de um vilão o coloca em cima de uma plataforma. O final da fase 4 usa os dois, com vãos pequenos demais para o jogador passar.

## Cena final

Ao alcançar o seu amor, a câmera dá zoom e uma vinheta rosada fecha o foco no casal. Você se ajoelha com a caixinha de aliança, as falas aparecem em balões e, depois do "SIM!", a tela se enche de fogos, confete e corações, ao som da marcha nupcial. Aperte `Enter` para pular a cena.

## Estrutura do projeto

```
mary me/
├── README.md
├── tools/
│   └── check.js              # verificação automática: node tools/check.js
└── src/
    ├── index.html            # estrutura da página e lista (em ordem) dos scripts e estilos
    ├── css/                  # estilos por assunto: base, hud, screens, controls, mobile, loading, start-screen
    ├── img/                  # imagens: personagens, vilões, vegetação, construções, botões, capa
    └── js/
        ├── core/             # config (constantes), utils, canvas, state, input, assets (pré-carregamento), audio
        ├── levels/           # SÓ DADOS DAS FASES: index.js, fase1.js, fase2.js, fase3.js
        ├── world/            # vegetation, scenery (céu e paralaxe), decorations, terrain (chão e água), castle
        ├── entities/         # items, characters, character-fallback, enemy-art, enemies, effects, particles, combat
        ├── scenes/           # level-loader (monta a fase), play (partida), finale (pedido/festa), render (desenho)
        ├── ui/               # dom, hud, dialogs (balões), screens (telas e fluxo)
        └── main.js           # ponto de entrada
```

O jogo usa scripts comuns (sem módulos), então basta abrir `src/index.html`. **A ordem dos scripts no
`index.html` importa**: cada grupo usa o que foi carregado antes dele.

### Como criar uma fase nova
1. Copie `js/levels/fase2.js` para `fase3.js` e mude `LEVELS[2]` para `LEVELS[3]`.
2. Ajuste os dados: terreno (`ground`, com `lift` para degraus e colinas), plataformas (`plats`), itens
   (`items`), vilões (`enemies`), semente e tema do cenário (`seed`, `theme`), comportamento do(a)
   parceiro(a) (`brideMode`: `'chase'` corre na frente, `'wait'` espera) e o final (`finale`).
3. Inclua `<script src="js/levels/fase4.js"></script>` no `index.html`, depois da fase 3.
4. Rode `node tools/check.js` para conferir que todas as plataformas são alcançáveis.

A progressão entre fases é genérica (`hasNextPhase()` e `startNextPhase()` em `js/ui/screens.js`): basta registrar a fase em `LEVELS`.

## Tecnologias

- HTML5 Canvas
- CSS e JavaScript sem frameworks
- [Tone.js](https://tonejs.github.io/) para o áudio
- Fonte [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P)
