import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGlobal } from '../context/CartContext';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { setUser, darkMode } = useGlobal();

  useEffect(() => {
    if (location.state?.mode === 'register') setIsLogin(false);
    else if (location.state?.mode === 'login') setIsLogin(true);
  }, [location]);

  const handleAction = () => {
    if (isLogin && email === 'admin' && password === '1234') {
      localStorage.setItem('userToken', 'admin_session_token');
      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('userData', JSON.stringify({ name: 'Admin', role: 'admin' }));
      setUser({ name: 'Admin', role: 'admin' });
      alert('Yönetici girişi başarılı. Ana sayfaya yönlendiriliyorsunuz.');
      navigate('/');
      return;
    }

    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

    if (isLogin) {
      const foundUser = users.find(u => u.email === email && u.password === password);
      if (foundUser) {
        localStorage.setItem('userToken', 'active_session');
        localStorage.setItem('userData', JSON.stringify(foundUser));
        localStorage.removeItem('isAdmin');
        setUser(foundUser);
        alert(`Hoş geldin, ${foundUser.name}!`);
        navigate('/');
      } else {
        alert('Hatalı e-posta veya şifre!');
      }
    } else {
      if (!email || !password || !fullName) { alert('Lütfen tüm alanları doldurun!'); return; }
      const userExists = users.some(u => u.email === email);
      if (userExists) { alert('Bu e-posta adresi zaten kayıtlı!'); return; }
      const newUser = { id: Date.now(), name: fullName, email, password, role: 'user' };
      users.push(newUser);
      localStorage.setItem('registeredUsers', JSON.stringify(users));
      alert('Kaydınız başarıyla oluşturuldu! Şimdi giriş yapabilirsiniz.');
      setIsLogin(true);
    }
  };

  const dk = darkMode;

  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: dk ? '#0a0a0a' : '#fff', padding: '20px',
    }}>
      <div
        className="login-card"
        style={{
          width: '100%', maxWidth: '420px', padding: '44px 40px',
          border: dk ? '1px solid #D4AF37' : '1px solid #eee',
          borderRadius: '20px', textAlign: 'center',
          backgroundColor: dk ? '#0a0a0a' : '#fff',
          boxShadow: dk ? '0 10px 40px rgba(0,0,0,0.6)' : '0 10px 25px rgba(0,0,0,0.06)',
        }}
      >
        <h2 style={{ marginBottom: '28px', fontWeight: 800, fontSize: '1.4rem', color: dk ? '#e8e8e8' : '#1a1a1a', letterSpacing: '-0.5px' }}>
          {isLogin ? 'Hoş Geldiniz' : 'Aramıza Katılın'}
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
          {!isLogin && (
            <input
              type="text" placeholder="Ad Soyad"
              className="login-input"
              style={inputStyle(dk)}
              value={fullName}
              onChange={e => setFullName(e.target.value)}
            />
          )}

          <input
            type="text" placeholder="E-posta veya Kullanıcı Adı"
            className="login-input"
            style={inputStyle(dk)}
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            type="password" placeholder="Şifre"
            className="login-input"
            style={inputStyle(dk)}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAction()}
          />

          <button
            onClick={handleAction}
            style={{
              padding: '14px', background: dk ? '#D4AF37' : '#0a0a0a',
              color: dk ? '#0a0a0a' : '#fff', border: 'none', borderRadius: '10px',
              cursor: 'pointer', fontWeight: 800, fontSize: '1rem',
              transition: 'all 0.2s', fontFamily: 'inherit', letterSpacing: '0.3px',
            }}
          >
            {isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>

          <div style={{ margin: '4px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="login-divider-line" style={{ flex: 1, height: '1px', background: dk ? '#2a2a2a' : '#eee' }} />
            <span className="login-or-text" style={{ color: dk ? '#555' : '#aaa', fontSize: '0.8rem' }}>veya</span>
            <div className="login-divider-line" style={{ flex: 1, height: '1px', background: dk ? '#2a2a2a' : '#eee' }} />
          </div>

          <div style={{ textAlign: 'center' }}>
            <p className="login-sub-text" style={{ fontSize: '0.85rem', color: dk ? '#777' : '#666', marginBottom: '10px' }}>
              {isLogin ? 'Henüz hesabınız yok mu?' : 'Zaten üye misiniz?'}
            </p>
            <button
              onClick={() => setIsLogin(p => !p)}
              style={{
                width: '100%', padding: '12px',
                background: 'none', color: '#D4AF37',
                border: '2px solid #D4AF37', borderRadius: '10px',
                cursor: 'pointer', fontWeight: 800, fontSize: '0.9rem',
                transition: 'all 0.2s', fontFamily: 'inherit',
              }}
            >
              {isLogin ? 'Hemen Kayıt Ol' : 'Giriş Yap'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const inputStyle = (dk) => ({
  padding: '14px 16px', borderRadius: '10px',
  border: dk ? '1px solid #2a2a2a' : '1px solid #ddd',
  outline: 'none', fontSize: '0.95rem', fontFamily: 'inherit',
  background: dk ? '#111' : '#fff',
  color: dk ? '#e8e8e8' : '#111',
  transition: 'border-color 0.2s',
});

export default Login;
