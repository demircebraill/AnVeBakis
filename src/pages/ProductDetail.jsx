import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ShoppingCart, Heart, ShieldAlert, Zap } from 'lucide-react';
import { useGlobal } from '../context/CartContext';

const VARSAYILAN_GOZLUKLER = [
  { id: 1, ad: "Klasik Siyah Güneş Gözlüğü", fiyat: 450, resim: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400", resimler: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600"], ozellikler: { Marka: "Inesta+" }, stoktaYok: false }
];

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sepeteEkle, favoriler, favoriIslem } = useGlobal();
  const [seciliUrun, setSeciliUrun] = useState(null);
  const [benzerUrunler, setBenzerUrunler] = useState([]);
  
  // AKTİF RESİM VE GÜVENLİ ARKA PLAN ZOOM STATE'İ
  const [aktifResim, setAktifResim] = useState('');
  const [zoomStyle, setZoomStyle] = useState({ opacity: 0, backgroundPosition: '0% 0%' });

  const tokenKey = localStorage.getItem('userToken');
  const userData = JSON.parse(localStorage.getItem('userData')) || null;
  const isAdmin = !!tokenKey && (localStorage.getItem('isAdmin') === 'true' || (userData && userData.role === 'admin'));

  useEffect(() => {
    const localVeri = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    const tumVeri = localVeri.length > 0 ? localVeri : VARSAYILAN_GOZLUKLER;

    const urun = tumVeri.find(u => u.id.toString() === id);
    setSeciliUrun(urun);

    if (urun) {
      const ilkGorsel = urun.resimler && urun.resimler.length > 0 ? urun.resimler[0] : urun.resim;
      setAktifResim(ilkGorsel);

      const marka = urun.ozellikler?.Marka;
      const eslesenler = tumVeri.filter(u => 
        u.ozellikler?.Marka === marka && u.id.toString() !== id
      ).slice(0, 4);
      setBenzerUrunler(eslesenler);
    }
    
    window.scrollTo(0, 0);
  }, [id]);

  if (!seciliUrun) return <div style={{ padding: '100px', textAlign: 'center' }}>Ürün yükleniyor...</div>;

  const isSelectedFav = favoriler.some(f => f.id === seciliUrun.id);

  // YENİLİK: Titremeyi önleyen akıcı koordinat hesabı
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    
    // Yatay ve dikey yüzdeleri hassas hesapla
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    
    setZoomStyle({
      opacity: 1,
      backgroundPosition: `${x}% ${y}%`
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ opacity: 0, backgroundPosition: '0% 0%' });
  };

  const handleHemenAl = () => {
    sepeteEkle(seciliUrun);
    if (tokenKey) {
      navigate('/checkout');
    } else {
      navigate('/login');
    }
  };

  const gosterilecekResimler = seciliUrun.resimler && seciliUrun.resimler.length > 0 
    ? seciliUrun.resimler 
    : [seciliUrun.resim];

  return (
    <div style={{ padding: '40px 10%', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '60px', flexWrap: 'wrap', marginBottom: '80px' }}>
        
        {/* SOL TARAF: Ürün Görseli Galeri ve Güvenli Büyüteç Yapısı */}
        <div style={{ flex: '1 1 450px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* BÜYÜK RESİM ALANI */}
          <div 
            style={{ 
              position: 'relative', 
              overflow: 'hidden', 
              borderRadius: '25px', 
              boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
              backgroundColor: '#fff',
              cursor: 'zoom-in',
              width: '100%',
              paddingTop: '75%', // Sabit 4:3 en-boy oranı koruması (farklı resim boyutlarında zıplamayı önler)
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Orijinal Taban Görsel */}
            <img 
              src={aktifResim} 
              alt={seciliUrun.ad} 
              style={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%', 
                height: '100%',
                objectFit: 'contain', // Gözlük çerçevelerinin kesilmesini önler
                display: 'block'
              }} 
            />
            
            {/* Zoom Yapıldığında Üste Binen Katman (Titremeyi Engelleyen pointerEvents:'none') */}
            <div 
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage: `url(${aktifResim})`,
                backgroundSize: '250%', // Zoom derecesi (İdeal büyüklük: %200 - %250)
                backgroundRepeat: 'no-repeat',
                pointerEvents: 'none', // Fare tetiklemelerini taban div'e paslar, kilit adımdır
                transition: 'opacity 0.15s ease-out',
                ...zoomStyle
              }} 
            />

            <div style={badgeStyle}>{seciliUrun.stoktaYok ? "STOKTA YOK" : "ÖZEL KOLEKSİYON"}</div>
          </div>

          {/* KÜÇÜK RESİMLER (ALT GALERİ) */}
          {gosterilecekResimler.length > 1 && (
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {gosterilecekResimler.map((imgUrl, idx) => (
                <div 
                  key={idx}
                  onClick={() => setAktifResim(imgUrl)}
                  style={{
                    width: '75px',
                    height: '60px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: aktifResim === imgUrl ? '2px solid #D4AF37' : '1px solid #eee',
                    cursor: 'pointer',
                    transition: '0.2s',
                    transform: aktifResim === imgUrl ? 'scale(1.05)' : 'none',
                    boxShadow: aktifResim === imgUrl ? '0 4px 10px rgba(212, 175, 55, 0.2)' : 'none'
                  }}
                >
                  <img src={imgUrl} alt={`Galeri ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SAĞ TARAF: Ürün Bilgileri */}
        <div style={{ flex: '1 1 400px' }}>
          <span style={{ color: '#D4AF37', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '2px' }}>
            {seciliUrun.ozellikler?.Marka?.toUpperCase()}
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', margin: '10px 0', letterSpacing: '-1px' }}>
            {seciliUrun.ad}
          </h1>
          <p style={{ color: '#1a1a1a', fontSize: '2rem', fontWeight: '300', marginBottom: '30px' }}>
            {seciliUrun.fiyat} TL
          </p>

          {!isAdmin ? (
            <div style={{ display: 'flex', gap: '15px', width: '100%' }}>
              {seciliUrun.stoktaYok ? (
                <div style={outOfStockContainerStyle}>
                  <ShieldAlert size={22} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>Stoklarımız Tükenmiştir</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Çok Yakında Yeniden Stoklarımızda Olacak!</div>
                  </div>
                </div>
              ) : (
                <>
                  <button onClick={() => sepeteEkle(seciliUrun)} style={cartButtonStyle}>
                    <ShoppingCart size={20} /> SEPETE EKLE
                  </button>
                  
                  <button onClick={handleHemenAl} style={buyNowButtonStyle}>
                    <Zap size={20} fill="#1a1a1a" /> HEMEN AL
                  </button>
                </>
              )}

              <button 
                onClick={() => favoriIslem(seciliUrun)}
                style={{
                  background: '#fff',
                  border: '1px solid #1a1a1a',
                  borderRadius: '15px',
                  width: '65px',
                  height: '65px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: '0.3s',
                  flexShrink: 0
                }}
              >
                <Heart size={24} fill={isSelectedFav ? '#ff4d4d' : 'none'} color={isSelectedFav ? '#ff4d4d' : '#1a1a1a'} />
              </button>
            </div>
          ) : (
            <div style={adminViewNoticeStyle}>
              Yönetici Modu: Bu ürünün stok durumunu veya varlığını ana sayfa panelinden yönetebilirsiniz.
            </div>
          )}

          <div style={{ marginTop: '50px' }}>
            <h3 style={tabTitleStyle}>TEKNİK ÖZELLİKLER</h3>
            <div style={tableContainerStyle}>
              {Object.entries(seciliUrun.ozellikler || {}).map(([key, value], index) => (
                <div key={key} style={{ 
                  ...tableRowStyle, 
                  backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa',
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <span style={{ color: '#999', fontWeight: '500' }}>{key}</span>
                  <span style={{ color: '#1a1a1a', fontWeight: '600' }}>{value || '---'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- SİZİN İÇİN SEÇTİKLERİMİZ --- */}
      {benzerUrunler.length > 0 && (
        <div style={{ borderTop: '1px solid #eee', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '40px', textAlign: 'center' }}>
            Aynı Markadan Sizin İçin Seçtiklerimiz
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
            gap: '30px' 
          }}>
            {benzerUrunler.map((urun) => {
              const isBenzerFav = favoriler.some(f => f.id === urun.id);
              return (
                <div key={urun.id} style={{ position: 'relative' }}>
                  <Link to={`/urun/${urun.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="benzer-kart" style={smallCardStyle}>
                      <img src={urun.resim} alt={urun.ad} style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '15px', opacity: urun.stoktaYok ? 0.5 : 1 }} />
                      <h4 style={{ marginTop: '15px', fontSize: '1rem' }}>{urun.ad}</h4>
                      <p style={{ color: '#D4AF37', fontWeight: 'bold', margin: '5px 0 0' }}>{urun.fiyat} TL</p>
                      {urun.stoktaYok && <div style={{ color: '#ff4d4d', fontSize: '0.75rem', fontWeight: 'bold', marginTop: '4px' }}>STOKTA YOK</div>}
                    </div>
                  </Link>

                  {!isAdmin && (
                    <button 
                      onClick={() => favoriIslem(urun)}
                      style={{
                        position: 'absolute',
                        top: '15px',
                        right: '15px',
                        background: '#fff',
                        border: '1px solid #f0f0f0',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                        zIndex: 10
                      }}
                    >
                      <Heart size={16} fill={isBenzerFav ? '#ff4d4d' : 'none'} color={isBenzerFav ? '#ff4d4d' : '#1a1a1a'} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// --- STİLLER ---
const badgeStyle = { position: 'absolute', top: '20px', left: '20px', background: '#D4AF37', color: '#fff', padding: '6px 16px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 'bold', letterSpacing: '1px', boxShadow: '0 4px 12px rgba(212, 175, 55, 0.4)', zIndex: 5 };
const cartButtonStyle = { flex: 1, background: '#1a1a1a', color: '#fff', padding: '20px', border: 'none', borderRadius: '15px', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', transition: '0.3s' };
const buyNowButtonStyle = { flex: 1, background: '#D4AF37', color: '#1a1a1a', padding: '20px', border: 'none', borderRadius: '15px', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', transition: '0.3s' };
const outOfStockContainerStyle = { flex: 1, background: '#fff5f5', color: '#e53e3e', border: '1px dashed #e53e3e', padding: '15px 20px', borderRadius: '15px', display: 'flex', alignItems: 'center', gap: '15px' };
const adminViewNoticeStyle = { width: '100%', background: '#f9f9f9', border: '1px dashed #D4AF37', color: '#888', padding: '18px', borderRadius: '15px', fontSize: '0.9rem', fontWeight: '500', lineHeight: '1.4' };
const tableContainerStyle = { border: '1px solid #f0f0f0', borderRadius: '15px', overflow: 'hidden', marginTop: '10px' };
const tableRowStyle = { display: 'flex', justifyContent: 'space-between', padding: '14px 20px', fontSize: '0.9rem' };
const tabTitleStyle = { fontSize: '0.85rem', fontWeight: '800', letterSpacing: '2px', color: '#888', marginBottom: '15px', display: 'block' };
const smallCardStyle = { textAlign: 'center', padding: '15px', borderRadius: '20px', border: '1px solid #f0f0f0', transition: '0.3s' };

export default ProductDetail;