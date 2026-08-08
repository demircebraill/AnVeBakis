import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, ShoppingCart, Heart } from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { useToast } from '../components/Toast';

const Favorites = () => {
  const navigate = useNavigate();
  const { favoriler, favoriIslem, sepeteEkle } = useGlobal();
  const { showToast } = useToast();

  const handleRemove = (urun) => {
    favoriIslem(urun);
    showToast('Favorilerden kaldırıldı', 'info');
  };

  const handleAddCart = (urun) => {
    sepeteEkle(urun);
    showToast(`${urun.ad} sepete eklendi`, 'success');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9f9f7' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* Header */}
        <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '24px', padding: 0 }}>
          <ArrowLeft size={16} /> Geri
        </button>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: '900', color: '#0a0a0a', letterSpacing: '-0.5px' }}>Favorilerim</h1>
          {favoriler.length > 0 && <span style={{ fontSize: '0.88rem', color: '#999', fontWeight: '500' }}>{favoriler.length} ürün</span>}
        </div>

        {favoriler.length === 0 ? (
          /* Empty state */
          <div style={{ textAlign: 'center', padding: '80px 24px', background: '#fff', borderRadius: '24px', border: '1px solid #f0f0ee' }}>
            <Heart size={64} color="#eee" style={{ margin: '0 auto 20px' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#333', marginBottom: '8px' }}>Henüz favori eklemediniz</h3>
            <p style={{ color: '#999', fontSize: '0.9rem', marginBottom: '24px' }}>
              Beğendiğiniz ürünleri kalp ikonuna tıklayarak buraya kaydedin
            </p>
            <Link to="/" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', textDecoration: 'none' }}>
              <Heart size={16} /> Ürünleri Keşfet
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {favoriler.map(urun => (
              <div key={urun.id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
                {/* Image */}
                <div style={{ position: 'relative' }}>
                  <Link to={`/urun/${urun.id}`}>
                    <div className="product-img-wrapper">
                      <img
                        className="img-primary"
                        src={urun.resimler?.[0] || urun.resim}
                        alt={urun.ad}
                        loading="lazy"
                      />
                      <img
                        className="img-secondary"
                        src={urun.resimler?.[1] || urun.resimler?.[0] || urun.resim}
                        alt={urun.ad}
                        loading="lazy"
                      />
                    </div>
                  </Link>

                  {/* Remove favorite */}
                  <button onClick={() => handleRemove(urun)} style={{ position: 'absolute', top: '10px', right: '10px', background: '#fff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', zIndex: 5, transition: '0.2s' }}>
                    <Heart size={15} fill="#e53e3e" color="#e53e3e" />
                  </button>
                </div>

                {/* Info */}
                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: '700', letterSpacing: '1.5px', color: '#D4AF37', textTransform: 'uppercase' }}>
                    {urun.ozellikler?.Marka || 'Optik'}
                  </span>
                  <Link to={`/urun/${urun.id}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0a0a0a', lineHeight: '1.3', margin: '2px 0' }}>
                      {urun.ad}
                    </h3>
                  </Link>
                  <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#D4AF37', marginTop: '4px', letterSpacing: '-0.3px' }}>
                    {urun.fiyat?.toLocaleString('tr-TR')} TL
                  </span>
                </div>

                {/* Actions */}
                <div style={{ padding: '0 16px 16px', display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleAddCart(urun)} className="btn-primary" style={{ flex: 1, padding: '10px', fontSize: '0.8rem', borderRadius: '12px' }}>
                    <ShoppingCart size={14} /> Sepete Ekle
                  </button>
                  <button onClick={() => handleRemove(urun)} style={{ background: 'none', border: '1.5px solid #f0f0ee', borderRadius: '12px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: '0.15s' }}>
                    <Trash2 size={15} color="#e53e3e" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
