import React, { useState, useEffect } from 'react';
import ProductList from '../components/ProductList';

const Erkek = () => {
  const [erkekUrunleri, setErkekUrunleri] = useState([]);
  const [favoriler, setFavoriler] = useState([]);

  useEffect(() => {
    // 1. Verileri çek
    const tumGozlukler = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    const mevcutFavoriler = JSON.parse(localStorage.getItem('favoriler') || '[]');
    
    // 2. Filtrele (Buradaki 'erkek' değerinin localStorage'daki verinle aynı olduğundan emin ol)
    const filtered = tumGozlukler.filter(u => u.kategori?.toLowerCase() === 'erkek');
    
    setErkekUrunleri(filtered);
    setFavoriler(mevcutFavoriler);
  }, []);

  // Sepete ekleme fonksiyonu (Home'dakinin aynısı)
  const sepeteEkle = (urun) => {
    const sepet = JSON.parse(localStorage.getItem('sepet') || '[]');
    sepet.push(urun);
    localStorage.setItem('sepet', JSON.stringify(sepet));
    alert(`${urun.ad} sepete eklendi!`);
  };

  // Favori işlemi fonksiyonu
  const favoriIslem = (urun) => {
    let yeniFavoriler = JSON.parse(localStorage.getItem('favoriler') || '[]');
    const isFav = yeniFavoriler.some(f => f.id === urun.id);
    
    if (isFav) {
      yeniFavoriler = yeniFavoriler.filter(f => f.id !== urun.id);
    } else {
      yeniFavoriler.push(urun);
    }
    
    localStorage.setItem('favoriler', JSON.stringify(yeniFavoriler));
    setFavoriler(yeniFavoriler);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>Erkek Koleksiyonu</h1>
      
      {erkekUrunleri.length > 0 ? (
        <ProductList 
          urunler={erkekUrunleri} 
          sepeteEkle={sepeteEkle}
          favoriIslem={favoriIslem}
          favoriler={favoriler}
        />
      ) : (
        <div style={{ textAlign: 'center', marginTop: '50px', color: '#666' }}>
          <h3>Bu kategoride henüz ürün bulunmuyor.</h3>
        </div>
      )}
    </div>
  );
};

export default Erkek;