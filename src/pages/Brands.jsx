import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Briefcase } from 'lucide-react';

const Brands = () => {
  const markaListesi = [
    { id: 1, ad: 'Gucci', logoText: 'G', aciklama: 'İtalyan Lüks Tasarımı' },
    { id: 2, ad: 'Lacoste', logoText: 'L', aciklama: 'Sportif Şıklık ve Konfor' },
    { id: 3, ad: 'Dior', logoText: 'D', aciklama: 'Zarafetin Modern Yüzü' },
    { id: 4, ad: 'Inesta', logoText: 'I', aciklama: 'Şehirli ve Dinamik Tarz' },
    { id: 5, ad: 'Ray-Ban', logoText: 'RB', aciklama: 'İkonikleşmiş Klasikler' },
    { id: 6, ad: 'Prada', logoText: 'P', aciklama: 'Sofistike ve Özgün Çizgiler' },
  ];

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <Briefcase size={32} color="#D4AF37" />
        <h1 style={{ margin: '10px 0 0 0', fontSize: '2rem', fontWeight: '900' }}>MARKALARIMIZ</h1>
        <div style={underlineStyle}></div>
        <p style={{ color: '#666', marginTop: '15px' }}>Dünyaca ünlü markaların en seçkin modellerini keşfedin.</p>
      </div>

      <div style={gridStyle}>
        {markaListesi.map((marka) => (
          <Link key={marka.id} to={`/marka/${marka.ad}`} style={cardLinkStyle}>
            <div className="brand-card" style={cardStyle}>
              <div style={logoPlaceholderStyle}>
                {marka.logoText}
              </div>
              <div style={contentWrapperStyle}>
                <h3 style={brandNameStyle}>{marka.ad}</h3>
                <p style={brandDescStyle}>{marka.aciklama}</p>
              </div>
              <div style={exploreBtnStyle}>
                <span>Modelleri Gör</span>
                <ChevronRight size={16} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

// --- GÜNCEL STİLLER ---
const containerStyle = {
  padding: '60px 5%',
  maxWidth: '1200px',
  margin: '0 auto',
  minHeight: '80vh'
};

const headerStyle = {
  textAlign: 'center',
  marginBottom: '60px', // Alt kısımla mesafeyi açtık
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center'
};

const underlineStyle = {
  width: '60px',
  height: '4px',
  background: '#D4AF37',
  marginTop: '10px'
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '40px', // Kartlar arası boşluğu dikey ve yatayda artırdık
  alignItems: 'stretch'
};

const cardLinkStyle = {
  textDecoration: 'none',
  color: 'inherit',
  display: 'flex' // Linkin tüm alanı kaplaması için
};

const cardStyle = {
  background: '#fff',
  padding: '40px 25px',
  borderRadius: '24px', // Daha yumuşak köşeler
  border: '1px solid #f0f0f0',
  textAlign: 'center',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '100%',
  minHeight: '350px' // Kartlara minimum yükseklik verdik ki üst üste binmesin
};

const logoPlaceholderStyle = {
  width: '90px',
  height: '90px',
  background: '#1a1a1a',
  color: '#D4AF37',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '2.2rem',
  fontWeight: 'bold',
  marginBottom: '25px',
  border: '3px solid #D4AF37',
  flexShrink: 0 // Logonun ezilmesini önler
};

const contentWrapperStyle = {
  flexGrow: 1, // Bu alanın esneyerek butonu aşağı itmesini sağlarız
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center'
};

const brandNameStyle = {
  fontSize: '1.5rem',
  margin: '0 0 10px 0',
  color: '#1a1a1a',
  letterSpacing: '1px'
};

const brandDescStyle = {
  fontSize: '0.95rem',
  color: '#888',
  lineHeight: '1.5',
  margin: '0 0 20px 0'
};

const exploreBtnStyle = {
  marginTop: '20px', // İçerik çok uzun olsa bile butonla araya boşluk koyar
  color: '#D4AF37',
  fontWeight: 'bold',
  fontSize: '1rem',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  borderTop: '1px solid #f9f9f9', // Hafif bir ayırıcı çizgi
  paddingTop: '15px',
  width: '100%',
  justifyContent: 'center'
};

export default Brands;