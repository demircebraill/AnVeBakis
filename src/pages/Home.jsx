import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart, Heart, Filter, X, Star,
  MoreVertical, Trash2, ShieldAlert,
  PlusCircle, ChevronLeft, ChevronRight, ArrowUpDown, Sparkles, ChevronDown, ChevronUp
} from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { productService } from '../services/productService';
import { useToast } from '../components/Toast';
import { BRAND_NAMES } from '../data/brands';

const SORT_OPTIONS = [
  { value: 'default',   label: 'Önerilen' },
  { value: 'cheap',     label: 'Fiyat: Artan' },
  { value: 'expensive', label: 'Fiyat: Azalan' },
  { value: 'newest',    label: 'En Yeni' },
  { value: 'popular',   label: 'En Popüler' },
];

const EMPTY_FILTERS = { minPrice: '', maxPrice: '', selectedFeatures: {} };
const ITEMS_PER_PAGE = 12;

// ─── Sidebar Section ──────────────────────────────────────────────────────────
const SidebarSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="sidebar-section">
      <button
        onClick={() => setOpen(p => !p)}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginBottom: open ? 10 : 0, fontFamily: 'inherit' }}
      >
        <span style={{ fontSize: '0.66rem', fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', color: '#999' }}>{title}</span>
        {open ? <ChevronUp size={13} color="#ccc" /> : <ChevronDown size={13} color="#ccc" />}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
};

// ─── Sidebar Filter ───────────────────────────────────────────────────────────
const SidebarFilter = ({ activeFilters, setActiveFilters, genderFilter, setGenderFilter, showNew, setShowNew, showPopular, setShowPopular, onReset }) => {
  const toggle = useCallback((key, value) => {
    setActiveFilters(prev => {
      const cur = prev.selectedFeatures[key] || [];
      const updated = cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value];
      return { ...prev, selectedFeatures: { ...prev.selectedFeatures, [key]: updated } };
    });
  }, [setActiveFilters]);

  const isActive = (key, value) => !!(activeFilters.selectedFeatures[key]?.includes(value));

  const activeCount = Object.values(activeFilters.selectedFeatures).flat().length +
    (activeFilters.minPrice ? 1 : 0) + (activeFilters.maxPrice ? 1 : 0);

  return (
    <div className="sidebar-filter-area">
      {/* Header */}
      <div style={{ padding: '16px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#111' }}>
          Filtrele {activeCount > 0 && <span style={{ color: '#D4AF37', fontSize: '0.75rem' }}>({activeCount})</span>}
        </span>
        {activeCount > 0 && (
          <button onClick={onReset} style={{ fontSize: '0.72rem', color: '#D4AF37', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>
            Sıfırla
          </button>
        )}
      </div>

      {/* Gender */}
      <SidebarSection title="Cinsiyet">
        {[['all','Tümü'],['kadın','Kadın'],['erkek','Erkek'],['unisex','Unisex']].map(([v,l]) => (
          <button key={v} onClick={() => setGenderFilter(v)} style={{
            display: 'block', width: '100%', textAlign: 'left', padding: '5px 8px',
            background: genderFilter === v ? '#fdf8ee' : 'none',
            border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: '0.82rem',
            fontWeight: genderFilter === v ? 700 : 400,
            color: genderFilter === v ? '#D4AF37' : '#555', fontFamily: 'inherit',
          }}>
            {l}
          </button>
        ))}
      </SidebarSection>

      {/* Brand */}
      <SidebarSection title="Marka" defaultOpen={false}>
        <div style={{ maxHeight: 200, overflowY: 'auto', scrollbarWidth: 'none' }}>
          {BRAND_NAMES.map(brand => {
            const active = isActive('Marka', brand);
            return (
              <label key={brand} className={`sidebar-check-item${active ? ' active' : ''}`}>
                <input type="checkbox" checked={active} onChange={() => toggle('Marka', brand)} style={{ accentColor: '#D4AF37', flexShrink: 0 }} />
                {brand}
              </label>
            );
          })}
        </div>
      </SidebarSection>

      {/* Price */}
      <SidebarSection title="Fiyat Aralığı (TL)">
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="number" placeholder="Min" value={activeFilters.minPrice}
            onChange={e => setActiveFilters(p => ({ ...p, minPrice: e.target.value }))}
            className="input-field" style={{ padding: '8px 10px', textAlign: 'center', fontSize: '0.8rem' }} />
          <input type="number" placeholder="Max" value={activeFilters.maxPrice}
            onChange={e => setActiveFilters(p => ({ ...p, maxPrice: e.target.value }))}
            className="input-field" style={{ padding: '8px 10px', textAlign: 'center', fontSize: '0.8rem' }} />
        </div>
      </SidebarSection>

      {/* Frame shape */}
      <SidebarSection title="Çerçeve Şekli">
        {['Kare','Pilot','Yuvarlak','Oval','Cat Eye','Geometric'].map(opt => {
          const active = isActive('Çerçeve Şekli', opt);
          return (
            <label key={opt} className={`sidebar-check-item${active ? ' active' : ''}`}>
              <input type="checkbox" checked={active} onChange={() => toggle('Çerçeve Şekli', opt)} style={{ accentColor: '#D4AF37' }} />
              {opt}
            </label>
          );
        })}
      </SidebarSection>

      {/* Lens color */}
      <SidebarSection title="Cam Rengi">
        {['Siyah','Kahverengi','Füme','Gold','Yeşil','Mavi'].map(opt => {
          const active = isActive('Cam Rengi', opt);
          return (
            <label key={opt} className={`sidebar-check-item${active ? ' active' : ''}`}>
              <input type="checkbox" checked={active} onChange={() => toggle('Cam Rengi', opt)} style={{ accentColor: '#D4AF37' }} />
              {opt}
            </label>
          );
        })}
      </SidebarSection>

      {/* Lens type */}
      <SidebarSection title="Cam Özelliği">
        {['Polarize','UV400','Mavi Işık'].map(opt => {
          const active = isActive('Cam Özelliği', opt);
          return (
            <label key={opt} className={`sidebar-check-item${active ? ' active' : ''}`}>
              <input type="checkbox" checked={active} onChange={() => toggle('Cam Özelliği', opt)} style={{ accentColor: '#D4AF37' }} />
              {opt}
            </label>
          );
        })}
      </SidebarSection>

      {/* Toggles */}
      <SidebarSection title="Özellikler">
        <label className={`sidebar-check-item${showNew ? ' active' : ''}`}>
          <input type="checkbox" checked={showNew} onChange={e => setShowNew(e.target.checked)} style={{ accentColor: '#D4AF37' }} />
          Yeni Ürünler
        </label>
        <label className={`sidebar-check-item${showPopular ? ' active' : ''}`}>
          <input type="checkbox" checked={showPopular} onChange={e => setShowPopular(e.target.checked)} style={{ accentColor: '#D4AF37' }} />
          Popüler
        </label>
      </SidebarSection>
    </div>
  );
};

// ─── Product Card ─────────────────────────────────────────────────────────────
const ProductCard = ({ gozluk, isAdmin, onFavToggle, isFav, onAddCart, onStockToggle, onDelete, onFeaturedToggle }) => {
  const hasDiscount = gozluk.etiket === 'İndirimli' || (gozluk.indirimYuzdesi > 0);
  const isFeatured  = gozluk.etiket === 'Haftanın Ürünü';
  const [menuOpen, setMenuOpen]     = useState(false);
  const [hoverCart, setHoverCart]   = useState(false);
  const [activeImg, setActiveImg]   = useState(0);
  const menuRef = useRef(null);
  const cardRef = useRef(null);

  const imgs = useMemo(() =>
    gozluk.resimler?.length > 0 ? gozluk.resimler : [gozluk.resim].filter(Boolean),
  [gozluk.resimler, gozluk.resim]);

  // Close admin menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  // Atasun-style: image changes by mouse X position
  const handleMouseMove = useCallback((e) => {
    if (imgs.length <= 1) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    setActiveImg(Math.min(Math.floor(x * imgs.length), imgs.length - 1));
  }, [imgs.length]);

  const handleMouseLeave = useCallback(() => setActiveImg(0), []);

  return (
    <div
      ref={cardRef}
      className="product-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* ── Image ── */}
      <div style={{ position: 'relative' }}>
        <Link to={`/urun/${gozluk.id}`}>
          <div className="product-img-wrapper">
            {imgs.map((src, i) => (
              <img key={i} src={src} alt={gozluk.ad} loading="lazy"
                style={{ opacity: i === activeImg ? 1 : 0, zIndex: i === activeImg ? 1 : 0 }} />
            ))}
            {/* Zone dots */}
            {imgs.length > 1 && (
              <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 4, zIndex: 5 }}>
                {imgs.map((_, i) => (
                  <div key={i} style={{
                    width: i === activeImg ? 14 : 5, height: 3, borderRadius: 2,
                    background: i === activeImg ? '#fff' : 'rgba(255,255,255,0.5)',
                    transition: 'all 0.2s',
                  }} />
                ))}
              </div>
            )}
          </div>
        </Link>

        {/* Badges */}
        {hasDiscount && (
          <div style={discountBadgeStyle}>-{gozluk.indirimYuzdesi > 0 ? `${gozluk.indirimYuzdesi}%` : 'İND'}</div>
        )}
        {!hasDiscount && isFeatured && (
          <div style={featuredBadgeStyle}>VİTRİN</div>
        )}
        {gozluk.stoktaYok && (
          <div style={outOfStockOverlay}>TÜKENDİ</div>
        )}

        {/* Admin menu */}
        {isAdmin && (
          <div ref={menuRef} style={{ position: 'absolute', top: 8, left: 8, zIndex: 20 }}>
            <button onClick={(e) => { e.preventDefault(); setMenuOpen(p => !p); }} style={iconCircleBtn}>
              <MoreVertical size={13} />
            </button>
            {menuOpen && (
              <div style={adminMenuStyle}>
                <button onClick={() => { onFeaturedToggle(gozluk.id); setMenuOpen(false); }} style={adminMenuItemStyle}>
                  <Star size={13} fill={isFeatured ? '#D4AF37' : 'none'} color="#D4AF37" />
                  {isFeatured ? "Vitrin'den Çıkar" : 'Vitrine Ekle'}
                </button>
                <button onClick={() => { onStockToggle(gozluk.id); setMenuOpen(false); }} style={adminMenuItemStyle}>
                  <ShieldAlert size={13} color="#D4AF37" />
                  {gozluk.stoktaYok ? 'Stoğu Aç' : 'Stok Bitti'}
                </button>
                <div style={{ height: 1, background: '#f0f0ee', margin: '4px 0' }} />
                <button onClick={() => { onDelete(gozluk.id); setMenuOpen(false); }} style={{ ...adminMenuItemStyle, color: '#e53e3e' }}>
                  <Trash2 size={13} color="#e53e3e" /> Sil
                </button>
              </div>
            )}
          </div>
        )}

        {/* Fav / Star */}
        {!isAdmin ? (
          <button onClick={(e) => { e.preventDefault(); onFavToggle(gozluk); }} style={{ ...iconCircleBtn, position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
            <Heart size={14} fill={isFav ? '#e53e3e' : 'none'} color={isFav ? '#e53e3e' : '#aaa'} />
          </button>
        ) : (
          <button onClick={() => onFeaturedToggle(gozluk.id)} title="Vitrin" style={{ ...iconCircleBtn, position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
            <Star size={14} fill={isFeatured ? '#D4AF37' : 'none'} color={isFeatured ? '#D4AF37' : '#ccc'} />
          </button>
        )}
      </div>

      {/* ── Info ── */}
      <div style={{ padding: '10px 12px 0', flex: 1 }}>
        <span style={brandLabelStyle}>{gozluk.ozellikler?.Marka || 'Optik'}</span>
        <Link to={`/urun/${gozluk.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
          <h3 style={cardNameStyle}>{gozluk.ad}</h3>
        </Link>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
          <span style={{ ...priceStyle, color: hasDiscount ? '#e53e3e' : '#111' }}>
            {gozluk.fiyat.toLocaleString('tr-TR')} TL
          </span>
          {hasDiscount && gozluk.eskiFiyat && (
            <span style={oldPriceStyle}>{gozluk.eskiFiyat.toLocaleString('tr-TR')} TL</span>
          )}
        </div>
      </div>

      {/* ── Button ── */}
      {!isAdmin && (
        <div style={{ padding: '8px 10px 10px' }}>
          {gozluk.stoktaYok ? (
            <div style={soldOutBtnStyle}>Stokta Yok</div>
          ) : (
            <button
              onClick={() => onAddCart(gozluk)}
              onMouseEnter={() => setHoverCart(true)}
              onMouseLeave={() => setHoverCart(false)}
              style={{
                width: '100%', padding: '8px 0',
                background: hoverCart ? '#D4AF37' : '#0a0a0a',
                color: hoverCart ? '#0a0a0a' : '#fff',
                border: 'none', borderRadius: 9,
                fontSize: '0.78rem', fontWeight: 700,
                cursor: 'pointer', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: 5,
                transition: 'background 0.2s, color 0.2s',
                fontFamily: 'inherit',
              }}
            >
              <ShoppingCart size={13} /> Sepete Ekle
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Pagination ───────────────────────────────────────────────────────────────
const Pagination = ({ total, current, perPage, onChange }) => {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;

  const getRange = () => {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, '…', pages];
    if (current >= pages - 3) return [1, '…', pages-4, pages-3, pages-2, pages-1, pages];
    return [1, '…', current-1, current, current+1, '…', pages];
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 40, marginBottom: 40 }}>
      <button onClick={() => onChange(current - 1)} disabled={current === 1} style={{ ...pgBtn, opacity: current === 1 ? 0.35 : 1 }}>
        <ChevronLeft size={15} />
      </button>
      {getRange().map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} style={{ padding: '0 4px', color: '#ccc', fontSize: '0.85rem' }}>…</span>
        ) : (
          <button key={p} onClick={() => onChange(p)} style={{
            ...pgBtn,
            background: p === current ? '#0a0a0a' : '#fff',
            color:      p === current ? '#D4AF37' : '#444',
            fontWeight: p === current ? 700 : 400,
            borderColor: p === current ? '#0a0a0a' : '#e5e5e3',
          }}>{p}</button>
        )
      )}
      <button onClick={() => onChange(current + 1)} disabled={current === pages} style={{ ...pgBtn, opacity: current === pages ? 0.35 : 1 }}>
        <ChevronRight size={15} />
      </button>
    </div>
  );
};

// ─── Main Home ────────────────────────────────────────────────────────────────
const Home = () => {
  const { sepeteEkle, favoriler, favoriIslem, isFavori } = useGlobal();
  const { showToast } = useToast();
  const location  = useLocation();
  const navigate  = useNavigate();

  const [products, setProducts]         = useState([]);
  const [sortOrder, setSortOrder]       = useState('default');
  const [filterOpen, setFilterOpen]     = useState(false);   // mobile drawer
  const [searchTerm, setSearchTerm]     = useState('');
  const [activeFilters, setActiveFilters] = useState(EMPTY_FILTERS);
  const [tempFilters, setTempFilters]     = useState(EMPTY_FILTERS);
  const [genderFilter, setGenderFilter]   = useState('all');
  const [showNew, setShowNew]             = useState(false);
  const [showPopular, setShowPopular]     = useState(false);
  const [sortMenuOpen, setSortMenuOpen]   = useState(false);
  const [currentPage, setCurrentPage]     = useState(1);
  const carouselRef = useRef(null);
  const sortMenuRef = useRef(null);

  const isAdmin = !!localStorage.getItem('userToken') &&
    (localStorage.getItem('isAdmin') === 'true' ||
     JSON.parse(localStorage.getItem('userData') || 'null')?.role === 'admin');

  useEffect(() => { setProducts(productService.getAll()); }, []);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get('search') || '';
    setSearchTerm(q);
  }, [location.search]);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const close = (e) => { if (sortMenuRef.current && !sortMenuRef.current.contains(e.target)) setSortMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [sortMenuOpen]);

  // Reset to page 1 when filters change
  useEffect(() => { setCurrentPage(1); }, [searchTerm, activeFilters, genderFilter, showNew, showPopular, sortOrder]);

  // Carousel auto-scroll
  useEffect(() => {
    const slider = carouselRef.current;
    if (!slider) return;
    const tick = setInterval(() => {
      if (slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 4) {
        slider.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        slider.scrollBy({ left: 300, behavior: 'smooth' });
      }
    }, 3500);
    return () => clearInterval(tick);
  }, [products]);

  const refreshProducts = useCallback(() => setProducts(productService.getAll()), []);

  const handleAddCart = useCallback((urun) => {
    sepeteEkle(urun);
    showToast(`${urun.ad} sepete eklendi`, 'success');
  }, [sepeteEkle, showToast]);

  const handleFavToggle = useCallback((urun) => {
    const wasIn = isFavori(urun.id);
    favoriIslem(urun);
    showToast(wasIn ? 'Favorilerden kaldırıldı' : 'Favorilere eklendi', wasIn ? 'info' : 'success');
  }, [favoriIslem, isFavori, showToast]);

  const handleStockToggle = useCallback((id) => {
    productService.update(id, { stoktaYok: !products.find(p => p.id === id)?.stoktaYok });
    refreshProducts();
  }, [products, refreshProducts]);

  const handleDelete = useCallback((id) => {
    if (!window.confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
    productService.remove(id);
    refreshProducts();
    showToast('Ürün silindi', 'info');
  }, [refreshProducts, showToast]);

  const handleFeaturedToggle = useCallback((id) => {
    const cur = products.find(p => p.id === id);
    productService.update(id, { etiket: cur?.etiket === 'Haftanın Ürünü' ? 'Normal' : 'Haftanın Ürünü' });
    refreshProducts();
  }, [products, refreshProducts]);

  // Mobile drawer filter handlers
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
    setActiveFilters(EMPTY_FILTERS);
    setTempFilters(EMPTY_FILTERS);
    setGenderFilter('all');
    setShowNew(false);
    setShowPopular(false);
  }, []);

  const mobileActiveCount = useMemo(() =>
    Object.values(tempFilters.selectedFeatures).flat().length +
    (tempFilters.minPrice ? 1 : 0) + (tempFilters.maxPrice ? 1 : 0),
  [tempFilters]);

  const filtered = useMemo(() => {
    let list = products.filter(u => {
      const s = searchTerm.toLowerCase();
      if (s && !u.ad.toLowerCase().includes(s) && !(u.ozellikler?.Marka || '').toLowerCase().includes(s)) return false;
      if (genderFilter !== 'all' && (u.kategori || '').toLowerCase() !== genderFilter) return false;
      const price = Number(u.fiyat);
      if (activeFilters.minPrice && price < Number(activeFilters.minPrice)) return false;
      if (activeFilters.maxPrice && price > Number(activeFilters.maxPrice)) return false;
      for (const [key, vals] of Object.entries(activeFilters.selectedFeatures)) {
        if (!vals || vals.length === 0) continue;
        if (!vals.includes(u.ozellikler?.[key])) return false;
      }
      if (showNew && u.etiket !== 'Haftanın Ürünü') return false;
      if (showPopular && u.etiket !== 'Popüler') return false;
      return true;
    });
    if (sortOrder === 'cheap')     list = [...list].sort((a, b) => a.fiyat - b.fiyat);
    if (sortOrder === 'expensive') list = [...list].sort((a, b) => b.fiyat - a.fiyat);
    if (sortOrder === 'newest')    list = [...list].sort((a, b) => b.id - a.id);
    if (sortOrder === 'popular')   list = [...list].sort((a, b) => (b.etiket === 'Popüler' ? 1 : 0) - (a.etiket === 'Popüler' ? 1 : 0));
    return list;
  }, [products, searchTerm, genderFilter, activeFilters, showNew, showPopular, sortOrder]);

  const pageProducts = useMemo(() =>
    filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
  [filtered, currentPage]);

  const featured = useMemo(() => products.filter(p => p.etiket === 'Haftanın Ürünü'), [products]);
  const currentSortLabel = SORT_OPTIONS.find(o => o.value === sortOrder)?.label || 'Önerilen';

  const cardProps = (gozluk) => ({
    gozluk, isAdmin,
    isFav: isFavori(gozluk.id),
    onFavToggle: handleFavToggle,
    onAddCart: handleAddCart,
    onStockToggle: handleStockToggle,
    onDelete: handleDelete,
    onFeaturedToggle: handleFeaturedToggle,
  });

  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      <style>{`
        .admin-menu-item:hover { background: #fafafa; }
        .sort-option:hover { background: #f9f9f7; }
        .filter-body::-webkit-scrollbar { width: 4px; }
        .filter-body::-webkit-scrollbar-thumb { background: #ddd; border-radius: 2px; }
        .sidebar-check-item input { margin: 0; }
      `}</style>

      {/* Admin Bar */}
      {isAdmin && (
        <div style={{ background: '#0a0a0a', borderBottom: '2px solid #D4AF37', padding: '10px 24px' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#D4AF37', fontSize: '0.8rem', fontWeight: 600 }}>
              ⚙ Yönetici Modu — Ürün üzerindeki menüden stok ve vitrin yönetimi yapabilirsiniz.
            </span>
            <button onClick={() => navigate('/admin')} style={{ background: '#D4AF37', color: '#0a0a0a', border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'inherit' }}>
              <PlusCircle size={13} /> Ürün Ekle
            </button>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 20px' }}>

        {/* Page Header */}
        <div style={{ padding: '40px 0 28px', textAlign: 'center' }}>
          <p className="section-label">Lüks Gözlük Koleksiyonu</p>
          <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 3rem)', fontWeight: 900, letterSpacing: '-2px', margin: '8px 0 4px', color: '#0a0a0a' }}>
            AN VE BAKIŞ
          </h1>
          <div className="gold-divider" style={{ margin: '12px auto 0' }} />
        </div>

        {/* Featured Carousel */}
        {featured.length > 0 && !searchTerm && (
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <p className="section-label">Öne Çıkanlar</p>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#111', letterSpacing: '-0.5px', marginTop: 4 }}>
                  Haftanın Vitrin Ürünleri
                </h2>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => carouselRef.current?.scrollBy({ left: -280, behavior: 'smooth' })} style={arrowBtnStyle}>
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => carouselRef.current?.scrollBy({ left: 280, behavior: 'smooth' })} style={arrowBtnStyle}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            <div ref={carouselRef} className="hide-scrollbar" style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 4 }}>
              {featured.map(g => (
                <div key={g.id} style={{ minWidth: 220, maxWidth: 220, flexShrink: 0 }}>
                  <ProductCard key={g.id} {...cardProps(g)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sort + Mobile filter bar */}
        <div style={{ marginBottom: 20, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {searchTerm && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', background: '#f5f5f3', borderRadius: 30, fontSize: '0.83rem', marginRight: 'auto' }}>
              <span>Arama: <strong>"{searchTerm}"</strong></span>
              <X size={13} style={{ cursor: 'pointer' }} onClick={() => navigate('/')} />
            </div>
          )}

          {/* Gender tabs */}
          <div style={{ display: 'flex', gap: 4, background: '#f5f5f3', borderRadius: 10, padding: 3 }}>
            {[['all','Tümü'],['kadın','Kadın'],['erkek','Erkek'],['unisex','Unisex']].map(([v,l]) => (
              <button key={v} onClick={() => setGenderFilter(v)} style={{
                padding: '6px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                background: genderFilter === v ? '#0a0a0a' : 'transparent',
                color: genderFilter === v ? '#D4AF37' : '#777',
                transition: 'all 0.2s', fontFamily: 'inherit',
              }}>
                {l}
              </button>
            ))}
          </div>

          {/* Toggles */}
          <button onClick={() => setShowNew(p => !p)} className={`filter-pill${showNew ? ' active' : ''}`}>
            <Sparkles size={12} /> Yeni
          </button>
          <button onClick={() => setShowPopular(p => !p)} className={`filter-pill${showPopular ? ' active' : ''}`}>
            <Star size={12} /> Popüler
          </button>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            {/* Sort */}
            <div ref={sortMenuRef} style={{ position: 'relative' }}>
              <button onClick={() => setSortMenuOpen(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', border: '1.5px solid #e5e5e3', borderRadius: 10, background: '#fff', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, color: '#111', fontFamily: 'inherit' }}>
                <ArrowUpDown size={13} /> {currentSortLabel}
              </button>
              {sortMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, background: '#fff', border: '1px solid #eee', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.1)', overflow: 'hidden', minWidth: 170, zIndex: 100 }}>
                  {SORT_OPTIONS.map(opt => (
                    <button key={opt.value} className="sort-option"
                      onClick={() => { setSortOrder(opt.value); setSortMenuOpen(false); }}
                      style={{ width: '100%', padding: '10px 14px', background: sortOrder === opt.value ? '#fafaf7' : 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: '0.85rem', fontWeight: sortOrder === opt.value ? 700 : 500, color: sortOrder === opt.value ? '#D4AF37' : '#333', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f5f5f3', fontFamily: 'inherit' }}>
                      {sortOrder === opt.value && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#D4AF37', flexShrink: 0 }} />}
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Results count */}
        <p style={{ fontSize: '0.82rem', color: '#aaa', marginBottom: 16, fontWeight: 500 }}>
          {filtered.length} ürün · Sayfa {currentPage}/{Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))}
        </p>

        {/* ── Two-column layout: Sidebar + Grid ── */}
        <div className="layout-with-sidebar">

          {/* Sidebar (desktop only, hidden by CSS on mobile) */}
          <SidebarFilter
            activeFilters={activeFilters}
            setActiveFilters={setActiveFilters}
            genderFilter={genderFilter}
            setGenderFilter={setGenderFilter}
            showNew={showNew}
            setShowNew={setShowNew}
            showPopular={showPopular}
            setShowPopular={setShowPopular}
            onReset={resetFilters}
          />

          {/* Main content */}
          <div className="main-content-area">
            {pageProducts.length > 0 ? (
              <>
                <div className="product-grid">
                  {pageProducts.map(g => <ProductCard key={g.id} {...cardProps(g)} />)}
                </div>
                <Pagination
                  total={filtered.length}
                  current={currentPage}
                  perPage={ITEMS_PER_PAGE}
                  onChange={(p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '80px 20px', color: '#999' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔍</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#333', marginBottom: 8 }}>Ürün bulunamadı</h3>
                <p style={{ fontSize: '0.87rem' }}>Filtrelerinizi değiştirerek tekrar deneyin.</p>
                <button onClick={resetFilters} style={{ marginTop: 16, padding: '10px 22px', background: '#0a0a0a', color: '#D4AF37', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'inherit' }}>
                  Filtreleri Sıfırla
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Fixed Mobile FAB Filter Button ── */}
      <button
        onClick={() => { setTempFilters(activeFilters); setFilterOpen(true); }}
        className="mobile-filter-fab"
        style={{
          position: 'fixed', bottom: 24, right: 20, zIndex: 999,
          background: '#0a0a0a', color: '#D4AF37',
          border: 'none', borderRadius: 30,
          padding: '12px 20px', gap: 8,
          fontWeight: 700, fontSize: '0.85rem', fontFamily: 'inherit',
          boxShadow: '0 4px 20px rgba(0,0,0,0.35)',
          cursor: 'pointer', alignItems: 'center',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
      >
        <Filter size={15} />
        Filtrele
        {Object.values(activeFilters.selectedFeatures).flat().length + (activeFilters.minPrice ? 1 : 0) + (activeFilters.maxPrice ? 1 : 0) > 0 && (
          <span style={{ background: '#D4AF37', color: '#0a0a0a', borderRadius: '50%', width: 18, height: 18, fontSize: '0.65rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginLeft: 2 }}>
            {Object.values(activeFilters.selectedFeatures).flat().length + (activeFilters.minPrice ? 1 : 0) + (activeFilters.maxPrice ? 1 : 0)}
          </span>
        )}
      </button>

      {/* ── Mobile Drawer Filter ── */}
      {filterOpen && (
        <>
          <div className="drawer-overlay" onClick={() => setFilterOpen(false)} />
          <div style={filterPanelStyle}>
            <div style={filterHeaderStyle}>
              <div>
                <h3 style={{ fontWeight: 800, fontSize: '1rem', color: '#111' }}>Filtrele</h3>
                {mobileActiveCount > 0 && <span style={{ fontSize: '0.75rem', color: '#D4AF37', fontWeight: 600 }}>{mobileActiveCount} filtre aktif</span>}
              </div>
              <button onClick={() => setFilterOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} color="#666" />
              </button>
            </div>

            <div className="filter-body" style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {/* Price */}
              <div style={{ marginBottom: 24 }}>
                <h4 style={drawerSectionTitle}>Fiyat Aralığı (TL)</h4>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input type="number" placeholder="Min" value={tempFilters.minPrice}
                    onChange={e => setTempFilters(p => ({ ...p, minPrice: e.target.value }))}
                    className="input-field" style={{ textAlign: 'center' }} />
                  <input type="number" placeholder="Max" value={tempFilters.maxPrice}
                    onChange={e => setTempFilters(p => ({ ...p, maxPrice: e.target.value }))}
                    className="input-field" style={{ textAlign: 'center' }} />
                </div>
              </div>

              {[
                { id: 'Marka', label: 'Marka', opts: BRAND_NAMES },
                { id: 'Çerçeve Şekli', label: 'Çerçeve Şekli', opts: ['Kare','Pilot','Yuvarlak','Oval','Cat Eye','Geometric'] },
                { id: 'Cam Özelliği', label: 'Cam Özelliği', opts: ['Polarize','UV400','Mavi Işık'] },
                { id: 'Cam Rengi', label: 'Cam Rengi', opts: ['Siyah','Kahverengi','Füme','Gold','Yeşil','Mavi'] },
              ].map(grup => (
                <div key={grup.id} style={{ marginBottom: 24 }}>
                  <h4 style={drawerSectionTitle}>{grup.label}</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {grup.opts.map(opt => {
                      const active = tempFilters.selectedFeatures[grup.id]?.includes(opt);
                      return (
                        <button key={opt} onClick={() => handleFeatureToggle(grup.id, opt)}
                          className={`filter-pill${active ? ' active' : ''}`}>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div style={filterFooterStyle}>
              <button onClick={resetFilters} className="btn-outline" style={{ flex: 1 }}>Sıfırla</button>
              <button onClick={applyFilters} className="btn-primary" style={{ flex: 2 }}>Uygula</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────
const discountBadgeStyle = { position: 'absolute', top: 8, left: 8, background: '#e53e3e', color: '#fff', fontSize: '0.62rem', fontWeight: 800, padding: '3px 7px', borderRadius: 6, zIndex: 5, letterSpacing: '0.5px' };
const featuredBadgeStyle = { position: 'absolute', top: 8, left: 8, background: '#D4AF37', color: '#0a0a0a', fontSize: '0.62rem', fontWeight: 800, padding: '3px 7px', borderRadius: 6, zIndex: 5, letterSpacing: '0.5px' };
const outOfStockOverlay  = { position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.82)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800, color: '#e53e3e', letterSpacing: '2px', zIndex: 4 };
const iconCircleBtn      = { background: 'rgba(255,255,255,0.92)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 1px 5px rgba(0,0,0,0.14)', transition: 'all 0.2s', fontFamily: 'inherit' };
const adminMenuStyle     = { position: 'absolute', top: 34, left: 0, background: '#fff', border: '1px solid #eee', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', minWidth: 155, padding: 6, zIndex: 30 };
const adminMenuItemStyle = { width: '100%', padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.78rem', fontWeight: 600, color: '#333', borderRadius: 8, transition: '0.15s', textAlign: 'left', fontFamily: 'inherit' };
const brandLabelStyle    = { fontSize: '0.62rem', fontWeight: 700, letterSpacing: '1.5px', color: '#D4AF37', textTransform: 'uppercase', display: 'block', marginBottom: 2 };
const cardNameStyle      = { fontSize: '0.85rem', fontWeight: 600, color: '#111', lineHeight: 1.35, margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' };
const priceStyle         = { fontSize: '0.92rem', fontWeight: 800, letterSpacing: '-0.3px' };
const oldPriceStyle      = { fontSize: '0.75rem', color: '#bbb', textDecoration: 'line-through', fontWeight: 500 };
const soldOutBtnStyle    = { width: '100%', padding: '8px 0', background: '#f5f5f3', color: '#bbb', borderRadius: 9, textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, border: '1px dashed #ddd' };
const arrowBtnStyle      = { background: '#f5f5f3', border: 'none', borderRadius: 9, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.2s', fontFamily: 'inherit' };
const filterPanelStyle   = { position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(360px, 100vw)', background: '#fff', zIndex: 1002, display: 'flex', flexDirection: 'column', animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)' };
const filterHeaderStyle  = { padding: '20px', borderBottom: '1px solid #f0f0ee', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' };
const drawerSectionTitle = { fontSize: '0.68rem', fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: '#bbb', marginBottom: 12 };
const filterFooterStyle  = { padding: '16px 20px', borderTop: '1px solid #f0f0ee', display: 'flex', gap: 10 };
const pgBtn              = { width: 34, height: 34, borderRadius: 9, border: '1px solid #e5e5e3', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 500, color: '#333', transition: 'all 0.2s', fontFamily: 'inherit' };

export default Home;
