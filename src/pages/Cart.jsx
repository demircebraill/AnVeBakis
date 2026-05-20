import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Heart, Plus, Minus } from 'lucide-react'; // Artı/Eksi ikonları eklendi
import { useGlobal } from '../context/CartContext'; 

const Cart = () => {
  const navigate = useNavigate();
  
  // Context'ten ihtiyacımız olan her şeyi çekiyoruz
  const { sepet, setSepet, favoriIslem } = useGlobal(); 

  // Kullanıcının giriş yapıp yapmadığını anlamak için token kontrolü
  const tokenKey = localStorage.getItem('userToken');

  // Ürün miktarını artırıp azaltan fonksiyon
  const miktarDegistir = (id, islem) => {
    const yeniSepet = sepet.map(item => {
      if (item.id === id) {
        const yeniMiktar = islem === 'artir' ? item.miktar + 1 : item.miktar - 1;
        // Miktar 1'den az olamaz
        return { ...item, miktar: Math.max(1, yeniMiktar) };
      }
      return item;
    });
    setSepet(yeniSepet);
  };

  // Sepetten tamamen silme
  const urunSil = (id) => {
    const yeniSepet = sepet.filter((item) => item.id !== id);
    setSepet(yeniSepet);
  };

  // Miktarla çarpılmış gerçek toplam fiyat hesabı
  const toplamFiyat = sepet.reduce((toplam, urun) => toplam + (urun.fiyat * urun.miktar), 0);

  // YENİ: Siparişi Tamamla Butonunun onClick Tetikleyicisi
  const handleSiparisiTamamla = () => {
    // Giriş yapılmışsa yeni oluşturduğumuz sipariş formuna, yapılmamışsa login sayfasına yönlendiriyoruz
    if (tokenKey) {
      navigate('/checkout');
    } else {
      navigate('/login');
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <button 
        onClick={() => navigate(-1)} 
        style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', color: '#D4AF37', marginBottom: '20px', fontWeight: 'bold' }}
      >
        <ArrowLeft size={20} /> Alışverişe Devam Et
      </button>

      <h2 style={{ borderBottom: '2px solid #1a1a1a', paddingBottom: '10px' }}>
        Sepetim ({sepet.reduce((acc, curr) => acc + curr.miktar, 0)} Ürün)
      </h2>

      {sepet.length === 0 ? (
        <div style={{ padding: '50px', textAlign: 'center' }}>
          <p style={{ fontSize: '1.2rem', color: '#666' }}>Sepetiniz şu an boş.</p>
          <Link to="/" style={{ color: '#D4AF37', fontWeight: 'bold', textDecoration: 'none' }}>Ürünlerimize göz atmak ister misiniz?</Link>
        </div>
      ) : (
        <div style={{ marginTop: '20px' }}>
          {sepet.map((urun) => (
            <div key={urun.id} style={cartItemStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <img src={urun.resim} alt={urun.ad} style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />
                <div>
                  <h4 style={{ margin: 0 }}>{urun.ad}</h4>
                  <p style={{ margin: '5px 0', color: '#D4AF37', fontWeight: 'bold' }}>
                    {urun.fiyat} TL <span style={{color: '#999', fontWeight: 'normal', fontSize: '0.9rem'}}>x {urun.miktar}</span>
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                {/* Miktar Kontrol Butonları */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f4f4f4', borderRadius: '20px', padding: '5px 10px' }}>
                  <button onClick={() => miktarDegistir(urun.id, 'azalt')} style={qtyBtnStyle}><Minus size={16} /></button>
                  <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{urun.miktar}</span>
                  <button onClick={() => miktarDegistir(urun.id, 'artir')} style={qtyBtnStyle}><Plus size={16} /></button>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <button onClick={() => favoriIslem(urun)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>
                    <Heart size={20} />
                  </button>
                  <button onClick={() => urunSil(urun.id)} style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer' }}>
                    <Trash2 size={22} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#fff', border: '1px solid #eee', borderRadius: '12px', textAlign: 'right' }}>
            <h3 style={{ margin: 0 }}>Toplam: <span style={{ color: '#D4AF37' }}>{toplamFiyat} TL</span></h3>
          </div>

          <div style={infoBoxStyle}>
            <h3>Ödeme Bilgisi</h3>
            <p><strong>An Ve Bakış</strong> üzerinden şu an için sadece kapıda ödeme veya banka havalesi ile sipariş kabul edilmektedir.</p>
            {/* YENİ: onClick eski alert yerine handleSiparisiTamamla fonksiyonuna bağlandı */}
            <button style={checkoutButtonStyle} onClick={handleSiparisiTamamla}>
              SİPARİŞİ TAMAMLA
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- EK STİLLER ---
const qtyBtnStyle = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  color: '#1a1a1a'
};

const cartItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '15px',
  backgroundColor: '#fff',
  borderBottom: '1px solid #eee',
  marginBottom: '10px'
};

const infoBoxStyle = {
  background: '#f9f9f9',
  padding: '25px',
  marginTop: '30px',
  borderRadius: '15px',
  border: '1px solid #e0e0e0',
  textAlign: 'center'
};

const checkoutButtonStyle = {
  marginTop: '15px',
  padding: '12px 40px',
  background: '#1a1a1a',
  color: '#fff',
  border: 'none',
  borderRadius: '30px',
  cursor: 'pointer',
  fontWeight: 'bold',
  fontSize: '1rem',
  transition: '0.2s'
};

export default Cart;