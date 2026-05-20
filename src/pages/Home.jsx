import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Heart, PlusCircle, Filter, X, Star, MoreVertical, Trash2, ShieldAlert, Tag } from 'lucide-react'; 
import { useGlobal } from '../context/CartContext'; 

// GÜNCELLENMİŞ VE SAĞLAMLAŞTIRILMIŞ VARSAYILAN ÜRÜNLER (Resim linkleri yenilendi)
const VARSAYILAN_GOZLUKLER = [
  { 
    id: 1, 
    ad: "Rayban Klasik Siyah", 
    fiyat: 3420, 
    resim: "https://images.unsplash.com/photo-1511499767350-a1590fdb7351?q=80&w=600&auto=format&fit=crop", 
    resimler: ["https://images.unsplash.com/photo-1511499767350-a1590fdb7351?q=80&w=600&auto=format&fit=crop"], 
    etiket: "Haftanın Ürünü", 
    ozellikler: { "Marka": "RAY-BAN", "Cam Rengi": "Siyah", "Çerçeve Şekli": "Kare", "Cam Özelliği": "Polarize", "Ekartman": "54" }, 
    kategori: "Erkek", 
    stoktaYok: false 
  },
  { 
    id: 2, 
    ad: "Rayban2 Gold Seri", 
    fiyat: 4500, 
    resim: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=600&auto=format&fit=crop", 
    resimler: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=600&auto=format&fit=crop"], 
    etiket: "Haftanın Ürünü", 
    ozellikler: { "Marka": "RAY-BAN", "Cam Rengi": "Yeşil", "Çerçeve Şekli": "Pilot", "Cam Özelliği": "UV400", "Ekartman": "58" }, 
    kategori: "Unisex", 
    stoktaYok: true 
  },
  { 
    id: 3, 
    ad: "Rayban3 Retro Kemik", 
    fiyat: 750, 
    resim: "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=80&w=600&auto=format&fit=crop", 
    resimler: ["https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=80&w=600&auto=format&fit=crop"], 
    etiket: "Haftanın Ürünü", 
    ozellikler: { "Marka": "PRADA", "Cam Rengi": "Kahverengi", "Çerçeve Şekli": "Oval", "Cam Özelliği": "UV400", "Ekartman": "52" }, 
    kategori: "Kadın", 
    stoktaYok: false 
  }
];

// RESİM KUTUSU: İçerideki esnemeyi kontrol altına alıyoruz
const imgWrapper = { 
  width: '100%', 
  height: '240px', 
  backgroundColor: '#fdfdfd', 
  borderRadius: '20px', 
  overflow: 'hidden', 
  position: 'relative', 
  display: 'flex', 
  alignItems: 'center', 
  justifyContent: 'center',
  padding: '20px' 
};

// RESİM STİLİ: Resmin kutuyu dikeyde tam doldurmasını ve orantılı esnemesini zorluyoruz
const imgStyle = { 
  width: '100%', 
  height: '100%', 
  objectFit: 'contain', 
  display: 'block',
  flexShrink: 0 
};

const HoverImage = ({ anaResim, tumResimler, altText }) => {
  const resimListesi = tumResimler && tumResimler.length > 0 ? tumResimler : [anaResim];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered || resimListesi.length <= 1) {
      setCurrentIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % resimListesi.length);
    }, 1000);
    return () => clearInterval(interval);
  }, [isHovered, resimListesi]);

  return (
    <div style={imgWrapper} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <img src={resimListesi[currentIdx]} alt={altText} style={{ ...imgStyle, transition: 'all 0.3s ease' }} />
      {isHovered && resimListesi.length > 1 && (
        <div style={dotsContainerStyle}>
          {resimListesi.map((_, i) => (
            <div key={i} style={{ ...dotStyle, backgroundColor: i === currentIdx ? '#D4AF37' : '#ccc', transform: i === currentIdx ? 'scale(1.2)' : 'scale(1)' }} />
          ))}
        </div>
      )}
    </div>
  );
};

const Home = () => {
  const { sepeteEkle, favoriler, favoriIslem } = useGlobal();
  const [tumGozlukler, setTumGozlukler] = useState([]);
  const [sortOrder, setSortOrder] = useState('default');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMenuId, setActiveMenuId] = useState(null); 
  
  const carouselRef = useRef(null);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  
  const location = useLocation();
  const categoryFromUrl = location.pathname.split('/')[1];

  const [activeFilters, setActiveFilters] = useState(() => {
    const saved = localStorage.getItem('activeFilters');
    return saved ? JSON.parse(saved) : { minPrice: '', maxPrice: '', selectedFeatures: {} };
  });

  const [tempFilters, setTempFilters] = useState(activeFilters);
  const navigate = useNavigate();

  const tokenKey = localStorage.getItem('userToken');
  const userData = JSON.parse(localStorage.getItem('userData')) || null;
  const isAdmin = !!tokenKey && (localStorage.getItem('isAdmin') === 'true' || (userData && userData.role === 'admin'));

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const urlSearchParam = queryParams.get('search') || '';
    setSearchTerm(urlSearchParam);
  }, [location.search]);

  useEffect(() => {
    const localVeri = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    if (localVeri.length === 0) {
      setTumGozlukler(VARSAYILAN_GOZLUKLER);
      localStorage.setItem('gozlukler', JSON.stringify(VARSAYILAN_GOZLUKLER));
    } else {
      setTumGozlukler([...localVeri]);
    }
  }, []);

  useEffect(() => {
    const slider = carouselRef.current;
    if (!slider || isCarouselHovered) return;

    const interval = setInterval(() => {
      if (slider.scrollLeft + slider.clientWidth >= slider.scrollWidth) {
        slider.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        slider.scrollBy({ left: 310, behavior: 'smooth' });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isCarouselHovered, tumGozlukler]);

  useEffect(() => {
    if (isFilterOpen) {
      setTempFilters(activeFilters);
    }
  }, [isFilterOpen, activeFilters]);

  useEffect(() => {
    const closeMenu = () => setActiveMenuId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  const haftaninUrunToggle = (id, e) => {
    e.stopPropagation();
    const guncelListe = tumGozlukler.map(urun => {
      if (urun.id === id) {
        return { ...urun, etiket: urun.etiket === "Haftanın Ürünü" ? "Normal" : "Haftanın Ürünü" };
      }
      return urun;
    });
    setTumGozlukler(guncelListe);
    localStorage.setItem('gozlukler', JSON.stringify(guncelListe));
  };

  const urunSilHandler = (id, e) => {
    e.stopPropagation();
    if (window.confirm("Bu ürünü tüm sistemden tamamen silmek istediğinize emin misiniz?")) {
      const kalanlar = tumGozlukler.filter(u => u.id !== id);
      setTumGozlukler(kalanlar);
      localStorage.setItem('gozlukler', JSON.stringify(kalanlar));
      setActiveMenuId(null);
    }
  };

  const stokDurumToggle = (id, e) => {
    e.stopPropagation();
    const guncelListe = tumGozlukler.map(urun => {
      if (urun.id === id) {
        return { ...urun, stoktaYok: !urun.stoktaYok };
      }
      return urun;
    });
    setTumGozlukler(guncelListe);
    localStorage.setItem('gozlukler', JSON.stringify(guncelListe));
    setActiveMenuId(null);
  };

  const haftaninUrunleri = tumGozlukler.filter(u => u.etiket === "Haftanın Ürünü");
  
  const handleScroll = (direction) => {
    const slider = carouselRef.current;
    if (!slider) return;
    const scrollAmount = direction === 'left' ? -300 : 300;
    slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const filtrelenmisGozlukler = tumGozlukler.filter(urun => {
    const searchMatch = urun.ad.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        (urun.ozellikler?.Marka || "").toLowerCase().includes(searchTerm.toLowerCase());
                        const categoryMatch = (categoryFromUrl === 'erkek' || categoryFromUrl === 'kadin' || categoryFromUrl === 'unisex') 
        ? (urun.kategori || "").toLowerCase() === categoryFromUrl.toLowerCase() 
        : true;

    const price = Number(urun.fiyat);
    const minMatch = activeFilters.minPrice ? price >= Number(activeFilters.minPrice) : true;
    const maxMatch = activeFilters.maxPrice ? price <= Number(activeFilters.maxPrice) : true;

    const featureMatch = Object.keys(activeFilters.selectedFeatures).every(key => {
      const selectedOptions = activeFilters.selectedFeatures[key];
      if (!selectedOptions || selectedOptions.length === 0) return true;
      const urunDegeri = (urun.ozellikler?.[key] || "").toLowerCase().trim();
      return searchMatch && categoryMatch && minMatch && maxMatch && featureMatch;
});

    return searchMatch && minMatch && maxMatch && featureMatch;
  });
  
  const siralanmisGozlukler = [...filtrelenmisGozlukler].sort((a, b) => {
    if (sortOrder === 'expensive') return b.fiyat - a.fiyat;
    if (sortOrder === 'cheap') return a.fiyat - b.fiyat;
    return 0; 
  });

  const handleFeatureToggle = (key, value) => {
    setTempFilters(prev => {
      const current = prev.selectedFeatures[key] || [];
      const updated = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
      return { ...prev, selectedFeatures: { ...prev.selectedFeatures, [key]: updated } };
    });
  };

  const applyFilters = () => {
    setActiveFilters(tempFilters);
    localStorage.setItem('activeFilters', JSON.stringify(tempFilters));
    setIsFilterOpen(false);
  };

  const resetFilters = () => {
    const empty = { minPrice: '', maxPrice: '', selectedFeatures: {} };
    setTempFilters(empty);
    setActiveFilters(empty);
    localStorage.removeItem('activeFilters');
  };

  const clearSearch = () => {
    navigate('/');
  };

  const filtreGruplari = [
    { id: 'Marka', baslik: "Marka", secenekler: ["RAY-BAN", "PRADA", "GUCCI", "VOGUE", "Inesta"] },
    { id: 'Cam Rengi', baslik: "Cam Rengi", secenekler: ["Füme", "Siyah", "Kahverengi", "Mavi", "Yeşil"] },
    { id: 'Çerçeve Şekli', baslik: "Çerçeve Şekli", secenekler: ["Kare", "Pilot", "Yuvarlak", "Oval", "Cat Eye"] },
    { id: 'Cam Özelliği', baslik: "Cam Özelliği", secenekler: ["Polarize", "UV400", "Mavi Işık"] }
  ];

  return (
    <div style={{ position: 'relative', minHeight: '100vh', backgroundColor: '#fff' }}>
      {isAdmin && (
        <div style={adminBarStyle}>
          <div style={adminInnerStyle}>
            <span style={adminTitleStyle}>Yönetici Paneli Aktif — Sol üstteki üç noktadan (...) stoğu ve ürün varlığını yönetebilirsiniz.</span>
            <button onClick={() => navigate('/admin')} style={adminBtnStyle}><PlusCircle size={16} /> Ürün Ekle/Düzenle</button>
          </div>
        </div>
      )}

      <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
        <style>{`
          .gozluk-kart { overflow: hidden; }
          .gozluk-kart:hover { 
            transform: translateY(-10px); 
            border-color: #D4AF37 !important;
            box-shadow: 0 10px 25px rgba(212, 175, 55, 0.2), 0 4px 10px rgba(0, 0, 0, 0.05) !important;
          }
          .filter-label-active { border-color: #D4AF37 !important; background: #1a1a1a !important; color: #D4AF37 !important; }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        `}</style>

        <h1 style={titleStyle}>AN VE BAKIŞ</h1>

        {/* ================= VİTRİN ÜRÜNLERİ BÖLÜMÜ ================= */}
        {haftaninUrunleri.length > 0 && !searchTerm && (
          <div style={{ marginBottom: '50px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '20px', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Star size={22} fill="#D4AF37" color="#D4AF37" /> HAFTANIN VİTRİN ÜRÜNLERİ
            </h2>
            
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button onClick={() => handleScroll('left')} style={{ ...navArrowStyle, left: '-20px' }}>&#8249;</button>

              <div 
                ref={carouselRef}
                className="hide-scrollbar"
                onMouseEnter={() => setIsCarouselHovered(true)}
                onMouseLeave={() => setIsCarouselHovered(false)}
                style={carouselContainerStyle}
              >
                {haftaninUrunleri.map((gozluk) => {
                  const hasIndirim = gozluk.etiket === 'İndirimli' || (gozluk.indirimYuzdesi && gozluk.indirimYuzdesi > 0);

                  return (
                    <div key={`slider-${gozluk.id}`} style={carouselCardStyle} className="gozluk-kart">
                      <div style={{ position: 'relative' }}>
                        {isAdmin && (
                          <div style={{ position: 'absolute', top: '15px', left: '15px', zIndex: 30 }}>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === `slider-${gozluk.id}` ? null : `slider-${gozluk.id}`); }} 
                              style={threeDotBtnStyle}
                            >
                              <MoreVertical size={18} color="#1a1a1a" />
                            </button>
                            {activeMenuId === `slider-${gozluk.id}` && (
                              <div style={dropdownMenuStyle} onClick={(e) => e.stopPropagation()}>
                                <button onClick={(e) => stokDurumToggle(gozluk.id, e)} style={menuItemStyle}>
                                  <ShieldAlert size={16} color="#D4AF37" /> {gozluk.stoktaYok ? "Stoğu Aktif Et" : "Stok Bitti Yap"}
                                </button>
                                <button onClick={(e) => urunSilHandler(gozluk.id, e)} style={{ ...menuItemStyle, color: '#ff4d4d' }}>
                                  <Trash2 size={16} color="#ff4d4d" /> Ürünü Kaldır
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <HoverImage anaResim={gozluk.resim} tumResimler={gozluk.resimler} altText={gozluk.ad} />
                        </Link>

                        {/* HATA DÜZELTME: Stil inline hale getirildi (isAdmin bağımlılığı çözüldü) */}
                        {hasIndirim && (
                          <div style={{
                            position: 'absolute', top: '15px', right: isAdmin ? '55px' : '15px',
                            background: '#ff4d4d', color: '#fff', padding: '6px 12px', borderRadius: '8px',
                            fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', zIndex: 10
                          }}>
                            <Tag size={12} /> {gozluk.indirimYuzdesi ? `-%${gozluk.indirimYuzdesi}` : 'İNDİRİM'}
                          </div>
                        )}

                        {isAdmin && (
                          <button onClick={(e) => haftaninUrunToggle(gozluk.id, e)} style={actionBtnStyle}>
                            <Star size={18} fill="#D4AF37" color="#D4AF37" />
                          </button>
                        )}
                      </div>
                      
                      <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={cardTitleStyle}>{gozluk.ad}</h3>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '5px' }}>
                          {hasIndirim && gozluk.eskiFiyat && (
                            <span style={eskiPriceStyle}>{gozluk.eskiFiyat} TL</span>
                          )}
                          <span style={{ ...cardPriceStyle, color: hasIndirim ? '#e53e3e' : '#D4AF37' }}>{gozluk.fiyat} TL</span>
                        </div>
                      </Link>
                      
                      {!isAdmin && (
                        gozluk.stoktaYok ? (
                          <div style={outOfStockBadgeStyle}>Çok Yakında Yeniden Stokta!</div>
                        ) : (
                          <button onClick={() => sepeteEkle(gozluk)} style={cartButtonStyle}>
                            <ShoppingCart size={18} /> Sepete Ekle
                          </button>
                        )
                      )}
                    </div>
                  );
                })}
              </div>

              <button onClick={() => handleScroll('right')} style={{ ...navArrowStyle, right: '-20px' }}>&#8250;</button>
            </div>
          </div>
        )}

        {/* ================= ÜST AKSİYON BARI ================= */}
        <div style={topActionsStyle}>
          {searchTerm && (
            <div style={searchBadgeStyle}>
              <span>Aranan Kelime: <strong>"{searchTerm}"</strong></span>
              <X size={16} onClick={clearSearch} style={{ cursor: 'pointer' }} />
            </div>
          )}
          
          <button onClick={() => setIsFilterOpen(true)} style={inlineFilterBtnStyle}>
            <Filter size={18} />
            <span>Filtrele {Object.values(activeFilters.selectedFeatures).flat().length > 0 && `(${Object.values(activeFilters.selectedFeatures).flat().length})`}</span>
          </button>

          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} style={sortSelectStyle}>
            <option value="default">Sıralama: Önerilen</option>
            <option value="expensive">Pahalıdan Ucuza</option>
            <option value="cheap">Ucuzdan Pahalıya</option>
          </select>
        </div>

        <h2 style={resultsCountStyle}>
          {searchTerm || Object.values(activeFilters.selectedFeatures).flat().length > 0 
            ? `Bulunan Sonuçlar (${siralanmisGozlukler.length})` 
            : `Tüm Koleksiyon (${siralanmisGozlukler.length})`}
        </h2>
        
{/* --- BURAYI DEĞİŞTİRİN --- */}
{siralanmisGozlukler.length > 0 ? (
  <div style={gridStyle}>
    {siralanmisGozlukler.map((gozluk) => {
      /* ... mevcut ürün kartlarınız buraya gelecek ... */
    })}
  </div>
) : (
  <div style={{ textAlign: 'center', padding: '80px', color: '#666' }}>
    <h2 style={{ fontSize: '1.5rem' }}>Bu kategoride ürün bulunamadı.</h2>
    <p>Diğer kategorilerimize göz atmak ister misiniz?</p>
  </div>
)}
{/* ================= TÜM ÜRÜNLER IZGARASI ================= */}
        
        {siralanmisGozlukler.length > 0 ? (
          <div style={gridStyle}>
            {siralanmisGozlukler.map((gozluk) => {
              const isFav = favoriler.some(f => f.id === gozluk.id);
              const isHaftaninUrunu = gozluk.etiket === "Haftanın Ürünü";
              const hasIndirim = gozluk.etiket === 'İndirimli' || (gozluk.indirimYuzdesi && gozluk.indirimYuzdesi > 0);
              
              return (
                <div key={gozluk.id} style={cardStyle} className="gozluk-kart">
                  <div style={{ position: 'relative' }}>
                    {isAdmin && (
                      <div style={{ position: 'absolute', top: '15px', left: '15px', zIndex: 30 }}>
                        <button onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === gozluk.id ? null : gozluk.id); }} style={threeDotBtnStyle}>
                          <MoreVertical size={18} color="#1a1a1a" />
                        </button>
                        {activeMenuId === gozluk.id && (
                          <div style={dropdownMenuStyle} onClick={(e) => e.stopPropagation()}>
                            <button onClick={(e) => stokDurumToggle(gozluk.id, e)} style={menuItemStyle}>
                              <ShieldAlert size={16} color="#D4AF37" /> {gozluk.stoktaYok ? "Stoğu Aktif Et" : "Stok Bitti Yap"}
                            </button>
                            <button onClick={(e) => urunSilHandler(gozluk.id, e)} style={{ ...menuItemStyle, color: '#ff4d4d' }}>
                              <Trash2 size={16} color="#ff4d4d" /> Ürünü Kaldır
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <HoverImage anaResim={gozluk.resim} tumResimler={gozluk.resimler} altText={gozluk.ad} />
                    </Link>
                    {hasIndirim && (
                      <div style={{ position: 'absolute', top: '15px', right: isAdmin ? '55px' : '15px', background: '#ff4d4d', color: '#fff', padding: '6px 12px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', zIndex: 10 }}>
                        <Tag size={12} /> {gozluk.indirimYuzdesi ? `-%${gozluk.indirimYuzdesi} İNDİRİM` : 'İNDİRİM'}
                      </div>
                    )}
                    {isAdmin ? (
                      <button onClick={(e) => haftaninUrunToggle(gozluk.id, e)} style={actionBtnStyle}>
                        <Star size={18} fill={isHaftaninUrunu ? '#D4AF37' : 'none'} color={isHaftaninUrunu ? '#D4AF37' : '#1a1a1a'} />
                      </button>
                    ) : (
                      <button onClick={() => favoriIslem(gozluk)} style={actionBtnStyle}>
                        <Heart size={18} fill={isFav ? '#ff4d4d' : 'none'} color={isFav ? '#ff4d4d' : '#1a1a1a'} />
                      </button>
                    )}
                  </div>
                  <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <h3 style={cardTitleStyle}>{gozluk.ad}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minHeight: '30px' }}>
                      {hasIndirim && gozluk.eskiFiyat && <span style={eskiPriceStyle}>{gozluk.eskiFiyat} TL</span>}
                      <span style={{ ...cardPriceStyle, color: hasIndirim ? '#e53e3e' : '#D4AF37' }}>{gozluk.fiyat} TL</span>
                    </div>
                    {gozluk.stoktaYok && <div style={{ color: '#ff4d4d', fontSize: '0.8rem', fontWeight: 'bold', marginTop: '5px' }}>TÜKENDİ</div>}
                  </Link>
                  {!isAdmin && (gozluk.stoktaYok ? <div style={outOfStockBadgeStyle}>Stoklarımız Tükenmiştir</div> : <button onClick={() => sepeteEkle(gozluk)} style={cartButtonStyle}><ShoppingCart size={18} /> Sepete Ekle</button>)}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <h2>Bu kategoride veya kriterlerde ürün bulunamadı.</h2>
          </div>
        )}
      </div>

      <button onClick={() => setIsFilterOpen(true)} style={floatingBtnStyle}>
        <Filter size={20} /> 
        <span>Filtrele {Object.values(activeFilters.selectedFeatures).flat().length > 0 && `(${Object.values(activeFilters.selectedFeatures).flat().length})`}</span>
      </button>

      {isFilterOpen && (
        <>
          <div onClick={() => setIsFilterOpen(false)} style={overlayStyle} />
          <div style={filterPaneStyle}>
            <div style={filterHeaderStyle}>
              <h3 style={{ margin: 0 }}>Filtrele</h3>
              <X onClick={() => setIsFilterOpen(false)} style={{ cursor: 'pointer' }} />
            </div>
            <div style={filterBodyStyle}>
              <div style={filterSectionStyle}>
                <h4 style={filterSectionTitle}>Fiyat Aralığı</h4>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" placeholder="Min" value={tempFilters.minPrice} onChange={(e) => setTempFilters({...tempFilters, minPrice: e.target.value})} style={filterInputStyle} />
                  <input type="number" placeholder="Max" value={tempFilters.maxPrice} onChange={(e) => setTempFilters({...tempFilters, maxPrice: e.target.value})} style={filterInputStyle} />
                </div>
              </div>
              {filtreGruplari.map(grup => (
                <div key={grup.id} style={filterSectionStyle}>
                  <h4 style={filterSectionTitle}>{grup.baslik}</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {grup.secenekler.map(opt => {
                      const isActive = tempFilters.selectedFeatures[grup.id]?.includes(opt);
                      return (
                        <div key={opt} onClick={() => handleFeatureToggle(grup.id, opt)} className={isActive ? 'filter-label-active' : ''} style={filterLabelStyle}>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div style={filterFooterStyle}>
              <button style={clearBtnStyle} onClick={resetFilters}>Sıfırla</button>
              <button style={applyBtnStyle} onClick={applyFilters}>Uygula</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// --- STİLLER ---
const navArrowStyle = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  backgroundColor: '#fff',
  border: '1px solid #eee',
  borderRadius: '50%',
  width: '40px',
  height: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  zIndex: 40,
  fontSize: '1.8rem',
  color: '#1a1a1a',
  lineHeight: '0',
  transition: 'all 0.2s ease',
  userSelect: 'none',
  ':hover': {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    borderColor: '#1a1a1a'
  }
};
const dotsContainerStyle = { position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.85)', padding: '5px 10px', borderRadius: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', zIndex: 5 };
const dotStyle = { width: '6px', height: '6px', borderRadius: '50%', transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)' };

const carouselContainerStyle = { 
  display: 'flex', 
  gap: '20px', 
  overflowX: 'auto', 
  paddingTop: '15px', 
  paddingBottom: '15px', 
  scrollBehavior: 'smooth', 
  width: '100%' 
};
const carouselCardStyle = { border: '1px solid #e5e5e5', borderRadius: '25px', padding: '15px', backgroundColor: '#fff', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative', minWidth: '280px', maxWidth: '280px', flexShrink: 0 };

const adminBarStyle = { background: '#1a1a1a', padding: '12px 0', borderBottom: '2px solid #D4AF37' };
const adminInnerStyle = { maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px' };
const adminTitleStyle = { color: '#D4AF37', fontWeight: 'bold', fontSize: '0.9rem' };
const adminBtnStyle = { background: '#D4AF37', border: 'none', color: '#1a1a1a', padding: '6px 15px', cursor: 'pointer', borderRadius: '5px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' };
const titleStyle = { textAlign: 'center', margin: '40px 0', fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1.5px', color: '#1a1a1a' };

const topActionsStyle = { display: 'flex', gap: '15px', marginBottom: '40px', alignItems: 'center', width: '100%', flexWrap: 'wrap', justifyContent: 'flex-end' };
const searchBadgeStyle = { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 18px', background: '#f5f5f5', borderRadius: '12px', fontSize: '0.9rem', marginRight: 'auto' };

const inlineFilterBtnStyle = { display: 'flex', alignItems: 'center', gap: '8px', padding: '0 20px', height: '46px', border: '1px solid #1a1a1a', background: '#1a1a1a', color: '#D4AF37', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', transition: '0.2s', flexShrink: 0 };
const sortSelectStyle = { padding: '0 15px', borderRadius: '12px', border: '1px solid #eee', outline: 'none', cursor: 'pointer', backgroundColor: '#fff', minWidth: '160px', height: '46px', flexShrink: 0 };
const resultsCountStyle = { fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '20px', color: '#666' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' };
const cardStyle = { border: '1px solid #e5e5e5', borderRadius: '25px', padding: '15px', backgroundColor: '#fff', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative' };

const cardTitleStyle = { fontSize: '1.1rem', margin: '15px 0 5px', fontWeight: '600' };
const cardPriceStyle = { fontWeight: 'bold', fontSize: '1.3rem', margin: '0' };
const eskiPriceStyle = { fontSize: '1rem', color: '#aaa', textDecoration: 'line-through', fontWeight: '500' };

const cartButtonStyle = { marginTop: '15px', width: '100%', background: '#1a1a1a', color: '#fff', border: 'none', padding: '14px', borderRadius: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 'bold' };
const outOfStockBadgeStyle = { 
  marginTop: '15px', 
  width: '100%', 
  background: '#f5f5f5', 
  color: '#888', 
  padding: '14px', 
  borderRadius: '15px', 
  textAlign: 'center', 
  fontWeight: 'bold', 
  fontSize: '0.9rem', 
  border: '1px dashed #ccc',
  boxSizing: 'border-box',  
  display: 'block'          
};
const actionBtnStyle = { position: 'absolute', top: '15px', right: '15px', background: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', zIndex: 10 };

const threeDotBtnStyle = { background: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' };
const dropdownMenuStyle = { position: 'absolute', top: '42px', left: '0', background: '#fff', border: '1px solid #eee', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.15)', minWidth: '160px', padding: '5px', display: 'flex', flexDirection: 'column', gap: '2px' };
const menuItemStyle = { background: 'none', border: 'none', width: '100%', padding: '10px 12px', textAlign: 'left', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '8px', color: '#1a1a1a', transition: '0.2s' };

const floatingBtnStyle = { position: 'fixed', bottom: '30px', right: '30px', backgroundColor: '#1a1a1a', color: '#D4AF37', border: '2px solid #D4AF37', padding: '16px 28px', borderRadius: '50px', cursor: 'pointer', zIndex: 1000, fontWeight: 'bold', display: 'flex', gap: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' };
const overlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 2000, backdropFilter: 'blur(5px)' };
const filterPaneStyle = { position: 'fixed', top: 0, right: 0, bottom: 0, width: '360px', backgroundColor: '#fff', zIndex: 2001, display: 'flex', flexDirection: 'column', animation: 'slideIn 0.3s ease-out' };
const filterHeaderStyle = { padding: '30px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const filterBodyStyle = { padding: '30px', flex: 1, overflowY: 'auto' };
const filterSectionStyle = { marginBottom: '35px' };
const filterSectionTitle = { fontSize: '0.8rem', color: '#bbb', textTransform: 'uppercase', marginBottom: '15px', fontWeight: '800', letterSpacing: '1.2px' };
const filterLabelStyle = { padding: '10px 18px', border: '1px solid #eee', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', transition: '0.2s' };
const filterInputStyle = { width: '100%', padding: '12px', border: '1px solid #eee', borderRadius: '12px', outline: 'none' };
const filterFooterStyle = { padding: '30px', borderTop: '1px solid #eee', display: 'flex', gap: '10px' };
const clearBtnStyle = { flex: 1, padding: '16px', border: '1px solid #ddd', background: '#fff', borderRadius: '15px', cursor: 'pointer', fontWeight: 'bold' };
const applyBtnStyle = { flex: 2, padding: '16px', background: '#1a1a1a', color: '#D4AF37', border: 'none', borderRadius: '15px', cursor: 'pointer', fontWeight: 'bold' };

export default Home;