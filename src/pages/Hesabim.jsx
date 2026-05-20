import { useNavigate } from 'react-router-dom';
import { Package, Heart, LogOut, ShieldCheck, User } from 'lucide-react';
import { useGlobal } from '../context/CartContext';

const Hesabim = () => {
  const navigate = useNavigate();
  const { setUser, favoriler, sepet } = useGlobal(); // Context'ten verileri çekiyoruz
  
  // Giriş yapan kullanıcının bilgilerini al
  const isAdmin = localStorage.getItem('isAdmin');
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  
  // Örnek sipariş kontrolü (Şimdilik boş bir dizi olarak düşünüyoruz)
  const siparisler = []; 

  const handleCikis = () => {
    // Tüm oturum bilgilerini temizle
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    
    // Context'i sıfırla
    setUser(null);
    
    // Ana sayfaya yönlendir ve sayfayı yenile (Navbar'ın güncellenmesi için)
    navigate('/');
    window.location.reload();
  };

  return (
    <div style={{ padding: '60px 10%', maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <div style={profileIconStyle}>
          <User size={40} color="#D4AF37" />
        </div>
        <h1 style={{ fontWeight: '800', margin: '10px 0' }}>
          {isAdmin ? 'Yönetici Paneli' : `Hoş Geldin, ${userData.name || 'Kullanıcı'}`}
        </h1>
        <p style={{ color: '#888' }}>{userData.email}</p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        
        {/* --- ADMİN PANELİ (Sadece Adminse) --- */}
        {isAdmin && (
          <div onClick={() => navigate('/admin')} style={menuCardStyle} className="account-card">
            <ShieldCheck size={30} color="#D4AF37" />
            <div>
              <h3 style={{ margin: 0 }}>Yönetim Paneli</h3>
              <p style={pStyle}>Ürün ekle ve stok yönet</p>
            </div>
          </div>
        )}

        {/* --- SİPARİŞLERİM --- */}
        <div 
          onClick={() => {
            if(siparisler.length === 0) {
              alert("Henüz bir siparişiniz bulunmamaktadır.");
            } else {
              navigate('/siparislerim');
            }
          }} 
          style={menuCardStyle} 
          className="account-card"
        >
          <Package size={30} color="#1a1a1a" />
          <div>
            <h3 style={{ margin: 0 }}>Siparişlerim</h3>
            <p style={pStyle}>
              {siparisler.length === 0 ? 'Henüz siparişiniz yok' : 'Geçmiş siparişleri gör'}
            </p>
          </div>
        </div>

        {/* --- FAVORİLERİM --- */}
        <div onClick={() => navigate('/favoriler')} style={menuCardStyle} className="account-card">
          <Heart size={30} color="red" fill={favoriler.length > 0 ? "red" : "none"} />
          <div>
            <h3 style={{ margin: 0 }}>Favorilerim</h3>
            <p style={pStyle}>{favoriler.length} ürün beğenildi</p>
          </div>
        </div>

        {/* --- ÇIKIŞ YAP --- */}
        <div onClick={handleCikis} style={{ ...menuCardStyle, border: '1px solid #ffebeb' }} className="account-card">
          <LogOut size={30} color="#ff4d4d" />
          <div>
            <h3 style={{ margin: 0, color: '#ff4d4d' }}>Çıkış Yap</h3>
            <p style={pStyle}>Oturumu güvenli bir şekilde kapat</p>
          </div>
        </div>

      </div>

      <style>{`
        .account-card { transition: all 0.3s ease; }
        .account-card:hover { transform: translateY(-5px); border-color: #D4AF37 !important; box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
      `}</style>
    </div>
  );
};

// --- STİLLER ---
const menuCardStyle = {
  display: 'flex', alignItems: 'center', gap: '20px', padding: '25px',
  borderRadius: '20px', border: '1px solid #eee', cursor: 'pointer',
  backgroundColor: '#fff', position: 'relative'
};

const profileIconStyle = {
  width: '80px', height: '80px', borderRadius: '50%', background: '#fcf9f0',
  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px',
  border: '2px solid #D4AF37'
};

const pStyle = { fontSize: '0.85rem', color: '#888', margin: '5px 0 0 0' };

export default Hesabim;