import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/user/Header';
import Footer from './components/user/Footer';
import HomePage from './pages/user/HomePage';
import WishlistPage from './pages/user/WishlistPage';
import CartPage from './pages/user/CartPage';
import ProfilePage from './pages/user/ProfilePage';
import CategoryPage from './pages/user/CategoryPage';
import AIDesignPage from './pages/user/AIDesignPage';
import RentalServicePage from './pages/user/RentalServicePage';
import LaundryServicePage from './pages/user/LaundryServicePage';
import SearchPage from './pages/user/SearchPage';
import LoginPage from './pages/user/LoginPage';

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/category/:categoryName" element={<CategoryPage />} />
            <Route path="/ai-design" element={<AIDesignPage />} />
            <Route path="/rental-service" element={<RentalServicePage />} />
            <Route path="/laundry-service" element={<LaundryServicePage />} />
            <Route path='/login' element={<LoginPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;