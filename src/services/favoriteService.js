const STORAGE_KEY = 'anvebakis_favoriler';

// Firebase'e geçişte Firestore'a okuma/yazma yapacak
export const favoriteService = {
  getAll() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  },

  save(favorites) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  },

  toggle(product, current) {
    const exists = current.find(f => f.id === product.id);
    const updated = exists
      ? current.filter(f => f.id !== product.id)
      : [...current, product];
    this.save(updated);
    return { updated, added: !exists };
  },

  isInFavorites(productId, favorites) {
    return favorites.some(f => f.id === productId);
  },
};
