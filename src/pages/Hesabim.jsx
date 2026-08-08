import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Heart, LogOut, ShieldCheck, User, ChevronDown, ChevronUp } from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { orderService, DURUM_RENK } from '../services/orderService';

const Hesabim = () => {
  const navigate = useNavigate();
  const { setUser, favoriler, darkMode } = useGlobal();

  const isAdmin  = localStorage.getItem('isAdmin') === 'true';
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  const siparisler = orderService.getUserOrders(userData.email);

  const [expandedOrder, setExpandedOrder] = useState(null);

  const dk = darkMode;

  const handleCikis = () => {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    setUser(null);
    navigate('/');
    window.location.reload();
  };

  const tarihFormat = (iso) =>
    new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });

  const menuCardStyle = {
    display: 'flex', alignItems: 'center', gap: 16, padding: '20px',
    borderRadius: 16,
    border: dk ? '1px solid #D4AF37' : '1px solid #eee',
    cursor: 'pointer',
    background: dk ? '#0a0a0a' : '#fff',
    transition: 'all 0.25s',
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 20px', background: dk ? '#0a0a0a' : '#fff', minHeight: '80vh' }}>

      {/* Profile header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div className="account-profile-icon" style={{
          width: 72, height: 72, borderRadius: '50%',
          background: dk ? '#1a1a1a' : '#fdf8ee',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto', border: '2px solid #D4AF37',
        }}>
          <User size={36} color="#D4AF37" />
        </div>
        <h1 style={{ fontWeight: 900, fontSize: '1.5rem', margin: '12px 0 4px', color: dk ? '#e8e8e8' : '#111' }}>
          {isAdmin ? 'Yönetici Paneli' : `Hoş Geldin, ${userData.name || 'Kullanıcı'}`}
        </h1>
        <p style={{ color: '#888', fontSize: '0.88rem' }}>{userData.email}</p>
      </div>

      {/* Quick cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 36 }}>
        {isAdmin && (
          <div
            onClick={() => navigate('/admin')}
            className="account-menu-card"
            style={menuCardStyle}
          >
            <ShieldCheck size={28} color="#D4AF37" />
            <div>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: dk ? '#e8e8e8' : '#111' }}>Yönetim Paneli</h3>
              <p style={{ fontSize: '0.8rem', color: '#888', margin: '4px 0 0 0' }}>Ürün, stok ve sipariş yönet</p>
            </div>
          </div>
        )}
        <div
          onClick={() => navigate('/favoriler')}
          className="account-menu-card"
          style={menuCardStyle}
        >
          <Heart size={28} color={favoriler.length > 0 ? '#e53e3e' : '#ccc'} fill={favoriler.length > 0 ? '#e53e3e' : 'none'} />
          <div>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: dk ? '#e8e8e8' : '#111' }}>Favorilerim</h3>
            <p style={{ fontSize: '0.8rem', color: '#888', margin: '4px 0 0 0' }}>{favoriler.length} ürün beğenildi</p>
          </div>
        </div>
        <div
          onClick={handleCikis}
          className="account-menu-card"
          style={{ ...menuCardStyle, border: dk ? '1px solid #3a1a1a' : '1px solid #ffecec' }}
        >
          <LogOut size={28} color="#ef4444" />
          <div>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#ef4444' }}>Çıkış Yap</h3>
            <p style={{ fontSize: '0.8rem', color: '#888', margin: '4px 0 0 0' }}>Oturumu güvenli kapat</p>
          </div>
        </div>
      </div>

      {/* Orders section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: dk ? '#e8e8e8' : '#111' }}>Siparişlerim</h2>
          <span style={{ fontSize: '0.8rem', color: '#888' }}>{siparisler.length} sipariş</span>
        </div>

        {siparisler.length === 0 ? (
          <div className="empty-dashed" style={{
            textAlign: 'center', padding: '40px 20px',
            border: `1px dashed ${dk ? '#2a2a2a' : '#e5e5e3'}`,
            borderRadius: 16, color: '#666',
          }}>
            <Package size={40} style={{ margin: '0 auto 12px', display: 'block', color: '#555' }} />
            <p style={{ fontWeight: 600, color: '#888', fontSize: '0.9rem' }}>Henüz siparişiniz yok</p>
            <button
              onClick={() => navigate('/')}
              style={{
                marginTop: 16, padding: '10px 22px',
                background: dk ? '#D4AF37' : '#0a0a0a',
                color: dk ? '#0a0a0a' : '#D4AF37',
                border: 'none', borderRadius: 10, cursor: 'pointer',
                fontWeight: 700, fontSize: '0.85rem', fontFamily: 'inherit',
              }}
            >
              Alışverişe Başla
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {siparisler.map(siparis => {
              const isExpanded = expandedOrder === siparis.id;
              const durum = siparis.durum || 'Onay Bekliyor';
              return (
                <div
                  key={siparis.id}
                  className="order-row-card"
                  style={{
                    border: `1px solid ${dk ? '#2a2a2a' : '#f0f0ee'}`,
                    borderRadius: 14, overflow: 'hidden',
                    background: dk ? '#0a0a0a' : '#fff',
                  }}
                >
                  <div
                    className="order-row-header"
                    onClick={() => setExpandedOrder(isExpanded ? null : siparis.id)}
                    style={{
                      padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
                      cursor: 'pointer', background: dk ? '#0a0a0a' : '#fff',
                    }}
                  >
                    <span style={{
                      fontSize: '0.68rem', fontWeight: 800, padding: '4px 8px', borderRadius: 6,
                      background: DURUM_RENK[durum] + '22', color: DURUM_RENK[durum],
                      letterSpacing: 0.3, flexShrink: 0,
                    }}>
                      {durum}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: dk ? '#e8e8e8' : '#111' }}>{siparis.id}</div>
                      <div style={{ fontSize: '0.75rem', color: '#888', marginTop: 2 }}>
                        {tarihFormat(siparis.tarih)} · {siparis.urunler?.length || 0} ürün ·{' '}
                        <span style={{ fontWeight: 700, color: '#D4AF37' }}>{siparis.toplam?.toLocaleString('tr-TR')} TL</span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={16} color="#666" /> : <ChevronDown size={16} color="#666" />}
                  </div>

                  {isExpanded && (
                    <div
                      className="order-row-detail"
                      style={{
                        padding: '14px 16px',
                        background: dk ? '#111' : '#fafaf8',
                        borderTop: `1px solid ${dk ? '#2a2a2a' : '#f0f0ee'}`,
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', color: '#888', marginBottom: 12 }}>
                        <strong style={{ color: dk ? '#c0c0c0' : '#555' }}>Ödeme:</strong>{' '}
                        {siparis.odemeYontemi === 'eft' ? 'EFT / Havale' : 'Kapıda Ödeme'} &nbsp;·&nbsp;
                        <strong style={{ color: dk ? '#c0c0c0' : '#555' }}>Adres:</strong> {siparis.adres}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {siparis.urunler?.map((u, i) => (
                          <div
                            key={i}
                            className="order-product-line"
                            style={{
                              display: 'flex', justifyContent: 'space-between',
                              padding: '8px 12px',
                              background: dk ? '#0a0a0a' : '#fff',
                              borderRadius: 10, fontSize: '0.83rem',
                              border: `1px solid ${dk ? '#2a2a2a' : '#f0f0ee'}`,
                            }}
                          >
                            <span style={{ fontWeight: 600, color: dk ? '#e8e8e8' : '#111' }}>{u.ad}</span>
                            <span style={{ color: '#888' }}>{u.adet} adet · {(u.fiyat * u.adet).toLocaleString('tr-TR')} TL</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .account-menu-card { transition: all 0.25s !important; }
        .account-menu-card:hover { transform: translateY(-4px) !important; box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important; }
      `}</style>
    </div>
  );
};

export default Hesabim;
