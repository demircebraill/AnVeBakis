// Sepet şu an React Context + state üzerinde yönetiliyor.
// Firebase'e geçişte bu servis Firestore'a yazacak.

export const cartService = {
  // Context aracılığıyla kullanılıyor; bu dosya Firebase geçişi için yer tutucu
  addToCart(product, cart) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      return cart.map(item =>
        item.id === product.id ? { ...item, miktar: item.miktar + 1 } : item
      );
    }
    return [...cart, { ...product, miktar: 1 }];
  },

  removeFromCart(productId, cart) {
    return cart.filter(item => item.id !== productId);
  },

  updateQuantity(productId, quantity, cart) {
    if (quantity < 1) return cart;
    return cart.map(item =>
      item.id === productId ? { ...item, miktar: quantity } : item
    );
  },

  getTotal(cart) {
    return cart.reduce((sum, item) => sum + item.fiyat * item.miktar, 0);
  },

  getTotalCount(cart) {
    return cart.reduce((sum, item) => sum + item.miktar, 0);
  },
};
