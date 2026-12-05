/* Entrada da logo do topo: as letras chegam, a tinta se espalha de trás delas com respingos
   e depois escorre (as gotas ficam em app.js). Desenha num <canvas> só durante a abertura.
   Se algo falhar, a logo aparece normalmente. */
(function () {
  const caixa = document.querySelector('.logo-explode');
  if (!caixa || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* app.js lê daqui o relógio da entrada, para as gotas escorrerem na hora certa */
  const estado = window.entradaLogo = { inicio: null, cancelada: false };
  const desistir = () => {
    estado.cancelada = true;
    caixa.classList.remove('animando');
    caixa.classList.add('pronta');
  };

  const tela = caixa.querySelector('.logo-tinta');
  const letras = caixa.querySelector('.logo-letras');
  const ctx = tela && tela.getContext('2d');
  if (!ctx || !letras || scrollY > 200) return desistir();

  const tinta = new Image();
  tinta.src = 'assets/logo-hero-tinta.webp';
  const limite = new Promise((_, falhou) => setTimeout(falhou, 1800));
  Promise.race([Promise.all([tinta.decode(), letras.decode()]), limite])
    /* depois de 2,8s o CSS já mostrou a logo parada: melhor não recomeçar */
    .then(() => performance.now() < 2800 ? requestAnimationFrame(comecar) : desistir())
    .catch(desistir);

  /* números "sorteados" sempre iguais, para a abertura ser a mesma em toda visita */
  let semente = 7;
  const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const entre = v => Math.min(1, Math.max(0, v));
  /* começa rápido e freia aos poucos, como líquido no ar */
  const freia = x => (1 - Math.pow(2, -8 * entre(x))) / (1 - 1 / 256);

  /* bolinha de bordas macias, desenhada uma vez e reaproveitada */
  function pincel(paradas) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const p = c.getContext('2d');
    const g = p.createRadialGradient(32, 32, 0, 32, 32, 32);
    paradas.forEach(([pos, cor]) => g.addColorStop(pos, cor));
    p.fillStyle = g;
    p.fillRect(0, 0, 64, 64);
    return c;
  }

  function comecar(t0) {
    caixa.classList.add('animando');
    const dpr = Math.min(devicePixelRatio || 1, 1.5);   /* limite para não pesar no celular */
    const W = tela.width = Math.round(tela.clientWidth * dpr);
    const H = tela.height = Math.round(tela.clientHeight * dpr);
    /* o canvas é 40% maior que a logo, para os respingos terem para onde voar */
    const lw = W / 1.4, lh = H / 1.4, lx = (W - lw) / 2, ly = (H - lh) / 2;
    const cx = lx + lw * .5, cy = ly + lh * .49;

    const mancha = pincel([[0, '#000'], [.55, '#000'], [1, 'rgba(0,0,0,0)']]);
    /* dois tons, como a tinta da logo: a maioria escura, algumas claras */
    const clara = pincel([[0, '#9fd2fb'], [.45, '#2f86e0'], [.8, 'rgba(24,96,184,.8)'], [1, 'rgba(12,54,115,0)']]);
    const escura = pincel([[0, '#2a74c8'], [.55, '#14509c'], [.85, 'rgba(12,54,115,.85)'], [1, 'rgba(10,29,60,0)']]);
    const brilho = pincel([[0, 'rgba(78,174,243,.5)'], [.5, 'rgba(21,102,255,.2)'], [1, 'rgba(21,102,255,0)']]);

    /* manchas que abrem a tinta com borda irregular */
    const manchas = Array.from({ length: 26 }, (_, i) => {
      const a = (i + sorteio() * .8) / 26 * Math.PI * 2, longe = .7 + .5 * sorteio();
      return { x: Math.cos(a) * lw * .4 * longe, y: Math.sin(a) * lh * .38 * longe,
               r: lw * (.08 + .1 * sorteio()), atraso: .42 + .2 * sorteio(), dura: .8 + .8 * sorteio() };
    });

    /* respingos soltos: os grandes são raros */
    const respingos = Array.from({ length: caixa.clientWidth < 360 ? 56 : 90 }, () => {
      const a = sorteio() * Math.PI * 2;
      return { cos: Math.cos(a), sen: Math.sin(a) * .68,
               de: lw * (.2 + .12 * sorteio()), ate: lw * (.1 + .3 * sorteio()),
               tam: lw * (.0022 + .0105 * Math.pow(sorteio(), 3)),
               cor: sorteio() < .65 ? escura : clara,
               atraso: .42 + .16 * sorteio(), vida: .8 + .9 * sorteio() };
    });

    function quadro(agora) {
      const t = (agora - t0) / 1000;
      if (t >= 2.85) {                       /* terminou: fica só a logo original */
        caixa.classList.remove('animando');
        caixa.classList.add('pronta');
        tela.width = tela.height = 0;
        return;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);

      if (t > .42) {
        /* 1. área já alcançada pela tinta */
        const miolo = lw * .34 * freia((t - .42) / 1.1);
        ctx.drawImage(mancha, cx - miolo, cy - miolo * .7, miolo * 2, miolo * 1.4);
        manchas.forEach(m => {
          const p = freia((t - m.atraso) / m.dura);
          if (!p) return;
          const r = m.r * p;
          ctx.drawImage(mancha, cx + m.x * (.25 + .75 * p) - r, cy + m.y * (.25 + .75 * p) - r, r * 2, r * 2);
        });
        ctx.globalAlpha = entre((t - 1.25) / .7);     /* no fim, a tinta cobre tudo */
        ctx.fillRect(0, 0, W, H);

        /* 2. a imagem da tinta aparece só nessa área, empurrada de dentro para fora */
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-in';
        const s = .84 + .16 * freia((t - .42) / 1.5);
        ctx.drawImage(tinta, cx - (cx - lx) * s, cy - (cy - ly) * s, lw * s, lh * s);

        /* 3. brilho azul por trás */
        ctx.globalCompositeOperation = 'destination-over';
        const b = entre((t - .42) / 1.5), raio = lw * (.25 + .45 * freia(b));
        ctx.globalAlpha = Math.sin(Math.PI * Math.sqrt(b)) * .8;
        ctx.drawImage(brilho, cx - raio, cy - raio * .75, raio * 2, raio * 1.5);

        /* 4. respingos: esticados enquanto rápidos, redondos quando param, caindo um pouco */
        ctx.globalCompositeOperation = 'source-over';
        respingos.forEach(d => {
          const x = (t - d.atraso) / d.vida;
          if (x <= 0 || x >= 1) return;
          const dist = d.de + d.ate * freia(x), estica = 1 + 2.4 * Math.pow(2, -7 * x);
          const ang = Math.atan2(d.sen, d.cos), c = Math.cos(ang), n = Math.sin(ang);
          ctx.globalAlpha = x < .55 ? 1 : (1 - x) / .45;
          ctx.setTransform(c, n, -n, c, cx + d.cos * dist, cy + d.sen * dist + lw * .045 * x * x);
          ctx.drawImage(d.cor, -d.tam * estica, -d.tam, d.tam * 2 * estica, d.tam * 2);
        });
      }
      requestAnimationFrame(quadro);
    }

    estado.inicio = t0;
    requestAnimationFrame(quadro);
  }
})();
