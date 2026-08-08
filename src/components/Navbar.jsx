import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart, Heart, User, LogIn, UserPlus,
  Menu, X, ChevronRight, LogOut, Search, Moon, Sun
} from 'lucide-react';
import { useGlobal } from '../context/CartContext';
import { productService } from '../services/productService';
import logo from '../assets/logo.png';

const NAV_LINKS = [
  { ad: 'Tüm Ürünler',       yol: '/' },
  { ad: 'Kadın Koleksiyonu', yol: '/kadin' },
  { ad: 'Erkek Koleksiyonu', yol: '/erkek' },
  { ad: 'Unisex',            yol: '/unisex' },
  { ad: 'Markalar',          yol: '/markalar' },
  { ad: 'İndirimli Ürünler', yol: '/sale' },
];

const Navbar = () => {
  const { favoriler, toplamUrunAdedi, darkMode, toggleDarkMode } = useGlobal();
  const [menuOpen, setMenuOpen]       = useState(false);
  const [searchTerm, setSearchTerm]   = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSugg, setShowSugg]       = useState(false);
  const [isLoggedIn, setIsLoggedIn]   = useState(false);
  const [isAdmin, setIsAdmin]         = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const searchRef = useRef(null);
  const navigate  = useNavigate();
  const location  = useLocation();

  // Sync search term with URL
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('search') || '';
    setSearchTerm(q);
  }, [location.search]);

  // Auth state
  useEffect(() => {
    const token    = localStorage.getItem('userToken');
    const userData = JSON.parse(localStorage.getItem('userData') || 'null');
    const admin    = localStorage.getItem('isAdmin') === 'true' || userData?.role === 'admin';
    setIsLoggedIn(!!(token || userData));
    setIsAdmin(!!(token && admin));
  }, [location]);

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSugg(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Autocomplete suggestions
  const handleSearchChange = useCallback((e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim().length < 2) { setSuggestions([]); setShowSugg(false); return; }
    const lower = val.toLowerCase();
    const products = productService.getAll();
    const hits = [];
    const seen = new Set();
    products.forEach(p => {
      const brand = p.ozellikler?.Marka || '';
      if (brand.toLowerCase().includes(lower) && !seen.has(brand)) {
        seen.add(brand);
        hits.push({ label: brand, type: 'marka' });
      }
    });
    products.forEach(p => {
      if (p.ad.toLowerCase().includes(lower) && hits.length < 6) {
        hits.push({ label: p.ad, type: 'urun', id: p.id });
      }
    });
    setSuggestions(hits.slice(0, 6));
    setShowSugg(hits.length > 0);
  }, []);

  const handleSearchSubmit = useCallback((e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      setShowSugg(false);
      navigate(`/?search=${encodeURIComponent(searchTerm)}`);
    }
  }, [searchTerm, navigate]);

  const handleSuggClick = useCallback((s) => {
    setShowSugg(false);
    if (s.type === 'urun') {
      navigate(`/urun/${s.id}`);
    } else {
      navigate(`/?search=${encodeURIComponent(s.label)}`);
    }
    setSearchTerm('');
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userData');
    setIsLoggedIn(false);
    setIsAdmin(false);
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <nav style={{
        ...navStyle,
        background: darkMode ? '#121212' : '#fff',
        boxShadow: scrolled
          ? darkMode ? '0 2px 20px rgba(0,0,0,0.5)' : '0 2px 20px rgba(0,0,0,0.06)'
          : darkMode ? '0 1px 0 #2e2e2e' : '0 1px 0 #f0f0ee',
      }}>
        <div style={innerStyle}>

          {/* LEFT: Hamburger + Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
            <button onClick={() => setMenuOpen(true)} style={iconBtnStyle} aria-label="Menü">
              <Menu size={22} color={darkMode ? '#e8e8e8' : '#111'} />
            </button>
            <Link to="/" style={logoLinkStyle}>
              <img src={logo} alt="An ve Bakış" style={{ height: '44px', width: 'auto', objectFit: 'contain' }} />
              <span className="hide-mobile" style={{ ...brandTextStyle, color: darkMode ? '#e8e8e8' : '#0a0a0a' }}>AN VE BAKIŞ</span>
            </Link>
          </div>

          {/* CENTER: Search */}
          <div ref={searchRef} style={searchWrapStyle}>
            <Search size={16} color="#999" style={searchIconStyle} />
            <input
              type="text"
              placeholder="Marka veya model ara..."
              value={searchTerm}
              onChange={handleSearchChange}
              onKeyDown={handleSearchSubmit}
              onFocus={() => suggestions.length > 0 && setShowSugg(true)}
              style={{ ...searchInputStyle, background: darkMode ? '#1e1e1e' : '#F5F5F3', color: darkMode ? '#e8e8e8' : '#111', borderColor: darkMode ? '#2e2e2e' : 'transparent' }}
              className="nav-search-input"
            />
            {searchTerm && (
              <button
                onClick={() => { setSearchTerm(''); setSuggestions([]); setShowSugg(false); navigate('/'); }}
                style={{ ...iconBtnStyle, position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)' }}
              >
                <X size={14} color="#aaa" />
              </button>
            )}
            {showSugg && (
              <div style={{ ...suggBoxStyle, background: darkMode ? '#1a1a1a' : '#fff', borderColor: darkMode ? '#2e2e2e' : '#eee' }}>
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => handleSuggClick(s)} style={{ ...suggItemStyle, color: darkMode ? '#e8e8e8' : '#111', borderColor: darkMode ? '#2a2a2a' : '#f5f5f5' }}>
                    <Search size={13} color={s.type === 'marka' ? '#D4AF37' : '#aaa'} />
                    <span style={{ flex: 1, textAlign: 'left' }}>{s.label}</span>
                    <span style={{ fontSize: '0.7rem', color: '#888' }}>
                      {s.type === 'marka' ? 'Marka' : 'Ürün'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Icons */}
          <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
            {!isAdmin && (
              <>
                <Link to="/favoriler" style={navIconLinkStyle} aria-label="Favoriler">
                  <Heart size={20} color={darkMode ? '#e8e8e8' : '#111'} strokeWidth={1.8} />
                  {favoriler.length > 0 && <span style={badgeStyle}>{favoriler.length}</span>}
                </Link>
                <Link to="/sepet" style={navIconLinkStyle} aria-label="Sepet">
                  <ShoppingCart size={20} color={darkMode ? '#e8e8e8' : '#111'} strokeWidth={1.8} />
                  {toplamUrunAdedi > 0 && <span style={badgeStyle}>{toplamUrunAdedi}</span>}
                </Link>
              </>
            )}

            {isLoggedIn ? (
              <Link to="/hesabim" style={{ ...authLinkStyle, color: darkMode ? '#e8e8e8' : '#111' }}>
                <User size={18} color={isAdmin ? '#D4AF37' : darkMode ? '#e8e8e8' : '#111'} strokeWidth={1.8} />
                <span className="hide-mobile" style={{ fontSize: '0.82rem', fontWeight: '600' }}>
                  {isAdmin ? 'Yönetici' : 'Hesabım'}
                </span>
                {isAdmin && <span style={adminDotStyle} />}
              </Link>
            ) : (
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <Link to="/giris" state={{ mode: 'login' }} style={{ ...authLinkStyle, color: darkMode ? '#e8e8e8' : '#111' }}>
                  <LogIn size={18} color={darkMode ? '#e8e8e8' : '#111'} strokeWidth={1.8} />
                  <span className="hide-mobile" style={{ fontSize: '0.82rem', fontWeight: '600' }}>Giriş</span>
                </Link>
                <Link to="/giris" state={{ mode: 'register' }} style={{ ...authLinkStyle, color: '#D4AF37' }}>
                  <UserPlus size={18} strokeWidth={1.8} />
                  <span className="hide-mobile" style={{ fontSize: '0.82rem', fontWeight: '600' }}>Kayıt</span>
                </Link>
              </div>
            )}

            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              style={{ ...iconBtnStyle, color: darkMode ? '#D4AF37' : '#555', marginLeft: 2 }}
              aria-label="Tema değiştir"
              title={darkMode ? 'Açık mod' : 'Koyu mod'}
            >
              {darkMode ? <Sun size={19} color="#D4AF37" /> : <Moon size={19} color="#555" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Overlay */}
      {menuOpen && (
        <div className="drawer-overlay" onClick={() => setMenuOpen(false)} style={{ zIndex: 1001 }} />
      )}

      {/* Side Drawer */}
      <div style={{
        ...drawerStyle,
        transform: menuOpen ? 'translateX(0)' : 'translateX(-100%)',
      }}>
        <div style={drawerHeaderStyle}>
          <span style={{ color: '#D4AF37', fontWeight: '800', fontSize: '1.1rem', letterSpacing: '2px' }}>MENÜ</span>
          <button onClick={() => setMenuOpen(false)} style={{ ...iconBtnStyle, color: '#D4AF37' }}>
            <X size={24} color="#D4AF37" />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {NAV_LINKS.map((link, i) => (
            <Link
              key={i}
              to={link.yol}
              onClick={() => setMenuOpen(false)}
              style={drawerLinkStyle}
            >
              <span>{link.ad}</span>
              <ChevronRight size={16} color="#555" />
            </Link>
          ))}
        </div>

        {isLoggedIn && (
          <button onClick={handleLogout} style={drawerLogoutStyle}>
            <LogOut size={16} />
            <span>Oturumu Kapat</span>
          </button>
        )}

        <div style={drawerFooterStyle}>
          <span style={{ color: '#D4AF37', fontSize: '0.78rem', fontWeight: '600' }}>AN VE BAKIŞ</span>
          <span style={{ color: '#555', fontSize: '0.7rem' }}>Erzurum Kampüs © 2026</span>
        </div>
      </div>

      <style>{`
        .nav-search-input { outline: none; }
        .nav-search-input:focus { border-color: transparent; }
        @media (max-width: 520px) {
          .nav-search-input::placeholder { font-size: 0.78rem; }
        }
      `}</style>
    </>
  );
};

const navStyle = {
  background: '#fff',
  position: 'sticky', top: 0, zIndex: 1000,
  transition: 'box-shadow 0.3s ease',
};

const innerStyle = {
  maxWidth: '1280px', margin: '0 auto',
  display: 'flex', alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 24px', height: '64px', gap: '16px',
};

const logoLinkStyle = {
  display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none',
};

const brandTextStyle = {
  fontSize: '1.15rem', fontWeight: '900', color: '#0a0a0a',
  letterSpacing: '3px', whiteSpace: 'nowrap',
};

const searchWrapStyle = {
  flex: 1, maxWidth: '480px', position: 'relative',
  display: 'flex', alignItems: 'center',
};

const searchIconStyle = {
  position: 'absolute', left: '14px', top: '50%',
  transform: 'translateY(-50%)', pointerEvents: 'none', zIndex: 1,
};

const searchInputStyle = {
  width: '100%', padding: '10px 36px 10px 40px',
  background: '#F5F5F3', border: '1.5px solid transparent',
  borderRadius: '50px', fontSize: '0.88rem',
  transition: 'all 0.2s ease', color: '#111',
};

const suggBoxStyle = {
  position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
  background: '#fff', borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.12)', overflow: 'hidden',
  border: '1px solid #eee', zIndex: 100,
};

const suggItemStyle = {
  width: '100%', padding: '12px 16px',
  background: 'none', border: 'none', cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: '10px',
  fontSize: '0.88rem', color: '#111', transition: 'background 0.15s',
  borderBottom: '1px solid #f5f5f5',
};

const iconBtnStyle = {
  background: 'none', border: 'none', cursor: 'pointer',
  padding: '6px', borderRadius: '8px', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  transition: 'background 0.15s',
};

const navIconLinkStyle = {
  position: 'relative', padding: '8px', borderRadius: '10px',
  display: 'flex', alignItems: 'center', textDecoration: 'none',
  transition: 'background 0.15s',
};

const authLinkStyle = {
  display: 'flex', alignItems: 'center', gap: '6px',
  padding: '8px 10px', borderRadius: '10px', textDecoration: 'none',
  color: '#111', transition: 'background 0.15s', position: 'relative',
};

const badgeStyle = {
  position: 'absolute', top: '2px', right: '2px',
  background: '#D4AF37', color: '#111',
  fontSize: '0.6rem', fontWeight: '800',
  padding: '2px 5px', borderRadius: '10px', minWidth: '16px',
  textAlign: 'center', lineHeight: '1.2',
};

const adminDotStyle = {
  position: 'absolute', bottom: '6px', right: '6px',
  width: '6px', height: '6px', background: '#D4AF37',
  borderRadius: '50%', boxShadow: '0 0 6px #D4AF37',
};

const drawerStyle = {
  position: 'fixed', top: 0, left: 0, bottom: 0,
  width: '300px', background: '#0a0a0a', zIndex: 1002,
  display: 'flex', flexDirection: 'column',
  transition: 'transform 0.4s cubic-bezier(0.16,1,0.3,1)',
  boxShadow: '8px 0 40px rgba(0,0,0,0.4)',
};

const drawerHeaderStyle = {
  padding: '20px 24px', borderBottom: '1px solid rgba(212,175,55,0.15)',
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
};

const drawerLinkStyle = {
  padding: '16px 24px', color: '#ddd', textDecoration: 'none',
  fontSize: '0.95rem', fontWeight: '500',
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  borderBottom: '1px solid rgba(255,255,255,0.04)',
  transition: 'color 0.2s, padding-left 0.2s',
};

const drawerLogoutStyle = {
  margin: '16px 24px', padding: '14px', background: 'transparent',
  border: '1px solid rgba(255,77,77,0.4)', color: '#ff4d4d',
  borderRadius: '12px', cursor: 'pointer', fontWeight: '600',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  gap: '10px', fontSize: '0.9rem', transition: '0.2s',
};

const drawerFooterStyle = {
  padding: '20px 24px', borderTop: '1px solid rgba(212,175,55,0.1)',
  display: 'flex', flexDirection: 'column', gap: '4px',
};

export default Navbar;
