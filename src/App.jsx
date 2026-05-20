import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Cart from './pages/Cart';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Favorites from './pages/Favorites';
import ProductDetail from './pages/ProductDetail';
import Brands from './pages/Brands'; 
import Checkout from './pages/Checkout';
import Hesabim from './pages/Hesabim';
import CategoryPage from './pages/CategoryPage';

// Yeni oluşturduğumuz sayfalar
import Kadin from './pages/Kadin';
import Erkek from './pages/Erkek';
import Unisex from './pages/Unisex';
import Sale from './pages/Sale'; // İsim değişikliği burada!

function App() {
  return (
    <Router>
      <Navbar /> 
      
      <div className="app-container" style={{ minHeight: '80vh' }}>
        <Routes>
          {/* Ana Sayfa */}
          <Route path="/" element={<Home />} />
          
          {/* Koleksiyon Sayfaları */}
          <Route path="/kadin" element={<Kadin />} />
          <Route path="/erkek" element={<Erkek />} />
          <Route path="/unisex" element={<Unisex />} />
          <Route path="/sale" element={<Sale />} /> {/* Rota yolunu da güncelledik */}

          {/* Diğer Rotalar */}
          <Route path="/kategori/:categoryId" element={<CategoryPage />} />
          <Route path="/markalar" element={<Brands />} /> 
          <Route path="/marka/:markaAd" element={<CategoryPage />} />
          <Route path="/sepet" element={<Cart />} />
          <Route path="/favoriler" element={<Favorites />} />
          <Route path="/urun/:id" element={<ProductDetail />} />
          <Route path="/giris" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/hesabim" element={<Hesabim />} />
          <Route path="/checkout" element={<Checkout />} />
        </Routes>
      </div>

      <Footer />
    </Router>
  );
}

export default App;