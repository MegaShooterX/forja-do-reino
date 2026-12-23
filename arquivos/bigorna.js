// A bigorna da página inicial: três pedidos do rei, três armas para forjar no ritmo da brasa e, a cada uma, a escolha do jogo
// (entregar ou guardar). No fim, a carta do ferreiro: uma imagem com o título de quem jogou, para mandar a um amigo.
// Tudo roda no aparelho de quem visita; o nome escrito na carta não sai dele. Os textos estão em site/textos.json.
(() => {
  const secao = document.querySelector('.bigorna');
  if (!secao) return;
  const B = JSON.parse([...secao.querySelectorAll('script')].pop().textContent), $ = s => secao.querySelector(s);
  const tela = $('.palco canvas'), c = tela.getContext('2d'), L = tela.width, A = tela.height, grito = $('.grito');
  const pedido = $('.pedido'), mesa = $('.mesa'), brasa = $('.brasa'), carta = $('.carta'), oficina = $('.oficina');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imagens = {}, imagem = nome => imagens[nome] || (imagens[nome] = Object.assign(new Image(), { src: 'arquivos/figuras/' + nome + '.webp' }));
  const TRACO = '#1d130a';
  let vez = 0, batidas = 0, notas = [], feitas = [], golpe = 0, calor = 1, fase = 'bate', fagulhas = [], brasas = [], antes = 0, ligado = false, tremor = 0, relogio = 0, brilho = 0, ultima = 0;

  // ---------- o som: uma batida de ferro feita na hora ----------
  let audio = null;
  function som(forca) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      for (const [f, v, d] of [[1180, 0.16, 0.5], [2310, 0.09, 0.35], [3470, 0.05, 0.22], [190, 0.3, 0.09]]) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = f < 300 ? 'triangle' : 'sine'; o.frequency.value = f * (0.94 + forca * 0.08);
        g.gain.setValueAtTime(v * (0.4 + forca * 0.6), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + d);
      }
    } catch (erro) { /* sem som, o jogo segue */ }
  }

  // ---------- o desenho ----------
  const forma = (pontos, cor, traco = 7) => { c.beginPath(); pontos.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = cor; c.fill(); c.lineWidth = traco; c.lineJoin = 'round'; c.strokeStyle = TRACO; c.stroke(); };
  const apoio = document.createElement('canvas'), a = apoio.getContext('2d'); apoio.width = apoio.height = 340;
  // Uma figura do jogo em brasa: o desenho dela pintado de laranja, tanto quanto está quente.
  function emBrasa(nome, x, y, lado, giro, quente, alfa) {
    const i = imagem(nome);
    if (!i.naturalWidth || alfa <= 0) return;
    a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 340, 340);
    const e = Math.min(320 / i.naturalWidth, 320 / i.naturalHeight), l = i.naturalWidth * e, h = i.naturalHeight * e;
    a.drawImage(i, 170 - l / 2, 170 - h / 2, l, h);
    a.globalCompositeOperation = 'source-atop';
    const g = a.createRadialGradient(170, 170, 10, 170, 170, 180); g.addColorStop(0, `rgba(255, 238, 150, ${quente})`); g.addColorStop(0.5, `rgba(255, 150, 40, ${quente * 0.95})`); g.addColorStop(1, `rgba(214, 60, 16, ${quente * 0.9})`);
    a.fillStyle = g; a.fillRect(0, 0, 340, 340);
    c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(giro); c.drawImage(apoio, -lado / 2, -lado / 2, lado, lado); c.restore();
  }
  function clarao(x, y, r, cor, alfa) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${cor}, ${alfa})`); g.addColorStop(1, `rgba(${cor}, 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function cena(agora) {
    const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; relogio += dt;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (tremor > 0.2) { c.translate((Math.random() - 0.5) * tremor, (Math.random() - 0.5) * tremor); tremor *= 0.86; }
    // a parede da oficina e a boca da fornalha
    c.fillStyle = '#2b1d12'; c.fillRect(-20, -20, L + 40, A + 40);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { c.fillStyle = (x * 7 + y * 13) % 3 ? '#35251a' : '#3b2a1d'; c.fillRect(x * 118 + (y % 2) * 59 + 3, y * 58 + 3, 112, 52); }
    c.fillStyle = '#1f150d'; c.fillRect(-20, 466, L + 40, 200);
    const pulsa = 0.85 + Math.sin(relogio * 5) * 0.06 + Math.sin(relogio * 13) * 0.04;
    c.beginPath(); c.moveTo(590, 466); c.lineTo(590, 250); c.arc(710, 250, 120, Math.PI, 0); c.lineTo(830, 466); c.closePath(); c.fillStyle = '#7d6b58'; c.fill(); c.lineWidth = 8; c.strokeStyle = TRACO; c.stroke();
    c.beginPath(); c.moveTo(622, 466); c.lineTo(622, 262); c.arc(710, 262, 88, Math.PI, 0); c.lineTo(798, 466); c.closePath(); c.fillStyle = '#1a0d05'; c.fill(); c.stroke();
    c.save(); c.clip(); clarao(710, 470, 210 * pulsa, '255, 140, 40', 0.95); clarao(710, 480, 120 * pulsa, '255, 226, 130', 0.9);
    for (let k = 0; k < 5; k++) { const f = Math.sin(relogio * (4 + k) + k * 2) * 12; forma([[640 + k * 32, 470], [656 + k * 32 + f, 372 - (k % 2) * 34], [674 + k * 32, 470]], k % 2 ? '#ffb23c' : '#ff7a1e', 0.01); }
    c.restore();
    clarao(710, 400, 420 * pulsa, '255, 130, 40', 0.28);
    // a bigorna, no toco
    forma([[262, 600], [278, 500], [482, 500], [498, 600]], '#6e4a2b'); c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(284, 512, 192, 10);
    forma([[300, 502], [330, 452], [330, 420], [430, 420], [430, 452], [460, 502]], '#4b525c');
    forma([[150, 372], [250, 356], [560, 356], [560, 412], [440, 424], [320, 424], [250, 408]], '#727c88'); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(252, 362, 300, 8);
    // o ferro: de barra vira a arma, um tanto a cada batida
    const p = B.pedidos[Math.min(vez, 2)], quanto = fase === 'bate' ? batidas / p.batidas : 1, item = 'item-' + p.item;
    if (fase === 'bate') {
      calor = Math.max(0.55, calor - dt * 0.03);
      clarao(400, 335, 190, '255, 150, 50', 0.35 * calor);
      emBrasa('item-barra', 400, 330 + golpe * 5, 190 + quanto * 40, 0, calor, 1 - Math.max(0, quanto - 0.35) * 1.5);
      emBrasa(item, 400, 306, 210 + quanto * 20, p.item === 'escudo' ? 0 : Math.PI / 4, calor * (1 - quanto * 0.25), Math.max(0, quanto * 1.35 - 0.2));
    } else {
      calor = Math.max(0, calor - dt * 1.1); brilho = Math.min(1, brilho + dt * 2);
      const grau = notas.grau || 0;
      if (grau) { c.save(); c.translate(400, 238); c.rotate(relogio * 0.4); for (let k = 0; k < 10; k++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-24, -260 * brilho); c.lineTo(24, -260 * brilho); c.closePath(); c.fillStyle = `rgba(255, 214, 110, ${grau === 2 ? 0.16 : 0.08})`; c.fill(); } c.restore(); }
      emBrasa(item, 400, 238 + Math.sin(relogio * 2) * 6, 250, 0, calor, 1);
      for (let k = 0; k < 3; k++) { c.save(); c.translate(334 + k * 66, 402); const e = k <= grau ? 1 : 0.7; c.scale(e, e); c.beginPath(); for (let q = 0; q < 10; q++) { const r = q % 2 ? 11 : 26, g = -Math.PI / 2 + q * Math.PI / 5; c.lineTo(Math.cos(g) * r, Math.sin(g) * r); } c.closePath(); c.fillStyle = k <= grau ? '#f0c257' : '#4a3a28'; c.fill(); c.lineWidth = 6; c.strokeStyle = TRACO; c.stroke(); c.restore(); }
    }
    // o martelo desce no golpe
    if (fase === 'bate') {
      golpe = Math.max(0, golpe - dt * 3.4);
      c.save(); c.translate(690, 330); c.rotate(0.92 * (1 - golpe * golpe) + (golpe ? 0 : Math.sin(relogio * 2.2) * 0.03));   // bate na hora do toque e volta devagar
      forma([[-250, -13], [20, -11], [20, 11], [-250, 13]], '#8a5a33'); forma([[-306, -58], [-228, -58], [-228, 52], [-306, 52]], '#8f99a5'); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-300, -52, 14, 98);
      c.restore();
    }
    if (Math.random() < 0.25) brasas.push({ x: 640 + Math.random() * 140, y: 440, vx: -20 - Math.random() * 50, vy: -60 - Math.random() * 70, v: 1 });
    for (const lista of [fagulhas, brasas]) for (let k = lista.length - 1; k >= 0; k--) {
      const f = lista[k]; f.x += f.vx * dt; f.y += f.vy * dt; if (lista === fagulhas) f.vy += 900 * dt; f.v -= dt * (lista === fagulhas ? 1.5 : 0.5);
      if (f.v <= 0) { lista.splice(k, 1); continue; }
      c.globalAlpha = Math.min(1, f.v); c.fillStyle = f.v > 0.6 ? '#fff0b0' : '#ff9a35'; c.beginPath(); c.arc(f.x, f.y, lista === fagulhas ? 5 * f.v + 1 : 3, 0, 7); c.fill(); c.globalAlpha = 1;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    const v = c.createRadialGradient(L / 2, A / 2, 260, L / 2, A / 2, 620); v.addColorStop(0, 'rgba(12, 7, 3, 0)'); v.addColorStop(1, 'rgba(12, 7, 3, 0.72)'); c.fillStyle = v; c.fillRect(0, 0, L, A);
    if (fase === 'bate') brasa.style.left = (onde() * 100).toFixed(1) + '%';
    if (ligado) requestAnimationFrame(cena);
  }
  // Onde a brasa está na barra, de 0 a 1: vai e volta, mais ligeira a cada pedido.
  const onde = () => 0.5 + 0.5 * Math.sin(relogio * (quieto ? 1.5 : 2.3 + vez * 0.55));

  // ---------- a partida ----------
  function mostraPedido() {
    const p = B.pedidos[vez];
    fase = 'bate'; batidas = 0; notas = []; calor = 1; brilho = 0;
    pedido.querySelector('small').textContent = `Pedido ${vez + 1} de 3`; pedido.querySelector('p').textContent = p.pede;
    pedido.querySelector('.selo').src = 'arquivos/figuras/item-' + p.item + '.webp';
    mesa.innerHTML = ''; mesa.append(barra, bater); bater.textContent = 'Bater';
  }
  const barra = $('.barra'), bater = $('.bater');
  function diz(texto) { grito.textContent = texto; grito.classList.remove('salta'); void grito.offsetWidth; grito.classList.add('salta'); }
  function bate() {
    if (fase !== 'bate' || performance.now() - ultima < 170) return;     // dois toques colados contam um só
    ultima = performance.now();
    const longe = Math.abs(onde() - 0.5) * 2, nota = Math.max(0, 1 - longe * 1.1), p = B.pedidos[vez];
    notas.push(nota); batidas++; golpe = 1; tremor = 6 + nota * 14; calor = Math.min(1, calor + 0.1);
    for (let k = 0; k < 12 + nota * 34; k++) fagulhas.push({ x: 400 + (Math.random() - 0.5) * 90, y: 336, vx: (Math.random() - 0.5) * 760, vy: -160 - Math.random() * 460, v: 0.5 + Math.random() * 0.6 });
    som(nota); diz(B.batida[nota > 0.78 ? 0 : nota > 0.42 ? 1 : 2]);
    if (navigator.vibrate) navigator.vibrate(12 + nota * 18);
    if (batidas >= p.batidas) { fase = 'pronta'; setTimeout(pronta, 420); }
  }
  function pronta() {
    const media = notas.reduce((n, x) => n + x, 0) / notas.length, p = B.pedidos[vez], grau = media > 0.76 ? 2 : media > 0.46 ? 1 : 0;
    notas.grau = grau; fase = 'mostra'; diz(`${p.nome}: ${B.graus[grau]}`);
    mesa.innerHTML = '';
    for (const [de, texto, classe] of [['rei', 'Entregar ao rei', 'ouro'], ['povo', 'Guardar para o povo', '']]) {
      const b = document.createElement('button'); b.className = 'botao grande ' + classe; b.textContent = texto;
      b.addEventListener('click', () => escolhe(de, grau)); mesa.append(b);
    }
  }
  function balanca() { for (const de of ['rei', 'povo']) $(`[data-de="${de}"]`).style.width = Math.min(100, 18 + feitas.reduce((n, f) => n + (f.para === de ? 18 + f.grau * 5 : -6), 0)) + '%'; }
  function escolhe(para, grau) {
    const p = B.pedidos[vez];
    feitas.push({ item: p.item, nome: p.nome, grau, para }); balanca();
    pedido.querySelector('small').textContent = para === 'rei' ? 'Entregue ao rei' : 'Guardada no povoado'; pedido.querySelector('p').textContent = p[para];
    const b = document.createElement('button'); b.className = 'botao ouro grande'; b.textContent = vez < 2 ? 'Próximo pedido' : 'Ver a minha carta';
    b.addEventListener('click', () => { vez++; if (vez < 3) mostraPedido(); else abreCarta(); }); mesa.innerHTML = ''; mesa.append(b);
  }
  bater.addEventListener('click', bate);
  tela.addEventListener('pointerdown', bate);
  addEventListener('keydown', ev => { if (ev.code === 'Space' && ligado && fase === 'bate' && carta.hidden && !/^(INPUT|TEXTAREA|BUTTON|A|SUMMARY)$/.test(document.activeElement.tagName)) { ev.preventDefault(); bate(); } });

  // ---------- a carta do ferreiro ----------
  const folha = carta.querySelector('canvas'), f = folha.getContext('2d'), nome = carta.querySelector('input'), recado = carta.querySelector('.recado');
  let titulo = '', fundo = null, letreiro = null;
  function abreCarta() {
    const doRei = feitas.filter(x => x.para === 'rei').length, media = feitas.reduce((n, x) => n + x.grau, 0) / 3, fim = B.fins[doRei];
    titulo = fim.titulo; carta.dataset.mao = B.maos[media >= 1.6 ? 2 : media >= 0.6 ? 1 : 0]; carta.dataset.texto = fim.texto;
    carta.querySelector('h3').textContent = `${titulo}, ${carta.dataset.mao}`; carta.querySelector('.fim-texto').textContent = fim.texto;
    fundo = Object.assign(new Image(), { src: `arquivos/horas/${fim.foto}.webp`, onload: pintaCarta }); letreiro = Object.assign(new Image(), { src: 'arquivos/logo.webp', onload: pintaCarta });
    oficina.hidden = true; carta.hidden = false; recado.textContent = '';
    pintaCarta(); carta.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
  }
  function linhas(texto, largura) { const saida = ['']; for (const p of texto.split(' ')) { const t = (saida[saida.length - 1] + ' ' + p).trim(); if (f.measureText(t).width > largura && saida[saida.length - 1]) saida.push(p); else saida[saida.length - 1] = t; } return saida; }
  function pintaCarta() {
    const SERIFA = "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif", LETRA = "'Segoe UI', system-ui, Roboto, sans-serif";
    f.fillStyle = '#17100a'; f.fillRect(0, 0, 1080, 1350);
    if (fundo && fundo.naturalWidth) { const e = 1350 / fundo.naturalHeight, l = fundo.naturalWidth * e; f.drawImage(fundo, 540 - l * 0.53, 0, l, 1350); }
    const v = f.createLinearGradient(0, 0, 0, 1350); v.addColorStop(0, 'rgba(18,12,6,0.55)'); v.addColorStop(0.3, 'rgba(18,12,6,0.35)'); v.addColorStop(0.55, 'rgba(18,12,6,0.86)'); v.addColorStop(1, 'rgba(18,12,6,0.97)'); f.fillStyle = v; f.fillRect(0, 0, 1080, 1350);
    f.strokeStyle = '#a98343'; f.lineWidth = 6; f.strokeRect(34, 34, 1012, 1282); f.lineWidth = 2; f.strokeRect(48, 48, 984, 1254);
    if (letreiro && letreiro.naturalWidth) f.drawImage(letreiro, 330, 70, 420, 420 * letreiro.naturalHeight / letreiro.naturalWidth);
    f.textAlign = 'center';
    feitas.forEach((x, k) => {
      const cx = 230 + k * 310, i = imagem('item-' + x.item);
      f.fillStyle = x.para === 'rei' ? 'rgba(122, 32, 24, 0.9)' : 'rgba(38, 74, 112, 0.92)'; f.strokeStyle = '#f0c257'; f.lineWidth = 6; f.beginPath(); f.arc(cx, 420, 122, 0, 7); f.fill(); f.stroke();
      if (i.naturalWidth) { const e = 150 / Math.max(i.naturalWidth, i.naturalHeight); f.drawImage(i, cx - i.naturalWidth * e / 2, 412 - i.naturalHeight * e / 2, i.naturalWidth * e, i.naturalHeight * e); }
      f.fillStyle = '#f0c257'; f.font = `44px ${LETRA}`; f.fillText('★'.repeat(x.grau + 1), cx, 598);
      f.fillStyle = '#f6ecd2'; f.font = `600 30px ${LETRA}`; f.fillText(x.para === 'rei' ? 'para o rei' : 'para o povo', cx, 642);
    });
    let y = 752;
    if (nome.value.trim()) { f.fillStyle = '#f6ecd2'; f.font = `700 64px ${SERIFA}`; f.fillText(nome.value.trim(), 540, y); y += 92; } else y += 34;
    f.fillStyle = '#f0c257'; f.font = `700 84px ${SERIFA}`; for (const l of linhas(titulo, 940)) { f.fillText(l, 540, y); y += 88; }
    f.fillStyle = '#c9b891'; f.font = `600 40px ${LETRA}`; f.fillText(carta.dataset.mao, 540, y); y += 74;
    f.fillStyle = '#f6ecd2'; f.font = `36px ${LETRA}`; for (const l of linhas(carta.dataset.texto || '', 860)) { f.fillText(l, 540, y); y += 48; }
    f.fillStyle = '#f0c257'; f.font = `700 44px ${SERIFA}`; f.fillText(B.pergunta, 540, 1208);
    f.fillStyle = '#c9b891'; f.font = `600 30px ${LETRA}`; f.fillText(B.site.replace(/^https?:\/\/|\/$/g, ''), 540, 1262);
  }
  nome.addEventListener('input', pintaCarta);
  const arquivo = () => new Promise(ok => folha.toBlob(b => ok(new File([b], 'carta-do-ferreiro.png', { type: 'image/png' })), 'image/png'));
  function baixa(arq) { const l = Object.assign(document.createElement('a'), { href: URL.createObjectURL(arq), download: arq.name }); l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); }
  carta.querySelector('.baixa').addEventListener('click', async () => { baixa(await arquivo()); recado.textContent = 'A carta está nos seus arquivos baixados.'; });
  carta.querySelector('.partilha').addEventListener('click', async () => {
    const arq = await arquivo(), endereco = B.site + 'go/?s=carta', text = `Eu sou ${titulo} na Forja do Reino. ${B.pergunta} ${endereco}`;
    try {
      if (navigator.canShare && navigator.canShare({ files: [arq] })) await navigator.share({ files: [arq], text });
      else if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); baixa(arq); recado.textContent = 'O convite foi copiado e a imagem, baixada. É só colar na conversa.'; }
    } catch (erro) { if (erro.name !== 'AbortError') recado.textContent = 'Não deu para abrir o envio aqui. Use "Baixar a imagem".'; }
  });
  carta.querySelector('.de-novo').addEventListener('click', () => { vez = 0; feitas = []; carta.hidden = true; oficina.hidden = false; balanca(); mostraPedido(); });

  for (const n of ['barra', ...B.pedidos.map(p => p.item)]) imagem('item-' + n);
  balanca(); mostraPedido();
  new IntersectionObserver(v => { const estava = ligado; ligado = v[0].isIntersecting; if (ligado && !estava) { antes = performance.now(); requestAnimationFrame(cena); } }).observe(oficina);
})();
