import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, ShoppingCart } from 'lucide-react';
import { useGlobal } from '../context/CartContext';

const Favorites = () => {
  const navigate = useNavigate();
  // Hafızadan favori listesini, ekle/çıkar fonksiyonunu ve sepet fonksiyonunu alıyoruz
  const { favoriler, favoriIslem, sepeteEkle } = useGlobal();

  return (
    <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Geri Dön Butonu */}
      <button 
        onClick={() => navigate(-1)} 
        style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', color: '#D4AF37', marginBottom: '20px', fontWeight: 'bold' }}
      >
        <ArrowLeft size={20} /> Geri Dön
      </button>

      <h2 style={{ borderBottom: '2px solid #1a1a1a', paddingBottom: '10px', marginBottom: '30px' }}>
        Favorilerim ({favoriler.length})
      </h2>

      {favoriler.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px', backgroundColor: '#f9f9f9', borderRadius: '15px' }}>
          <p style={{ fontSize: '1.1rem', color: '#666' }}>Henüz favori bir ürününüz yok.</p>
          <Link to="/" style={{ color: '#D4AF37', fontWeight: 'bold', textDecoration: 'none' }}>
            Hemen gözlüklere göz atın
          </Link>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
          gap: '20px' 
        }}>
          {favoriler.map((urun) => (
            <div key={urun.id} style={favCardStyle}>
              <img src={urun.resim} alt={urun.ad} style={favImgStyle} />
              <h4 style={{ margin: '15px 0 5px 0' }}>{urun.ad}</h4>
              <p style={{ color: '#D4AF37', fontWeight: 'bold', marginBottom: '15px' }}>{urun.fiyat} TL</p>
              
              <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                {/* Buradan direkt sepete atma özelliği ekledik */}
                <button 
                  onClick={() => sepeteEkle(urun)} 
                  style={cartButtonStyle}
                >
                  <ShoppingCart size={16} /> Sepete Ekle
                </button>
                
                {/* Favorilerden çıkarma (Toggle fonksiyonumuzu kullanıyor) */}
                <button 
                  onClick={() => favoriIslem(urun)} 
                  style={removeButtonStyle}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- STİLLER ---

const favCardStyle = {
  border: '1px solid #eee',
  padding: '20px',
  borderRadius: '15px',
  textAlign: 'center',
  backgroundColor: '#fff',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
};

const favImgStyle = {
  width: '100%',
  height: '150px',
  objectFit: 'cover',
  borderRadius: '10px'
};

const cartButtonStyle = {
  flex: 3,
  background: '#1a1a1a',
  color: '#fff',
  border: 'none',
  padding: '10px',
  borderRadius: '8px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '5px',
  fontSize: '0.9rem'
};

const removeButtonStyle = {
  flex: 1,
  background: '#fff',
  color: '#ff4d4d',
  border: '1px solid #ff4d4d',
  borderRadius: '8px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

export default Favorites;