/* Versão de teste: carrossel, vitrine fixa, foto que cresce, peça no centro e categorias */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entre = v => Math.min(1, Math.max(0, v));
  const suave = v => v * v * (3 - 2 * v);
  /* quanto de uma seção alta já foi percorrido (0 a 1) */
  const percorrido = sec => { const r = sec.getBoundingClientRect(); return entre(-r.top / Math.max(1, r.height - innerHeight)); };
  const naTela = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const zap = msg => 'https://wa.me/554195472199?text=' + encodeURIComponent(msg);
  const CG = ' Modelo/ano, cor e freio (disco ou tambor):';

  /* ---------- menu ---------- */
  const topo = $('.topo'), botaoMenu = $('.topo-menu'), gaveta = $('#gaveta');
  function menu(abrir) {
    botaoMenu.setAttribute('aria-expanded', abrir);
    botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    gaveta.classList.toggle('aberta', abrir);
    gaveta.inert = !abrir;
    if (abrir) topo.classList.remove('sumiu');
  }
  botaoMenu.addEventListener('click', () => menu(!gaveta.classList.contains('aberta')));
  $$('a', gaveta).forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  let ultimo = scrollY;
  function ajustarTopo() {
    const y = scrollY;
    topo.classList.toggle('solido', y > 40 && !gaveta.classList.contains('aberta'));
    if (Math.abs(y - ultimo) > 6) {
      topo.classList.toggle('sumiu', y > ultimo && y > 300 && !gaveta.classList.contains('aberta'));
      ultimo = y;
    }
  }

  /* ---------- carrossel ---------- */
  const capa = $('.capa-topo'), slides = $$('.slide', capa), pontos = $('.pontos'), pausa = $('.pausa');
  const DURA = 7000;
  let atual = 0, tempo = 0, parado = calmo, antes = performance.now();
  const marcas = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Destaque ' + (i + 1) + ' de ' + slides.length);
    b.addEventListener('click', () => ir(i));
    pontos.append(b);
    return b;
  });
  function ir(i) {
    const novo = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('saindo', k === atual && k !== novo);
      s.classList.toggle('ativo', k === novo);
      s.inert = k !== novo;
    });
    atual = novo;
    tempo = 0;
    marcas.forEach((m, k) => { m.setAttribute('aria-current', k === atual); m.style.removeProperty('--andou'); });
  }
  marcas[0].setAttribute('aria-current', 'true');
  pausa.classList.toggle('parado', parado);
  pausa.addEventListener('click', () => {
    parado = !parado;
    pausa.classList.toggle('parado', parado);
    pausa.setAttribute('aria-label', parado ? 'Continuar destaques' : 'Pausar destaques');
  });
  $('.seta-ant').addEventListener('click', () => ir(atual - 1));
  $('.seta-prox').addEventListener('click', () => ir(atual + 1));
  let toque = null;
  capa.addEventListener('pointerdown', e => { toque = [e.clientX, e.clientY]; });
  capa.addEventListener('pointerup', e => {
    if (!toque) return;
    const dx = e.clientX - toque[0], dy = e.clientY - toque[1];
    toque = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) ir(atual + (dx < 0 ? 1 : -1));
  });
  function relogio(agora) {
    const dt = Math.min(100, agora - antes);
    antes = agora;
    if (!parado && !document.hidden && naTela(capa)) {
      tempo += dt;
      marcas[atual].style.setProperty('--andou', (entre(tempo / DURA) * 100).toFixed(1) + '%');
      if (tempo >= DURA) ir(atual + 1);
    }
    requestAnimationFrame(relogio);
  }
  if (!calmo) { marcas[0].style.setProperty('--andou', '0%'); requestAnimationFrame(relogio); }

  /* ---------- vitrine (só dados que já estão no site) ---------- */
  const PECAS = [
    { nome: 'Carenagem', sub: 'kit completo', titulo: 'Kit carenagem completa CG', cat: 'Carenagens', img: 'carenagem', foto: .75, cor: '#0b46b8',
      ficha: [['Sob consulta', 'Valor por modelo'], ['3', 'Frente, asas e rabeta'], ['CG', 'Titan, Fan e Start']],
      texto: 'Informe o ano e a cor da sua moto.', botao: 'Pedir orçamento', msg: 'Olá! Vim pelo site e quero orçamento do kit carenagem completa.' + CG },
    { nome: 'Frente', sub: '2025/26 H4', titulo: 'Frente CG 2025/26 H4', cat: 'Carenagens', img: 'frente-cg-2025', foto: 1, cor: '#061433',
      ficha: [['R$ 399,90', 'Preço da peça'], ['H4', 'Lâmpada'], ['25/26', 'Modelo CG']],
      texto: 'Peça adaptada. Mande o ano da moto para conferirmos a instalação.', botao: 'Pedir frente', msg: 'Olá! Vim pelo site e quero a frente adaptada CG 2025/26 H4 (R$ 399,90).' + CG },
    { nome: 'Paralama', sub: '2025', titulo: 'Paralama modelo 2025', cat: 'Carenagens', img: 'paralama', cor: '#1560d0',
      ficha: [['Sob consulta', 'Preço'], ['2025', 'Modelo'], ['160', 'Start, Fan e Titan']],
      texto: 'Várias cores. Confirme o ano da sua moto.', botao: 'Pedir paralama', msg: 'Olá! Vim pelo site e quero o paralama modelo 2025. Modelo, ano e cor da minha moto:' },
    { nome: 'Aba de tanque', sub: 'Titan', titulo: 'Aba de tanque Titan', cat: 'Carenagens', img: 'aba-tanque', cor: '#0a2a6e',
      ficha: [['Sob consulta', 'Preço'], ['16–24', 'Anos'], ['Nova', 'Similar à original']],
      texto: 'Titan 160, Fan e Cargo, de 2016 a 2024.', botao: 'Pedir aba', msg: 'Olá! Vim pelo site e quero a aba de tanque. Modelo, ano e cor da minha moto:' },
    { nome: 'Lateral do farol', sub: '160', titulo: 'Lateral do farol Titan 160', cat: 'Carenagens', img: 'bananinha', cor: '#cdd8e8', clara: true,
      ficha: [['Sob consulta', 'Preço'], ['Par', 'Vendida em'], ['160', 'Titan']],
      texto: 'A cor varia por modelo e ano.', botao: 'Pedir o par', msg: 'Olá! Vim pelo site e quero o par de laterais do farol (bananinha). Modelo, ano e cor:' },
    { nome: 'Relação', sub: 'Riffel', titulo: 'Kit relação Riffel', cat: 'Transmissão', img: 'relacao-riffel', foto: 1, pequena: true, cor: '#04102e',
      ficha: [['R$ 99,90', 'A partir de'], ['3', 'Coroa, pinhão, corrente'], ['Já', 'Pronta-entrega']],
      texto: 'Resistência para o corre diário. A medida varia conforme a CG.', botao: 'Pedir kit relação', msg: 'Olá! Vim pelo site e quero o kit relação Riffel (a partir de R$ 99,90). Modelo/ano e freio (disco ou tambor):' },
    { nome: 'Pesos', sub: 'ATEC', titulo: 'Pesos de guidão ATEC', cat: 'Acessórios', img: 'pesinho', cor: '#12408f',
      ficha: [['Sob consulta', 'Preço'], ['Par', 'Vendido em'], ['Cromo', 'Acabamento']],
      texto: 'Par cromado que ajuda a reduzir a vibração.', botao: 'Pedir pesos', msg: 'Olá! Vim pelo site e quero o par de pesos de guidão ATEC. Modelo da minha moto:' },
    { nome: 'Fone', sub: 'Bluetooth', titulo: 'Fone Bluetooth para capacete', cat: 'Acessórios', img: 'fone-capacete', foto: 1.1, pequena: true, cor: '#0d1830',
      ficha: [['R$ 69,90', 'A partir de'], ['GPS', 'Para ouvir'], ['Sem fio', 'Bluetooth']],
      texto: 'Atenda ligações e ouça o GPS sem tirar a mão do guidão.', botao: 'Pedir fone', msg: 'Olá! Vim pelo site e quero o fone Bluetooth para capacete (a partir de R$ 69,90)' }
  ];
  /* a primeira coluna é o preço: texto longo fica menor */
  const vitrine = $('.vitrine'), fixa = $('.vitrine-fixa'), palco = $('.vitrine-palco'), nomes = $('.vitrine-nomes ol');
  const ficha = $('.vitrine-ficha'), fichaDl = $('dl', ficha), fichaTexto = $('.ficha-texto'), fichaZap = $('.ficha-zap'), trilha = $('.vitrine-trilha');
  const alturaPasso = .62;                       /* telas de rolagem para cada peça */
  vitrine.style.height = 'calc(' + ((PECAS.length - 1) * alturaPasso * 100) + 'svh + 100svh + 20svh)';
  if (calmo) vitrine.style.height = 'auto';

  /* no celular e no tablet estas partes viram carrossel (setas e deslizar o dedo), sem animação de rolagem */
  const cel = matchMedia('(max-width: 899px)');
  function deslizar(el, fn) {
    let x0 = null, y0 = 0;
    el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (cel.matches && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function seta(lado, rotulo, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carro-seta ' + lado;
    b.setAttribute('aria-label', rotulo);
    b.addEventListener('click', fn);
    return b;
  }

  const quadros = PECAS.map(p => {
    const d = document.createElement('div');
    d.className = 'peca' + (p.foto ? ' foto' : '') + (p.pequena ? ' pequena' : '');
    const img = new Image();
    img.src = IMG[p.img];
    img.alt = p.titulo;
    if (p.foto) img.style.setProperty('--prop', p.foto);
    d.append(img);
    palco.append(d);
    return d;
  });
  const botoes = PECAS.map((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small');
    b.type = 'button';
    b.textContent = p.nome;
    s.textContent = p.sub;
    b.append(s);
    b.addEventListener('click', () => irPeca(i));
    li.append(b);
    nomes.append(li);
    return b;
  });
  const cats = [...new Set(PECAS.map(p => p.cat))].map(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c;
    b.addEventListener('click', () => irPeca(PECAS.findIndex(p => p.cat === c)));
    trilha.append(b);
    return b;
  });
  const outra = delta => irPeca((Math.max(0, escolhida) + delta + PECAS.length) % PECAS.length);
  palco.append(seta('ant', 'Peça anterior', () => outra(-1)), seta('prox', 'Próxima peça', () => outra(1)));
  deslizar(palco, outra);
  function irPeca(i) {
    if (calmo) { mostrar(i); posicionar(i); return; }
    const inicio = vitrine.getBoundingClientRect().top + scrollY;
    scrollTo({ top: inicio + i * alturaPasso * innerHeight + 2, behavior: 'smooth' });
  }
  let escolhida = -1, contagem = 0;
  function mostrar(i) {
    if (i === escolhida) return;
    escolhida = i;
    const p = PECAS[i];
    fixa.style.setProperty('--cor', p.cor);
    fixa.classList.toggle('clara', !!p.clara);
    botoes.forEach((b, k) => b.setAttribute('aria-current', k === i));
    cats.forEach(b => b.setAttribute('aria-current', b.textContent === p.cat));
    fichaDl.textContent = '';
    const valores = p.ficha.map(([v, r], k) => {
      const g = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dd.textContent = v;
      if (v === 'Sob consulta') dd.textContent = 'Consulte';
      dt.textContent = r;
      g.append(dt, dd);
      fichaDl.append(g);
      return dd;
    });
    fichaTexto.textContent = p.texto;
    fichaZap.textContent = p.botao;
    fichaZap.href = zap(p.msg);
    ficha.classList.remove('troca');
    void ficha.offsetWidth;
    ficha.classList.add('troca');
    /* o preço sobe contando */
    const preco = p.ficha[0][0].match(/^R\$ ([\d,]+)$/);
    const vez = ++contagem;
    if (!preco || calmo) return;
    const fim = parseFloat(preco[1].replace(',', '.')), t0 = performance.now();
    const conta = agora => {
      if (vez !== contagem) return;
      const q = entre((agora - t0) / 700);
      valores[0].textContent = 'R$ ' + (fim * (1 - Math.pow(1 - q, 3))).toFixed(2).replace('.', ',');
      if (q < 1) requestAnimationFrame(conta);
    };
    requestAnimationFrame(conta);
  }
  function posicionar(pos) {
    quadros.forEach((q, k) => {
      const d = k - pos;
      q.style.visibility = Math.abs(d) < 1 ? 'visible' : 'hidden';
      q.style.transform = 'translate3d(0,' + (d * 104).toFixed(2) + '%,0) scale(' + (1 - Math.min(1, Math.abs(d)) * .18).toFixed(3) + ')';
    });
    const passo = botoes[0].offsetHeight;
    nomes.style.transform = 'translate3d(0,' + (-pos * passo).toFixed(1) + 'px,0)';
  }
  function desenharVitrine() {
    if (calmo || cel.matches || !naTela(vitrine)) return;
    const cru = entre(-vitrine.getBoundingClientRect().top / ((PECAS.length - 1) * alturaPasso * innerHeight)) * (PECAS.length - 1);
    /* cada peça descansa um pouco antes de passar para a próxima */
    const base = Math.floor(cru), pos = base + suave(entre((cru - base - .22) / .56));
    posicionar(pos);
    mostrar(Math.round(pos));
  }
  mostrar(0);
  posicionar(0);

  /* ---------- vitrine do celular: cartão com setas (o computador usa a vitrine fixa acima) ---------- */
  {
    const fixaN = $('.vn'), palcoN = $('.vn-palco'), trilhaN = $('.vn-trilha'), cartaoN = $('.vn-cartao');
    const fichaDlN = $('.vn-ficha dl'), textoN = $('.vn-texto'), zapN = $('.vn-zap'), tituloN = $('.vn-titulo');
    const quadrosN = PECAS.map(p => {
      const d = document.createElement('div');
      d.className = 'vn-peca' + (p.foto ? ' foto' : '') + (p.pequena ? ' pequena' : '');
      const img = new Image();
      img.src = IMG[p.img];
      img.alt = p.titulo;
      if (p.foto) img.style.setProperty('--prop', p.foto);
      d.append(img);
      palcoN.append(d);
      return d;
    });
    const catsN = [...new Set(PECAS.map(p => p.cat))].map(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c;
      b.addEventListener('click', () => irN(PECAS.findIndex(p => p.cat === c)));
      trilhaN.append(b);
      return b;
    });
    /* bolinhas: quantas peças há e qual está na tela */
    const pontosN = PECAS.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Peça ' + (i + 1) + ' de ' + PECAS.length + ': ' + p.nome);
      b.addEventListener('click', () => irN(i));
      $('.vn-pontos').append(b);
      return b;
    });
    const outraN = delta => irN((Math.max(0, atualN) + delta + PECAS.length) % PECAS.length);
    $('.vn-setas').append(seta('ant', 'Peça anterior', () => outraN(-1)), seta('prox', 'Próxima peça', () => outraN(1)));
    deslizar(palcoN, outraN);
    function irN(i) { mostrarN(i); posicionarN(i); }
    let atualN = -1, contagemN = 0;
    /* escreve os textos da peça e devolve os campos de valor */
    function preencherN(p) {
      tituloN.textContent = p.titulo;
      fichaDlN.textContent = '';
      const valores = p.ficha.map(([v, r]) => {
        const g = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        dd.textContent = v === 'Sob consulta' ? 'Consulte' : v;
        dt.textContent = r;
        g.append(dt, dd);
        fichaDlN.append(g);
        return dd;
      });
      textoN.textContent = p.texto;
      zapN.textContent = p.botao;
      zapN.href = zap(p.msg);
      return valores;
    }
    /* o cartão tem sempre a altura da peça que ocupa mais espaço, para nada pular ao trocar */
    const medidos = [tituloN, $('.vn-ficha'), textoN];
    function igualarN() {
      if (!cel.matches) return;
      medidos.forEach(el => { el.style.minHeight = ''; });
      const maior = medidos.map(() => 0);
      PECAS.forEach(p => {
        preencherN(p);
        medidos.forEach((el, k) => { maior[k] = Math.max(maior[k], el.getBoundingClientRect().height); });
      });
      medidos.forEach((el, k) => { el.style.minHeight = maior[k].toFixed(2) + 'px'; });
      preencherN(PECAS[Math.max(0, atualN)]);
    }
    function mostrarN(i) {
      if (i === atualN) return;
      atualN = i;
      const p = PECAS[i];
      fixaN.style.setProperty('--cor', p.cor);
      fixaN.classList.toggle('clara', !!p.clara);
      catsN.forEach(b => b.setAttribute('aria-current', b.textContent === p.cat));
      pontosN.forEach((b, k) => b.setAttribute('aria-current', k === i));
      const valores = preencherN(p);
      cartaoN.classList.remove('troca');
      void cartaoN.offsetWidth;
      cartaoN.classList.add('troca');
      /* o preço sobe contando */
      const preco = p.ficha[0][0].match(/^R\$ ([\d,]+)$/);
      const vez = ++contagemN;
      if (!preco || calmo) return;
      const fim = parseFloat(preco[1].replace(',', '.')), t0 = performance.now();
      const conta = agora => {
        if (vez !== contagemN) return;
        const q = entre((agora - t0) / 700);
        valores[0].textContent = 'R$ ' + (fim * (1 - Math.pow(1 - q, 3))).toFixed(2).replace('.', ',');
        if (q < 1) requestAnimationFrame(conta);
      };
      requestAnimationFrame(conta);
    }
    function posicionarN(pos) {
      quadrosN.forEach((q, k) => {
        const d = k - pos;
        q.style.visibility = Math.abs(d) < 2 ? 'visible' : 'hidden';
        q.style.opacity = d === 0 ? 1 : 0;
        q.style.transform = 'translate3d(' + (d * 40) + '%,0,0) scale(' + (d === 0 ? 1 : .85) + ')';
      });
    }
    mostrarN(0);
    posicionarN(0);
    igualarN();
    if (document.fonts) document.fonts.ready.then(igualarN);
    addEventListener('resize', igualarN);
  }

  /* lista completa, para quem quer ver tudo de uma vez */
  const lista = $('#lista-ofertas'), verListas = $$('.ver-lista');
  PECAS.forEach(p => {
    const a = document.createElement('article');
    a.innerHTML = '<div class="quadro"><img alt=""></div><div class="corpo"><h3></h3><p class="preco"></p><a class="btn-zap" target="_blank" rel="noopener"></a></div>';
    const img = $('img', a);
    img.src = IMG[p.img];
    img.alt = p.titulo;
    $('h3', a).textContent = p.titulo;
    $('.preco', a).textContent = p.ficha[0][1] === 'A partir de' ? 'A partir de ' + p.ficha[0][0] : p.ficha[0][0];
    const l = $('.btn-zap', a);
    l.textContent = p.botao;
    l.href = zap(p.msg);
    lista.append(a);
  });
  verListas.forEach(botao => botao.addEventListener('click', () => {
    lista.hidden = !lista.hidden;
    verListas.forEach(b => { b.setAttribute('aria-expanded', !lista.hidden); b.textContent = lista.hidden ? 'Ver todas em lista' : 'Fechar a lista'; });
    if (!lista.hidden) lista.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
  }));

  /* ---------- foto que cresce, peça no centro, chamada final ---------- */
  const cresce = $('.cresce'), giro = $('.giro'), motivos = $$('.giro-motivos li'), final = $('.final-quadro');
  function desenharCresce() {
    if (!naTela(cresce)) return;
    const p = percorrido(cresce);
    cresce.style.setProperty('--r', (1 - suave(entre(p / .62))).toFixed(4));
    cresce.style.setProperty('--t', suave(entre((p - .42) / .3)).toFixed(4));
  }
  /* motivos da CG 160 no celular: um de cada vez, com setas */
  let motivoAtual = 0;
  const nav = document.createElement('div'), contagemMotivo = document.createElement('span');
  nav.className = 'giro-nav';
  /* cada título é separado em letras, que sobem em sequência quando o motivo aparece (só o que está na tela anima) */
  if (!calmo && cel.matches) motivos.forEach(li => {
    const forte = $('strong', li), texto = forte.textContent;
    let i = 0;
    forte.setAttribute('aria-label', texto);
    forte.textContent = '';
    texto.split(' ').forEach((palavra, w, todas) => {
      const pal = document.createElement('i');
      pal.className = 'pal';
      pal.setAttribute('aria-hidden', 'true');
      [...palavra].forEach(ch => {
        const l = document.createElement('i');
        l.className = 'letra';
        l.style.setProperty('--i', i++);
        l.textContent = ch;
        pal.append(l);
      });
      forte.append(pal, w < todas.length - 1 ? ' ' : '');
    });
  });
  function motivo(i) {
    motivoAtual = (i + motivos.length) % motivos.length;
    motivos.forEach((li, k) => li.classList.toggle('ativo', k === motivoAtual));
    contagemMotivo.textContent = (motivoAtual + 1) + ' / ' + motivos.length;
  }
  nav.append(seta('ant', 'Motivo anterior', () => motivo(motivoAtual - 1)), contagemMotivo, seta('prox', 'Próximo motivo', () => motivo(motivoAtual + 1)));
  $('.giro-fixo').append(nav);
  deslizar($('.giro-motivos'), d => motivo(motivoAtual + d));
  motivo(0);
  function desenharGiro() {
    if (cel.matches || !naTela(giro)) return;
    const p = percorrido(giro), n = motivos.length, cru = entre(p * 1.06 - .02) * (n - 1);
    /* cada motivo descansa um pouco no lugar antes de dar a vez ao próximo */
    const base = Math.floor(cru), pos = base + suave(entre((cru - base - .22) / .56));
    giro.style.setProperty('--p', p.toFixed(4));
    giro.style.setProperty('--vira', suave(entre((p - .46) / .08)).toFixed(4));
    const largo = innerWidth >= 900, alcance = innerHeight * (largo ? .78 : .2);
    motivos.forEach((li, i) => {
      const d = i - pos;
      /* no computador um sai enquanto o outro entra do lado oposto; no celular, um de cada vez */
      const o = largo ? entre(1.35 - Math.abs(d) * 1.15) : entre(1.5 - Math.abs(d) * 2.2);
      li.style.opacity = o.toFixed(3);
      li.style.transform = 'translate3d(0,calc(' + (d * alcance).toFixed(1) + 'px - ' + (largo ? 50 : 0) + '%),0)';
    });
  }
  function desenharFinal() {
    if (!naTela(final)) return;
    const r = final.getBoundingClientRect();
    final.style.setProperty('--r', (1 - suave(entre((innerHeight - r.top) / (innerHeight * .8)))).toFixed(4));
  }

  let agendado = false;
  function desenhar() {
    agendado = false;
    ajustarTopo();
    desenharVitrine();
    if (!calmo) { desenharCresce(); desenharGiro(); desenharFinal(); }
  }
  const pedir = () => { if (!agendado) { agendado = true; requestAnimationFrame(desenhar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { posicionar(Math.max(0, escolhida)); pedir(); });
  addEventListener('load', pedir);
  desenhar();

  /* ---------- categorias ---------- */
  const balcao = $('.balcao'), opcoes = $$('.balcao-nomes button'), vistas = $$('.vista');
  let cat = 0, mexeu = calmo;
  function categoria(i) {
    cat = i;
    opcoes.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    vistas.forEach((v, k) => { v.classList.toggle('ativa', k === i); v.inert = k !== i; });
  }
  opcoes.forEach((b, i) => {
    ['click', 'focus', 'pointerenter'].forEach(ev => b.addEventListener(ev, () => { mexeu = true; categoria(i); }));
  });
  balcao.addEventListener('pointerdown', () => { mexeu = true; });
  /* passeia pelas categorias até a pessoa escolher uma */
  setInterval(() => { if (!mexeu && !document.hidden && naTela(balcao)) categoria((cat + 1) % opcoes.length); }, 3200);
})();
