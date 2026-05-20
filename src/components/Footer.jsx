import React from 'react';
import * as Lucide from 'lucide-react'; 

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getIcon = (iconName, size = 18) => {
    const IconComponent = Lucide[iconName];
    return IconComponent ? <IconComponent size={size} /> : null;
  };

  return (
    <footer style={footerStyle}>
      <div style={containerStyle}>
        
        {/* SOL KOLON: İLETİŞİM & SOSYAL MEDYA */}
        <div style={columnStyle}>
          <h2 style={logoTextStyle}>AN VE BAKIŞ</h2>
          
          <div style={socialLinkStyle}>
            {getIcon('MessageCircle')} <span>Canlı Sohbet</span>
          </div>
          <div style={socialLinkStyle}>
            {getIcon('Instagram')} <span>Instagram</span>
          </div>
          <div style={socialLinkStyle}>
            <span style={{ marginLeft: '28px' }}>Facebook</span>
          </div>

          <div style={contactInfoStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
              {getIcon('Phone', 14)} <span>0850 000 00 00</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {getIcon('Mail', 14)} <span>info@anvebakis.com</span>
            </div>
          </div>
        </div>

        {/* ORTA 1: KATEGORİLER */}
        <div style={columnStyle}>
          <h3 style={headingStyle}>Kategoriler</h3>
          <ul style={listStyle}>
            <li style={listItemStyle}>Güneş Gözlükleri</li>
            <li style={listItemStyle}>Optik Çerçeveler</li>
            <li style={listItemStyle}>Mavi Işık Korumalı</li>
            <li style={listItemStyle}>Yeni Gelenler</li>
          </ul>
        </div>

        {/* ORTA 2: KURUMSAL */}
        <div style={columnStyle}>
          <h3 style={headingStyle}>Kurumsal</h3>
          <ul style={listStyle}>
            <li style={listItemStyle}>Hakkımızda</li>
            <li style={listItemStyle}>Mağazalarımız</li>
            <li style={listItemStyle}>Gizlilik Politikası</li>
            <li style={listItemStyle}>Kullanıcı Sözleşmesi</li>
          </ul>
        </div>

        {/* SAĞ: YARDIM */}
        <div style={columnStyle}>
          <h3 style={headingStyle}>Yardım</h3>
          <ul style={listStyle}>
            <li style={listItemStyle}>Sıkça Sorulan Sorular</li>
            <li style={listItemStyle}>İptal ve İade</li>
            <li style={listItemStyle}>Kargo Takibi</li>
            <li style={listItemStyle}>İletişim</li>
          </ul>
        </div>

      </div>

      <div style={bottomBarStyle}>
        <p>© 2026 An ve Bakış Optik. Tüm Hakları Saklıdır.</p>
        <button onClick={scrollToTop} style={scrollBtnStyle}>
          {getIcon('ArrowUp', 20)}
        </button>
      </div>
    </footer>
  );
};

// --- YENİLENMİŞ STİLLER (Black & Gold) ---
const footerStyle = { 
  background: '#141414', // Derin siyah
  color: '#D4AF37', // Altın sarısı yazılar
  padding: '60px 5% 20px', 
  marginTop: '80px', 
  borderTop: '3px solid #D4AF37' // Üstte asil bir altın şerit
};

const containerStyle = { 
  maxWidth: '1200px', 
  margin: '0 auto', 
  display: 'grid', 
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
  gap: '40px', 
  marginBottom: '40px' 
};

const columnStyle = { display: 'flex', flexDirection: 'column', gap: '15px' };

const logoTextStyle = { 
  fontSize: '1.5rem', 
  fontWeight: '900', 
  letterSpacing: '2px', 
  marginBottom: '10px',
  color: '#D4AF37' 
};

const headingStyle = { 
  fontSize: '1.1rem', 
  fontWeight: 'bold', 
  marginBottom: '10px', 
  textTransform: 'uppercase',
  color: '#ffffff' // Başlıkları beyaz yaptım ki hiyerarşi kurulsun
};

const listStyle = { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' };

const listItemStyle = { 
  fontSize: '0.9rem', 
  cursor: 'pointer', 
  opacity: 0.8, 
  transition: '0.3s', 
  fontWeight: '500',
  color: '#D4AF37' 
};

const socialLinkStyle = { 
  display: 'flex', 
  alignItems: 'center', 
  gap: '10px', 
  fontSize: '0.95rem', 
  cursor: 'pointer', 
  fontWeight: '600',
  color: '#D4AF37'
};

const contactInfoStyle = { 
  marginTop: '20px', 
  fontSize: '0.85rem', 
  borderTop: '1px solid rgba(212, 175, 55, 0.2)', // Şeffaf altın çizgisi
  paddingTop: '15px',
  color: '#D4AF37'
};

const bottomBarStyle = { 
  maxWidth: '1200px', 
  margin: '20px auto 0', 
  paddingTop: '20px', 
  borderTop: '1px solid rgba(212, 175, 55, 0.2)', 
  display: 'flex', 
  justifyContent: 'space-between', 
  alignItems: 'center', 
  fontSize: '0.8rem',
  color: '#888' // Alt telif yazısı biraz sönük gri
};

const scrollBtnStyle = { 
  background: '#D4AF37', 
  color: '#141414', 
  border: 'none', 
  padding: '10px', 
  borderRadius: '50%', 
  cursor: 'pointer', 
  display: 'flex', 
  alignItems: 'center', 
  justifyContent: 'center', 
  transition: '0.3s' 
};

export default Footer;