export const STORAGE_KEY = 'kwiaty_rosliny_v1';

export const storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Błąd odczytu localStorage:', e);
      return [];
    }
  },

  save(rosliny) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rosliny));
    } catch (e) {
      console.error('Błąd zapisu localStorage:', e);
    }
  },

  dodaj(roslina) {
    const rosliny = this.load();
    rosliny.push(roslina);
    this.save(rosliny);
    return roslina;
  },

  usun(id) {
    let rosliny = this.load();
    rosliny = rosliny.filter(r => r.id !== id);
    this.save(rosliny);
    return rosliny;
  },

  podlej(id) {
    const rosliny = this.load();
    const roslina = rosliny.find(r => r.id === id);
    if (!roslina) return null;
    roslina.ostatniePodlanie = new Date().toISOString();
    this.save(rosliny);
    return rosliny;
  },

  edytuj(id, aktualizacje) {
    const rosliny = this.load();
    const roslina = rosliny.find(r => r.id === id);
    if (!roslina) return null;
    Object.assign(roslina, aktualizacje);
    this.save(rosliny);
    return roslina;
  }
};
