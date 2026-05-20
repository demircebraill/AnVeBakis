// pages/Unisex.jsx
import React, { useState, useEffect } from 'react';
import ProductList from '../components/ProductList';

const Unisex = () => {
  const [urunler, setUrunler] = useState([]);
  const [favoriler, setFavoriler] = useState([]);

  useEffect(() => {
    const tumGozlukler = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    setUrunler(tumGozlukler.filter(u => u.kategori?.toLowerCase() === 'unisex'));
    
    // Favorileri de çekelim
    setFavoriler(JSON.parse(localStorage.getItem('favoriler') || '[]'));
  }, []);

  // Sepete ekleme fonksiyonu (Home'dakinin aynısı)
  const sepeteEkle = (urun) => {
     // ... sepete ekleme mantığın
     alert("Sepete eklendi!");
  };

  return (
    <div>
        <h1>Unisex Koleksiyonu</h1>
        <ProductList 
            urunler={urunler} 
            sepeteEkle={sepeteEkle} 
            favoriler={favoriler}
        />
    </div>
  );
};

export default Unisex;