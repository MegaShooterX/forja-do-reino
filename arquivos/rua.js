// A rua da vila: a gente do jogo passa andando na frente das casas. Tocar em alguém faz a pessoa parar e responder, com
// as falas do próprio jogo. A folha de figuras (gente.webp) sai de ferramentas/figuras.js: uma linha por pessoa, seis quadros.
(() => {
  const rua = document.querySelector('.rua');
  if (!rua) return;
  const tela = rua.querySelector('canvas'), c = tela.getContext('2d'), GENTE = JSON.parse(rua.querySelector('script').textContent);
  const L = 120, A = 150, QUADROS = 6, PASSO = 26;                    // a medida de um quadro na folha; px andados num passo inteiro
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imagem = nome => { const i = new Image(); i.src = 'arquivos/figuras/' + nome + '.webp'; return i; };
  const folha = imagem('gente'), // cada construção com a altura dela na rua
    casas = [['moinho', 92], ['casa', 86], ['taverna', 98], ['mercado', 72], ['forja', 84], ['sobrado', 112], ['capela', 98], ['torre', 104]].map(([n, h]) => [imagem('peca-' + n), h]);
  let largura = 0, altura = 0, dpr = 1, povo = [], antes = 0, ligado = false, proximaFala = 2500;

  function mede() {
    dpr = Math.min(2, devicePixelRatio || 1); largura = rua.clientWidth; altura = rua.clientHeight;
    tela.width = largura * dpr; tela.height = altura * dpr;
    const quantos = Math.max(4, Math.min(8, Math.round(largura / 150)));
    if (povo.length !== quantos) {
      // sempre um cobrador e um bandido entre os que passam; o resto, na ordem
      const ordem = [0, 6, 3, 7, 2, 5, 1, 4].slice(0, quantos);
      povo.forEach(p => p.balao && p.balao.remove());
      povo = ordem.map((linha, k) => ({ linha, x: (k + 0.4) * largura / quantos, lado: k % 2 ? -1 : 1, ritmo: 20 + (k * 37) % 17, faixa: k % 3, parado: 0, corre: 0, fala: 0, balao: null }));
    }
  }
  const chao = p => altura - 40 + p.faixa * 11;
  function diz(p) {
    const falas = GENTE[p.linha][2], b = p.balao || rua.appendChild(document.createElement('span'));
    b.className = 'balao'; b.textContent = falas[p.fala++ % falas.length];
    p.balao = b; p.parado = 2.8; p.corre = p.linha === 7 ? 3 : 0;
    clearTimeout(p.fim); p.fim = setTimeout(() => { b.remove(); p.balao = null; }, 2900);
    poe(p);
  }
  function poe(p) {
    if (!p.balao) return;
    const meia = p.balao.offsetWidth / 2 + 6;
    p.balao.style.transform = `translate(${Math.round(Math.max(meia, Math.min(largura - meia, p.x)) - meia + 6)}px, ${Math.round(chao(p) - 82 - p.balao.offsetHeight)}px)`;
  }
  function desenha(agora) {
    const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, largura, altura);
    const ceu = altura - 74, noite = document.documentElement.dataset.parte === 'noite', tarde = document.documentElement.dataset.parte === 'tarde';
    for (const [cor, alto, onda, fase] of noite ? [['#26305a', 58, 210, 0], ['#1f3a3a', 34, 150, 2]] : tarde ? [['#a8705e', 58, 210, 0], ['#6f7a45', 34, 150, 2]] : [['#8fb9c4', 58, 210, 0], ['#79a862', 34, 150, 2]]) {
      c.beginPath(); c.moveTo(0, altura);
      for (let x = 0; x <= largura + 12; x += 12) c.lineTo(x, ceu - alto * (0.55 + 0.3 * Math.sin(x / onda + fase) + 0.15 * Math.sin(x / onda * 2.7 + fase * 3)));
      c.lineTo(largura, altura); c.closePath(); c.fillStyle = cor; c.fill();
    }
    c.fillStyle = '#5f9440'; c.fillRect(0, ceu, largura, altura - ceu);
    c.fillStyle = '#cda873'; c.fillRect(0, altura - 50, largura, 38);
    c.fillStyle = '#a98250'; c.fillRect(0, altura - 51, largura, 2); c.fillRect(0, altura - 13, largura, 2);
    c.fillStyle = 'rgba(122, 88, 48, 0.35)';
    for (let k = 0; k < largura / 23; k++) { c.beginPath(); c.ellipse(k * 23 + (k * 41) % 17, altura - 45 + (k * 19) % 29, 3.4, 1.6, 0, 0, 7); c.fill(); }
    const vao = Math.max(104, largura / 9), n = Math.ceil(largura / vao);
    for (let k = 0; k <= n; k++) { const [i, h] = casas[k % casas.length]; if (!i.naturalWidth) continue; const l = h * i.naturalWidth / i.naturalHeight; c.drawImage(i, k * vao - l / 2 + 34, altura - 44 - h, l, h); }
    for (const p of povo.slice().sort((a, b) => a.faixa - b.faixa)) {
      if (p.parado > 0 && !p.corre) p.parado -= dt;
      else { p.x += p.lado * p.ritmo * (p.corre > 0 ? 5 : 1) * dt; if (p.corre > 0) p.corre -= dt; }
      if (p.x > largura + 40) p.x = -40; if (p.x < -40) p.x = largura + 40;
      const anda = p.parado <= 0 || p.corre > 0, quadro = anda ? Math.floor((p.x / PASSO % 1 + 1) % 1 * QUADROS) : 0;
      if (!folha.naturalWidth) continue;
      c.save(); c.translate(p.x, chao(p)); c.scale(p.lado * 0.5, 0.5);
      c.drawImage(folha, quadro * L, p.linha * A, L, A, -L / 2, -A + 14, L, A);
      c.restore();
      poe(p);
    }
    if (noite) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16, 22, 66, 0.42)'; c.fillRect(0, 0, largura, altura); c.globalCompositeOperation = 'source-over'; }
    if (agora > proximaFala && !quieto) { proximaFala = agora + 5200; const p = povo[Math.floor(Math.random() * povo.length)]; if (!p.balao && p.linha !== 7 && p.x > 40 && p.x < largura - 40) diz(p); }
    if (ligado && !quieto) requestAnimationFrame(desenha);
  }
  rua.addEventListener('click', ev => {
    const r = rua.getBoundingClientRect(), x = ev.clientX - r.left;
    const p = povo.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (p && Math.abs(p.x - x) < 60) { diz(p); if (quieto) desenha(performance.now()); }
  });
  addEventListener('resize', mede);
  mede();
  folha.onload = () => { if (quieto || !ligado) desenha(performance.now()); };
  new IntersectionObserver(v => {
    const estava = ligado;
    ligado = v[0].isIntersecting;
    if (ligado && !estava) { antes = performance.now(); requestAnimationFrame(desenha); }
  }).observe(rua);
})();
