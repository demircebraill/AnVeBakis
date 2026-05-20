import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom'; 
import { ShoppingCart, Heart, User, LogIn, UserPlus, Menu, X, ChevronRight, LogOut, Search } from 'lucide-react'; 
import { useGlobal } from '../context/CartContext';
import logo from '../assets/logo.png'; 

const Navbar = () => {
  const { favoriler, toplamUrunAdedi } = useGlobal();
  const [isMenuOpen, setIsMenuOpen] = useState(false); 
  const [navSearchTerm, setNavSearchTerm] = useState(''); 
  const navigate = useNavigate();
  const location = useLocation(); 
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const urlSearchParam = queryParams.get('search') || '';
    setNavSearchTerm(urlSearchParam);
  }, [location.search]);

  useEffect(() => {
    const tokenKey = localStorage.getItem('userToken');
    const userData = JSON.parse(localStorage.getItem('userData') || 'null');
    const adminKey = localStorage.getItem('isAdmin') === 'true';

    const girisYaptiMi = !!(tokenKey || userData);
    const adminMi = girisYaptiMi && (adminKey || (userData && (userData.role === 'admin' || userData.isAdmin === true)));

    setIsLoggedIn(girisYaptiMi);
    setIsAdminUser(adminMi);
  }, [location, favoriler, toplamUrunAdedi]); 

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userData');
    setIsLoggedIn(false);
    setIsAdminUser(false);
    setIsMenuOpen(false);
    navigate('/'); 
  };

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      navigate(`/?search=${encodeURIComponent(navSearchTerm)}`);
    }
  };

  const handleClearSearch = () => {
    setNavSearchTerm('');
    navigate('/');
  };

  // --- GÜNCEL KATEGORİLER ---
  const kategoriler = [
    { ad: 'Tüm Ürünler', yol: '/' },
    { ad: 'Kadın Koleksiyonu', yol: '/kadin' },
    { ad: 'Erkek Koleksiyonu', yol: '/erkek' },
    { ad: 'Unisex Koleksiyonu', yol: '/unisex' }, 
    { ad: 'Markalar', yol: '/markalar' },
    { ad: 'İndirimli Ürünler', yol: '/sale' } // Burası güncellendi
  ];

  return (
    <>
      <nav style={navStyle}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '20px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexShrink: 0 }}>
            <button 
              onClick={() => setIsMenuOpen(true)} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
            >
              <Menu size={26} color="#1a1a1a" />
            </button>

            <Link to="/" style={logoWrapperStyle}>
              <img src={logo} alt="An ve Bakış" style={logoImgStyle} />
              <span style={brandNameStyle} className="brand-text">AN VE BAKIŞ</span>
            </Link>
          </div>

          <div style={navSearchWrapperStyle}>
            <Search 
              size={18} 
              style={navSearchIconStyle} 
              onClick={handleSearchSubmit}
            />
            <input 
              type="text" 
              placeholder="Marka, model veya gözlük ara..." 
              value={navSearchTerm}
              onChange={(e) => setNavSearchTerm(e.target.value)}
              onKeyDown={handleSearchSubmit}
              style={navInputStyle}
              className="nav-search-input"
            />
            {navSearchTerm && (
              <X 
                size={16} 
                onClick={handleClearSearch} 
                style={navSearchClearIconStyle} 
              />
            )}
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexShrink: 0 }}>
            {!isAdminUser && (
              <>
                <Link to="/favoriler" style={iconContainerStyle}>
                  <Heart size={22} color="#1a1a1a" />
                  {favoriler.length > 0 && <span style={badgeStyle}>{favoriler.length}</span>}
                </Link>

                <Link to="/sepet" style={iconContainerStyle}>
                  <ShoppingCart size={22} color="#1a1a1a" />
                  {toplamUrunAdedi > 0 && <span style={badgeStyle}>{toplamUrunAdedi}</span>}
                </Link>
              </>
            )}

            {!isLoggedIn && <div style={{ width: '1px', height: '20px', background: '#eee', margin: '0 5px' }} />}

            {isLoggedIn ? (
              <Link to="/hesabim" style={accountIconWrapperStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={22} color={isAdminUser ? "#D4AF37" : "#1a1a1a"} />
                  <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1a1a1a' }} className="nav-text">Hesabım</span>
                </div>
                {isAdminUser && <div style={adminDotStyle} title="Yönetici Modu" />}
              </Link>
            ) : (
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <Link to="/giris" state={{ mode: 'login' }} style={authLinkStyle}>
                  <LogIn size={18} />
                  <span className="nav-text">Giriş</span>
                </Link>
                <Link to="/giris" state={{ mode: 'register' }} style={{ ...authLinkStyle, color: '#D4AF37' }}>
                  <UserPlus size={18} />
                  <span className="nav-text">Kayıt Ol</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* YAN MENÜ */}
      <div 
        style={{
          ...overlayStyle,
          visibility: isMenuOpen ? 'visible' : 'hidden',
          opacity: isMenuOpen ? 1 : 0
        }}
        onClick={() => setIsMenuOpen(false)}
      />

      <div 
        style={{
          ...drawerStyle,
          transform: isMenuOpen ? 'translateX(0)' : 'translateX(-100%)'
        }}
      >
        <div style={drawerHeaderStyle}>
          <h2 style={{ color: '#D4AF37', margin: 0, fontSize: '1.3rem', fontWeight: 'bold' }}>MENÜ</h2>
          <button onClick={() => setIsMenuOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={28} color="#D4AF37" />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', padding: '20px 0' }}>
          {kategoriler.map((kat, index) => (
            <Link 
              key={index} 
              to={kat.yol} 
              onClick={() => setIsMenuOpen(false)}
              style={drawerLinkStyle}
            >
              <span>{kat.ad}</span>
              <ChevronRight size={18} opacity={0.5} />
            </Link>
          ))}
        </div>

        {isLoggedIn && (
          <button onClick={handleLogout} style={drawerLogoutBtnStyle}>
            <LogOut size={18} />
            <span>Oturumu Kapat</span>
          </button>
        )}

        <div style={drawerFooterStyle}>
          <p>An ve Bakış Optik © 2026</p>
          <p style={{ fontSize: '0.7rem', marginTop: '5px' }}>Erzurum Kampüs Mağazası</p>
        </div>
      </div>

      <style>{`
        .nav-search-input:focus { border-color: #D4AF37 !important; background-color: #fff !important; }
        @media (max-width: 900px) {
          .brand-text { display: none; }
        }
        @media (max-width: 768px) {
          .nav-text { display: none; }
        }
      `}</style>
    </>
  );
};

// --- STİLLER (Aynı kalıyor) ---
const navStyle = { background: '#fff', padding: '15px 5%', borderBottom: '1px solid #f0f0f0', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 2px 10px rgba(0,0,0,0.02)' };
const navSearchWrapperStyle = { position: 'relative', flex: '1', maxWidth: '450px', minWidth: '150px', margin: '0 15px' };
const navSearchIconStyle = { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#888', cursor: 'pointer', zIndex: 5 };
const navSearchClearIconStyle = { position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', color: '#aaa', cursor: 'pointer', zIndex: 5, transition: 'color 0.2s' };
const navInputStyle = { width: '100%', padding: '10px 35px 10px 40px', borderRadius: '50px', border: '1px solid #e5e5e5', backgroundColor: '#f9f9f9', fontSize: '0.9rem', outline: 'none', transition: 'all 0.3s ease', boxSizing: 'border-box' };
const logoWrapperStyle = { display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' };
const logoImgStyle = { height: '50px', width: 'auto', display: 'block', objectFit: 'contain' };
const brandNameStyle = { fontSize: '1.4rem', fontWeight: '900', color: '#000', letterSpacing: '3px', whiteSpace: 'nowrap' };
const iconContainerStyle = { position: 'relative', textDecoration: 'none', display: 'flex', alignItems: 'center' };
const accountIconWrapperStyle = { position: 'relative', textDecoration: 'none', display: 'flex', alignItems: 'center', padding: '4px' };
const authLinkStyle = { textDecoration: 'none', color: '#1a1a1a', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', transition: '0.3s' };
const badgeStyle = { position: 'absolute', top: '-8px', right: '-10px', background: '#D4AF37', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold', minWidth: '15px', textAlign: 'center', boxShadow: '0 2px 5px rgba(212, 175, 55, 0.3)' };
const adminDotStyle = { position: 'absolute', bottom: '-4px', left: '7px', width: '7px', height: '7px', background: '#D4AF37', borderRadius: '50%', boxShadow: '0 0 6px #D4AF37', zIndex: 10 };
const overlayStyle = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', zIndex: 1001, transition: '0.3s ease-in-out', backdropFilter: 'blur(2px)' };
const drawerStyle = { position: 'fixed', top: 0, left: 0, width: '280px', height: '100%', background: '#1a1a1a', zIndex: 1002, transition: 'transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)', boxShadow: '5px 0 25px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column' };
const drawerHeaderStyle = { padding: '25px', borderBottom: '1px solid rgba(212, 175, 55, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const drawerLinkStyle = { padding: '18px 25px', color: '#fff', textDecoration: 'none', fontSize: '1rem', fontWeight: '500', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.3s' };
const drawerLogoutBtnStyle = { margin: '20px 25px', padding: '14px', background: 'transparent', border: '1px solid #ff4d4d', color: '#ff4d4d', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: '0.2s' };
const drawerFooterStyle = { marginTop: 'auto', padding: '30px 25px', color: '#D4AF37', fontSize: '0.8rem', borderTop: '1px solid rgba(212, 175, 55, 0.1)', opacity: 0.8 };

export default Navbar;