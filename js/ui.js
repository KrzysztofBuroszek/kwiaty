export const ui = {
  pokaz(id) { document.getElementById(id).classList.remove('hidden'); },
  ukryj(id) { document.getElementById(id).classList.add('hidden'); },

  formatujDate(iso) {
    if (!iso) return 'nigdy';
    const d = new Date(iso);
    return d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  czyTrzebaPodlać(roslina) {
    if (!roslina.ostatniePodlanie) return true;
    const ostatnie = new Date(roslina.ostatniePodlanie).getTime();
    const teraz = Date.now();
    const dni = (teraz - ostatnie) / (1000 * 60 * 60 * 24);
    return dni >= roslina.czestotliwoscDni;
  },

  renderLista(rosliny) {
    const lista = document.getElementById('lista');
    lista.innerHTML = '';

    if (rosliny.length === 0) {
      this.ukryj('lista-roslin');
      this.pokaz('pusta-lista');
      return;
    }

    this.ukryj('pusta-lista');
    this.pokaz('lista-roslin');

    rosliny.forEach(roslina => {
      const trzeba = this.czyTrzebaPodlać(roslina);
      const li = document.createElement('li');
      li.dataset.id = roslina.id;
      li.innerHTML = `
        <div class="roślina-info">
          <h3>${escapeHtml(roslina.nazwa)}</h3>
          <p>Ostatnie podlanie: ${this.formatujDate(roslina.ostatniePodlanie)}</p>
        </div>
        <span class="${trzeba ? 'status-trzeba' : 'status-ok'}">
          ${trzeba ? '⚠️ Podlej' : '✅ OK'}
        </span>
        <img class="miniaturka" src="${roslina.zdjęcie || ''}" alt="${escapeHtml(roslina.nazwa)}" title="Otwórz szczegóły" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
        <span class="brak-zdjecia" style="display:none; align-items:center; justify-content:center; width:60px; height:60px; border-radius:12px; border:2px solid var(--border); background:var(--bg); font-size:1.5rem;">🌱</span>
      `;
      li.addEventListener('click', () => app.otwórzSzczegóły(roslina.id));
      lista.appendChild(li);
    });
  }
};

export function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
