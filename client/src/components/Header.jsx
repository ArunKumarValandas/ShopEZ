import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Boxes,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Sun,
  User
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ThemeContext } from '../context/ThemeContext';
import { ToastContext } from '../context/ToastContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const { showToast } = useContext(ToastContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const categories = [
    { name: 'Fashion', icon: Sparkles, text: 'Premium fits, sneakers, watches' },
    { name: 'Electronics', icon: Boxes, text: 'Laptops, audio, desk upgrades' },
    { name: 'Mobiles', icon: ShoppingBag, text: 'Phones, wearables, accessories' },
    { name: 'Groceries', icon: ShoppingCart, text: 'Daily essentials and pantry picks' },
    { name: 'Sports Equipment', icon: Heart, text: 'Fitness gear and outdoor picks' }
  ];

  const suggestions = ['wireless headphones', 'running shoes', 'iphone case', 'coffee maker', 'gym bag'];

  // Sync search input with URL search param if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) {
      setSearchQuery(search);
    } else if (!location.pathname.startsWith('/products')) {
      setSearchQuery('');
    }
  }, [location]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/products');
    }
    setSuggestionsOpen(false);
  };

  const handleLogoutClick = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const goToCategory = (category) => {
    setMegaOpen(false);
    navigate(`/products?category=${encodeURIComponent(category)}`);
  };

  const showWishlist = () => {
    showToast('Wishlist UI is ready for your next backend endpoint.', 'info');
  };

  return (
    <nav className="header-nav" aria-label="Primary navigation">
      <div className="container header-container">
        <Link to="/" className="logo">
          <span className="logo-mark">
            <ShoppingBag size={23} />
          </span>
          <span>ShopEZ</span>
        </Link>

        <div
          className="mega-wrap"
          onMouseEnter={() => setMegaOpen(true)}
          onMouseLeave={() => setMegaOpen(false)}
        >
          <button className="mega-trigger" type="button" onClick={() => setMegaOpen((open) => !open)}>
            <Menu size={18} />
            <span>Categories</span>
            <ChevronDown size={15} />
          </button>
          <AnimatePresence>
            {megaOpen && (
              <motion.div
                className="mega-menu"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.18 }}
              >
                {categories.map(({ name, icon: Icon, text }) => (
                  <button key={name} className="mega-card" type="button" onClick={() => goToCategory(name)}>
                    <Icon size={22} color="var(--primary)" />
                    <strong>{name}</strong>
                    <span>{text}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <form onSubmit={handleSearchSubmit} className="search-bar-form">
          <div className="search-input-wrap">
            <Search size={18} className="search-leading" />
            <input
              type="search"
              className="search-input"
              placeholder="Search products, brands and categories..."
              value={searchQuery}
              aria-label="Search products"
              onFocus={() => setSuggestionsOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSuggestionsOpen(true);
              }}
            />
            <button type="submit" className="search-icon-btn" aria-label="Submit search">
              <Search size={18} />
            </button>
          </div>
          <AnimatePresence>
            {suggestionsOpen && (
              <motion.div
                className="search-suggestions"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                {suggestions
                  .filter((item) => item.includes(searchQuery.toLowerCase()) || !searchQuery)
                  .slice(0, 5)
                  .map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="suggestion-item"
                      onMouseDown={() => {
                        setSearchQuery(item);
                        navigate(`/products?search=${encodeURIComponent(item)}`);
                        setSuggestionsOpen(false);
                      }}
                    >
                      <Search size={15} />
                      <span>{item}</span>
                    </button>
                  ))}
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle dark mode">
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {(!user || user.role !== 'admin') && (
            <button className="icon-btn hide-mobile" type="button" onClick={showWishlist} aria-label="Open wishlist">
              <Heart size={20} />
            </button>
          )}

          {(!user || user.role !== 'admin') && (
            <Link to="/cart" className="cart-icon-container" aria-label="Open cart">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>
          )}

          {user ? (
            <div className="profile-menu">
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
              >
                <span className="avatar-chip">{user.username?.[0]?.toUpperCase() || 'U'}</span>
                <span>{user.username}</span>
                <ChevronDown size={14} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="profile-dropdown"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  >
                    {user.role === 'admin' ? (
                      <Link to="/admin" className="profile-dropdown-item" onClick={() => setDropdownOpen(false)}>
                        <LayoutDashboard size={16} />
                        <span>Admin Panel</span>
                      </Link>
                    ) : (
                      <Link to="/profile" className="profile-dropdown-item" onClick={() => setDropdownOpen(false)}>
                        <User size={16} />
                        <span>My Profile</span>
                      </Link>
                    )}
                    <button type="button" className="profile-dropdown-item logout" onClick={handleLogoutClick}>
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="login-btn">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;
