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
  const { setUser } = useGlobal();

  useEffect(() => {
    if (location.state?.mode === 'register') {
      setIsLogin(false);
    } else if (location.state?.mode === 'login') {
      setIsLogin(true);
    }
  }, [location]);

  const handleAction = () => {
    // 1. ADMİN GİRİŞ KONTROLÜ
    if (isLogin && email === 'admin' && password === '1234') {
      // Navbar ve Home bileşenlerinin girişi ve yetkiyi anlık algılaması için gerekli tüm setler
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
      // 2. Normal Giriş Mantığı
      const foundUser = users.find(u => u.email === email && u.password === password);

      if (foundUser) {
        localStorage.setItem('userToken', 'active_session');
        localStorage.setItem('userData', JSON.stringify(foundUser));
        
        // ÖNEMLİ GÜVENLİK ADIMI: Normal kullanıcı girerken eski admin kalıntıları varsa temizlenir
        localStorage.removeItem('isAdmin'); 
        
        setUser(foundUser);
        alert(`Hoş geldin, ${foundUser.name}!`);
        navigate('/');
      } else {
        alert('Hatalı e-posta veya şifre!');
      }
    } else {
      // 3. Kayıt Olma Mantığı
      if (!email || !password || !fullName) {
        alert('Lütfen tüm alanları doldurun!');
        return;
      }

      const userExists = users.some(u => u.email === email);
      if (userExists) {
        alert('Bu e-posta adresi zaten kayıtlı!');
        return;
      }

      const newUser = {
        id: Date.now(),
        name: fullName,
        email: email,
        password: password,
        role: 'user'
      };

      users.push(newUser);
      localStorage.setItem('registeredUsers', JSON.stringify(users));
      alert('Kaydınız başarıyla oluşturuldu! Şimdi giriş yapabilirsiniz.');
      setIsLogin(true);
    }
  };

  return (
    <div style={containerStyle}>
      <style>{`
        .secondary-btn:hover { background-color: #fcf9f0 !important; transform: translateY(-1px); }
        .main-btn:hover { opacity: 0.9; transform: translateY(-1px); }
      `}</style>

      <h2 style={{ marginBottom: '30px', fontWeight: 'bold', color: '#1a1a1a' }}>
        {isLogin ? 'Hoş Geldiniz' : 'Aramıza Katılın'}
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {!isLogin && (
          <input 
            type="text" 
            placeholder="Ad Soyad" 
            style={inputStyle} 
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        )}
        
        <input 
          type="text" 
          placeholder="E-posta veya Kullanıcı Adı" 
          style={inputStyle} 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        
        <input 
          type="password" 
          placeholder="Şifre" 
          style={inputStyle} 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        
        <button onClick={handleAction} className="main-btn" style={btnStyle}>
          {isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
        </button>

        <div style={dividerStyle}>
          <div style={lineStyle}></div>
          <span style={{ color: '#aaa', fontSize: '0.8rem' }}>veya</span>
          <div style={lineStyle}></div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '10px' }}>
            {isLogin ? 'Henüz hesabınız yok mu?' : 'Zaten üye misiniz?'}
          </p>
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="secondary-btn"
            style={secondaryBtnStyle}
          >
            {isLogin ? 'Hemen Kayıt Ol' : 'Giriş Yap'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- STİLLER ---
const containerStyle = { maxWidth: '400px', margin: '100px auto', padding: '40px', border: '1px solid #eee', borderRadius: '20px', textAlign: 'center', backgroundColor: '#fff', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' };
const inputStyle = { padding: '14px', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', fontSize: '0.95rem' };
const btnStyle = { padding: '14px', background: '#000', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', transition: 'all 0.3s ease' };
const secondaryBtnStyle = { width: '100%', padding: '12px', background: 'none', color: '#D4AF37', border: '2px solid #D4AF37', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem', transition: 'all 0.3s ease', letterSpacing: '0.5px' };
const dividerStyle = { margin: '10px 0', display: 'flex', alignItems: 'center', gap: '10px' };
const lineStyle = { flex: 1, height: '1px', background: '#eee' };

export default Login;