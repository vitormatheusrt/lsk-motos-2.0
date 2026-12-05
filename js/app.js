/* ===== CONFIGURE AQUI =====
   Preencha apenas com informações confirmadas pela loja.
   Com corteMotoboy vazio, a barra mostra só a mensagem neutra. */
const LOJA = {
  abre: '08:00',
  corteMotoboy: '',          // ex.: '16:00' = último horário de pedido para sair no dia
  diasDeEntrega: []          // 0=domingo ... 6=sábado. ex.: [1,2,3,4,5,6]
};

/* Fotos de motos de clientes, com autorização. ex.: ['assets/cliente-1.jpg'] */
const FOTOS_CLIENTES = [];

/* Somente depoimentos reais, com autorização do cliente.
   ex.: { texto: '...', nome: '...', perfil: 'Motoboy, Colombo' } */
const DEPOIMENTOS = [];

function atualizarBarra() {
  if (!LOJA.corteMotoboy || !LOJA.diasDeEntrega.length) return;
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map(p => [p.type, p.value])
  );
  const dia = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(partes.weekday);
  const agora = Number(partes.hour) * 60 + Number(partes.minute);
  const min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const el = document.getElementById('barra-texto');
  if (!el) return;                       /* versão sem a faixa do topo */

  if (!LOJA.diasDeEntrega.includes(dia)) {
    el.textContent = 'Hoje não há saída de motoboy. Chame no WhatsApp e reserve sua peça.';
  } else if (agora >= min(LOJA.corteMotoboy)) {
    el.textContent = 'Pedidos para sair hoje encerrados. Reserve sua peça para a próxima saída.';
  } else if (agora < min(LOJA.abre)) {
    el.textContent = `Abrimos às ${LOJA.abre}. Mande seu pedido e saia na frente hoje.`;
  } else {
    const falta = min(LOJA.corteMotoboy) - agora;
    const h = Math.floor(falta / 60), m = falta % 60;
    el.textContent = `Faltam ${h ? h + 'h ' : ''}${m}min para pedir e sair no motoboy de hoje (até ${LOJA.corteMotoboy}).`;
  }
}
atualizarBarra();
setInterval(atualizarBarra, 60000);

/* Linha do tempo: o traço cresce com a rolagem e cada passo acende quando ela chega */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   /* fica tudo aceso */
  const passos = document.getElementById('passos');
  if (!passos) return;
  const trilho = passos.querySelector('.trilho');
  const cheio = passos.querySelector('.cheio');
  const marcos = [...passos.querySelectorAll('.marco')];
  const centro = m => { const r = m.querySelector('.bola').getBoundingClientRect(); return r.top + r.height / 2; };
  let agendado = false;

  function desenhar() {
    agendado = false;
    const inicio = centro(marcos[0]);
    const tamanho = centro(marcos[marcos.length - 1]) - inicio;
    const linha = innerHeight * 0.65;        /* ponto da tela onde a linha "chega" */
    const p = Math.min(1, Math.max(0, (linha - inicio) / tamanho));
    trilho.style.height = tamanho + 'px';
    trilho.style.bottom = 'auto';
    cheio.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`;
    marcos.forEach(m => m.classList.toggle('aceso', centro(m) <= linha + 1));
  }
  const pedir = () => { if (!agendado) { agendado = true; requestAnimationFrame(desenhar); } };
  passos.classList.add('anima');
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  addEventListener('load', pedir);
  desenhar();
})();

if (FOTOS_CLIENTES.length) {
  const alvo = document.getElementById('fotos');
  FOTOS_CLIENTES.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Honda CG de cliente da LSK Motos';
    img.loading = 'lazy';
    img.className = 'aspect-[4/5] w-full rounded-2xl object-cover';
    alvo.append(img);
  });
  alvo.classList.replace('hidden', 'grid');
}

if (DEPOIMENTOS.length) {
  const alvo = document.getElementById('depoimentos');
  DEPOIMENTOS.forEach(d => {
    const bloco = document.createElement('blockquote');
    bloco.className = 'rounded-2xl border border-linha bg-fundo p-5';
    const texto = document.createElement('p');
    texto.textContent = '“' + d.texto + '”';
    const autor = document.createElement('footer');
    autor.className = 'mt-3 text-sm text-nevoa';
    autor.textContent = d.nome + ', ' + d.perfil;
    bloco.append(texto, autor);
    alvo.append(bloco);
  });
  alvo.classList.replace('hidden', 'grid');
}

const filtros = document.querySelectorAll('#ofertas-filtros .filtro-btn');
const cardsOferta = [...document.querySelectorAll('#ofertas-grid article[data-cat]')];
const contagemOfertas = document.getElementById('ofertas-contagem');
const btnMaisOfertas = document.getElementById('ofertas-mais');
if (filtros.length && cardsOferta.length) {
  let catAtual = 'todos';
  let mostrarTodos = false;
  const LIMITE_INICIAL = 4;

  const renderOfertas = (limparSurge) => {
    const filtrados = cardsOferta.filter(c => catAtual === 'todos' || c.dataset.cat === catAtual);
    const limite = mostrarTodos ? filtrados.length : LIMITE_INICIAL;
    let visiveis = 0;

    cardsOferta.forEach(card => card.classList.add('hidden'));
    filtrados.slice(0, limite).forEach(card => {
      card.classList.remove('hidden');
      if (limparSurge) card.classList.remove('surge', 'entrou');
      visiveis++;
    });

    if (contagemOfertas) {
      contagemOfertas.textContent = filtrados.length > visiveis
        ? `Mostrando ${visiveis} de ${filtrados.length} itens`
        : (visiveis === 1 ? 'Mostrando 1 item' : `Mostrando ${visiveis} itens`);
    }

    if (btnMaisOfertas) {
      const faltam = filtrados.length - LIMITE_INICIAL;
      btnMaisOfertas.classList.toggle('hidden', faltam <= 0);
      btnMaisOfertas.setAttribute('aria-expanded', String(mostrarTodos));
      btnMaisOfertas.textContent = mostrarTodos
        ? 'Mostrar menos'
        : (faltam === 1 ? 'Ver mais 1 produto' : `Ver mais ${faltam} produtos`);
    }
  };

  filtros.forEach(btn => {
    btn.addEventListener('click', () => {
      catAtual = btn.dataset.filtro;
      mostrarTodos = false;
      filtros.forEach(b => {
        const ativo = b === btn;
        b.setAttribute('aria-pressed', String(ativo));
        b.classList.toggle('border-azul', ativo);
        b.classList.toggle('bg-azul', ativo);
        b.classList.toggle('text-black', ativo);
        b.classList.toggle('border-white/15', !ativo);
        b.classList.toggle('bg-placa/80', !ativo);
        b.classList.toggle('text-gelo', !ativo);
      });
      renderOfertas(true);
    });
  });

  if (btnMaisOfertas) {
    btnMaisOfertas.addEventListener('click', () => {
      mostrarTodos = !mostrarTodos;
      renderOfertas(true);
    });
  }

  renderOfertas(false);
}

const menuBtn = document.getElementById('menu-btn');
const menuMobile = document.getElementById('menu-mobile');
if (menuBtn && menuMobile) {
  const toggleMenu = (abrir) => {
    const aberto = typeof abrir === 'boolean' ? abrir : menuMobile.classList.contains('hidden');
    menuMobile.classList.toggle('hidden', !aberto);
    menuMobile.classList.toggle('flex', aberto);
    menuBtn.setAttribute('aria-expanded', String(aberto));
  };
  menuBtn.addEventListener('click', () => toggleMenu());
  menuMobile.querySelectorAll('a').forEach(link => link.addEventListener('click', () => toggleMenu(false)));
}

const ctaModelo = document.getElementById('cta-modelo');
const ctaPeca = document.getElementById('cta-peca');
const ctaZap = document.getElementById('cta-zap');
if (ctaModelo && ctaPeca && ctaZap) {
  const atualizarCtaZap = () => {
    const msg = `Olá! Vim pelo site e quero consultar estoque para hoje.\nModelo: ${ctaModelo.value}\nPeça: ${ctaPeca.value}\nAno, cor e freio (disco ou tambor):`;
    ctaZap.href = `https://wa.me/554195472199?text=${encodeURIComponent(msg)}`;
  };
  ctaModelo.addEventListener('change', atualizarCtaZap);
  ctaPeca.addEventListener('change', atualizarCtaZap);
  atualizarCtaZap();
}

/* Gotas da logo: descer a página faz a tinta escorrer e pingar. Ao subir, nada volta para trás */
(function () {
  const svg = document.getElementById('gotas-logo');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  /* x, y do começo, comprimento e largura de cada gota, nas medidas da logo */
  const dados = [[105,905,175,13],[190,900,90,8],[300,885,150,11],[352,880,95,7],[455,860,215,10],[540,865,120,8],[640,870,265,15],[700,872,135,7],[805,862,185,11],[900,860,100,8],[1000,900,115,9],[1062,905,255,13],[1140,885,130,8],[60,640,120,7],[1250,610,105,7]];
  const gotas = dados.map(([x, y, c, w], i) => {
    const fio = document.createElementNS(NS, 'path');
    fio.setAttribute('fill', 'url(#tinta-logo)');
    const pingo = document.createElementNS(NS, 'ellipse');
    pingo.setAttribute('fill', 'url(#pingo-logo)');
    pingo.setAttribute('cx', x);
    pingo.setAttribute('opacity', 0);
    const halo = document.createElementNS(NS, 'ellipse');
    halo.setAttribute('fill', 'url(#halo-pingo)');
    halo.setAttribute('cx', x);
    halo.setAttribute('opacity', 0);
    svg.append(halo, fio, pingo);
    /* cada gota tem o seu ritmo, para não pingarem todas juntas (frações da altura da logo) */
    return { x, y, c, w, fio, pingo, halo, ciclo: .5 + (i * .137) % .42, atraso: (i * .089) % .3 };
  });
  function fio(g, comp, w = g.w) {
    const { x, y } = g, f = y + comp, r = v => Math.round(v * 10) / 10;
    const a = Math.min(18, comp * .3), b = Math.min(40, comp * .5);
    g.fio.setAttribute('d', `M${r(x - w)},${y} C${r(x - w * .25)},${r(y + a)} ${r(x - w * .22)},${r(f - b)} ${r(x - w * .42)},${r(f)} a${r(w * .45)},${r(w * .55)} 0 1 0 ${r(w * .84)},0 C${r(x + w * .22)},${r(f - b)} ${r(x + w * .25)},${r(y + a)} ${r(x + w)},${y} Z`);
  }
  gotas.forEach(g => fio(g, g.c));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ultimoY = Math.max(0, scrollY);

  /* Na abertura da página (ver entrada-logo.js) a tinta escorre do zero, cada gota no seu ritmo */
  const entrada = window.entradaLogo;
  let entrando = !!entrada && !entrada.cancelada;
  if (entrando) {
    const pingam = [2, 6, 11];               /* estas soltam uma gota quando terminam de descer */
    gotas.forEach(g => g.fio.setAttribute('opacity', 0));
    const escorre = agora => {
      const t = entrada.inicio === null ? 0 : (agora - entrada.inicio) / 1000;
      let falta = entrada.inicio === null;
      if (entrada.cancelada) falta = false;
      gotas.forEach((g, i) => {
        const dura = 1 + g.c / 260;
        const p = entrada.cancelada ? 1 : Math.min(1, Math.max(0, (t - 1.35 - g.atraso * 2.2) / dura));
        const desce = 1 - Math.pow(1 - p, 3);  /* líquido grosso: sai e vai parando */
        g.fio.setAttribute('opacity', Math.min(1, p * 5));
        fio(g, g.c * desce, g.w * (.45 + .55 * desce));
        if (p < 1) falta = true;
        if (!pingam.includes(i) || entrada.cancelada) return;
        const q = (t - 1.35 - g.atraso * 2.2 - dura * .7) / .9;
        const visivel = q > 0 && q < 1;
        if (q < 1) falta = true;
        [[g.pingo, 1, 1.25], [g.halo, 2.6, 2.7]].forEach(([el, lx, ly]) => {
          el.setAttribute('opacity', visivel ? Math.min(1, q * 6, (1 - q) * 2).toFixed(2) : 0);
          if (!visivel) return;
          el.setAttribute('rx', (g.w * .7 * lx).toFixed(1));
          el.setAttribute('ry', (g.w * .7 * ly * (1 + .4 * q)).toFixed(1));
          el.setAttribute('cy', (g.y + g.c * desce + 260 * q * q).toFixed(1));
        });
      });
      if (falta) return requestAnimationFrame(escorre);
      entrando = false;
      gotas.forEach(g => { fio(g, g.c); g.fio.setAttribute('opacity', 1); });
      ultimoY = Math.max(0, scrollY);
    };
    requestAnimationFrame(escorre);
  }

  /* Depois da abertura. A rolagem para baixo só "puxa" a tinta; quem move é o relógio, que só anda
     para a frente: o que se soltou termina de cair, e o fio balança até assentar. */
  gotas.forEach((g, i) => Object.assign(g, {
    p: 0,                      /* quanto o fio já esticou (0 a 1) */
    pede: 0,                   /* esticada que a rolagem pediu e ainda falta acontecer */
    espera: g.atraso,          /* para não começarem todas juntas */
    ritmo: 1.1 + (i * .41) % 1,
    recuo: 0, vel: 0,          /* balanço do fio depois que a gota se solta */
    queda: -1, de: 0, raio: 0  /* gota solta: segundos caindo, altura de saída e tamanho */
  }));
  /* o fio para antes do título; só o pingo solto passa por cima do texto */
  const maximo = g => Math.max(g.c, Math.min(g.c * 1.9, 1215 - g.y));
  let rodando = false, antes = 0, naTela = true, escala = 1, juntas = 6;

  function mostraPingo(g, opacidade, cy, estica) {
    [[g.pingo, 1, 1], [g.halo, 2.6, 1.8]].forEach(([el, lx, ly]) => {
      el.setAttribute('opacity', opacidade.toFixed(2));
      if (!opacidade) return;
      el.setAttribute('rx', (g.raio * lx).toFixed(1));
      el.setAttribute('ry', (g.raio * 1.2 * estica * ly).toFixed(1));
      el.setAttribute('cy', cy.toFixed(1));
    });
  }

  function quadro(agora) {
    const dt = Math.min(.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    let continua = false;
    let caindo = gotas.filter(g => g.queda >= 0).length;
    gotas.forEach(g => {
      if (!g.p && !g.pede && !g.recuo && g.queda < 0) return;     /* parada: não redesenha */
      const folga = maximo(g) - g.c;
      /* gota já pesada cai sozinha, mesmo que a rolagem pare */
      if (g.p > .65 && g.queda < 0) g.pede = Math.max(g.pede, 1 - g.p);
      const passo = Math.min(g.pede, dt * g.ritmo, 1 - g.p);
      g.p += passo;
      g.pede -= passo;
      if (g.p > .999 && g.queda < 0) {                            /* fio cheio */
        if (caindo < juntas) {                                    /* solta a gota (poucas por vez) */
          caindo++;
          g.queda = 0;
          g.raio = Math.max(g.w * .8, 3.4 / escala);
          g.de = g.y + maximo(g) + g.raio * .5;
          g.recuo = folga * .85;
        } else {                                                  /* sem vaga: só encolhe, sem fila */
          g.recuo = folga;
          g.pede = 0;
        }
        g.vel = 0;
        g.p = 0;
      }
      if (g.recuo || g.vel) {                                     /* mola: encolhe e balança */
        g.vel += (-130 * g.recuo - 10 * g.vel) * dt;
        g.recuo += g.vel * dt;
        if (Math.abs(g.recuo) < .5 && Math.abs(g.vel) < 5) g.recuo = g.vel = 0;
      }
      fio(g, g.c + folga * g.p * g.p + g.recuo);
      if (g.queda >= 0) {                                         /* gravidade */
        g.queda += dt;
        const q = g.queda;
        if (q >= .95) {
          g.queda = -1;
          mostraPingo(g, 0);
        } else {
          mostraPingo(g, Math.min(1, (.95 - q) / .45), g.de + 60 * q + 900 * q * q, 1 + .7 * q);
        }
      }
      if (g.pede > .001 || g.recuo || g.vel || g.queda >= 0 || g.p > .65) continua = true;
      else g.pede = 0;
    });
    rodando = continua;
    if (continua) requestAnimationFrame(quadro);
  }

  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), desceu = y - ultimoY;
    ultimoY = y;
    if (entrando || !naTela || desceu <= 0) return;
    const caixa = svg.getBoundingClientRect();
    escala = caixa.width / 1700;
    juntas = caixa.width < 360 ? 3 : 6;   /* menos no celular, para não cobrir o título */
    gotas.forEach(g => {
      let d = desceu / caixa.height;
      const usa = Math.min(g.espera, d);
      g.espera -= usa;
      g.pede = Math.min(1.2, g.pede + (d - usa) / g.ciclo);
    });
    if (!rodando) {
      rodando = true;
      antes = performance.now();
      requestAnimationFrame(quadro);
    }
  }, { passive: true });

  /* com a logo fora da tela, tudo descansa: quando a pessoa volta, ela está calma */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      naTela = e.isIntersecting;
      if (naTela || entrando) return;
      gotas.forEach(g => {
        g.p = g.pede = g.recuo = g.vel = 0;
        g.queda = -1;
        g.espera = g.atraso;
        fio(g, g.c);
        g.pingo.setAttribute('opacity', 0);
        g.halo.setAttribute('opacity', 0);
      });
    }, { rootMargin: '300px 0px' }).observe(svg);
  }
})();

/* Fluidez: rolagem com inércia, blocos que surgem e leve profundidade no topo */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* 1. Rolagem com inércia (no celular continua a rolagem natural do aparelho) */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    const quadro = t => { lenis.raf(t); requestAnimationFrame(quadro); };
    requestAnimationFrame(quadro);

    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const alvo = document.getElementById(id);
      if (!alvo) return;
      e.preventDefault();
      const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
      const destino = id === 'topo' ? 0 : alvo.getBoundingClientRect().top + scrollY - margem;
      lenis.scrollTo(destino, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) });
      history.pushState(null, '', '#' + id);
    }));
  }

  /* 2. Blocos surgem em sequência quando chegam na tela */
  if ('IntersectionObserver' in window) {
    const todos = [...document.querySelectorAll([
      'main > section.aurora > div > div:first-child > *',
      'main > section.aurora > div > div:last-child',
      'main h2', 'main h2 + p', 'main article', '#categorias > div > a',
      'main > section > div.aurora', '#como-comprar details',
      'main > section:last-of-type > div'
    ].join(','))];
    /* a logo do topo tem a própria entrada (explosão, em estilo.css) */
    const blocos = todos.filter(el => !el.classList.contains('logo-explode') && !todos.some(outro => outro !== el && outro.contains(el)));
    const surgir = (entradas, olho) => {
      entradas.filter(e => e.isIntersecting || e.boundingClientRect.top < 0).forEach((e, i) => {
        const el = e.target;
        const atraso = Math.min(i, 5) * 95;
        el.style.setProperty('--atraso', atraso + 'ms');
        el.classList.add('entrou');
        olho.unobserve(el);
        /* ao terminar, o bloco volta ao normal para não atrapalhar os efeitos de passar o mouse */
        setTimeout(() => { el.classList.remove('surge', 'entrou'); el.style.removeProperty('--atraso'); }, atraso + 1250);
      });
    };
    const olho = new IntersectionObserver(surgir, { rootMargin: '0px 0px -8% 0px' });
    /* a primeira tela cabe inteira: o que está nela aparece mesmo encostado na borda de baixo */
    const olhoTopo = new IntersectionObserver(surgir);
    blocos.forEach(el => { el.classList.add('surge'); (el.closest('.heroi') ? olhoTopo : olho).observe(el); });
  }

  /* 3. No computador, as fotos do topo se movem em velocidades diferentes */
  const fotos = document.querySelectorAll('main > section.aurora > div > div:last-child > div:not([aria-hidden])');
  const telaGrande = matchMedia('(min-width: 1024px)');
  let agendado = false;
  function profundidade() {
    agendado = false;
    const y = telaGrande.matches ? Math.min(scrollY, 900) : 0;
    fotos.forEach((foto, i) => { foto.style.translate = `0 ${y * (i ? -0.09 : 0.07)}px`; });
  }
  addEventListener('scroll', () => { if (!agendado) { agendado = true; requestAnimationFrame(profundidade); } }, { passive: true });
})();
