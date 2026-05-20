import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Tag, ChevronLeft, Filter, X } from 'lucide-react';
import { useGlobal } from '../context/CartContext';

const CategoryPage = () => {
  const { categoryId, markaAd } = useParams(); 
  const { sepeteEkle, favoriIslem, favoriler } = useGlobal();
  
  // State Yönetimi
  const [anaListe, setAnaListe] = useState([]); // Kategoriye ait tüm ürünler
  const [sergilenenUrunler, setSergilenenUrunler] = useState([]); // Filtrelenmiş ürünler
  const [baslik, setBaslik] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Filtre Değerleri State'i
  const [tempFilters, setTempFilters] = useState({ minPrice: '', maxPrice: '', selectedFeatures: {} });
  const [activeFilters, setActiveFilters] = useState({ minPrice: '', maxPrice: '', selectedFeatures: {} });

  // 1. Etki: Sayfa yüklendiğinde veya URL değiştiğinde ana listeyi hazırla
  useEffect(() => {
    const tumGozlukler = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    let filtrelenmis = [];
    
    if (markaAd) {
      filtrelenmis = tumGozlukler.filter(g => g.ozellikler?.Marka?.toLowerCase() === markaAd.toLowerCase());
      setBaslik(`${markaAd} Koleksiyonu`);
    } 
    else if (categoryId === 'kadin') {
      // YENİ: Kadın sayfasında hem Kadın hem de ortak Unisex ürünler sergilenir
      filtrelenmis = tumGozlukler.filter(g => g.kategori === 'Kadın' || g.kategori === 'Unisex');
      setBaslik('Kadın Koleksiyonu');
    } else if (categoryId === 'erkek') {
      // YENİ: Erkek sayfasında hem Erkek hem de ortak Unisex ürünler sergilenir
      filtrelenmis = tumGozlukler.filter(g => g.kategori === 'Erkek' || g.kategori === 'Unisex');
      setBaslik('Erkek Koleksiyonu');
    } else if (categoryId === 'unisex') {
      // YENİ: Sadece bağımsız Unisex sayfasında listeleme
      filtrelenmis = tumGozlukler.filter(g => g.kategori === 'Unisex');
      setBaslik('Unisex Koleksiyonu');
    } else if (categoryId === 'indirim') {
      // GÜNCELLENDİ: Etiketi İndirimli olan veya indirim yüzdesi barındıran tüm ürünler süzülür
      filtrelenmis = tumGozlukler.filter(g => g.etiket === 'İndirimli' || (g.indirimYuzdesi && g.indirimYuzdesi > 0));
      setBaslik('Fırsat Ürünleri (İndirimli)');
    } else {
      filtrelenmis = tumGozlukler;
      setBaslik('Tüm Ürünler');
    }

    setAnaListe(filtrelenmis);
    setSergilenenUrunler(filtrelenmis);
    // Filtreleri sıfırla (Kategori değişince eski filtreler kalmasın)
    const empty = { minPrice: '', maxPrice: '', selectedFeatures: {} };
    setTempFilters(empty);
    setActiveFilters(empty);
  }, [categoryId, markaAd]);

  // 2. Etki: Filtreler uygulandığında listeyi süz
  useEffect(() => {
    let sonuc = anaListe.filter(urun => {
      const fiyat = Number(urun.fiyat);
      const min = activeFilters.minPrice ? fiyat >= Number(activeFilters.minPrice) : true;
      const max = activeFilters.maxPrice ? fiyat <= Number(activeFilters.maxPrice) : true;

      const featureMatch = Object.keys(activeFilters.selectedFeatures).every(key => {
        const seciliOpsiyonlar = activeFilters.selectedFeatures[key];
        if (!seciliOpsiyonlar || seciliOpsiyonlar.length === 0) return true;
        return seciliOpsiyonlar.includes(urun.ozellikler?.[key]);
      });

      return min && max && featureMatch;
    });
    setSergilenenUrunler(sonuc);
  }, [activeFilters, anaListe]);

  const handleFeatureToggle = (key, value) => {
    setTempFilters(prev => {
      const current = prev.selectedFeatures[key] || [];
      const updated = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
      return { ...prev, selectedFeatures: { ...prev.selectedFeatures, [key]: updated } };
    });
  };

  const filtreGruplari = [
    { id: 'Marka', baslik: "Marka", secenekler: ["RAY-BAN", "PRADA", "GUCCI", "TOM FORD", "VOGUE", "OAKLEY"] },
    { id: 'CamRengi', baslik: "Cam Rengi", secenekler: ["Füme", "Siyah", "Kahverengi", "Mavi", "Yeşil"] },
    { id: 'CerceveSekli', baslik: "Çerçeve Şekli", secenekler: ["Kare", "Pilot", "Yuvarlak", "Oval", "Cat Eye"] },
    { id: 'FiltreTipi', baslik: "Filtre Tipi", secenekler: ["Polarize", "UV400", "Mavi Işık"] },
    { id: 'Ekartman', baslik: "Ekartman", secenekler: ["48", "50", "52", "54", "56", "58"] }
  ];

  return (
    <div style={{ position: 'relative' }}>
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .filter-active { border-color: #D4AF37 !important; background: #1a1a1a !important; color: #D4AF37 !important; }
        .urun-kart:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
      `}</style>

      <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', minHeight: '80vh' }}>
        <div style={{ marginBottom: '40px' }}>
          <Link to={markaAd ? "/markalar" : "/"} style={backLinkStyle}>
            <ChevronLeft size={16} /> {markaAd ? "Markalara Dön" : "Ana Sayfaya Dön"}
          </Link>
          <div style={{ borderLeft: '5px solid #D4AF37', paddingLeft: '20px', marginTop: '15px' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>{baslik}</h1>
            <p style={{ color: '#666', marginTop: '5px' }}>{sergilenenUrunler.length} Ürün Listeleniyor</p>
          </div>
        </div>

        <div style={gridStyle}>
          {sergilenenUrunler.length > 0 ? (
            sergilenenUrunler.map((gozluk) => {
              const isFavorited = favoriler.some(f => f.id === gozluk.id);
              // YENİ: İndirim durumunun kontrolü
              const hasIndirim = gozluk.etiket === 'İndirimli' || (gozluk.indirimYuzdesi && gozluk.indirimYuzdesi > 0);

              return (
                <div key={gozluk.id} className="urun-kart" style={cardStyle}>
                  <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={imgContainer}>
                      <img src={gozluk.resim} alt={gozluk.ad} style={imgStyle} />
                      {/* GÜNCELLENDİ: Otomatik hesaplanan yüzde dinamik olarak basılıyor */}
                      {hasIndirim && (
                        <div style={indirimBadge}>
                          <Tag size={12} /> {gozluk.indirimYuzdesi ? `-%${gozluk.indirimYuzdesi} İNDİRİM` : 'İNDİRİM'}
                        </div>
                      )}
                    </div>
                    <div style={{ padding: '15px' }}>
                      <span style={brandStyle}>{gozluk.ozellikler?.Marka || "Optik"}</span>
                      <h3 style={nameStyle}>{gozluk.ad}</h3>
                      
                      {/* GÜNCELLENDİ: İndirim varsa eski çizili fiyat ve yeni fiyat alt alta/yan yana basılır */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        {hasIndirim && gozluk.eskiFiyat && (
                          <span style={eskiPriceStyle}>{gozluk.eskiFiyat} TL</span>
                        )}
                        <span style={{ ...priceStyle, color: hasIndirim ? '#e53e3e' : '#1a1a1a' }}>{gozluk.fiyat} TL</span>
                      </div>
                    </div>
                  </Link>
                  <div style={{ display: 'flex', gap: '10px', padding: '0 15px 15px' }}>
                    <button onClick={() => sepeteEkle(gozluk)} style={cartBtnStyle}><ShoppingCart size={18} /> Ekle</button>
                    <button onClick={() => favoriIslem(gozluk)} style={favBtnStyle}>
                      <Heart size={18} fill={isFavorited ? "red" : "none"} color={isFavorited ? "red" : "#666"} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px 20px' }}>
              <h3 style={{ color: '#888' }}>Kriterlere uygun ürün bulunamadı.</h3>
              <button onClick={() => setActiveFilters({ minPrice: '', maxPrice: '', selectedFeatures: {} })} style={{ color: '#D4AF37', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Filtreleri Temizle</button>
            </div>
          )}
        </div>
      </div>

      <button onClick={() => setIsFilterOpen(true)} style={floatingBtnStyle}>
        <Filter size={20} /> <span>Filtrele</span>
      </button>

      {isFilterOpen && (
        <>
          <div onClick={() => setIsFilterOpen(false)} style={overlayStyle} />
          <div style={filterPaneStyle}>
            <div style={filterHeaderStyle}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Filter size={24} /> Filtreler</h2>
              <X size={28} onClick={() => setIsFilterOpen(false)} style={{ cursor: 'pointer' }} />
            </div>

            <div style={filterBodyStyle}>
              <div style={filterSectionStyle}>
                <h4 style={filterSectionTitle}>Fiyat Aralığı</h4>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" placeholder="Min" value={tempFilters.minPrice} onChange={(e) => setTempFilters({...tempFilters, minPrice: e.target.value})} style={filterInputStyle} />
                  <input type="number" placeholder="Max" value={tempFilters.maxPrice} onChange={(e) => setTempFilters({...tempFilters, maxPrice: e.target.value})} style={filterInputStyle} />
                </div>
              </div>

              {filtreGruplari.map((grup) => (
                <div key={grup.id} style={filterSectionStyle}>
                  <h4 style={filterSectionTitle}>{grup.baslik}</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {grup.secenekler.map(opt => {
                      const isActive = tempFilters.selectedFeatures[grup.id]?.includes(opt);
                      return (
                        <div key={opt} onClick={() => handleFeatureToggle(grup.id, opt)}
                             className={isActive ? 'filter-active' : ''} style={filterLabelStyle}>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div style={filterFooterStyle}>
              <button style={clearBtnStyle} onClick={() => { 
                const reset = { minPrice: '', maxPrice: '', selectedFeatures: {} };
                setTempFilters(reset); setActiveFilters(reset);
              }}>Sıfırla</button>
              <button style={applyBtnStyle} onClick={() => { setActiveFilters(tempFilters); setIsFilterOpen(false); }}>Uygula</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// --- STİLLER ---
const floatingBtnStyle = { position: 'fixed', bottom: '30px', right: '30px', backgroundColor: '#1a1a1a', color: '#D4AF37', border: '2px solid #D4AF37', padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', zIndex: 1000, fontWeight: 'bold', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' };
const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 2000, backdropFilter: 'blur(4px)' };
const filterPaneStyle = { position: 'fixed', top: 0, right: 0, bottom: 0, width: '350px', backgroundColor: '#fff', zIndex: 2001, display: 'flex', flexDirection: 'column', animation: 'slideIn 0.3s ease-out' };
const filterHeaderStyle = { padding: '25px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const filterBodyStyle = { padding: '25px', flex: 1, overflowY: 'auto' };
const filterFooterStyle = { padding: '25px', borderTop: '1px solid #eee', display: 'flex', gap: '10px' };
const filterSectionStyle = { marginBottom: '30px' };
const filterSectionTitle = { fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', marginBottom: '15px', fontWeight: 'bold' };
const filterLabelStyle = { fontSize: '0.85rem', padding: '8px 16px', border: '1px solid #eee', borderRadius: '10px', cursor: 'pointer', backgroundColor: '#fcfcfc', transition: '0.2s' };
const filterInputStyle = { width: '100%', padding: '12px', border: '1px solid #eee', borderRadius: '10px', outline: 'none' };
const clearBtnStyle = { flex: 1, padding: '15px', border: '1px solid #ddd', background: '#fff', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold' };
const applyBtnStyle = { flex: 2, padding: '15px', background: '#1a1a1a', color: '#D4AF37', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' };
const backLinkStyle = { display: 'flex', alignItems: 'center', gap: '5px', textDecoration: 'none', color: '#888', fontSize: '0.9rem' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' };
const cardStyle = { background: '#fff', borderRadius: '15px', border: '1px solid #eee', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' };
const imgContainer = { position: 'relative', height: '250px', background: '#fcfcfc' };
const imgStyle = { width: '100%', height: '100%', objectFit: 'contain', padding: '10px' };
const indirimBadge = { position: 'absolute', top: '10px', right: '10px', background: '#ff4d4d', color: '#fff', padding: '5px 10px', borderRadius: '5px', fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' };
const brandStyle = { fontSize: '0.75rem', fontWeight: 'bold', color: '#D4AF37' };
const nameStyle = { fontSize: '1.1rem', margin: '5px 0', fontWeight: '600' };

// YENİ STİLLER: Fiyat gösterimi için tasarlanmış ek stiller
const priceStyle = { fontSize: '1.2rem', fontWeight: 'bold' };
const eskiPriceStyle = { fontSize: '1rem', color: '#aaa', textDecoration: 'line-through', fontWeight: '500' };

const cartBtnStyle = { flex: 3, background: '#1a1a1a', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '5px' };
const favBtnStyle = { flex: 1, background: '#f5f5f5', border: 'none', borderRadius: '8px', cursor: 'pointer' };

export default CategoryPage;