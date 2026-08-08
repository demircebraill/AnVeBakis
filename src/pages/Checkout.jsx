import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobal } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { ShoppingBag, MapPin, Phone, User, CreditCard, Banknote, CheckCircle2 } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const { sepet, sepetiTemizle, darkMode } = useGlobal();
  const dk = darkMode;

  const userData  = JSON.parse(localStorage.getItem('userData') || '{}');
  const userToken = localStorage.getItem('userToken');

  const [form, setForm] = useState({
    adSoyad: userData.name || '',
    telefon: '',
    adres: '',
    odemeYontemi: 'kapida',
    sozlesme1: false,
    sozlesme2: false,
  });
  const [success, setSuccess] = useState(false);

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const toplam = sepet.reduce((s, item) => s + item.fiyat * (item.miktar || 1), 0);
  const kargoUcreti = toplam >= 5000 ? 0 : 99;

  const emptyWrap = { padding: '80px 20px', textAlign: 'center', maxWidth: 480, margin: '0 auto', background: dk ? '#0a0a0a' : '#fff', minHeight: '70vh' };
  const simpleBtn = { padding: '12px 28px', background: dk ? '#D4AF37' : '#0a0a0a', color: dk ? '#0a0a0a' : '#D4AF37', border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 800, fontSize: '0.9rem', fontFamily: 'inherit' };

  if (!userToken) {
    return (
      <div style={emptyWrap}>
        <ShoppingBag size={48} color="#D4AF37" style={{ margin: '0 auto 16px', display: 'block' }} />
        <h2 style={{ fontWeight: 800, marginBottom: 12, color: dk ? '#e8e8e8' : '#111' }}>Sipariş için giriş yapın</h2>
        <p style={{ color: '#888', marginBottom: 24, fontSize: '0.9rem' }}>Güvenli alışveriş için hesabınıza giriş yapın.</p>
        <button onClick={() => navigate('/giris')} style={simpleBtn}>Giriş Yap / Kayıt Ol</button>
      </div>
    );
  }

  if (sepet.length === 0 && !success) {
    return (
      <div style={emptyWrap}>
        <ShoppingBag size={48} color="#555" style={{ margin: '0 auto 16px', display: 'block' }} />
        <h2 style={{ fontWeight: 800, marginBottom: 12, color: dk ? '#e8e8e8' : '#111' }}>Sepetiniz boş</h2>
        <button onClick={() => navigate('/')} style={simpleBtn}>Alışverişe Başla</button>
      </div>
    );
  }

  if (success) {
    return (
      <div style={emptyWrap}>
        <CheckCircle2 size={56} color="#22c55e" style={{ margin: '0 auto 16px', display: 'block' }} />
        <h2 style={{ fontWeight: 900, fontSize: '1.4rem', marginBottom: 8, color: dk ? '#e8e8e8' : '#111' }}>Siparişiniz Alındı!</h2>
        <p style={{ color: '#888', marginBottom: 8, fontSize: '0.9rem' }}>
          {form.odemeYontemi === 'eft'
            ? 'EFT / Havale bilgileri e-postanıza gönderildi. Ödeme sonrası siparişiniz hazırlanacak.'
            : 'Kapıda ödeme seçtiniz. Siparişiniz en kısa sürede hazırlanacak.'}
        </p>
        <p style={{ color: '#666', fontSize: '0.8rem', marginBottom: 28 }}>Siparişlerinizi Hesabım sayfasından takip edebilirsiniz.</p>
        <button onClick={() => navigate('/')} style={simpleBtn}>Alışverişe Devam Et</button>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.sozlesme1 || !form.sozlesme2) {
      alert('Lütfen sözleşmeleri onaylayın.');
      return;
    }

    orderService.add({
      kullanici: {
        ad:    form.adSoyad,
        email: userData.email || '',
        telefon: form.telefon,
      },
      adres: form.adres,
      odemeYontemi: form.odemeYontemi,
      urunler: sepet.map(item => ({
        id:    item.id,
        ad:    item.ad,
        marka: item.ozellikler?.Marka || '',
        adet:  item.miktar || 1,
        fiyat: item.fiyat,
      })),
      toplam: toplam + kargoUcreti,
      kargoUcreti,
    });

    sepetiTemizle();
    setSuccess(true);
  };

  const cardBox  = { background: dk ? '#0a0a0a' : '#fff', border: `1px solid ${dk ? '#2a2a2a' : '#f0f0ee'}`, borderRadius: 16, padding: '20px' };
  const boxTitle = { display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '0.9rem', color: dk ? '#e8e8e8' : '#111', marginBottom: 16 };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'flex-start', background: dk ? '#0a0a0a' : '#fff', minHeight: '70vh' }}>

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <h2 style={{ fontWeight: 900, letterSpacing: '-1px', fontSize: '1.5rem', color: dk ? '#e8e8e8' : '#111', marginBottom: 4 }}>
          Sipariş Bilgileri
        </h2>

        {/* Personal info */}
        <div className="checkout-box" style={cardBox}>
          <div style={boxTitle}><User size={16} /> Kişisel Bilgiler</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
            <FormField label="Ad Soyad *" dk={dk}>
              <input required type="text" placeholder="Adınız Soyadınız"
                value={form.adSoyad} onChange={e => setField('adSoyad', e.target.value)} className="input-field" />
            </FormField>
            <FormField label="Telefon *" dk={dk}>
              <input required type="tel" placeholder="05xx xxx xx xx"
                value={form.telefon} onChange={e => setField('telefon', e.target.value)} className="input-field" />
            </FormField>
          </div>
        </div>

        {/* Address */}
        <div className="checkout-box" style={cardBox}>
          <div style={boxTitle}><MapPin size={16} /> Teslimat Adresi</div>
          <textarea required rows={3} placeholder="Mahalle, sokak, kapı no, daire, il/ilçe..."
            value={form.adres} onChange={e => setField('adres', e.target.value)}
            className="input-field" style={{ resize: 'vertical', fontFamily: 'inherit' }} />
        </div>

        {/* Payment */}
        <div className="checkout-box" style={cardBox}>
          <div style={boxTitle}><CreditCard size={16} /> Ödeme Yöntemi</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              { val: 'kapida', icon: <Banknote size={20} />, title: 'Kapıda Ödeme', desc: 'Nakit veya kart ile kapıda ödeyin' },
              { val: 'eft',    icon: <CreditCard size={20} />, title: 'EFT / Havale', desc: 'Banka hesabımıza transfer yapın' },
            ].map(({ val, icon, title, desc }) => (
              <label key={val} onClick={() => setField('odemeYontemi', val)} style={{
                flex: 1, minWidth: 180, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                border: `2px solid ${form.odemeYontemi === val ? '#D4AF37' : (dk ? '#2a2a2a' : '#eee')}`,
                borderRadius: 14, cursor: 'pointer',
                background: form.odemeYontemi === val ? (dk ? '#1a1100' : '#fdf9ee') : (dk ? '#111' : '#fcfcfc'),
                transition: '0.2s',
              }}>
                <span style={{ color: form.odemeYontemi === val ? '#D4AF37' : '#888' }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: dk ? '#e8e8e8' : '#111' }}>{title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#888' }}>{desc}</div>
                </div>
              </label>
            ))}
          </div>

          {form.odemeYontemi === 'eft' && (
            <div className="eft-info-box" style={{ marginTop: 14, background: dk ? '#111' : '#f9f9f7', padding: 14, borderRadius: 12, border: `1px solid ${dk ? '#2a2a2a' : '#eee'}`, fontSize: '0.83rem', lineHeight: 1.7, color: dk ? '#c0c0c0' : '#333' }}>
              <strong style={{ color: '#D4AF37', display: 'block', marginBottom: 4 }}>Banka Hesap Bilgileri</strong>
              Alıcı: <strong style={{ color: dk ? '#e8e8e8' : '#111' }}>An ve Bakış Optik</strong><br />
              Banka: Ziraat Bankası<br />
              IBAN: TR99 0001 0001 2345 6789 5001<br />
              <span style={{ color: '#888', fontSize: '0.75rem' }}>Açıklama kısmına adınızı soyadınızı yazınız.</span>
            </div>
          )}
        </div>

        {/* Agreements */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { key: 'sozlesme1', label: 'Ön Bilgilendirme Formu\'nu okudum ve onaylıyorum.' },
            { key: 'sozlesme2', label: 'Mesafeli Satış Sözleşmesi\'ni okudum ve onaylıyorum.' },
          ].map(({ key, label }) => (
            <label key={key} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.83rem', color: dk ? '#aaa' : '#555', cursor: 'pointer' }}>
              <input type="checkbox" checked={form[key]} onChange={e => setField(key, e.target.checked)} style={{ accentColor: '#D4AF37', marginTop: 2, flexShrink: 0 }} />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <button type="submit" style={{ width: '100%', padding: '14px', background: dk ? '#D4AF37' : '#0a0a0a', color: dk ? '#0a0a0a' : '#D4AF37', border: 'none', borderRadius: 14, cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.3px', fontFamily: 'inherit', transition: '0.2s' }}>
          Siparişi Tamamla
        </button>
      </form>

      {/* ── Order Summary ── */}
      <div className="checkout-box" style={{ width: 280, position: 'sticky', top: 80, ...cardBox }}>
        <div style={boxTitle}><ShoppingBag size={16} /> Sipariş Özeti</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {sepet.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, fontSize: '0.83rem' }}>
              <span style={{ color: dk ? '#c0c0c0' : '#333', flex: 1 }}>{item.ad} <span style={{ color: '#888' }}>×{item.miktar || 1}</span></span>
              <span style={{ fontWeight: 600, flexShrink: 0, color: dk ? '#e8e8e8' : '#111' }}>{(item.fiyat * (item.miktar || 1)).toLocaleString('tr-TR')} TL</span>
            </div>
          ))}
        </div>
        <div style={{ borderTop: `1px solid ${dk ? '#2a2a2a' : '#f0f0ee'}`, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', color: '#888' }}>
            <span>Ara Toplam</span>
            <span>{toplam.toLocaleString('tr-TR')} TL</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', color: kargoUcreti === 0 ? '#22c55e' : '#888' }}>
            <span>Kargo</span>
            <span>{kargoUcreti === 0 ? 'Ücretsiz' : `${kargoUcreti} TL`}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem', color: dk ? '#e8e8e8' : '#111', paddingTop: 8, borderTop: `1px solid ${dk ? '#2a2a2a' : '#f0f0ee'}` }}>
            <span>Toplam</span>
            <span style={{ color: '#D4AF37' }}>{(toplam + kargoUcreti).toLocaleString('tr-TR')} TL</span>
          </div>
        </div>
        {toplam < 5000 && (
          <p style={{ fontSize: '0.72rem', color: '#888', marginTop: 10, textAlign: 'center' }}>
            {(5000 - toplam).toLocaleString('tr-TR')} TL daha alışveriş yapın, kargo ücretsiz!
          </p>
        )}
      </div>
    </div>
  );
};

const FormField = ({ label, children, dk }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: dk ? '#888' : '#999', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</label>
    {children}
  </div>
);

export default Checkout;
