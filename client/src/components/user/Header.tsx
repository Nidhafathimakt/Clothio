import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Heart, Search, ShoppingCart, User, Menu, X, Moon, Sun } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cartCount = useSelector((state: RootState) => state.cart.itemCount);
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/wishlist', icon: Heart, label: 'Wishlist' },
    { to: '/search', icon: Search, label: 'Search' },
    { to: '/cart', icon: ShoppingCart, label: 'Cart', badge: cartCount },
    { to: user ? '/profile' : '/login', icon: User, label: user ? 'Profile' : 'Login' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <h1 className="text-2xl font-bold italic tracking-wider text-gray-900 dark:text-white font-display">
              CLOTHIO
            </h1>
          </Link>

          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map(({ to, icon: Icon, label, badge }) => (
              <Link
                key={to}
                to={to}
                className="relative flex flex-col items-center text-gray-600 dark:text-gray-300 hover:text-rose-500 transition"
                title={label}
              >
                <Icon size={20} />
                {badge ? (
                  <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {badge}
                  </span>
                ) : null}
              </Link>
            ))}
            <button
              onClick={toggleTheme}
              className="text-gray-600 dark:text-gray-300 hover:text-rose-500 transition p-1"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            {(user?.role === 'admin' || user?.role === 'superAdmin') && (
              <Link to="/admin" className="text-sm text-rose-500 font-medium hover:underline">
                Admin
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-3">
            <button onClick={toggleTheme} className="text-gray-700 dark:text-gray-300">
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-700 dark:text-gray-300">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 py-4 px-4 border-t dark:border-gray-800 animate-fade-in">
          <div className="flex flex-col space-y-4">
            {navLinks.map(({ to, icon: Icon, label, badge }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center space-x-3 text-gray-700 dark:text-gray-300"
                onClick={() => setIsMenuOpen(false)}
              >
                <Icon size={20} />
                <span>{label}</span>
                {badge ? <span className="text-rose-500 text-sm">({badge})</span> : null}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
