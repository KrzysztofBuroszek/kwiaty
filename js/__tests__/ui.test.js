import { test, expect } from 'vitest';
import { ui } from '../ui.js';

test('czyTrzebaPodlać zwraca true gdy brak ostatniego podlania', () => {
  expect(ui.czyTrzebaPodlać({ ostatniePodlanie: null, czestotliwoscDni: 7 })).toBe(true);
});

test('czyTrzebaPodlać zwraca false gdy minęło mniej dni niż częstotliwość', () => {
  const wczoraj = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
  expect(ui.czyTrzebaPodlać({ ostatniePodlanie: wczoraj, czestotliwoscDni: 7 })).toBe(false);
});

test('czyTrzebaPodlać zwraca true gdy minęło więcej dni niż częstotliwość', () => {
  const dawno = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
  expect(ui.czyTrzebaPodlać({ ostatniePodlanie: dawno, czestotliwoscDni: 7 })).toBe(true);
});

test('formatujDate zwraca "nigdy" dla pustej daty', () => {
  expect(ui.formatujDate(null)).toBe('nigdy');
});

test('formatujDate formatuje datę po polsku', () => {
  expect(ui.formatujDate('2026-01-15T10:00:00.000Z')).toContain('sty');
});
