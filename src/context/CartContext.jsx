import { createContext, useState, useContext, useEffect } from 'react';

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
  const [sepet, setSepet] = useState([]);
  
  // Kullanıcı oturum state'i (Giriş/Çıkış yapıldığında Navbar'ın anında güncellenmesi için)
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('userData');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Favorileri localStorage'dan başlatıyoruz ki sayfa yenilenince gitmesin
  const [favoriler, setFavoriler] = useState(() => {
    const savedFavs = localStorage.getItem('anvebakis_favoriler');
    return savedFavs ? JSON.parse(savedFavs) : [];
  });

  // Favoriler her değiştiğinde localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('anvebakis_favoriler', JSON.stringify(favoriler));
  }, [favoriler]);

  // Sepetteki TOPLAM ürün sayısını (adet bazlı) hesaplayan değişken
  const toplamUrunAdedi = sepet.reduce((toplam, urun) => toplam + (urun.miktar || 0), 0);

  // Sepete Ekleme Fonksiyonu
  const sepeteEkle = (urun) => {
    setSepet((oncekiSepet) => {
      const urunVarMi = oncekiSepet.find((item) => item.id === urun.id);

      if (urunVarMi) {
        return oncekiSepet.map((item) =>
          item.id === urun.id ? { ...item, miktar: (item.miktar || 1) + 1 } : item
        );
      }
      return [...oncekiSepet, { ...urun, miktar: 1 }];
    });
  };

  // Favori Ekleme/Çıkarma Fonksiyonu (Toggle Mantığı)
  const favoriIslem = (urun) => {
    const varMi = favoriler.find(f => f.id === urun.id);
    if (varMi) {
      setFavoriler(favoriler.filter(f => f.id !== urun.id));
    } else {
      setFavoriler([...favoriler, urun]);
    }
  };

  return (
    <GlobalContext.Provider value={{ 
      sepet, 
      setSepet, 
      favoriler, 
      setFavoriler, 
      sepeteEkle, 
      favoriIslem,
      toplamUrunAdedi,
      user,
      setUser
    }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobal = () => useContext(GlobalContext);