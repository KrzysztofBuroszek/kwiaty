import { test, expect, beforeEach } from 'vitest';
import { storage } from '../storage.js';

beforeEach(() => {
  localStorage.clear();
});

test('dodaje roślinę i zapisuje w localStorage', () => {
  expect(storage.load()).toEqual([]);

  const r = storage.dodaj({
    id: '1',
    nazwa: 'Monstera',
    czestotliwoscDni: 7,
    dataDodania: '2026-01-01T00:00:00.000Z',
    ostatniePodlanie: null,
    zdjęcie: ''
  });

  expect(r.nazwa).toBe('Monstera');
  const po = storage.load();
  expect(po).toHaveLength(1);
  expect(po[0].nazwa).toBe('Monstera');
  expect(JSON.parse(localStorage.getItem('kwiaty_rosliny_v1'))[0].nazwa).toBe('Monstera');
});

test('usuwa roślinę po id', () => {
  storage.dodaj({ id: '1', nazwa: 'A', czestotliwoscDni: 7, dataDodania: '2026-01-01', ostatniePodlanie: null, zdjęcie: '' });
  storage.dodaj({ id: '2', nazwa: 'B', czestotliwoscDni: 7, dataDodania: '2026-01-01', ostatniePodlanie: null, zdjęcie: '' });

  storage.usun('1');

  const po = storage.load();
  expect(po).toHaveLength(1);
  expect(po[0].id).toBe('2');
});

test('podlej ustawia ostatniePodlanie na teraz', () => {
  storage.dodaj({ id: '1', nazwa: 'A', czestotliwoscDni: 7, dataDodania: '2026-01-01', ostatniePodlanie: null, zdjęcie: '' });

  storage.podlej('1');

  const po = storage.load()[0];
  expect(po.ostatniePodlanie).not.toBeNull();
  expect(new Date(po.ostatniePodlanie).getTime()).toBeGreaterThan(Date.now() - 60000);
});
