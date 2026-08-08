import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Heart, Plus, Minus, ShoppingBag, ChevronRight } from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { useToast } from '../components/Toast';

const Cart = () => {
  const navigate     = useNavigate();
  const { sepet, setSepet, favoriIslem } = useGlobal();
  const { showToast } = useToast();

  const miktarDegistir = (id, islem) => {
    setSepet(prev => prev.map(item => {
      if (item.id !== id) return item;
      const yeni = islem === 'artir' ? item.miktar + 1 : item.miktar - 1;
      return { ...item, miktar: Math.max(1, yeni) };
    }));
  };

  const urunSil = (id, ad) => {
    setSepet(prev => prev.filter(item => item.id !== id));
    showToast(`${ad} sepetten kaldırıldı`, 'info');
  };

  const favoriEkle = (urun) => {
    favoriIslem(urun);
    showToast('Favorilere eklendi', 'success');
  };

  const toplamFiyat  = sepet.reduce((sum, u) => sum + u.fiyat * u.miktar, 0);
  const toplamAdet   = sepet.reduce((sum, u) => sum + u.miktar, 0);

  const handleCheckout = () => {
    if (localStorage.getItem('userToken')) navigate('/checkout');
    else navigate('/giris');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9f9f7' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* Header */}
        <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '24px', padding: 0 }}>
          <ArrowLeft size={16} /> Alışverişe devam et
        </button>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0a0a0a', letterSpacing: '-0.5px' }}>Sepetim</h1>
          {toplamAdet > 0 && <span style={{ fontSize: '0.88rem', color: '#999', fontWeight: '500' }}>{toplamAdet} ürün</span>}
        </div>

        {sepet.length === 0 ? (
          /* Empty state */
          <div style={{ textAlign: 'center', padding: '80px 24px', background: '#fff', borderRadius: '24px', border: '1px solid #f0f0ee' }}>
            <ShoppingBag size={64} color="#eee" style={{ margin: '0 auto 20px' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#333', marginBottom: '8px' }}>Sepetiniz boş</h3>
            <p style={{ color: '#999', fontSize: '0.9rem', marginBottom: '24px' }}>Koleksiyonumuza göz atarak başlayın</p>
            <Link to="/" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', textDecoration: 'none' }}>
              <ShoppingBag size={16} /> Ürünlere Gözat
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-start' }}>

            {/* Items */}
            <div style={{ flex: '1 1 560px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sepet.map(urun => (
                <div key={urun.id} style={cartItemStyle}>
                  {/* Image */}
                  <Link to={`/urun/${urun.id}`} style={{ flexShrink: 0 }}>
                    <div style={{ width: '88px', height: '88px', borderRadius: '14px', background: '#f9f9f7', overflow: 'hidden', border: '1px solid #eee' }}>
                      <img src={urun.resim} alt={urun.ad} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '8px' }} />
                    </div>
                  </Link>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.7rem', color: '#D4AF37', fontWeight: '700', letterSpacing: '1px', marginBottom: '2px' }}>
                      {urun.ozellikler?.Marka?.toUpperCase()}
                    </p>
                    <Link to={`/urun/${urun.id}`} style={{ textDecoration: 'none' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0a0a0a', marginBottom: '6px', lineHeight: '1.3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {urun.ad}
                      </h4>
                    </Link>
                    <span style={{ fontSize: '1rem', fontWeight: '800', color: '#D4AF37' }}>
                      {(urun.fiyat * urun.miktar).toLocaleString('tr-TR')} TL
                    </span>
                    {urun.miktar > 1 && (
                      <span style={{ fontSize: '0.78rem', color: '#bbb', marginLeft: '6px' }}>
                        ({urun.fiyat.toLocaleString('tr-TR')} TL × {urun.miktar})
                      </span>
                    )}
                  </div>

                  {/* Controls */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px', flexShrink: 0 }}>
                    {/* Qty */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0', background: '#f5f5f3', borderRadius: '12px', overflow: 'hidden' }}>
                      <button onClick={() => miktarDegistir(urun.id, 'azalt')} style={qtyBtnStyle}>
                        <Minus size={14} />
                      </button>
                      <span style={{ padding: '8px 14px', fontSize: '0.9rem', fontWeight: '700', minWidth: '38px', textAlign: 'center', color: '#0a0a0a' }}>
                        {urun.miktar}
                      </span>
                      <button onClick={() => miktarDegistir(urun.id, 'artir')} style={qtyBtnStyle}>
                        <Plus size={14} />
                      </button>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={() => favoriEkle(urun)} title="Favorilere ekle" style={smallActionBtn}>
                        <Heart size={15} color="#888" />
                      </button>
                      <button onClick={() => urunSil(urun.id, urun.ad)} title="Kaldır" style={{ ...smallActionBtn, color: '#e53e3e' }}>
                        <Trash2 size={15} color="#e53e3e" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div style={{ flex: '0 0 300px', position: 'sticky', top: '84px' }}>
              <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #f0f0ee', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0a0a0a', marginBottom: '20px', letterSpacing: '-0.3px' }}>Sipariş Özeti</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  {sepet.map(u => (
                    <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#666' }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>
                        {u.ad} ×{u.miktar}
                      </span>
                      <span style={{ fontWeight: '600', color: '#333', flexShrink: 0 }}>{(u.fiyat * u.miktar).toLocaleString('tr-TR')} TL</span>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid #f0f0ee', paddingTop: '16px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#333' }}>Toplam</span>
                    <span style={{ fontSize: '1.4rem', fontWeight: '900', color: '#D4AF37', letterSpacing: '-0.5px' }}>
                      {toplamFiyat.toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#bbb', marginTop: '4px' }}>KDV dahil · Kargo ücretsiz</p>
                </div>

                <button onClick={handleCheckout} className="btn-gold" style={{ width: '100%', padding: '16px', fontSize: '0.9rem' }}>
                  Siparişi Tamamla <ChevronRight size={16} />
                </button>

                <p style={{ fontSize: '0.72rem', color: '#bbb', textAlign: 'center', marginTop: '14px', lineHeight: '1.5' }}>
                  Kapıda ödeme · Banka havalesi<br/>Ücretsiz kargo · 30 gün iade
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const cartItemStyle = {
  display: 'flex', alignItems: 'center', gap: '16px',
  background: '#fff', borderRadius: '18px', padding: '18px',
  border: '1px solid #f0f0ee',
  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
  transition: 'box-shadow 0.2s',
};

const qtyBtnStyle = {
  background: 'none', border: 'none', cursor: 'pointer',
  padding: '8px 12px', display: 'flex', alignItems: 'center',
  color: '#555', transition: '0.15s',
};

const smallActionBtn = {
  background: 'none', border: 'none', cursor: 'pointer',
  padding: '6px', borderRadius: '8px',
  display: 'flex', alignItems: 'center', transition: '0.15s',
};

export default Cart;
