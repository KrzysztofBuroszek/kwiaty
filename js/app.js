import { storage } from './storage.js';
import { rozpoznajRoślina } from './plant-api.js';
import { ui } from './ui.js';

export const app = (() => {
  let aktywneZdjecie = null; // File or Data URL preview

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
    // Service status
    statusLampka: document.getElementById('status-lampka'),
    statusLista: document.getElementById('status-lista'),
    statusElementy: document.getElementById('status-elementy'),
    btnZamknijStatus: document.getElementById('btn-zamknij-status'),
    // Manual add
    inputNazwa: document.getElementById('input-nazwa'),
    inputCzestotliwosc: document.getElementById('input-czestotliwosc'),
    btnDodajRecznie: document.getElementById('btn-dodaj-recznie'),
    // Edit details
    btnEdytuj: document.getElementById('btn-edytuj'),
    edytorSzczegolow: document.getElementById('edytor-szczegolow'),
    inputEdytujNazwa: document.getElementById('input-edytuj-nazwa'),
    inputEdytujCzestotliwosc: document.getElementById('input-edytuj-czestotliwosc'),
    btnZapiszEdycje: document.getElementById('btn-zapisz-edytowanie'),
    btnAnulujEdycje: document.getElementById('btn-anuluj-edytowanie'),
    // Expandable description
    btnToggleOpis: document.getElementById('btn-toggle-opis'),
    szczegolyOpisZawartosc: document.getElementById('szczegoly-opis'),
    // Change photo in edit
    inputEdytujZdjecie: document.getElementById('input-edytuj-zdjecie'),
    podgladEdytujZdjecie: document.getElementById('podglad-edytuj-zdjecie'),
  };

  let obecnyIdSzczegoly = null;
  let trybEdycji = false;
  let aktywneZdjecieEdycja = null;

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
    el.btnToggleOpis.addEventListener('click', toggleOpis);
    el.btnWstecz.addEventListener('click', () => {
      ui.ukryj('ekran-szczegoly');
      renderuj();
    });
    el.btnUsun.addEventListener('click', usunRoślinę);

    // Service status
    el.statusLampka.addEventListener('click', () => {
      el.statusLista.classList.toggle('hidden');
    });
    el.btnZamknijStatus.addEventListener('click', () => {
      el.statusLista.classList.add('hidden');
    });

    document.getElementById('btn-dodaj-pusta').addEventListener('click', otwórzDodawanie);
    document.getElementById('btn-dodaj-lista').addEventListener('click', otwórzDodawanie);

    // Check service status at startup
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
    el.podglad.innerHTML = '<span>📷 Choose a plant photo</span>';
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
      alert('Please select an image file.');
      return;
    }
    aktywneZdjecie = file;
    const url = URL.createObjectURL(file);
    el.podglad.innerHTML = `<img src="${url}" alt="Preview">`;
    el.btnRozpoznaj.classList.remove('hidden');
    ui.ukryj('wynik');
  }

  function obsługaZdjęciaEdycji(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }
    aktywneZdjecieEdycja = file;
    const url = URL.createObjectURL(file);
    el.podgladEdytujZdjecie.innerHTML = `<img src="${url}" alt="Preview" style="max-width:100px; max-height:100px; border-radius:8px;">`;
  }

  function toggleOpis() {
    const ukryte = el.szczegolyOpisZawartosc.classList.contains('hidden');
    if (ukryte) {
      el.szczegolyOpisZawartosc.classList.remove('hidden');
      el.btnToggleOpis.textContent = 'Hide description';
    } else {
      el.szczegolyOpisZawartosc.classList.add('hidden');
      el.btnToggleOpis.textContent = 'Show description';
    }
  }

  async function rozpoznaj() {
    if (!aktywneZdjecie) return;
    el.btnRozpoznaj.disabled = true;
    el.btnRozpoznaj.textContent = 'Identifying...';

    try {
      const wynik = await rozpoznajRoślina(aktywneZdjecie);
      el.nazwaRośliny.textContent = wynik.nazwa;
      el.czestotliwosc.textContent = `Water every ${wynik.czestotliwoscDni} days.`;
      ui.pokaz('wynik');
    } catch (err) {
      alert('Failed to identify the plant. Please try again.');
      console.error(err);
    } finally {
      el.btnRozpoznaj.disabled = false;
      el.btnRozpoznaj.textContent = 'Identify plant';
    }
  }

  function zapisz() {
    const nazwa = el.nazwaRośliny.textContent.trim();
    const tekstCzęstotliwość = el.czestotliwosc.textContent;
    const pasuje = tekstCzęstotliwość.match(/every (\d+) days/);
    if (!nazwa || !pasuje) {
      alert('Identify the plant first.');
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
      alert('Enter plant name.');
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
    el.szczegolyCzestotliwosc.textContent = `Water every ${roslina.czestotliwoscDni} days.`;

    const trzeba = ui.czyTrzebaPodlać(roslina);
    el.szczegolyStatus.textContent = trzeba
      ? '⚠️ Time to water the plant.'
      : '✅ Plant does not need watering.';
    el.szczegolyStatus.className = trzeba ? 'status-trzeba' : 'status-ok';

    // Dates
    el.szczegolyDataDodania.textContent = roslina.dataDodania
      ? ui.formatujDate(roslina.dataDodania)
      : '—';

    el.szczegolyDataPodlania.textContent = roslina.ostatniePodlanie
      ? ui.formatujDate(roslina.ostatniePodlanie)
      : 'Never watered';

    // Calculate next watering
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
    el.szczegolyOpis.innerHTML = '<em>Loading description...</em>';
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
        el.szczegolyOpis.innerHTML = `<h3>Description</h3><p>${opisTekst}</p>`;
      } else {
        el.szczegolyOpis.innerHTML = '<em>No description in database.</em>';
      }
    } catch (err) {
      // Ogrodio unavailable — try Wikipedia as description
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
            el.szczegolyOpis.innerHTML = `<h3>Description</h3><p>${wikiOpis}</p>`;
            opisTekst = wikiOpis;
          } else {
            el.szczegolyOpis.innerHTML = '<em>No description in database.</em>';
          }
        } else {
          el.szczegolyOpis.innerHTML = '<em>Unable to load description from plant database.</em>';
        }
      } catch (e) {
        el.szczegolyOpis.innerHTML = '<em>Unable to load description from plant database.</em>';
      }
    }

    // Fallback: Wikipedia + OpenRouter for care details
    await pobierzDanePielęgnacyjne(nazwa, opisTekst);
  }

  async function pobierzDanePielęgnacyjne(nazwa, opisZOgrodio) {
    let tekst = opisZOgrodio.trim();

    // If Ogrodio did not provide description, fetch from Wikipedia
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
        // Wikipedia unavailable — leave empty text
      }
    }

    if (!tekst) {
      el.szczegolyPielęgnacja.classList.add('hidden');
      return;
    }

    // Send text to OpenRouter (text model) to extract care details
    try {
      const apiKey = window.__KWIATY_API_KEY;
      if (!apiKey) {
        el.szczegolyPielęgnacja.classList.add('hidden');
        return;
      }

      const prompt = `Based on the following Wikipedia text about the plant "${nazwa}", extract care information in English. Answer ONLY in JSON format, without additional text:
{
  "watering": "how often to water or description",
  "sunlight": "sun / partial shade / shade",
  "humidity": "dry / moderate / high",
  "description": "brief plant description (1-2 sentences)"
}
If any information is missing from the text, write "unknown".

Text: ${tekst}`;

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

      // Extract JSON from response (may be wrapped in markdown code blocks)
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
    el.szczegolyPodlewanie.textContent = dane.watering || 'unknown';
    el.szczegolyNasłonecznienie.textContent = dane.sunlight || 'unknown';
    el.szczegolyWilgotność.textContent = dane.humidity || 'unknown';

    // Save to localStorage
    if (obecnyIdSzczegoly) {
      storage.edytuj(obecnyIdSzczegoly, {
        pielęgnacja: {
          podlewanie: dane.watering || 'unknown',
          naslonecznienie: dane.sunlight || 'unknown',
          wilgotnosc: dane.humidity || 'unknown',
          opis: dane.description || '',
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
      // Enable edit mode
      el.inputEdytujNazwa.value = roslina.nazwa;
      el.inputEdytujCzestotliwosc.value = roslina.czestotliwoscDni;
      if (roslina.zdjęcie) {
        el.podgladEdytujZdjecie.innerHTML = `<img src="${roslina.zdjęcie}" alt="Current photo" style="max-width:100px; max-height:100px; border-radius:8px;">`;
      } else {
        el.podgladEdytujZdjecie.innerHTML = '<span>📷 Change photo</span>';
      }
      el.edytorSzczegolow.classList.remove('hidden');
      el.btnEdytuj.textContent = 'Cancel';
      el.btnPodlej.disabled = true;
      el.btnUsun.disabled = true;
    } else {
      // Disable edit mode without saving
      el.edytorSzczegolow.classList.add('hidden');
      el.btnEdytuj.textContent = 'Edit';
      el.btnPodlej.disabled = false;
      el.btnUsun.disabled = false;
    }
  }

  function zapiszEdycje() {
    if (!obecnyIdSzczegoly) return;
    const nazwa = el.inputEdytujNazwa.value.trim();
    const czestotliwosc = parseInt(el.inputEdytujCzestotliwosc.value, 10);
    if (!nazwa || !czestotliwosc || czestotliwosc < 1) {
      alert('Enter a valid name and watering frequency.');
      return;
    }

    const aktualizacja = { nazwa, czestotliwoscDni: czestotliwosc };
    if (aktywneZdjecieEdycja) {
      aktualizacja.zdjęcie = URL.createObjectURL(aktywneZdjecieEdycja);
    }
    storage.edytuj(obecnyIdSzczegoly, aktualizacja);
    aktywneZdjecieEdycja = null;
    el.podgladEdytujZdjecie.innerHTML = '<span>📷 Change photo</span>';
    el.btnEdytuj.textContent = 'Edit';
    el.btnPodlej.disabled = false;
    el.btnUsun.disabled = false;
    trybEdycji = false;
    otwórzSzczegóły(obecnyIdSzczegoly);
  }

  function anulujEdycje() {
    el.edytorSzczegolow.classList.add('hidden');
    el.btnEdytuj.textContent = 'Edit';
    el.btnPodlej.disabled = false;
    el.btnUsun.disabled = false;
    trybEdycji = false;
  }

  function usunRoślinę() {
    if (!obecnyIdSzczegoly) return;
    if (!confirm('Delete this plant?')) return;
    storage.usun(obecnyIdSzczegoly);
    obecnyIdSzczegoly = null;
    renderuj();
  }

  // ---------- Service status ----------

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
