import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar   from './components/Navbar';
import Footer   from './components/Footer';
import { ToastProvider } from './components/Toast';

import Home          from './pages/Home';
import Cart          from './pages/Cart';
import Admin         from './pages/Admin';
import Login         from './pages/Login';
import Favorites     from './pages/Favorites';
import ProductDetail from './pages/ProductDetail';
import Brands        from './pages/Brands';
import Checkout      from './pages/Checkout';
import Hesabim       from './pages/Hesabim';
import CategoryPage  from './pages/CategoryPage';

function App() {
  return (
    <Router>
      <ToastProvider>
        <Navbar />
        <div style={{ minHeight: '80vh' }}>
          <Routes>
            <Route path="/"          element={<Home />} />

            {/* Koleksiyon sayfaları — CategoryPage ile birleştirildi */}
            <Route path="/kadin"   element={<CategoryPage defaultCategory="kadin" />} />
            <Route path="/erkek"   element={<CategoryPage defaultCategory="erkek" />} />
            <Route path="/unisex"  element={<CategoryPage defaultCategory="unisex" />} />
            <Route path="/sale"    element={<CategoryPage defaultCategory="sale" />} />

            {/* Diğer rotalar */}
            <Route path="/kategori/:categoryId" element={<CategoryPage />} />
            <Route path="/markalar"             element={<Brands />} />
            <Route path="/marka/:markaAd"       element={<CategoryPage />} />
            <Route path="/urun/:id"             element={<ProductDetail />} />
            <Route path="/sepet"                element={<Cart />} />
            <Route path="/favoriler"            element={<Favorites />} />
            <Route path="/giris"                element={<Login />} />
            <Route path="/admin"                element={<Admin />} />
            <Route path="/hesabim"              element={<Hesabim />} />
            <Route path="/checkout"             element={<Checkout />} />
          </Routes>
        </div>
        <Footer />
      </ToastProvider>
    </Router>
  );
}

export default App;
