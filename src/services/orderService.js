const ORDER_KEY = 'anvebakis_siparisler';

export const SIPARIS_DURUMLARI = ['Onay Bekliyor', 'Hazırlanıyor', 'Kargoda', 'Teslim Edildi', 'İptal'];

export const DURUM_RENK = {
  'Onay Bekliyor': '#f59e0b',
  'Hazırlanıyor':  '#3b82f6',
  'Kargoda':       '#8b5cf6',
  'Teslim Edildi': '#22c55e',
  'İptal':         '#ef4444',
};

export const orderService = {
  getAll() {
    return JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
  },

  getUserOrders(email) {
    if (!email) return [];
    return this.getAll().filter(o => o.kullanici?.email === email);
  },

  add(siparis) {
    const all = this.getAll();
    const yeni = {
      ...siparis,
      id: `ANV-${Date.now()}`,
      tarih: new Date().toISOString(),
      durum: 'Onay Bekliyor',
    };
    localStorage.setItem(ORDER_KEY, JSON.stringify([yeni, ...all]));
    return yeni;
  },

  updateDurum(id, durum) {
    const all = this.getAll().map(o =>
      String(o.id) === String(id) ? { ...o, durum } : o
    );
    localStorage.setItem(ORDER_KEY, JSON.stringify(all));
  },
};
