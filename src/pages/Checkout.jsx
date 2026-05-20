import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobal } from '../context/CartContext'; 

const Checkout = () => {
  const navigate = useNavigate();
  const { sepet, sepetiTemizle } = useGlobal(); // Sepetten gelen ürünler için gerekirse

  // Form State'leri
  const [formData, setFormData] = useState({
    adSoyad: '',
    telefon: '',
    adres: '',
    odemeYontemi: 'eft', // varsayılan eft
    sozlesme1: false,
    sozlesme2: false
  });

  // Giriş kontrolü (Token kontrolü)
  const tokenKey = localStorage.getItem('userToken');
  if (!tokenKey) {
    return (
      <div style={{ padding: '80px 20px', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
        <h2 style={{ marginBottom: '20px' }}>Sipariş Vermek İçin Giriş Yapmalısınız</h2>
        <p style={{ color: '#666', marginBottom: '30px' }}>Güvenli alışveriş için lütfen önce hesabınıza giriş yapın.</p>
        <button onClick={() => navigate('/login')} style={btnStyle}>Giriş Yap / Kayıt Ol</button>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.sozlesme1 || !formData.sozlesme2) {
      alert("Lütfen devam etmek için mesafeli satış sözleşmesini ve ön bilgilendirme formunu onaylayın.");
      return;
    }

    // Sipariş başarılı senaryosu
    alert(`Siparişiniz Başarıyla Alındı!\nÖdeme Tipi: ${formData.odemeYontemi === 'eft' ? 'EFT / Havale' : 'Kapıda Ödeme'}\nBizi tercih ettiğiniz için teşekkür ederiz.`);
    
    // Sipariş tamamlandığında sepeti temizleyip ana sayfaya atıyoruz
    if (sepetiTemizle) sepetiTemizle(); 
    navigate('/');
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '600px', margin: '0 auto', backgroundColor: '#fff' }}>
      <h2 style={{ textAlign: 'center', fontWeight: '900', marginBottom: '40px', letterSpacing: '-1px' }}>SİPARİŞ BİLGİLERİ</h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Ad Soyad */}
        <div>
          <label style={labelStyle}>Ad Soyad</label>
          <input 
            type="text" 
            required 
            placeholder="Ahmet Yılmaz"
            value={formData.adSoyad}
            onChange={(e) => setFormData({...formData, adSoyad: e.target.value})}
            style={inputStyle} 
          />
        </div>

        {/* Telefon */}
        <div>
          <label style={labelStyle}>Telefon Numarası</label>
          <input 
            type="tel" 
            required 
            placeholder="05xx xxx xx xx"
            value={formData.telefon}
            onChange={(e) => setFormData({...formData, telefon: e.target.value})}
            style={inputStyle} 
          />
        </div>

        {/* Adres */}
        <div>
          <label style={labelStyle}>Teslimat Adresi</label>
          <textarea 
            required 
            rows="4"
            placeholder="Mahalle, sokak, kapı numarası, daire ve il/ilçe bilgilerini açıkça yazınız..."
            value={formData.adres}
            onChange={(e) => setFormData({...formData, adres: e.target.value})}
            style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} 
          />
        </div>

        {/* Ödeme Şekli */}
        <div>
          <label style={labelStyle}>Ödeme Yöntemi</label>
          <div style={{ display: 'flex', gap: '15px', marginTop: '5px' }}>
            
            <label style={{ ...radioLabelStyle, borderColor: formData.odemeYontemi === 'eft' ? '#D4AF37' : '#eee' }}>
              <input 
                type="radio" 
                name="odemeYontemi" 
                value="eft"
                checked={formData.odemeYontemi === 'eft'}
                onChange={(e) => setFormData({...formData, odemeYontemi: e.target.value})}
                style={{ accentColor: '#1a1a1a' }}
              />
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontWeight: 'bold', display: 'block' }}>EFT / Havale</span>
                <span style={{ fontSize: '0.75rem', color: '#666' }}>Banka hesabımıza transfer yapın</span>
              </div>
            </label>

            <label style={{ ...radioLabelStyle, borderColor: formData.odemeYontemi === 'kapida' ? '#D4AF37' : '#eee' }}>
              <input 
                type="radio" 
                name="odemeYontemi" 
                value="kapida"
                checked={formData.odemeYontemi === 'kapida'}
                onChange={(e) => setFormData({...formData, odemeYontemi: e.target.value})}
                style={{ accentColor: '#1a1a1a' }}
              />
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontWeight: 'bold', display: 'block' }}>Kapıda Ödeme</span>
                <span style={{ fontSize: '0.75rem', color: '#666' }}>Nakit veya Kartla kapıda ödeyin</span>
              </div>
            </label>

          </div>
        </div>

        {/* Dinamik Banka Hesap Bilgisi (EFT seçilirse görünür) */}
        {formData.odemeYontemi === 'eft' && (
          <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '12px', border: '1px solid #eee', fontSize: '0.85rem', lineHeight: '1.6' }}>
            <strong style={{ color: '#D4AF37' }}>BANKA HESAP BİLGİLERİMİZ:</strong><br/>
            <strong>Alıcı:</strong> An ve Bakış Optik Mağazası<br/>
            <strong>Banka:</strong> Ziraat Bankası<br/>
            <strong>IBAN:</strong> TR99 0001 0001 2345 6789 5001<br/>
            <span style={{ color: '#888', fontSize: '0.75rem' }}>*Lütfen açıklama kısmına Adınızı ve Soyadınızı yazınız.</span>
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '10px 0' }} />

        {/* Sözleşmeler ve Onaylar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={checkboxLabelStyle}>
            <input 
              type="checkbox" 
              required
              checked={formData.sozlesme1}
              onChange={(e) => setFormData({...formData, sozlesme1: e.target.checked})}
              style={{ accentColor: '#1a1a1a' }}
            />
            <span><a href="#/" style={{ color: '#1a1a1a', fontWeight: '600' }}>Ön Bilgilendirme Formu</a>'nu okudum ve onaylıyorum.</span>
          </label>

          <label style={checkboxLabelStyle}>
            <input 
              type="checkbox" 
              required
              checked={formData.sozlesme2}
              onChange={(e) => setFormData({...formData, sozlesme2: e.target.checked})}
              style={{ accentColor: '#1a1a1a' }}
            />
            <span><a href="#/" style={{ color: '#1a1a1a', fontWeight: '600' }}>Mesafeli Satış Sözleşmesi</a>'ni okudum ve onaylıyorum.</span>
          </label>
        </div>

        {/* Sipariş Ver Butonu */}
        <button type="submit" style={btnStyle}>SİPARİŞİ TAMAMLA (SİPARİŞ VER)</button>

      </form>
    </div>
  );
};

// --- STİLLER ---
const labelStyle = { fontSize: '0.85rem', fontWeight: '700', color: '#1a1a1a', textTransform: 'uppercase', marginBottom: '5px', display: 'block', letterSpacing: '0.5px' };
const inputStyle = { width: '100%', padding: '14px', border: '1px solid #eee', borderRadius: '12px', outline: 'none', fontSize: '0.95rem', backgroundColor: '#fcfcfc', boxSizing: 'border-box' };
const radioLabelStyle = { flex: 1, display: 'flex', alignItems: 'center', gap: '10px', padding: '15px', border: '2px solid #eee', borderRadius: '12px', cursor: 'pointer', transition: '0.2s', backgroundColor: '#fcfcfc' };
const checkboxLabelStyle = { display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.85rem', color: '#555', cursor: 'pointer' };
const btnStyle = { width: '100%', padding: '16px', background: '#1a1a1a', color: '#D4AF37', border: 'none', borderRadius: '15px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', letterSpacing: '0.5px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)', transition: '0.2s' };

export default Checkout;