import React, { useState, useEffect } from 'react';
import ProductList from '../components/ProductList';

const Sale = () => {
  const [saleProducts, setSaleProducts] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    // 1. Verileri localStorage'dan al
    const allProducts = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    const savedFavorites = JSON.parse(localStorage.getItem('favoriler') || '[]');
    
    // 2. İndirimli ürünleri filtrele
    const filtered = allProducts.filter(u => 
      u.etiket === 'İndirimli' || (u.indirimYuzdesi && Number(u.indirimYuzdesi) > 0)
    );
    
    setSaleProducts(filtered);
    setFavorites(savedFavorites);
  }, []);

  // Sepete Ekleme Fonksiyonu
  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem('sepet') || '[]');
    cart.push(product);
    localStorage.setItem('sepet', JSON.stringify(cart));
    // MESAJ TÜRKÇE YAPILDI
    alert(`${product.ad} sepete eklendi!`);
  };

  // Favori İşlem Fonksiyonu
  const toggleFavorite = (product) => {
    let savedFavorites = JSON.parse(localStorage.getItem('favoriler') || '[]');
    const isFav = savedFavorites.some(f => f.id === product.id);
    
    if (isFav) {
      savedFavorites = savedFavorites.filter(f => f.id !== product.id);
    } else {
      savedFavorites.push(product);
    }
    
    localStorage.setItem('favoriler', JSON.stringify(savedFavorites));
    setFavorites(savedFavorites);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* BAŞLIK TÜRKÇE YAPILDI */}
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>İndirimli Ürünler</h1>
      
      {saleProducts.length > 0 ? (
        <ProductList 
          urunler={saleProducts} 
          sepeteEkle={addToCart}
          favoriIslem={toggleFavorite}
          favoriler={favorites}
        />
      ) : (
        <div style={{ textAlign: 'center', marginTop: '50px', color: '#666' }}>
          {/* BOŞ SAYFA MESAJI TÜRKÇE YAPILDI */}
          <h3>Şu an indirimli ürün bulunmuyor.</h3>
        </div>
      )}
    </div>
  );
};

export default Sale;