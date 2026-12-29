/*
 * plant-api.js — rozpoznawanie roślin ze zdjęcia.
 *
 * Poniżej znajduje się SYMULACJA API (placeholder), dzięki czemu aplikacja
 * działa od razu bez klucza. Gdy zdecydujesz się na klucz (Plant.id / OpenRouter),
 * podmień funkcję `rozpoznajRoślina` na prawdziwe wywołanie HTTP.
 */

export const PRZYKŁADOWE_ROŚLINY = [
  { nazwa: 'Monstera deliciosa', czestotliwoscDni: 7 },
  { nazwa: 'Fikus lyrata', czestotliwoscDni: 10 },
  { nazwa: 'Storczyk phalaenopsis', czestotliwoscDni: 14 },
  { nazwa: 'Sukulenta echeveria', czestotliwoscDni: 21 },
  { nazwa: 'Paproć nephrolepis', czestotliwoscDni: 4 },
  { nazwa: 'Zamiokulkas zamiolistny', czestotliwoscDni: 14 },
  { nazwa: 'Sansevieria', czestotliwoscDni: 21 },
  { nazwa: 'Pilea peperomioides', czestotliwoscDni: 7 },
];

/**
 * Symuluje rozpoznawanie rośliny ze zdjęcia.
 * Zwraca obietnicę z { nazwa, czestotliwoscDni }.
 */
export async function rozpoznajRoślina(file) {
  // Symulacja sieci — usuń w wersji produkcyjnej.
  await new Promise(r => setTimeout(r, 1200));

  const losowy = PRZYKŁADOWE_ROŚLINY[Math.floor(Math.random() * PRZYKŁADOWE_ROŚLINY.length)];
  return {
    nazwa: losowy.nazwa,
    czestotliwoscDni: losowy.czestotliwoscDni,
    zrodlo: 'symulacja'
  };
}

/*
 * Szkielet pod prawdziwe API (odkomentuj i uzupełnij kluczem):
 *
 * export async function rozpoznajRoślina(file) {
 *   const formData = new FormData();
 *   formData.append('image', file);
 *
 *   const response = await fetch('https://api.plant.id/v3/identification', {
 *     method: 'POST',
 *     headers: { 'Api-Key': TWÓJ_KLUCZ_API },
 *     body: formData,
 *   });
 *
 *   const data = await response.json();
 *   return {
 *     nazwa: data.suggestions[0].plant_name,
 *     czestotliwoscDni: sugerowanaCzęstotliwość(data.suggestions[0].plant_name),
 *     zrodlo: 'plant.id'
 *   };
 * }
 */
