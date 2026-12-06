# Registro de mudanças

## 2026-12-06 — kauapalota (teste: novo visual de "Direto da prateleira" no celular)
Vale só para telas abaixo de 900 px; o computador continua com a vitrine fixa de antes. Arquivos: `index.html`, `css/estilo.css`, `css/teste.css`, `js/app.js` e `js/teste.js`.
- No celular, a seção vira um cartão (referência enviada): categorias no topo, peça com setas e deslizar do dedo, título, preço e dados em destaque, texto e botão do WhatsApp.
- Sem "pulo" de tamanho ao trocar de peça: o cartão da vitrine fica sempre com a altura da maior peça.
- CG 160 no celular: sem rolagem presa; os 6 motivos viram carrossel, um de cada vez, com setas e deslize do dedo, e a caixa tem sempre a altura do maior motivo. Moto menor, com o círculo inteiro à mostra e sem o arco azul-claro. As letras do título sobem em sequência a cada troca de motivo.
- Bolinhas abaixo da foto mostram quantas peças há e qual está na tela; tocar numa bolinha abre a peça.
- Só usa os dados que já estavam no site (nenhum preço novo).
- Limpeza: removido código sem uso (regras antigas da vitrine no celular, miniatura "Próxima peça" e sobras do topo antigo: `.heroi-*`, `.vidro`, `.zoom`, `.estreito`). O visual não muda.

## 2026-12-06 — kauapalota (celular com carrossel)
Vale só para telas abaixo de 900 px; o computador continua igual. Arquivos: `css/teste.css` e `js/teste.js`.
- "Direto da prateleira": sem rolagem presa; as peças viram carrossel com setas e deslize do dedo.
- CG 160: sem rolagem presa; os 6 motivos viram carrossel, um de cada vez, com setas e deslize do dedo.
- Mais leve no celular: sem a rolagem com inércia (Lenis, só no computador), imagens abaixo da primeira tela carregam depois, menos desfoque de fundo, toque sem atraso.

## 2026-12-05 — kauapalota (otimização para celular)
Vale só para telas abaixo de 900 px; o computador continua igual. Arquivos: `css/teste.css` e `js/teste.js`.
- Vitrine "Direto da prateleira": foto maior, um nome de peça por vez, menos rolagem e troca mais rápida.
- Foto que cresce e seção da CG 160: menos rolagem para atravessar.
- Categorias "Tudo pra CG": botões em grade, acima da foto.
- Botões do destaque lado a lado, alvos de toque maiores e textos pequenos aumentados.
- Cartões, chamada final e rodapé mais compactos; campos de escolha sem o zoom automático do iPhone.

## 2026-12-05 — kauapalota
- Nova regra no `AGENTS.md`: conferir se há versão nova no Git e atualizar a cópia local antes de qualquer alteração (inclusive teste), commit ou push.
- Removidas as 10 imagens sem uso de `assets/giro/` (teste de giro da CG 160 que foi desfeito). O visual do site não muda.

## 2026-12-05 — vitormatheusrt
- Adicionados `AGENTS.md` (regras de fluxo local primeiro, envio ao Git somente após confirmação) e `MUDANCAS.md`.

## 2026-12-05 — vitormatheusrt (`943dece`)
- Adicionado `render.yaml` para publicar o Static Site automaticamente no Render (`https://lsk-motos-2-0.onrender.com/`).

## 2026-12-05 — vitormatheusrt (`8413f8d`)
- Versão inicial do novo site `lsk-motos-2.0` (`index.html`, `css/`, `js/`, `assets/`, `.gitignore`, `.nojekyll`).
