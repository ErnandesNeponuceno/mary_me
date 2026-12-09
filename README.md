# 💍 Marry Me

Jogo de plataforma 2D em pixel art, com visual de RPG clássico e clima romântico. Você corre até o seu amor, desvia de boletos, chefes e parentes chatos, coleta alianças e faz o pedido de casamento no final.

Feito com HTML, CSS e JavaScript puro. Os gráficos são desenhados por código e o som é sintetizado, então não há imagens nem áudios externos.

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
| Boleto | 200 | 1 golpe |
| Parente chato | 300 | 1 golpe (dá pulinhos e solta frases como "Vai convidar seu primo?") |
| Chefe de trabalho | 500 | 2 golpes |

### Pontuação

Além dos pontos por aliança e vilão, cada vida que sobrar ao final vale **1.000 pontos** de bônus.

## Cena final

Ao alcançar o seu amor, a câmera dá zoom e uma vinheta rosada fecha o foco no casal. Você se ajoelha com a caixinha de aliança, as falas aparecem em balões e, depois do "SIM!", a tela se enche de fogos, confete e corações, ao som da marcha nupcial. Aperte `Enter` para pular a cena.

## Estrutura do projeto

```
mary me/
├── README.md
├── mary_me_o_jogo (1).html   # versão original, em um único arquivo
└── src/
    ├── index.html            # estrutura da página, HUD e telas
    ├── css/
    │   └── style.css         # estilo RPG clássico (janelas, botões, HUD)
    └── js/
        ├── audio.js          # sons sintetizados com Tone.js
        ├── sprites.js        # cenário, personagens, itens, vilões e efeitos
        └── game.js           # física, fase, regras, câmera e cena final
```

Os scripts são carregados nesta ordem: `audio.js`, `sprites.js` e `game.js`.

## Personalizando

- **Fase:** em `game.js`, a função `resetGame` define o chão (com a altura de cada trecho em `lift`, que forma degraus e colinas), os buracos, as plataformas, as alianças, os itens e a posição dos vilões. O comprimento da fase está em `LEVEL_W`, no `sprites.js`.
- **Duração do poder do buquê:** constante `POWER_DURATION` em `game.js`.
- **Frases dos vilões:** `ENEMY_DEFS`, em `sprites.js`.
- **Cores e elementos do cenário:** `initScenery` e as funções `draw...` em `sprites.js`.
- **Aparência da interface:** variáveis CSS no início de `style.css`.

## Tecnologias

- HTML5 Canvas
- CSS e JavaScript sem frameworks
- [Tone.js](https://tonejs.github.io/) para o áudio
- Fonte [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P)
