/* =========================================
   plant-api.js — rozpoznawanie roślin przez OpenRouter
   ========================================= */

export const API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
export const MODEL = 'google/gemini-2.0-flash-exp:free';

/* Klucz API OpenRouter — wpisz w konsoli przeglądarki przed użyciem:
   window.__KWIATY_API_KEY = 'sk-or-v1-...'
   lub utwórz plik .env.local (nie commitujemy go, jest na .gitignore).
*/
export const API_KEY =
  typeof window !== 'undefined' && window.__KWIATY_API_KEY
    ? window.__KWIATY_API_KEY
    : '';

/* Konwertuje plik obrazu na base64 (bez prefixu data:...). */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = String(dataUrl).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
  });
}

/* Rozpoznaj roślinę na zdjęciu przez OpenRouter (model wizyjny).
   Zwraca: { nazwa: string, czestotliwoscDni: number, zrodlo: 'openrouter' }
*/
export async function rozpoznajRoślina(file) {
  if (!file || !(file instanceof File)) {
    throw new Error('Brak pliku obrazu do rozpoznania.');
  }

  const base64 = await fileToBase64(file);

  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Rozpoznaj roślinę na zdjęciu. Odpowiedz TYLKO w formacie JSON, bez żadnego innego tekstu: {"nazwa": "nazwa rośliny po polsku", "czestotliwoscDni": 7}. Podaj szacunkową liczbę dni między podlewaniem.',
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64}`,
              },
            },
          ],
        },
      ],
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter błąd ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';

  /* Wyciągnij JSON z odpowiedzi (modele czasem dodają tekst wokół). */
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        nazwa: parsed.nazwa || 'Nieznana roślina',
        czestotliwoscDni: parsed.czestotliwoscDni || 7,
        zrodlo: 'openrouter',
      };
    } catch (e) {
      /* fallthrough do fallbacku poniżej */
    }
  }

  /* Fallback — jeśli model nie zwrócił poprawnego JSON. */
  return {
    nazwa: content.trim() || 'Nieznana roślina',
    czestotliwoscDni: 7,
    zrodlo: 'openrouter',
  };
}
