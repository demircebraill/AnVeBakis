import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { favoriteService } from '../services/favoriteService';

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
  const [sepet, setSepet] = useState([]);

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('userData');
    return saved ? JSON.parse(saved) : null;
  });

  const [favoriler, setFavoriler] = useState(() => favoriteService.getAll());

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('anvebakis_theme') === 'dark';
    document.documentElement.setAttribute('data-theme', saved ? 'dark' : 'light');
    return saved;
  });

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => {
      const next = !prev;
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      localStorage.setItem('anvebakis_theme', next ? 'dark' : 'light');
      return next;
    });
  }, []);

  useEffect(() => {
    favoriteService.save(favoriler);
  }, [favoriler]);

  const toplamUrunAdedi = sepet.reduce((total, item) => total + (item.miktar || 0), 0);

  const sepetiTemizle = useCallback(() => setSepet([]), []);

  const sepeteEkle = useCallback((urun) => {
    setSepet(prev => {
      const existing = prev.find(item => item.id === urun.id);
      if (existing) {
        return prev.map(item =>
          item.id === urun.id ? { ...item, miktar: (item.miktar || 1) + 1 } : item
        );
      }
      return [...prev, { ...urun, miktar: 1 }];
    });
  }, []);

  const favoriIslem = useCallback((urun) => {
    setFavoriler(prev => {
      const { updated } = favoriteService.toggle(urun, prev);
      return updated;
    });
  }, []);

  const isFavori = useCallback((id) => {
    return favoriler.some(f => f.id === id);
  }, [favoriler]);

  return (
    <GlobalContext.Provider value={{
      sepet, setSepet,
      favoriler, setFavoriler,
      sepeteEkle, favoriIslem, isFavori,
      toplamUrunAdedi, sepetiTemizle,
      user, setUser,
      darkMode, toggleDarkMode,
    }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobal = () => useContext(GlobalContext);
