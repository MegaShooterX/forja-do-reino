// O que o site faz além de mostrar: cabeçalho que fica sólido ao rolar, menu no celular, filme que só carrega quando
// aparece, a abertura na hora de quem visita, o "arraste o sol", as cartas que viram e a faixa das telas. Sem biblioteca.
(() => {
  const topo = document.querySelector('.topo');
  if (topo) {
    const rola = () => topo.classList.toggle('rolou', scrollY > 40);
    addEventListener('scroll', rola, { passive: true }); rola();
    const menu = topo.querySelector('.menu');
    if (menu) menu.addEventListener('click', () => topo.classList.toggle('aberto'));
    topo.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => topo.classList.remove('aberto')));
  }

  // Nada sai arrastado da página (imagem, vídeo, link): no computador o site se comporta como o jogo.
  document.addEventListener('dragstart', ev => ev.preventDefault());

  // A abertura acompanha a hora de quem visita: de dia, no fim da tarde ou à noite, a foto e o filme são os daquela hora.
  const relogio = new Date(), h = relogio.getHours(), parte = h >= 6 && h < 17 ? 'dia' : h >= 17 && h < 19 ? 'tarde' : 'noite';
  const abertura = document.querySelector('.abertura');
  document.documentElement.dataset.parte = parte;
  if (abertura) {
    const foto = abertura.querySelector('img.fundo'), fundo = abertura.querySelector('video.fundo'), agora = abertura.querySelector('.agora');
    if (parte !== 'dia') foto.src = `arquivos/horas/${parte === 'noite' ? 'neve-noite' : 'folha-tarde'}.webp`;   // a mesma estação do filme daquela hora
    agora.textContent = agora.dataset[parte].replace('{hora}', `${h}h${String(relogio.getMinutes()).padStart(2, '0')}`); agora.hidden = false;
    // O filme só é pedido quando a abertura está na tela, e não em conexão econômica; até ele tocar, fica a foto.
    if (!(navigator.connection && navigator.connection.saveData) && !matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver((vistas, olho) => {
      if (!vistas[0].isIntersecting) return;
      olho.disconnect();
      fundo.addEventListener('playing', () => fundo.classList.add('tocando'), { once: true });
      fundo.src = `arquivos/fundo-${parte}.mp4`;
      fundo.play().catch(() => {});
    }).observe(abertura);
  }

  // Arraste o sol: três fotos do mesmo lugar (dia, tarde e noite) que se misturam conforme a hora, em cada estação. As das
  // outras estações só são pedidas quando a pessoa escolhe uma delas.
  const horas = document.querySelector('.horas');
  if (horas) {
    const sol = horas.querySelector('.sol'), legenda = horas.querySelector('.legenda'), textos = JSON.parse(horas.querySelector('script').textContent), fotos = {};
    horas.querySelectorAll('[data-hora]').forEach(i => { fotos[i.dataset.hora] = i; });
    let epoca = '';
    const passa = (v, de, ate) => Math.max(0, Math.min(1, (v - de) / (ate - de)));
    const mostra = () => {
      const v = Number(sol.value), tarde = passa(v, 44, 62), noite = passa(v, 68, 84);
      for (const [nome, foto] of Object.entries(fotos)) {
        const n = nome.replace(/^.*-/, ''), daEpoca = nome === epoca + n;
        foto.style.opacity = !daEpoca ? 0 : n === 'dia' ? 1 : n === 'tarde' ? tarde : noite;   // uma por cima da outra: a de baixo fica inteira
      }
      sol.classList.toggle('lua', v >= 76);
      const texto = textos[epoca + (v < 53 ? 'dia' : v < 76 ? 'tarde' : 'noite')];
      if (legenda.textContent !== texto) legenda.textContent = texto;
    };
    sol.value = parte === 'dia' ? 20 : parte === 'tarde' ? 62 : 92;
    sol.addEventListener('input', mostra);
    horas.querySelectorAll('[data-ano-em]').forEach(b => b.addEventListener('click', () => {
      epoca = b.dataset.anoEm;
      for (const [nome, foto] of Object.entries(fotos)) if (nome.startsWith(epoca) && foto.dataset.src) { foto.loading = 'eager'; foto.src = foto.dataset.src; foto.removeAttribute('data-src'); }
      horas.querySelectorAll('[data-ano-em]').forEach(o => o.classList.toggle('ativo', o === b));
      mostra();
    }));
    mostra();
  }

  // Os quatro fins: a carta vira no toque.
  document.querySelectorAll('.virada').forEach(v => v.addEventListener('click', () => v.setAttribute('aria-pressed', String(v.getAttribute('aria-pressed') !== 'true'))));

  // O filme grande: carrega e toca no clique.
  const quadro = document.querySelector('.filme .quadro');
  if (quadro) quadro.querySelector('.tocar').addEventListener('click', () => {
    const video = quadro.querySelector('video');
    video.src = video.dataset.src; video.controls = true;
    quadro.classList.add('tocando');
    video.play().catch(() => {});
  });

  // A faixa das telas: com o dedo é a rolagem do aparelho; com o mouse, pega e arrasta.
  document.querySelectorAll('.faixa').forEach(faixa => {
    let pego = null, engole = 0;
    const centra = () => {                               // leva a faixa, devagar, até a tela mais perto do meio
      const meio = faixa.scrollLeft + faixa.clientWidth / 2;
      let alvo = null;
      for (const item of faixa.children) { const c = item.offsetLeft + item.offsetWidth / 2; if (alvo === null || Math.abs(c - meio) < Math.abs(alvo - meio)) alvo = c; }
      faixa.scrollTo({ left: alvo - faixa.clientWidth / 2, behavior: 'smooth' });
      setTimeout(() => faixa.classList.remove('arrastando'), 420);   // o encaixe só volta com a faixa já parada: sem pulo
    };
    const solta = () => {
      if (!pego) return;
      const arrastou = pego.moveu;
      pego = null;
      if (arrastou) { engole = performance.now() + 250; centra(); }
    };
    faixa.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && ev.button === 0) pego = { x: ev.clientX, de: faixa.scrollLeft, moveu: false }; });
    addEventListener('pointermove', ev => {
      if (!pego) return;
      if (!(ev.buttons & 1)) { solta(); return; }        // o botão foi solto fora da faixa
      const dx = ev.clientX - pego.x;
      if (!pego.moveu && Math.abs(dx) < 6) return;       // clique simples continua sendo clique
      pego.moveu = true;
      faixa.classList.add('arrastando');
      faixa.scrollLeft = pego.de - Math.max(-faixa.clientWidth, Math.min(faixa.clientWidth, dx));   // no máximo uma tela por puxão
    });
    addEventListener('pointerup', solta);
    faixa.addEventListener('click', ev => { if (performance.now() < engole) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  });

  // O ano do rodapé.
  document.querySelectorAll('[data-ano]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
