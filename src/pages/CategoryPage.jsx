import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Filter, X, ChevronLeft, ArrowUpDown, Tag } from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { productService } from '../services/productService';
import { useToast } from '../components/Toast';
import { BRAND_NAMES } from '../data/brands';

const FILTER_GROUPS = [
  { id: 'Çerçeve Şekli', baslik: 'Çerçeve Şekli', secenekler: ['Kare', 'Pilot', 'Yuvarlak', 'Oval', 'Cat Eye', 'Geometric'] },
  { id: 'Cam Özelliği',  baslik: 'Cam Özelliği',  secenekler: ['Polarize', 'UV400', 'Mavi Işık'] },
  { id: 'Cam Rengi',     baslik: 'Cam Rengi',      secenekler: ['Siyah', 'Kahverengi', 'Füme', 'Gold', 'Yeşil', 'Mavi'] },
];

const SORT_OPTIONS = [
  { value: 'default',   label: 'Önerilen' },
  { value: 'cheap',     label: 'Fiyat: Artan' },
  { value: 'expensive', label: 'Fiyat: Azalan' },
  { value: 'newest',    label: 'En Yeni' },
];

const EMPTY_FILTERS = { minPrice: '', maxPrice: '', selectedFeatures: {} };

const CategoryPage = ({ defaultCategory } = {}) => {
  const { categoryId, markaAd } = useParams();
  const navigate = useNavigate();
  const { sepeteEkle, favoriIslem, isFavori } = useGlobal();
  const { showToast } = useToast();

  const [anaListe, setAnaListe]       = useState([]);
  const [baslik, setBaslik]           = useState('');
  const [filterOpen, setFilterOpen]   = useState(false);
  const [sortOrder, setSortOrder]     = useState('default');
  const [tempFilters, setTempFilters] = useState(EMPTY_FILTERS);
  const [activeFilters, setActiveFilters] = useState(EMPTY_FILTERS);

  const effectiveCategory = defaultCategory || categoryId;

  // Load and filter by category/brand
  useEffect(() => {
    const all = productService.getAll();
    let list = [];

    if (markaAd) {
      const decoded = decodeURIComponent(markaAd);
      list = all.filter(g => (g.ozellikler?.Marka || '').toLowerCase() === decoded.toLowerCase());
      setBaslik(`${decoded} Koleksiyonu`);
    } else if (effectiveCategory === 'kadin') {
      list = all.filter(g => ['Kadın', 'Unisex'].includes(g.kategori));
      setBaslik('Kadın Koleksiyonu');
    } else if (effectiveCategory === 'erkek') {
      list = all.filter(g => ['Erkek', 'Unisex'].includes(g.kategori));
      setBaslik('Erkek Koleksiyonu');
    } else if (effectiveCategory === 'unisex') {
      list = all.filter(g => g.kategori === 'Unisex');
      setBaslik('Unisex Koleksiyonu');
    } else if (effectiveCategory === 'indirim' || effectiveCategory === 'sale') {
      list = all.filter(g => g.etiket === 'İndirimli' || g.indirimYuzdesi > 0);
      setBaslik('İndirimli Ürünler');
    } else {
      list = all;
      setBaslik('Tüm Ürünler');
    }

    setAnaListe(list);
    setActiveFilters(EMPTY_FILTERS);
    setTempFilters(EMPTY_FILTERS);
    window.scrollTo({ top: 0 });
  }, [effectiveCategory, markaAd]);

  const handleAddCart = useCallback((urun) => {
    sepeteEkle(urun);
    showToast(`${urun.ad} sepete eklendi`, 'success');
  }, [sepeteEkle, showToast]);

  const handleFav = useCallback((urun) => {
    const wasIn = isFavori(urun.id);
    favoriIslem(urun);
    showToast(wasIn ? 'Favorilerden kaldırıldı' : 'Favorilere eklendi', wasIn ? 'info' : 'success');
  }, [favoriIslem, isFavori, showToast]);

  const handleFeatureToggle = useCallback((key, value) => {
    setTempFilters(prev => {
      const cur = prev.selectedFeatures[key] || [];
      const updated = cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value];
      return { ...prev, selectedFeatures: { ...prev.selectedFeatures, [key]: updated } };
    });
  }, []);

  const applyFilters = useCallback(() => {
    setActiveFilters(tempFilters);
    setFilterOpen(false);
  }, [tempFilters]);

  const resetFilters = useCallback(() => {
    setTempFilters(EMPTY_FILTERS);
    setActiveFilters(EMPTY_FILTERS);
  }, []);

  const activeCount = useMemo(() =>
    Object.values(activeFilters.selectedFeatures).flat().length +
    (activeFilters.minPrice ? 1 : 0) + (activeFilters.maxPrice ? 1 : 0),
  [activeFilters]);

  const sergilenen = useMemo(() => {
    let list = anaListe.filter(u => {
      const fiyat = Number(u.fiyat);
      if (activeFilters.minPrice && fiyat < Number(activeFilters.minPrice)) return false;
      if (activeFilters.maxPrice && fiyat > Number(activeFilters.maxPrice)) return false;
      for (const [key, vals] of Object.entries(activeFilters.selectedFeatures)) {
        if (!vals?.length) continue;
        if (!vals.includes(u.ozellikler?.[key])) return false;
      }
      return true;
    });
    if (sortOrder === 'cheap')     list = [...list].sort((a, b) => a.fiyat - b.fiyat);
    if (sortOrder === 'expensive') list = [...list].sort((a, b) => b.fiyat - a.fiyat);
    if (sortOrder === 'newest')    list = [...list].sort((a, b) => b.id - a.id);
    return list;
  }, [anaListe, activeFilters, sortOrder]);

  const backPath  = markaAd ? '/markalar' : '/';
  const backLabel = markaAd ? 'Markalara Dön' : 'Ana Sayfa';

  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* Breadcrumb */}
        <button onClick={() => navigate(backPath)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '24px', padding: 0 }}>
          <ChevronLeft size={16} /> {backLabel}
        </button>

        {/* Page header */}
        <div style={{ borderLeft: '4px solid #D4AF37', paddingLeft: '20px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: '900', color: '#0a0a0a', letterSpacing: '-0.5px' }}>
            {baslik}
          </h1>
          <p style={{ color: '#999', fontSize: '0.85rem', marginTop: '4px', fontWeight: '500' }}>
            {sergilenen.length} ürün listeleniyor
          </p>
        </div>

        {/* Filter / Sort Bar */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '28px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Sort */}
          <select
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
            style={{ padding: '10px 14px', border: '1.5px solid #e5e5e3', borderRadius: '12px', background: '#fff', fontSize: '0.85rem', fontWeight: '600', color: '#333', outline: 'none', cursor: 'pointer' }}
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          {/* Filter button */}
          <button onClick={() => { setTempFilters(activeFilters); setFilterOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: '#0a0a0a', color: '#D4AF37', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', marginLeft: 'auto' }}>
            <Filter size={15} /> Filtrele {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>

        {/* Grid */}
        {sergilenen.length > 0 ? (
          <div className="product-grid">
            {sergilenen.map(gozluk => {
              const fav = isFavori(gozluk.id);
              const hasDiscount = gozluk.etiket === 'İndirimli' || gozluk.indirimYuzdesi > 0;
              const imgs = gozluk.resimler?.length > 0 ? gozluk.resimler : [gozluk.resim];

              return (
                <div key={gozluk.id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative' }}>
                    <Link to={`/urun/${gozluk.id}`}>
                      <div className="product-img-wrapper">
                        <img className="img-primary"   src={imgs[0]}            alt={gozluk.ad} loading="lazy" />
                        <img className="img-secondary" src={imgs[1] || imgs[0]} alt={gozluk.ad} loading="lazy" />
                      </div>
                    </Link>
                    {hasDiscount && (
                      <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#e53e3e', color: '#fff', fontSize: '0.68rem', fontWeight: '700', padding: '4px 9px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '3px', zIndex: 5 }}>
                        <Tag size={10} /> {gozluk.indirimYuzdesi > 0 ? `-%${gozluk.indirimYuzdesi}` : 'İNDİRİM'}
                      </div>
                    )}
                    <button onClick={() => handleFav(gozluk)} style={{ position: 'absolute', top: '10px', right: '10px', background: '#fff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', zIndex: 5 }}>
                      <Heart size={15} fill={fav ? '#e53e3e' : 'none'} color={fav ? '#e53e3e' : '#888'} />
                    </button>
                    {gozluk.stoktaYok && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '800', color: '#e53e3e', letterSpacing: '2px', zIndex: 4 }}>
                        TÜKENDİ
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '14px', flex: 1 }}>
                    <span style={{ fontSize: '0.68rem', fontWeight: '700', color: '#D4AF37', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                      {gozluk.ozellikler?.Marka}
                    </span>
                    <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none' }}>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0a0a0a', margin: '3px 0 6px', lineHeight: '1.3' }}>
                        {gozluk.ad}
                      </h3>
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {hasDiscount && gozluk.eskiFiyat && (
                        <span style={{ fontSize: '0.82rem', color: '#bbb', textDecoration: 'line-through' }}>
                          {gozluk.eskiFiyat?.toLocaleString('tr-TR')} TL
                        </span>
                      )}
                      <span style={{ fontSize: '1.05rem', fontWeight: '800', color: hasDiscount ? '#e53e3e' : '#D4AF37' }}>
                        {gozluk.fiyat?.toLocaleString('tr-TR')} TL
                      </span>
                    </div>
                  </div>
                  <div style={{ padding: '0 14px 14px' }}>
                    {gozluk.stoktaYok ? (
                      <div style={{ textAlign: 'center', padding: '10px', background: '#f5f5f3', borderRadius: '10px', fontSize: '0.78rem', color: '#aaa', fontWeight: '600' }}>
                        Stokta Yok
                      </div>
                    ) : (
                      <button onClick={() => handleAddCart(gozluk)} className="btn-primary" style={{ width: '100%', padding: '10px', fontSize: '0.8rem', borderRadius: '10px' }}>
                        <ShoppingCart size={14} /> Sepete Ekle
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: '#999' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#333', marginBottom: '8px' }}>Ürün bulunamadı</h3>
            <button onClick={resetFilters} style={{ marginTop: '16px', padding: '10px 24px', background: '#0a0a0a', color: '#D4AF37', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontSize: '0.88rem' }}>
              Filtreleri Sıfırla
            </button>
          </div>
        )}
      </div>

      {/* Filter Panel */}
      {filterOpen && (
        <>
          <div className="drawer-overlay" onClick={() => setFilterOpen(false)} />
          <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(380px, 100vw)', background: '#fff', zIndex: 1002, display: 'flex', flexDirection: 'column', animation: 'slideInRight 0.35s cubic-bezier(0.16,1,0.3,1)' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #f0f0ee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: '800', fontSize: '1.1rem', color: '#0a0a0a' }}>Filtrele</h3>
              <button onClick={() => setFilterOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} color="#666" />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              <div style={{ marginBottom: '28px' }}>
                <h4 style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '2px', textTransform: 'uppercase', color: '#bbb', marginBottom: '14px' }}>Fiyat Aralığı (TL)</h4>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" placeholder="Min" value={tempFilters.minPrice}
                    onChange={e => setTempFilters(p => ({ ...p, minPrice: e.target.value }))}
                    className="input-field" style={{ textAlign: 'center' }} />
                  <input type="number" placeholder="Max" value={tempFilters.maxPrice}
                    onChange={e => setTempFilters(p => ({ ...p, maxPrice: e.target.value }))}
                    className="input-field" style={{ textAlign: 'center' }} />
                </div>
              </div>
              {FILTER_GROUPS.map(grup => (
                <div key={grup.id} style={{ marginBottom: '28px' }}>
                  <h4 style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '2px', textTransform: 'uppercase', color: '#bbb', marginBottom: '14px' }}>{grup.baslik}</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {grup.secenekler.map(opt => {
                      const active = tempFilters.selectedFeatures[grup.id]?.includes(opt);
                      return (
                        <button key={opt} onClick={() => handleFeatureToggle(grup.id, opt)} className={`filter-pill ${active ? 'active' : ''}`}>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: '20px 24px', borderTop: '1px solid #f0f0ee', display: 'flex', gap: '10px' }}>
              <button onClick={resetFilters}  className="btn-outline" style={{ flex: 1 }}>Sıfırla</button>
              <button onClick={applyFilters}  className="btn-primary" style={{ flex: 2 }}>Uygula</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CategoryPage;
