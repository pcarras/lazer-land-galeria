(() => {
  const panel = document.querySelector('#filtros');
  const search = document.querySelector('#pesquisa');
  const cards = [...document.querySelectorAll('.peca')];
  const buttons = [...panel.querySelectorAll('[data-filtro]')];
  const noResults = document.querySelector('#sem-resultados');
  const result = document.querySelector('#resultado');
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-PT');
  const indexed = new Map(cards.map(card => [card, normalize(card.textContent)]));
  let active = 'todas';
  function refresh() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const match = (active === 'todas' || active === card.dataset.categoria) &&
        terms.every(term => indexed.get(card).includes(term));
      card.hidden = !match;
      shown += Number(match);
    }
    result.textContent = shown === 1 ? '1 entrada' : shown + ' entradas';
    noResults.hidden = shown > 0;
  }
  function select(button) {
    active = button.dataset.filtro;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    refresh();
  }
  search.addEventListener('input', refresh);
  buttons.forEach(b => b.addEventListener('click', () => select(b)));
  document.querySelector('#limpar').addEventListener('click', () => {
    search.value = ''; select(buttons[0]); search.focus();
  });
  panel.hidden = false;
  refresh();

  const dialog = document.querySelector('#ampliador');
  if (typeof dialog.showModal !== 'function') return;
  const image = document.querySelector('#ampliador-imagem');
  const title = document.querySelector('#ampliador-titulo');
  const close = document.querySelector('#fechar');
  let trigger = null;
  document.querySelectorAll('[data-zoom]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
    event.preventDefault();
    trigger = link;
    title.textContent = link.dataset.title;
    image.alt = link.dataset.alt;
    image.src = link.href;
    dialog.showModal();
    close.focus();
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { image.removeAttribute('src'); if(trigger) trigger.focus(); trigger = null; });
})();
