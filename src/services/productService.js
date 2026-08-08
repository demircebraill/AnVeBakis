import { MOCK_PRODUCTS } from '../data/mockProducts';

const STORAGE_KEY   = 'anvebakis_products';
const DATA_VERSION  = 'v2'; // Yeni marka listesiyle birlikte artırıldı
const VERSION_KEY   = 'anvebakis_data_version';

// Firebase'e geçişte bu fonksiyonların içleri değişecek, imzalar aynı kalacak

export const productService = {
  getAll() {
    // Veri versiyonu değiştiyse eski cache'i temizle
    if (localStorage.getItem(VERSION_KEY) !== DATA_VERSION) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(VERSION_KEY, DATA_VERSION);
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PRODUCTS));
      return MOCK_PRODUCTS;
    }
    return JSON.parse(saved);
  },

  getById(id) {
    return this.getAll().find(p => p.id.toString() === id.toString()) || null;
  },

  save(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  },

  add(product) {
    const all = this.getAll();
    const newProduct = { ...product, id: Date.now() };
    const updated = [...all, newProduct];
    this.save(updated);
    return newProduct;
  },

  update(id, changes) {
    const all = this.getAll().map(p =>
      p.id.toString() === id.toString() ? { ...p, ...changes } : p
    );
    this.save(all);
  },

  remove(id) {
    const updated = this.getAll().filter(p => p.id.toString() !== id.toString());
    this.save(updated);
  },

  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PRODUCTS));
    return MOCK_PRODUCTS;
  },
};
