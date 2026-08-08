import { Link } from 'react-router-dom';
import { ChevronRight, Globe } from 'lucide-react';
import { BRANDS } from '../data/brands';

const Brands = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      {/* Header */}
      <div style={{ background: '#0a0a0a', padding: '64px 24px 56px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 50% 120%, rgba(212,175,55,0.15) 0%, transparent 60%)' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p className="section-label">Dünyaca Ünlü Markalar</p>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: '900', color: '#fff', letterSpacing: '-1.5px', margin: '10px 0 16px' }}>
            MARKALARIMIZ
          </h1>
          <div className="gold-divider" style={{ margin: '0 auto 20px' }} />
          <p style={{ color: '#888', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' }}>
            En seçkin lüks markaların ikonik modellerini keşfedin.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '56px 24px 80px' }}>
        <div style={gridStyle}>
          {BRANDS.map(marka => (
            <Link key={marka.id} to={`/marka/${encodeURIComponent(marka.ad)}`} style={{ textDecoration: 'none' }}>
              <div style={cardStyle} className="brand-hover-card">
                {/* Logo circle */}
                <div style={logoCircleStyle}>
                  {marka.logoText}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0a0a0a', margin: '0 0 4px', letterSpacing: '-0.3px' }}>
                    {marka.ad}
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: '#888', margin: '0 0 8px', lineHeight: '1.4' }}>
                    {marka.aciklama}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Globe size={11} color="#bbb" />
                    <span style={{ fontSize: '0.72rem', color: '#bbb', fontWeight: '500' }}>
                      {marka.ulke} · {marka.kurulus}'den beri
                    </span>
                  </div>
                </div>

                <ChevronRight size={18} color="#ddd" style={{ flexShrink: 0, marginLeft: '8px' }} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .brand-hover-card {
          display: flex; align-items: center; gap: 20px;
          background: #fff; border: 1.5px solid #f0f0ee;
          border-radius: 20px; padding: 24px;
          transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
          cursor: pointer;
        }
        .brand-hover-card:hover {
          border-color: #D4AF37;
          box-shadow: 0 8px 32px rgba(212,175,55,0.12);
          transform: translateY(-4px);
        }
        .brand-hover-card:hover .brand-logo {
          background: #D4AF37;
          color: #0a0a0a;
        }
      `}</style>
    </div>
  );
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '16px',
};

const cardStyle = {
  display: 'flex', alignItems: 'center', gap: '20px',
  background: '#fff', border: '1.5px solid #f0f0ee',
  borderRadius: '20px', padding: '24px',
  transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
  cursor: 'pointer',
};

const logoCircleStyle = {
  width: '56px', height: '56px', flexShrink: 0,
  background: '#0a0a0a', color: '#D4AF37',
  borderRadius: '14px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '0.85rem', fontWeight: '900', letterSpacing: '1px',
  transition: 'all 0.3s ease',
};

export default Brands;
