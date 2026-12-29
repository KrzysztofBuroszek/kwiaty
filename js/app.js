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
    szczegolyOpis: document.getElementById('szczegoly-opis'),
    szczegolyPielęgnacja: document.getElementById('szczegoly-pielęgnacja'),
    szczegolyPodlewanie: document.getElementById('szczegoly-podlewanie'),
    szczegolyNasłonecznienie: document.getElementById('szczegoly-naslonecznienie'),
    szczegolyWilgotność: document.getElementById('szczegoly-wilgotnosc'),
    szczegolyDataDodania: document.getElementById('szczegoly-data-dodania'),
    szczegolyDataPodlania: document.getElementById('szczegoly-data-podlania'),
    szczegolyNastępnePodlewanie: document.getElementById('szczegoly-nastepne-podlewanie'),
    brakZdjeciaSzczegoly: document.getElementById('brak-zdjecia-szczegoly'),
    inputZdjecieSzczegoly: document.getElementById('input-zdjecie-szczegoly'),
    btnWiecej: document.getElementById('btn-wiecej'),
    akcjeDodatkowe: document.getElementById('akcje-dodatkowe'),
    btnDodajZdjecieKarta: document.getElementById('btn-dodaj-zdjecie-karta'),
    // Status usługi
    statusLampka: document.getElementById('status-lampka'),
    statusLista: document.getElementById('status-lista'),
    statusElementy: document.getElementById('status-elementy'),
    btnZamknijStatus: document.getElementById('btn-zamknij-status'),
    // Ręczne dodawanie
    inputNazwa: document.getElementById('input-nazwa'),
    inputCzestotliwosc: document.getElementById('input-czestotliwosc'),
    btnDodajRecznie: document.getElementById('btn-dodaj-recznie'),
    // Edycja szczegółów
    btnEdytuj: document.getElementById('btn-edytuj'),
    edytorSzczegolow: document.getElementById('edytor-szczegolow'),
    inputEdytujNazwa: document.getElementById('input-edytuj-nazwa'),
    inputEdytujCzestotliwosc: document.getElementById('input-edytuj-czestotliwosc'),
    btnZapiszEdycje: document.getElementById('btn-zapisz-edytowanie'),
    btnAnulujEdycje: document.getElementById('btn-anuluj-edytowanie'),
    // Rozwijany opis
    btnToggleOpis: document.getElementById('btn-toggle-opis'),
    szczegolyOpisZawartosc: document.getElementById('szczegoly-opis'),
    // Zmiana zdjęcia w edycji
    inputEdytujZdjecie: document.getElementById('input-edytuj-zdjecie'),
    podgladEdytujZdjecie: document.getElementById('podglad-edytuj-zdjecie'),
    // Wyszukiwanie z Ogrodio
    inputSzukajOgrodio: document.getElementById('input-szukaj-ogrodio'),
    wynikiOgrodio: document.getElementById('wyniki-ogrodio'),
    btnDodajZOgrodio: document.getElementById('btn-dodaj-z-ogrodio'),
  };

  let obecnyIdSzczegoly = null;
  let trybEdycji = false;
  let aktywneZdjecieEdycja = null;
  let wybraneOgrodio = null;

  function inicjalizuj() {
    renderuj();

    el.inputZdjecie.addEventListener('change', obsługaZdjęcia);
    el.btnRozpoznaj.addEventListener('click', rozpoznaj);
    el.btnZapisz.addEventListener('click', zapisz);
    el.btnDodajRecznie.addEventListener('click', dodajRęcznie);
    el.btnAnuluj.addEventListener('click', anulujDodawanie);
    el.btnPodlej.addEventListener('click', podlej);
    el.btnEdytuj.addEventListener('click', toggleEdycja);
    el.btnZapiszEdycje.addEventListener('click', zapiszEdycje);
    el.btnAnulujEdycje.addEventListener('click', anulujEdycje);
    el.inputEdytujZdjecie.addEventListener('change', obsługaZdjęciaEdycji);
    el.inputZdjecieSzczegoly.addEventListener('change', obsługaZdjęciaSzczegoly);
    el.brakZdjeciaSzczegoly.addEventListener('click', () => el.inputZdjecieSzczegoly.click());
    el.btnWiecej.addEventListener('click', () => el.akcjeDodatkowe.classList.toggle('hidden'));
    el.btnDodajZdjecieKarta.addEventListener('click', () => el.inputZdjecieSzczegoly.click());
    el.btnToggleOpis.addEventListener('click', toggleOpis);
    el.btnWstecz.addEventListener('click', () => {
      ui.ukryj('ekran-szczegoly');
      renderuj();
    });
    el.btnUsun.addEventListener('click', usunRoślinę);

    // Status usługi
    el.statusLampka.addEventListener('click', () => {
      el.statusLista.classList.toggle('hidden');
    });
    el.btnZamknijStatus.addEventListener('click', () => {
      el.statusLista.classList.add('hidden');
    });

    document.getElementById('btn-dodaj-pusta').addEventListener('click', otwórzDodawanie);
    document.getElementById('btn-dodaj-lista').addEventListener('click', otwórzDodawanie);

    // Wyszukiwanie z Ogrodio
    let timeoutOgrodio = null;
    el.inputSzukajOgrodio.addEventListener('input', () => {
      clearTimeout(timeoutOgrodio);
      const q = el.inputSzukajOgrodio.value.trim();
      if (!q) {
        el.wynikiOgrodio.innerHTML = '';
        el.wynikiOgrodio.classList.add('hidden');
        el.btnDodajZOgrodio.classList.add('hidden');
        wybraneOgrodio = null;
        return;
      }
      timeoutOgrodio = setTimeout(() => wyszukajOgrodio(q), 400);
    });
    el.btnDodajZOgrodio.addEventListener('click', dodajZOgrodio);

    // Sprawdź status usługi przy starcie
    sprawdźStatusUsług();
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
    el.podglad.innerHTML = '<span>📷 Wybierz zdjęcie rośliny</span>';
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

  function obsługaZdjęciaEdycji(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Wybierz plik obrazu.');
      return;
    }
    aktywneZdjecieEdycja = file;
    const url = URL.createObjectURL(file);
    el.podgladEdytujZdjecie.innerHTML = `<img src="${url}" alt="Podgląd" style="max-width:100px; max-height:100px; border-radius:8px;">`;
  }

  function obsługaZdjęciaSzczegoly(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Wybierz plik obrazu.');
      return;
    }
    if (!obecnyIdSzczegoly) return;
    const reader = new FileReader();
    reader.onload = () => {
      storage.edytuj(obecnyIdSzczegoly, { zdjęcie: reader.result });
      e.target.value = '';
      otwórzSzczegóły(obecnyIdSzczegoly);
    };
    reader.readAsDataURL(file);
  }

  function toggleOpis() {
    const ukryte = el.szczegolyOpisZawartosc.classList.contains('hidden');
    if (ukryte) {
      el.szczegolyOpisZawartosc.classList.remove('hidden');
      el.btnToggleOpis.textContent = 'Ukryj opis';
    } else {
      el.szczegolyOpisZawartosc.classList.add('hidden');
      el.btnToggleOpis.textContent = 'Pokaż opis';
    }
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

  // Wyszukiwanie roślin w bazie Ogrodio
  async function wyszukajOgrodio(q) {
    el.wynikiOgrodio.innerHTML = '<em>Szukanie...</em>';
    el.wynikiOgrodio.classList.remove('hidden');
    el.btnDodajZOgrodio.classList.add('hidden');
    wybraneOgrodio = null;

    try {
      const resp = await fetch(
        `https://api.ogrodio.pl/v1/plants/search?q=${encodeURIComponent(q)}&locale=pl-PL`
      );
      if (!resp.ok) throw new Error('Ogrodio search failed');
      const data = await resp.json();
      const lista = data.data || data || [];
      renderujWynikiOgrodio(lista.slice(0, 10));
    } catch (err) {
      el.wynikiOgrodio.innerHTML = '<em>Brak połączenia z bazą Ogrodio.</em>';
      console.error(err);
    }
  }

  function renderujWynikiOgrodio(rosliny) {
    el.wynikiOgrodio.innerHTML = '';
    if (!rosliny || rosliny.length === 0) {
      el.wynikiOgrodio.innerHTML = '<em>Brak wyników.</em>';
      return;
    }
    for (const r of roslina) {
      const div = document.createElement('div');
      div.className = 'wynik-ogrodio';
      div.textContent = r.nazwa || r.name || r.slug || '—';
      div.dataset.slug = r.slug;
      div.dataset.nazwa = r.nazwa || r.name || '';
      div.addEventListener('click', () => wybierzWynikOgrodio(r.slug, r.nazwa || r.name || ''));
      el.wynikiOgrodio.appendChild(div);
    }
  }

  function wybierzWynikOgrodio(slug, nazwa) {
    wybraneOgrodio = { slug, nazwa };
    // zaznacz wizualnie
    for (const child of el.wynikiOgrodio.children) {
      child.classList.toggle('wybrany', child.dataset.slug === slug);
    }
    el.btnDodajZOgrodio.classList.remove('hidden');
  }

  async function dodajZOgrodio() {
    if (!wybraneOgrodio) return;
    const { slug, nazwa } = wybraneOgrodio;

    try {
      const resp = await fetch(
        `https://api.ogrodio.pl/v1/plants/${slug}?locale=pl-PL`
      );
      if (!resp.ok) throw new Error('Ogrodio detail failed');
      const data = await resp.json();
      const karta = data.data || data || {};

      // Częstotliwość podlewania z faktów Ogrodio (domyślnie 7 dni)
      let czestotliwoscDni = 7;
      const facts = karta.facts || [];
      const wodny = facts.find(f => f.property && (f.property.includes('water') || f.property.includes('podlew')));
      if (wodny && wodny.value) {
        const m = String(wodny.value).match(/(\d+)/);
        if (m) czestotliwoscDni = parseInt(m[1], 10);
      }

      const roslina = {
        id: crypto.randomUUID(),
        nazwa,
        czestotliwoscDni,
        dataDodania: new Date().toISOString(),
        ostatniePodlanie: null,
        zdjęcie: '',
        zOgrodio: true,
        opisOgrodio: karta.opis || karta.description || '',
      };

      storage.dodaj(roslina);
      anulujDodawanie();
    } catch (err) {
      alert('Nie udało się dodać rośliny z Ogrodio.');
      console.error(err);
    }
  }

  function otwórzSzczegóły(id) {
    const roslina = storage.load().find(r => r.id === id);
    if (!roslina) return;

    obecnyIdSzczegoly = id;
    ui.ukryj('lista-roslin');
    ui.ukryj('pusta-lista');
    ui.pokaz('ekran-szczegoly');

    el.szczegolyNazwa.textContent = roslina.nazwa;
    if (!roslina.zdjęcie) {
      el.szczegolyZdjecie.style.display = 'none';
      el.brakZdjeciaSzczegoly.style.display = 'flex';
    } else {
      el.szczegolyZdjecie.style.display = 'block';
      el.brakZdjeciaSzczegoly.style.display = 'none';
      el.szczegolyZdjecie.src = roslina.zdjęcie;
    }
    el.szczegolyCzestotliwosc.textContent = `Podlewaj co ${roslina.czestotliwoscDni} dni.`;

    const trzeba = ui.czyTrzebaPodlać(roslina);
    el.szczegolyStatus.textContent = trzeba
      ? '⚠️ Czas podlać roślinę.'
      : '✅ Roślina nie wymaga podlania.';
    el.szczegolyStatus.className = trzeba ? 'status-trzeba' : 'status-ok';

    // Daty
    el.szczegolyDataDodania.textContent = roslina.dataDodania
      ? ui.formatujDate(roslina.dataDodania)
      : '—';

    el.szczegolyDataPodlania.textContent = roslina.ostatniePodlanie
      ? ui.formatujDate(roslina.ostatniePodlanie)
      : 'Nigdy nie podlane';

    // Oblicz następne podlewanie
    let nastepne = '—';
    if (roslina.ostatniePodlanie && roslina.czestotliwoscDni) {
      const ostatnie = new Date(roslina.ostatniePodlanie);
      const nastepneData = new Date(ostatnie);
      nastepneData.setDate(ostatnie.getDate() + roslina.czestotliwoscDni);
      nastepne = ui.formatujDate(nastepneData.toISOString());
    } else if (roslina.dataDodania && roslina.czestotliwoscDni && !roslina.ostatniePodlanie) {
      const dodana = new Date(roslina.dataDodania);
      const nastepneData = new Date(dodana);
      nastepneData.setDate(dodana.getDate() + roslina.czestotliwoscDni);
      nastepne = ui.formatujDate(nastepneData.toISOString());
    }
    el.szczegolyNastępnePodlewanie.textContent = nastepne;

    pobierzOpisZOgrodio(roslina.nazwa);
  }

  async function pobierzOpisZOgrodio(nazwa) {
    el.szczegolyOpis.innerHTML = '<em>Ładowanie opisu...</em>';
    let opisTekst = '';
    try {
      const searchResp = await fetch(
        `https://api.ogrodio.pl/v1/plants/search?q=${encodeURIComponent(nazwa)}&locale=pl-PL`
      );
      if (!searchResp.ok) throw new Error('Ogrodio search failed');
      const searchData = await searchResp.json();
      const roslina = searchData.data?.[0] || searchData[0] || null;
      if (!roslina || !roslina.slug) throw new Error('Brak rośliny w Ogrodio');

      const detailResp = await fetch(
        `https://api.ogrodio.pl/v1/plants/${roslina.slug}?locale=pl-PL`
      );
      if (!detailResp.ok) throw new Error('Ogrodio detail failed');
      const detail = await detailResp.json();
      const karta = detail.data || detail || {};

      opisTekst = karta.opis || karta.description || karta.summary || '';
      if (!opisTekst && karta.facts) {
        const opisFakt = karta.facts.find(f => f.property && f.property.includes('description'));
        opisTekst = opisFakt ? opisFakt.value : '';
      }

      if (opisTekst) {
        el.szczegolyOpis.innerHTML = `<h3>Opis</h3><p>${opisTekst}</p>`;
      } else {
        el.szczegolyOpis.innerHTML = '<em>Brak opisu w bazie.</em>';
      }
    } catch (err) {
      // Ogrodio niedostępne — spróbuj Wikipedia jako opis
      try {
        const wikiResp = await fetch(
          `https://pl.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&format=json&origin=*&titles=${encodeURIComponent(nazwa)}`
        );
        if (wikiResp.ok) {
          const wikiData = await wikiResp.json();
          const pages = wikiData.query?.pages || {};
          let wikiOpis = '';
          for (const key of Object.keys(pages)) {
            if (pages[key].extract) {
              wikiOpis = pages[key].extract;
              break;
            }
          }
          if (wikiOpis) {
            el.szczegolyOpis.innerHTML = `<h3>Opis</h3><p>${wikiOpis}</p>`;
            opisTekst = wikiOpis;
          } else {
            el.szczegolyOpis.innerHTML = '<em>Brak opisu w bazie.</em>';
          }
        } else {
          el.szczegolyOpis.innerHTML = '<em>Nie udało się wczytać opisu z bazy roślin.</em>';
        }
      } catch (e) {
        el.szczegolyOpis.innerHTML = '<em>Nie udało się wczytać opisu z bazy roślin.</em>';
      }
    }

    // Fallback: Wikipedia + OpenRouter dla szczegółów pielęgnacji
    await pobierzDanePielęgnacyjne(nazwa, opisTekst);
  }

  async function pobierzDanePielęgnacyjne(nazwa, opisZOgrodio) {
    let tekst = opisZOgrodio.trim();

    // Jeśli Ogrodio nie dostarczyło opisu, pobierz z Wikipedia
    if (!tekst) {
      try {
        const wikiResp = await fetch(
          `https://pl.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&format=json&origin=*&titles=${encodeURIComponent(nazwa)}`
        );
        if (wikiResp.ok) {
          const wikiData = await wikiResp.json();
          const pages = wikiData.query?.pages || {};
          for (const key of Object.keys(pages)) {
            if (pages[key].extract) {
              tekst = pages[key].extract;
              break;
            }
          }
        }
      } catch (e) {
        // Wikipedia niedostępne — pozostaw pusty tekst
      }
    }

    if (!tekst) {
      el.szczegolyPielęgnacja.classList.add('hidden');
      return;
    }

    // Wyślij tekst do OpenRouter (model tekstowy) aby wyodrębnić dane pielęgnacyjne
    try {
      const apiKey = window.__KWIATY_API_KEY;
      if (!apiKey) {
        el.szczegolyPielęgnacja.classList.add('hidden');
        return;
      }

      const prompt = `Na podstawie poniższego tekstu z Wikipedii o roślinie "${nazwa}", wyodrębnij informacje o pielęgnacji po polsku. Odpowiedz TYLKO w formacie JSON, bez dodatkowego tekstu:
{
  "podlewanie": "jak często podlewać lub opis",
  "naslonecznienie": "słoneczne / półcieniste / cieniste",
  "wilgotnosc": "suche / umiarkowane / wysokie",
  "opis": "krótki opis rośliny (1-2 zdania)"
}
Jeśli jakiejś informacji nie ma w tekście, wpisz "nieznane".

Tekst: ${tekst}`;

      const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'nvidia/nemotron-3.5-super-vl:free',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
        }),
      });

      if (!resp.ok) throw new Error(`OpenRouter HTTP ${resp.status}`);
      const data = await resp.json();
      const content = data.choices?.[0]?.message?.content || '{}';

      // Wyodrębnij JSON z odpowiedzi (może być owinięty w bloki markdown)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const dane = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      pokażPielęgnację(dane, nazwa);
    } catch (err) {
      console.error('OpenRouter care error:', err);
      el.szczegolyPielęgnacja.classList.add('hidden');
    }
  }

  function pokażPielęgnację(dane, nazwa) {
    el.szczegolyPielęgnacja.classList.remove('hidden');
    el.szczegolyPodlewanie.textContent = dane.podlewanie || 'nieznane';
    el.szczegolyNasłonecznienie.textContent = dane.naslonecznienie || 'nieznane';
    el.szczegolyWilgotność.textContent = dane.wilgotnosc || 'nieznane';

    // Zapisz do localStorage
    if (obecnyIdSzczegoly) {
      storage.edytuj(obecnyIdSzczegoly, {
        pielęgnacja: {
          podlewanie: dane.podlewanie || 'nieznane',
          naslonecznienie: dane.naslonecznienie || 'nieznane',
          wilgotnosc: dane.wilgotnosc || 'nieznane',
          opis: dane.opis || '',
        },
      });
    }
  }

  function podlej() {
    if (!obecnyIdSzczegoly) return;
    storage.podlej(obecnyIdSzczegoly);
    otwórzSzczegóły(obecnyIdSzczegoly);
  }

  function toggleEdycja() {
    if (!obecnyIdSzczegoly) return;
    const roslina = storage.load().find(r => r.id === obecnyIdSzczegoly);
    if (!roslina) return;

    trybEdycji = !trybEdycji;

    if (trybEdycji) {
      // Włącz tryb edycji
      el.inputEdytujNazwa.value = roslina.nazwa;
      el.inputEdytujCzestotliwosc.value = roslina.czestotliwoscDni;
      if (roslina.zdjęcie) {
        el.podgladEdytujZdjecie.innerHTML = `<img src="${roslina.zdjęcie}" alt="Aktualne zdjęcie" style="max-width:100px; max-height:100px; border-radius:8px;">`;
      } else {
        el.podgladEdytujZdjecie.innerHTML = '<span>📷 Zmień zdjęcie</span>';
      }
      el.edytorSzczegolow.classList.remove('hidden');
      el.btnEdytuj.textContent = 'Anuluj';
      el.btnPodlej.disabled = true;
      el.btnUsun.disabled = true;
    } else {
      // Wyłącz tryb edycji bez zapisywania
      el.edytorSzczegolow.classList.add('hidden');
      el.btnEdytuj.textContent = 'Edytuj';
      el.btnPodlej.disabled = false;
      el.btnUsun.disabled = false;
    }
  }

  function zapiszEdycje() {
    if (!obecnyIdSzczegoly) return;
    const nazwa = el.inputEdytujNazwa.value.trim();
    const czestotliwosc = parseInt(el.inputEdytujCzestotliwosc.value, 10);
    if (!nazwa || !czestotliwosc || czestotliwosc < 1) {
      alert('Wpisz poprawną nazwę i częstotliwość podlewania.');
      return;
    }

    const aktualizacja = { nazwa, czestotliwoscDni: czestotliwosc };
    if (aktywneZdjecieEdycja) {
      aktualizacja.zdjęcie = URL.createObjectURL(aktywneZdjecieEdycja);
    }
    storage.edytuj(obecnyIdSzczegoly, aktualizacja);
    aktywneZdjecieEdycja = null;
    el.podgladEdytujZdjecie.innerHTML = '<span>📷 Zmień zdjęcie</span>';
    el.btnEdytuj.textContent = 'Edytuj';
    el.btnPodlej.disabled = false;
    el.btnUsun.disabled = false;
    trybEdycji = false;
    otwórzSzczegóły(obecnyIdSzczegoly);
  }

  function anulujEdycje() {
    el.edytorSzczegolow.classList.add('hidden');
    el.btnEdytuj.textContent = 'Edytuj';
    el.btnPodlej.disabled = false;
    el.btnUsun.disabled = false;
    trybEdycji = false;
  }

  function usunRoślinę() {
    if (!obecnyIdSzczegoly) return;
    if (!confirm('Usunąć tę roślinę?')) return;
    storage.usun(obecnyIdSzczegoly);
    obecnyIdSzczegoly = null;
    renderuj();
  }

  // ---------- Status usług ----------

  async function sprawdźStatusUsług() {
    const usługi = [
      { nazwa: 'localStorage', ok: await sprawdźLocalStorage() },
      { nazwa: 'Ogrodio API', ok: await sprawdźOgrodio() },
      { nazwa: 'Wikipedia API', ok: await sprawdźWikipedia() },
      { nazwa: 'OpenRouter', ok: await sprawdźOpenRouter() },
    ];

    const wszystkieOk = usługi.every(u => u.ok);
    el.statusLampka.textContent = wszystkieOk ? '🟢' : '🔴';

    el.statusElementy.innerHTML = usługi
      .map(u => `<li><span class="status-znak">${u.ok ? '✅' : '❌'}</span> ${u.nazwa}</li>`)
      .join('');
  }

  async function sprawdźLocalStorage() {
    try {
      const test = '__kwiaty_test__';
      localStorage.setItem(test, '1');
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  async function sprawdźOgrodio() {
    try {
      const resp = await fetch('https://api.ogrodio.pl/v1/plants/search?q=monstera&locale=pl-PL', {
        signal: AbortSignal.timeout(5000),
      });
      return resp.ok;
    } catch {
      return false;
    }
  }

  async function sprawdźWikipedia() {
    try {
      const resp = await fetch(
        'https://pl.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&format=json&origin=*&titles=Monstera',
        { signal: AbortSignal.timeout(5000) }
      );
      return resp.ok;
    } catch {
      return false;
    }
  }

  async function sprawdźOpenRouter() {
    const apiKey = window.__KWIATY_API_KEY;
    if (!apiKey) return false;
    try {
      const resp = await fetch('https://openrouter.ai/api/v1/models', {
        method: 'HEAD',
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(5000),
      });
      return resp.ok;
    } catch {
      return false;
    }
  }

  return { inicjalizuj, otwórzSzczegóły };
})();

// Expose app globally so ui.js can call app.otwórzSzczegóły()
window.app = app;

document.addEventListener('DOMContentLoaded', () => app.inicjalizuj());
