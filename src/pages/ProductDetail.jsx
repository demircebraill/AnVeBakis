import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { ShoppingCart, Heart, ShieldAlert, Zap, ChevronLeft, ZoomIn } from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { productService } from '../services/productService';
import { useToast } from '../components/Toast';

const ProductDetail = () => {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { sepeteEkle, favoriIslem, isFavori } = useGlobal();
  const { showToast } = useToast();

  const [urun, setUrun]               = useState(null);
  const [benzer, setBenzer]           = useState([]);
  const [aktifResim, setAktifResim]   = useState('');
  const [zoomPos, setZoomPos]         = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed]       = useState(false);

  const isAdmin = !!localStorage.getItem('userToken') &&
    (localStorage.getItem('isAdmin') === 'true' ||
     JSON.parse(localStorage.getItem('userData') || 'null')?.role === 'admin');

  useEffect(() => {
    const all = productService.getAll();
    const found = all.find(u => u.id.toString() === id);
    setUrun(found || null);
    if (found) {
      const first = found.resimler?.[0] || found.resim;
      setAktifResim(first);
      const marka = found.ozellikler?.Marka;
      setBenzer(all.filter(u => u.ozellikler?.Marka === marka && u.id.toString() !== id).slice(0, 4));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleMouseMove = useCallback((e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - left) / width) * 100,
      y: ((e.clientY - top) / height) * 100,
    });
  }, []);

  const handleAddCart = useCallback(() => {
    if (!urun) return;
    sepeteEkle(urun);
    showToast(`${urun.ad} sepete eklendi`, 'success');
  }, [urun, sepeteEkle, showToast]);

  const handleFav = useCallback(() => {
    if (!urun) return;
    const wasIn = isFavori(urun.id);
    favoriIslem(urun);
    showToast(wasIn ? 'Favorilerden kaldırıldı' : 'Favorilere eklendi', wasIn ? 'info' : 'success');
  }, [urun, favoriIslem, isFavori, showToast]);

  const handleHemenAl = useCallback(() => {
    if (!urun) return;
    sepeteEkle(urun);
    if (localStorage.getItem('userToken')) navigate('/checkout');
    else navigate('/giris');
  }, [urun, sepeteEkle, navigate]);

  if (!urun) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: '16px', color: '#999' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '3px solid #f0f0ee', borderTop: '3px solid #D4AF37', animation: 'spin 0.8s linear infinite' }} />
        <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
        <p>Ürün yükleniyor...</p>
      </div>
    );
  }

  const isFav   = isFavori(urun.id);
  const resimler = urun.resimler?.length > 0 ? urun.resimler : [urun.resim];
  const hasDiscount = urun.etiket === 'İndirimli' || urun.indirimYuzdesi > 0;

  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 24px 80px' }}>

        {/* Breadcrumb */}
        <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '32px', padding: 0 }}>
          <ChevronLeft size={16} /> Geri
        </button>

        {/* Main Layout */}
        <div style={{ display: 'flex', gap: '64px', flexWrap: 'wrap', alignItems: 'flex-start' }}>

          {/* ── Left: Gallery ── */}
          <div style={{ flex: '1 1 460px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Main image */}
            <div
              style={{ position: 'relative', borderRadius: '24px', background: '#f9f9f7', overflow: 'hidden', cursor: isZoomed ? 'zoom-out' : 'zoom-in', aspectRatio: '4/3' }}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onClick={() => setIsZoomed(p => !p)}
            >
              <img src={aktifResim} alt={urun.ad} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', padding: '32px' }} />

              {/* Zoom overlay */}
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${aktifResim})`,
                backgroundSize: '280%',
                backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                backgroundRepeat: 'no-repeat',
                pointerEvents: 'none',
                opacity: isZoomed ? 1 : 0,
                transition: 'opacity 0.2s ease',
              }} />

              {/* Badges */}
              {hasDiscount && (
                <div style={{ position: 'absolute', top: '16px', left: '16px', background: '#e53e3e', color: '#fff', padding: '6px 14px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.5px' }}>
                  {urun.indirimYuzdesi > 0 ? `-%${urun.indirimYuzdesi}` : 'İNDİRİM'}
                </div>
              )}
              {urun.stoktaYok && (
                <div style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(0,0,0,0.7)', color: '#fff', padding: '6px 14px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '700' }}>
                  STOKTA YOK
                </div>
              )}

              <div style={{ position: 'absolute', bottom: '14px', right: '14px', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '6px 10px', fontSize: '0.72rem', color: '#888', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ZoomIn size={12} /> Büyütmek için üzerine gelin
              </div>
            </div>

            {/* Thumbnails */}
            {resimler.length > 1 && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {resimler.map((img, i) => (
                  <button key={i} onClick={() => setAktifResim(img)} style={{
                    width: '72px', height: '72px', borderRadius: '12px', overflow: 'hidden', padding: 0, cursor: 'pointer',
                    border: aktifResim === img ? '2px solid #D4AF37' : '2px solid #eee',
                    background: '#f9f9f7',
                    transform: aktifResim === img ? 'scale(1.05)' : 'none',
                    transition: 'all 0.2s ease',
                    boxShadow: aktifResim === img ? '0 4px 12px rgba(212,175,55,0.25)' : 'none',
                  }}>
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '6px' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Info ── */}
          <div style={{ flex: '1 1 380px' }}>
            {/* Brand */}
            <p style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '3px', color: '#D4AF37', textTransform: 'uppercase', marginBottom: '10px' }}>
              {urun.ozellikler?.Marka}
            </p>

            {/* Name */}
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: '900', color: '#0a0a0a', letterSpacing: '-1px', lineHeight: '1.15', marginBottom: '20px' }}>
              {urun.ad}
            </h1>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '32px' }}>
              {hasDiscount && urun.eskiFiyat && (
                <span style={{ fontSize: '1.2rem', color: '#bbb', textDecoration: 'line-through', fontWeight: '400' }}>
                  {urun.eskiFiyat.toLocaleString('tr-TR')} TL
                </span>
              )}
              <span style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: '300', color: hasDiscount ? '#e53e3e' : '#0a0a0a', letterSpacing: '-0.5px' }}>
                {urun.fiyat?.toLocaleString('tr-TR')} TL
              </span>
            </div>

            {/* Action buttons */}
            {!isAdmin ? (
              <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
                {urun.stoktaYok ? (
                  <div style={outOfStockStyle}>
                    <ShieldAlert size={20} />
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>Stoklarımız Tükenmiştir</div>
                      <div style={{ fontSize: '0.78rem', opacity: 0.7 }}>Yakında yeniden stokta olacak</div>
                    </div>
                  </div>
                ) : (
                  <>
                    <button onClick={handleAddCart} className="btn-primary" style={{ flex: 1, padding: '18px', fontSize: '0.88rem' }}>
                      <ShoppingCart size={18} /> SEPETE EKLE
                    </button>
                    <button onClick={handleHemenAl} className="btn-gold" style={{ flex: 1, padding: '18px', fontSize: '0.88rem' }}>
                      <Zap size={18} fill="#0a0a0a" /> HEMEN AL
                    </button>
                  </>
                )}
                <button onClick={handleFav} style={favBtnStyle(isFav)}>
                  <Heart size={22} fill={isFav ? '#e53e3e' : 'none'} color={isFav ? '#e53e3e' : '#666'} />
                </button>
              </div>
            ) : (
              <div style={adminNoticeStyle}>
                Yönetici Modu: Stok ve vitrin yönetimi için ana sayfayı kullanın.
              </div>
            )}

            {/* Specs table */}
            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: '800', letterSpacing: '2.5px', color: '#bbb', textTransform: 'uppercase', marginBottom: '16px' }}>
                TEKNİK ÖZELLİKLER
              </p>
              <div style={{ border: '1px solid #f0f0ee', borderRadius: '16px', overflow: 'hidden' }}>
                {Object.entries(urun.ozellikler || {}).filter(([,v]) => v).map(([key, value], i) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 20px', background: i % 2 === 0 ? '#fff' : '#fafaf8', borderBottom: '1px solid #f5f5f3' }}>
                    <span style={{ fontSize: '0.85rem', color: '#999', fontWeight: '500' }}>{key}</span>
                    <span style={{ fontSize: '0.85rem', color: '#0a0a0a', fontWeight: '700' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Similar Products ── */}
        {benzer.length > 0 && (
          <div style={{ marginTop: '80px', borderTop: '1px solid #f0f0ee', paddingTop: '64px' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <p className="section-label">{urun.ozellikler?.Marka}</p>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0a0a0a', letterSpacing: '-0.5px', marginTop: '8px' }}>
                Aynı Markadan Seçtiklerimiz
              </h2>
            </div>
            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
              {benzer.map(b => (
                <Link key={b.id} to={`/urun/${b.id}`} style={{ textDecoration: 'none' }}>
                  <div className="product-card" style={{ padding: '16px' }}>
                    <div className="product-img-wrapper" style={{ borderRadius: '14px', marginBottom: '12px' }}>
                      <img className="img-primary"   src={b.resimler?.[0] || b.resim} alt={b.ad} loading="lazy" />
                      <img className="img-secondary" src={b.resimler?.[1] || b.resimler?.[0] || b.resim} alt={b.ad} loading="lazy" />
                    </div>
                    <p style={{ fontSize: '0.68rem', fontWeight: '700', color: '#D4AF37', letterSpacing: '1.5px', marginBottom: '4px' }}>
                      {b.ozellikler?.Marka}
                    </p>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0a0a0a', marginBottom: '6px' }}>{b.ad}</h4>
                    <p style={{ fontSize: '1rem', fontWeight: '800', color: '#D4AF37' }}>{b.fiyat?.toLocaleString('tr-TR')} TL</p>
                    {b.stoktaYok && <p style={{ fontSize: '0.75rem', color: '#e53e3e', fontWeight: '700', marginTop: '4px' }}>STOKTA YOK</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const outOfStockStyle = {
  flex: 1, background: '#fff5f5', color: '#e53e3e', border: '1px dashed #e53e3e',
  padding: '16px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px',
};

const favBtnStyle = (isFav) => ({
  background: isFav ? '#fff5f5' : '#fff', border: `1.5px solid ${isFav ? '#e53e3e' : '#e5e5e3'}`,
  borderRadius: '16px', width: '64px', height: '64px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', transition: 'all 0.2s ease', flexShrink: 0,
});

const adminNoticeStyle = {
  background: '#fafaf8', border: '1.5px dashed #D4AF37', color: '#888',
  padding: '18px', borderRadius: '16px', fontSize: '0.88rem', marginBottom: '32px',
};

export default ProductDetail;
