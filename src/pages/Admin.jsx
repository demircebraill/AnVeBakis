import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, UploadCloud, Star, Settings } from 'lucide-react';

const Admin = () => {
  const navigate = useNavigate();
  const [gozlukler, setGozlukler] = useState([]);

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) navigate('/giris');
    const saved = JSON.parse(localStorage.getItem('gozlukler') || '[]');
    setGozlukler(saved);
  }, [navigate]);

  const [gozluk, setGozluk] = useState({
    ad: '',
    fiyat: '',
    eskiFiyat: '', // YENİ: İndirim yüzdesi hesaplamak için kullanılacak eski fiyat
    kategori: 'Kadın', // Kadın, Erkek, Unisex
    etiket: 'Normal', // Normal, Haftanın Ürünü, İndirimli, Popüler
    resimler: [],
    ozellikler: {
      "Ürün Kodu": '',
      "Marka": 'RAY-BAN',
      "Cam Ölçüsü": '50',
      "Köprü Uzunluğu": '20',
      "Sap Uzunluğu": '145',
      "Cam Özelliği": 'Polarize',
      "Çerçeve Rengi": 'Siyah',
      "Model Numarası": '',
      "Çerçeve Materyali": 'Kemik',
      "Cam Materyali": 'Organik',
      "Çerçeve Şekli": 'Kare',
      "Menşei": 'İtalya',
      "Cam Rengi": 'Siyah'
    }
  });

  const filtreSecenekleri = {
    "Marka": ["RAY-BAN", "PRADA", "GUCCI", "VOGUE", "Inesta"],
    "Cam Rengi": ["Füme", "Siyah", "Kahverengi", "Mavi", "Yeşil"],
    "Çerçeve Şekli": ["Kare", "Pilot", "Yuvarlak", "Oval", "Cat Eye"],
    "Cam Özelliği": ["Polarize", "UV400", "Mavi Işık"]
  };

  const haftaninUrunuYap = (id) => {
    const guncelListe = gozlukler.map(g => {
      if (g.id === id) {
        return { ...g, etiket: g.etiket === 'Haftanın Ürünü' ? 'Normal' : 'Haftanın Ürünü' };
      }
      return g;
    });
    setGozlukler(guncelListe);
    localStorage.setItem('gozlukler', JSON.stringify(guncelListe));
  };

  const urunSil = (id) => {
    if(window.confirm("Bu ürünü silmek istediğine emin misin?")) {
      const yeniListe = gozlukler.filter(g => g.id !== id);
      setGozlukler(yeniListe);
      localStorage.setItem('gozlukler', JSON.stringify(yeniListe));
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (gozluk.resimler.length + files.length > 5) {
      return alert("Bir ürüne en fazla 5 adet görsel ekleyebilirsiniz!");
    }

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setGozluk(prev => ({
          ...prev,
          resimler: [...prev.resimler, reader.result]
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const resimKaldir = (index) => {
    setGozluk(prev => ({
      ...prev,
      resimler: prev.resimler.filter((_, i) => i !== index)
    }));
  };

  const handleOzellikChange = (anahtar, deger) => {
    setGozluk({ ...gozluk, ozellikler: { ...gozluk.ozellikler, [anahtar]: deger } });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if(gozluk.resimler.length === 0) return alert("Lütfen en az bir görsel seçin!");

    let indirimYuzdesi = 0;
    const guncelFiyat = Number(gozluk.fiyat);
    const eskiFiyatNum = Number(gozluk.eskiFiyat);

    // YENİ: İndirimli etiket seçildiyse ve eski fiyat girildiyse yüzde hesabı yapılıyor
    if (gozluk.etiket === 'İndirimli' && eskiFiyatNum > guncelFiyat) {
      indirimYuzdesi = Math.round(((eskiFiyatNum - guncelFiyat) / eskiFiyatNum) * 100);
    }

    const finalGozlukData = {
      id: Date.now(),
      ad: gozluk.ad,
      fiyat: guncelFiyat,
      eskiFiyat: gozluk.etiket === 'İndirimli' ? eskiFiyatNum : null,
      indirimYuzdesi: indirimYuzdesi, // Ana sayfada basılacak otomatik yüzde oranı
      resim: gozluk.resimler[0],
      resimler: gozluk.resimler,
      kategori: gozluk.kategori,
      etiket: gozluk.etiket, 
      ozellikler: gozluk.ozellikler
    };
    
    const existing = [...gozlukler, finalGozlukData];
    setGozlukler(existing);
    localStorage.setItem('gozlukler', JSON.stringify(existing));
    
    alert(`${gozluk.ad} başarıyla eklendi!`);
    
    setGozluk({
      ad: '', 
      fiyat: '', 
      eskiFiyat: '',
      resimler: [], 
      kategori: 'Kadın', 
      etiket: 'Normal',
      ozellikler: {
        "Ürün Kodu": '',
        "Marka": 'RAY-BAN',
        "Cam Ölçüsü": '50',
        "Köprü Uzunluğu": '20',
        "Sap Uzunluğu": '145',
        "Cam Özelliği": 'Polarize',
        "Çerçeve Rengi": 'Siyah',
        "Model Numarası": '',
        "Çerçeve Materyali": 'Kemik',
        "Cam Materyali": 'Organik',
        "Çerçeve Şekli": 'Kare',
        "Menşei": 'İtalya',
        "Cam Rengi": 'Siyah'
      }
    });
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ fontWeight: 'bold', fontSize: '1.8rem', color: '#1a1a1a' }}>Admin Ürün Yönetimi</h2>
        <button 
          onClick={() => { 
            localStorage.removeItem('isAdmin'); 
            localStorage.removeItem('userToken'); 
            localStorage.removeItem('userData'); 
            window.location.href = '/';
          }} 
          style={logoutBtnStyle}
        >
          Güvenli Çıkış
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}><Plus size={18} /> Temel Bilgiler</h3>
          <div style={gridStyle}>
            <div style={inputGroup}>
                <label style={labelStyle}>Ürün Adı</label>
                <input style={inputStyle} type="text" placeholder="Örn: Ray-Ban Aviator" value={gozluk.ad} onChange={(e) => setGozluk({...gozluk, ad: e.target.value})} required />
            </div>
            <div style={inputGroup}>
                <label style={labelStyle}>Satış Fiyatı (TL)</label>
                <input style={inputStyle} type="number" placeholder="0.00" value={gozluk.fiyat} onChange={(e) => setGozluk({...gozluk, fiyat: e.target.value})} required />
            </div>
            
            {/* YENİ: Dinamik Eski Fiyat Girişi (Yalnızca İndirimli etiket seçildiğinde görünür) */}
            {gozluk.etiket === 'İndirimli' && (
              <div style={inputGroup}>
                  <label style={{ ...labelStyle, color: '#e53e3e' }}>İndirimsiz / Eski Fiyat (TL)</label>
                  <input style={{ ...inputStyle, borderColor: '#e53e3e' }} type="number" placeholder="Örn: Eski yüksek fiyat" value={gozluk.eskiFiyat} onChange={(e) => setGozluk({...gozluk, eskiFiyat: e.target.value})} required={gozluk.etiket === 'İndirimli'} />
              </div>
            )}

            <div style={inputGroup}>
              <label style={labelStyle}>Kategori</label>
              <select style={inputStyle} value={gozluk.kategori} onChange={(e) => setGozluk({...gozluk, kategori: e.target.value})}>
                <option value="Kadın">Kadın</option>
                <option value="Erkek">Erkek</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
            <div style={inputGroup}>
              <label style={labelStyle}>Etiket / Durum</label>
              <select style={inputStyle} value={gozluk.etiket} onChange={(e) => setGozluk({...gozluk, etiket: e.target.value})}>
                <option value="Normal">Normal</option>
                <option value="Haftanın Ürünü">Haftanın Ürünü (Vitrin)</option>
                <option value="İndirimli">İndirimli Ürün</option>
                <option value="Popüler">Popüler Ürün</option>
              </select>
            </div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <label style={labelStyle}>Ürün Görselleri (En fazla 5 adet seçilebilir - 1. Görsel ana kapaktır)</label>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '10px' }}>
              {gozluk.resimler.map((img, index) => (
                <div key={index} style={thumbWrapperStyle}>
                  <img src={img} alt="Önizleme" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  <button type="button" onClick={() => resimKaldir(index)} style={removeImgBtnStyle}><X size={12} /></button>
                  <span style={siraRozetiStyle}>{index + 1}</span>
                </div>
              ))}

              {gozluk.resimler.length < 5 && (
                <label htmlFor="file-upload" style={fileUploadLabelStyle}>
                  <UploadCloud size={24} color="#D4AF37" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Görsel Ekle</span>
                </label>
              )}
            </div>
            <input id="file-upload" style={{ display: 'none' }} type="file" multiple accept="image/*" onChange={handleFileChange} />
          </div>
        </div>

        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}><Settings size={18} /> Filtre ve Teknik Özellikler</h3>
          <div style={gridStyle}>
            {Object.keys(filtreSecenekleri).map(key => (
              <div key={key} style={inputGroup}>
                <label style={labelStyle}>{key}</label>
                <select style={inputStyle} value={gozluk.ozellikler[key] || filtreSecenekleri[key][0]} onChange={(e) => handleOzellikChange(key, e.target.value)}>
                  {filtreSecenekleri[key].map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            ))}

            {["Ürün Kodu", "Model Numarası", "Cam Ölçüsü", "Köprü Uzunluğu", "Sap Uzunluğu", "Çerçeve Rengi", "Çerçeve Materyali"].map(key => (
              <div key={key} style={inputGroup}>
                <label style={labelStyle}>{key}</label>
                <input style={inputStyle} type="text" value={gozluk.ozellikler[key] || ''} onChange={(e) => handleOzellikChange(key, e.target.value)} />
              </div>
            ))}
          </div>
        </div>

        <button type="submit" style={submitBtnStyle}>Ürünü Koleksiyona Ekle</button>
      </form>

      <div style={{ ...sectionStyle, marginTop: '40px' }}>
        <h3 style={sectionTitleStyle}>Koleksiyon Yönetimi ({gozlukler.length} Ürün)</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {gozlukler.map((item) => (
            <div key={item.id} style={urunSatirStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <img src={item.resimler && item.resimler.length > 0 ? item.resimler[0] : item.resim} alt="" style={{ width: '45px', height: '45px', borderRadius: '8px', objectFit: 'cover', background: '#f9f9f9' }} />
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{item.ad}</div>
                  <div style={{ fontSize: '0.75rem', color: '#888' }}>
                    {item.ozellikler?.Marka} | {item.fiyat} TL 
                    {item.indirimYuzdesi > 0 && <span style={{ color: '#e53e3e', fontWeight: 'bold' }}> (-%{item.indirimYuzdesi} İndirim)</span>}
                    {` — Kategori: ${item.kategori || 'Belirtilmemiş'}`}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => haftaninUrunuYap(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }} title="Haftanın Vitrin Ürünü Yap">
                  <Star size={20} fill={item.etiket === 'Haftanın Ürünü' ? "#D4AF37" : "none"} color={item.etiket === 'Haftanın Ürünü' ? "#D4AF37" : "#ccc"} />
                </button>
                <button onClick={() => urunSil(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff4d4d' }}><X size={20} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- STİLLER ---
const sectionStyle = { background: '#fff', padding: '25px', borderRadius: '15px', border: '1px solid #eee', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' };
const sectionTitleStyle = { fontSize: '1rem', marginBottom: '20px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px', color: '#1a1a1a' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' };
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '8px' };
const labelStyle = { fontSize: '0.8rem', fontWeight: '600', color: '#666' };
const inputStyle = { padding: '12px', borderRadius: '10px', border: '1px solid #ddd', fontSize: '0.9rem', outline: 'none' };
const submitBtnStyle = { padding: '18px', background: '#1a1a1a', color: '#D4AF37', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' };
const logoutBtnStyle = { background: '#fff', color: '#ff4d4d', border: '1px solid #ff4d4d', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' };
          // Küçük bir typo (justifycontent -> justifyContent) düzeltildi
const urunSatirStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', background: '#fff', border: '1px solid #f0f0f0', borderRadius: '12px' };

const fileUploadLabelStyle = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '5px', width: '100px', height: '100px', border: '2px dashed #D4AF37', borderRadius: '12px', cursor: 'pointer', background: '#fcfbf7' };
const thumbWrapperStyle = { position: 'relative', width: '100px', height: '100px', border: '1px solid #eee', borderRadius: '12px', padding: '5px', background: '#fff' };
const removeImgBtnStyle = { position: 'absolute', top: '-6px', right: '-6px', background: '#ff4d4d', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' };
const siraRozetiStyle = { position: 'absolute', bottom: '4px', left: '4px', background: '#1a1a1a', color: '#fff', fontSize: '0.65rem', padding: '2px 5px', borderRadius: '4px', fontWeight: 'bold' };

export default Admin;