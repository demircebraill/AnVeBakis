// components/ProductList.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Tag } from 'lucide-react';

// Fonksiyonları prop olarak alıyoruz: { urunler, sepeteEkle, favoriIslem }
const ProductList = ({ urunler, sepeteEkle, favoriIslem, favoriler }) => {
  
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
      {urunler.map((gozluk) => {
        const isFav = favoriler?.some(f => f.id === gozluk.id);
        
        return (
          <div key={gozluk.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
            <img src={gozluk.resim} alt={gozluk.ad} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
            <h3>{gozluk.ad}</h3>
            <p>{gozluk.fiyat} TL</p>
            
            {/* Fonksiyonları burada tetikliyoruz */}
            <button onClick={() => sepeteEkle(gozluk)}>Sepete Ekle</button>
            <button onClick={() => favoriIslem(gozluk)}>
               {isFav ? 'Favorilerden Kaldır' : 'Favorilere Ekle'}
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ProductList;