import { storage } from './storage.js';
import { rozpoznajRoślina } from './plant-api.js';
import { ui } from './ui.js';

export const app = (() => {
  let aktywneZdjecie = null; // File lub Data URL podglądu

  const el = {
    inputZdjecie: document.getElementById('input-zdjecie'),
    podglad: document.getElementById('podglad-zdjecia'),
    btnRozpoznaj: document.getElementById('btn-rozpoznaj'),
    btnZapisz: document.getElementById('btn-zapisz'),
    btnAnuluj: document.getElementById('btn-anuluj'),
    btnPodlej: document.getElementById('btn-podlaj'),
    btnWstecz: document.getElementById('btn-wstecz'),
    btnUsun: document.getElementById('btn-usun'),
    nazwaRośliny: document.getElementById('nazwa-rośliny'),
    czestotliwosc: document.getElementById('czestotliwosc'),
    wynik: document.getElementById('wynik-rozpoznawania'),
    szczegolyNazwa: document.getElementById('szczegoly-nazwa'),
    szczegolyZdjecie: document.getElementById('szczegoly-zdjecie'),
    szczegolyCzestotliwosc: document.getElementById('szczegoly-czestotliwosc'),
    szczegolyStatus: document.getElementById('szczegoly-status'),
    // Ręczne dodawanie
    inputNazwa: document.getElementById('input-nazwa'),
    inputCzestotliwosc: document.getElementById('input-czestotliwosc'),
    btnDodajRecznie: document.getElementById('btn-dodaj-recznie'),
  };

  let obecnyIdSzczegoly = null;

  function inicjalizuj() {
    renderuj();

    el.inputZdjecie.addEventListener('change', obsługaZdjęcia);
    el.btnRozpoznaj.addEventListener('click', rozpoznaj);
    el.btnZapisz.addEventListener('click', zapisz);
    el.btnDodajRecznie.addEventListener('click', dodajRęcznie);
    el.btnAnuluj.addEventListener('click', anulujDodawanie);
    el.btnPodlej.addEventListener('click', podlej);
    el.btnWstecz.addEventListener('click', () => {
      ui.ukryj('ekran-szczegoly');
      renderuj();
    });
    el.btnUsun.addEventListener('click', usunRoślinę);

    document.getElementById('btn-dodaj-pusta').addEventListener('click', otwórzDodawanie);
    document.getElementById('btn-dodaj-lista').addEventListener('click', otwórzDodawanie);
  }

  function renderuj() {
    const rosliny = storage.load();
    ui.renderLista(rosliny);
  }

  function otwórzDodawanie() {
    ui.ukryj('lista-roslin');
    ui.ukryj('pusta-lista');
    ui.pokaz('ekran-dodawania');
    el.inputZdjecie.value = '';
    el.podglad.innerHTML = '<span>📷 Wybierz zdjęcie kwiatka</span>';
    el.btnRozpoznaj.classList.add('hidden');
    ui.ukryj('wynik');
    el.inputNazwa.value = '';
    el.inputCzestotliwosc.value = '7';
    aktywneZdjecie = null;
  }

  function anulujDodawanie() {
    ui.ukryj('ekran-dodawania');
    renderuj();
  }

  function obsługaZdjęcia(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Wybierz plik obrazu.');
      return;
    }
    aktywneZdjecie = file;
    const url = URL.createObjectURL(file);
    el.podglad.innerHTML = `<img src="${url}" alt="Podgląd">`;
    el.btnRozpoznaj.classList.remove('hidden');
    ui.ukryj('wynik');
  }

  async function rozpoznaj() {
    if (!aktywneZdjecie) return;
    el.btnRozpoznaj.disabled = true;
    el.btnRozpoznaj.textContent = 'Rozpoznawanie...';

    try {
      const wynik = await rozpoznajRoślina(aktywneZdjecie);
      el.nazwaRośliny.textContent = wynik.nazwa;
      el.czestotliwosc.textContent = `Podlewaj co ${wynik.czestotliwoscDni} dni.`;
      ui.pokaz('wynik');
    } catch (err) {
      alert('Nie udało się rozpoznać rośliny. Spróbuj ponownie.');
      console.error(err);
    } finally {
      el.btnRozpoznaj.disabled = false;
      el.btnRozpoznaj.textContent = 'Rozpoznaj roślinę';
    }
  }

  function zapisz() {
    const nazwa = el.nazwaRośliny.textContent.trim();
    const tekstCzęstotliwość = el.czestotliwosc.textContent;
    const pasuje = tekstCzęstotliwość.match(/co (\d+) dni/);
    if (!nazwa || !pasuje) {
      alert('Najpierw rozpoznaj roślinę.');
      return;
    }

    const roslina = {
      id: crypto.randomUUID(),
      nazwa,
      czestotliwoscDni: parseInt(pasuje[1], 10),
      dataDodania: new Date().toISOString(),
      ostatniePodlanie: null,
      zdjęcie: aktywneZdjecie ? URL.createObjectURL(aktywneZdjecie) : '',
    };

    storage.dodaj(roslina);
    anulujDodawanie();
  }

  function dodajRęcznie() {
    const nazwa = el.inputNazwa.value.trim();
    const czestotliwosc = parseInt(el.inputCzestotliwosc.value, 10) || 7;
    if (!nazwa) {
      alert('Wpisz nazwę rośliny.');
      return;
    }

    const roslina = {
      id: crypto.randomUUID(),
      nazwa,
      czestotliwoscDni: czestotliwosc,
      dataDodania: new Date().toISOString(),
      ostatniePodlanie: null,
      zdjęcie: '',
    };

    storage.dodaj(roslina);
    anulujDodawanie();
  }

  function otwórzSzczegóły(id) {
    const roslina = storage.load().find(r => r.id === id);
    if (!roslina) return;

    obecnyIdSzczegoly = id;
    ui.ukryj('lista-roslin');
    ui.ukryj('pusta-lista');
    ui.pokaz('ekran-szczegoly');

    el.szczegolyNazwa.textContent = roslina.nazwa;
    el.szczegolyZdjecie.src = roslina.zdjęcie || '';
    el.szczegolyCzestotliwosc.textContent = `Podlewaj co ${roslina.czestotliwoscDni} dni.`;

    const trzeba = ui.czyTrzebaPodlać(roslina);
    el.szczegolyStatus.textContent = trzeba
      ? '⚠️ Czas podlać roślinę.'
      : '✅ Roślina nie wymaga podlewania.';
    el.szczegolyStatus.className = trzeba ? 'status-trzeba' : 'status-ok';
  }

  function podlej() {
    if (!obecnyIdSzczegoly) return;
    storage.podlej(obecnyIdSzczegoly);
    otwórzSzczegóły(obecnyIdSzczegoly);
  }

  function usunRoślinę() {
    if (!obecnyIdSzczegoly) return;
    if (!confirm('Usunąć tę roślinę?')) return;
    storage.usun(obecnyIdSzczegoly);
    obecnyIdSzczegoly = null;
    renderuj();
  }

  return { inicjalizuj, otwórzSzczegóły };
})();

document.addEventListener('DOMContentLoaded', () => app.inicjalizuj());
