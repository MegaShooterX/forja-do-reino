// A balança do ferreiro (página dos jogos parecidos): três pesos dizem o que a pessoa procura e a lista se arruma do jogo mais
// perto para o mais longe. Os valores de cada jogo estão em site/parecidos.json; se o melhor for outro jogo, é ele que aparece primeiro.
(() => {
  const caixa = document.querySelector('.combina');
  if (!caixa) return;
  const { jogos, vazio } = JSON.parse(caixa.querySelector('script').textContent), saida = caixa.querySelector('.saida');
  const pesos = [...caixa.querySelectorAll('.peso')], condicoes = [...caixa.querySelectorAll('[data-so]')];
  let antes = '';
  const mostra = () => {
    const quer = pesos.map(p => Number(p.value)), so = condicoes.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.so);
    pesos.forEach(p => p.style.setProperty('--ate', p.value + '%'));
    const longe = j => j.balanca.reduce((n, v, k) => n + (v - quer[k]) ** 2, 0);
    const vence = jogos.filter(j => so.every(c => j[c])).sort((a, b) => longe(a) - longe(b)).slice(0, 3), agora = vence.map(j => j.nome).join();
    if (agora === antes) return;
    antes = agora;
    saida.replaceChildren(...vence.map((j, k) => {
      const item = document.createElement('li'), figura = new Image(), nome = document.createElement('b'), serve = document.createElement('p'), vai = document.createElement('a');
      figura.src = `../arquivos/figuras/${j.figura}.webp`; figura.alt = '';
      nome.textContent = j.nome; serve.textContent = j.serve;
      vai.href = '../' + j.onde; vai.textContent = j.daCasa ? 'Jogar agora' : 'Ver o que muda'; vai.className = 'botao pequeno' + (k ? '' : ' ouro');
      item.append(figura, nome, serve, vai);
      return item;
    }));
    if (!vence.length) { const aviso = document.createElement('li'); aviso.className = 'vazio'; aviso.textContent = vazio; saida.append(aviso); }
  };
  pesos.forEach(p => p.addEventListener('input', mostra));
  condicoes.forEach(b => b.addEventListener('click', () => { const liga = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(liga)); b.classList.toggle('ativo', liga); mostra(); }));
  mostra();
})();
