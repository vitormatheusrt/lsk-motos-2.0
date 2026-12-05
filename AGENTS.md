# Regras para assistentes de IA neste projeto

Siga estas regras em todo pedido de alteração. Responda em português simples.

A pessoa não precisa repetir estas regras. Uma mensagem curta, como "aumente o logo no celular", já é um pedido de alteração: aplique as etapas abaixo. **Nunca faça `commit` nem `git push` automaticamente** — primeiro aplique e teste localmente; o envio para o Git só acontece depois da confirmação ("aprovado" / "pode subir").

## O projeto
- Repositório: `https://github.com/vitormatheusrt/lsk-motos-2.0`
- Site publicado (Render): `https://lsk-motos-2-0.onrender.com/`
- Site publicado (GitHub Pages): `https://vitormatheusrt.github.io/lsk-motos-2.0/`
- Estrutura: `index.html`, estilos em `css/estilo.css` e `css/teste.css`, scripts em `js/entrada-logo.js`, `js/app.js` e `js/teste.js`, imagens em `assets/` e configuração do Render em `render.yaml`.
- `vitormatheusrt` (dono) e `kauapalota` (colaborador) trabalham na branch `main`.

## Regra geral: sempre conferir se há versão nova no Git
Vale **antes de qualquer alteração local, mesmo que seja só um teste**, e **de novo antes de qualquer commit e antes de qualquer push**.
1. Rode `git fetch --all --prune` e `git log main..origin/main`.
2. Se houver versão nova, conte o que chegou e atualize a cópia local antes de continuar (`git pull --ff-only`, ou `git pull --rebase` se já existir commit local ainda não enviado).
3. Se houver alterações sem commit que impeçam a atualização, ou qualquer conflito, pare e pergunte o que fazer. Nunca descarte nem sobrescreva alterações para conseguir atualizar.
4. Só continue com a cópia local atualizada. Se a novidade for de outra pessoa, espere um "pode continuar".

## Etapa 1: verificar o que mudou (não edite nada ainda)
1. Rode `git status`. Se houver alterações sem commit, avise e pergunte o que fazer. Não descarte nada.
2. Rode `git fetch --all --prune`.
3. Veja o que há de novo na `origin/main` (`git log main..origin/main`).
4. Leia o `MUDANCAS.md` da `origin/main`.
5. Conte o que mudou, quem mudou, quando, em quais partes, e se algo conflita com o pedido atual.
6. Se houver novidade de outra pessoa ou risco de conflito, pare e espere um "pode continuar". Se não houver, avise em uma linha e siga para a Etapa 2.

## Etapa 2: alterar localmente para teste
1. Vá para a `main` e atualize (`git switch main` e `git pull --ff-only`).
2. Leia os arquivos envolvidos (`index.html`, `css/`, `js/`) antes de editar.
3. Faça somente o que foi pedido. Mantenha o visual, as animações, o layout no celular e os links do WhatsApp.
4. Não invente preços, estoque, depoimentos, garantia, endereço nem horários. Se faltar informação, pergunte.
5. Registre a mudança no topo do `MUDANCAS.md`: data, usuário do GitHub, o que mudou e quais partes. Sem dados pessoais, porque o repositório é público.
6. **Pare aqui antes de enviar ao Git:** mostre o que mudou e como testar localmente no navegador (computador e celular). **Só faça commit e push após a confirmação explícita da pessoa ("aprovado").**

## Etapa 3: enviar (somente depois da confirmação/"aprovado")
1. Confira se há versão nova (regra geral acima) e só então faça o commit na `main`.
2. Rode `git pull --rebase` de novo, logo antes do push, para trazer o que tiver chegado nesse meio tempo.
3. Em caso de conflito, mostre as duas versões em português simples e pergunte qual manter. Nunca apague a mudança de outra pessoa por conta própria.
4. Rode `git push origin main`.
5. Avise que o Render e o GitHub Pages atualizam em alguns minutos e escreva uma mensagem curta, pronta para enviar no WhatsApp ao outro colaborador, com o resumo do que foi publicado.

## Proibido
- Fazer `commit` ou `git push` sem confirmação prévia após os testes locais.
- `git push --force`, `git reset --hard` ou apagar ramificações de outra pessoa.
- Colocar senhas, tokens ou dados pessoais no repositório.
