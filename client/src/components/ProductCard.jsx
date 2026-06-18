import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingCart, Star } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);
  const [adding, setAdding] = useState(false);

  const { _id, title, price, discount, image, category, rating, stock } = product;

  // Calculate final discounted price
  const discountedPrice = Math.round(price * (1 - (discount || 0) / 100) * 100) / 100;

  const handleAddToCart = async (e) => {
    e.stopPropagation(); // Avoid triggering card click navigation
    setAdding(true);
    const res = await addToCart(_id, 1);
    if (!res.success) {
      showToast(res.message, 'error');
      if (res.message.includes('log in')) {
        navigate('/login');
      }
    } else {
      showToast(`${title} added to cart`, 'success');
    }
    setAdding(false);
  };

  const handleCardClick = () => {
    navigate(`/products/${_id}`);
  };

  const isOutOfStock = stock <= 0;
  const stars = Math.round(rating || 4);

  return (
    <motion.article
      className="product-card"
      onClick={handleCardClick}
      style={{ cursor: 'pointer' }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.18 }}
    >
      <div className="product-card-img-box">
        {discount > 0 && <span className="discount-badge">{discount}% OFF</span>}
        <span className={`stock-badge ${isOutOfStock ? 'out' : ''}`}>
          {isOutOfStock ? 'Sold out' : 'In stock'}
        </span>
        <img src={image} alt={title} className="product-card-img" loading="lazy" />
        <span className="rating-badge">
          <Star size={12} className="rating-star" />
          <span>{rating ? rating.toFixed(1) : '4.0'}</span>
        </span>
        <div className="card-actions">
          <button
            type="button"
            className="quick-action"
            aria-label={`Quick view ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${_id}`);
            }}
          >
            <Eye size={17} />
          </button>
          <button
            type="button"
            className="quick-action"
            aria-label={`Add ${title} to wishlist`}
            onClick={(e) => {
              e.stopPropagation();
              showToast('Wishlist saved locally for now.', 'info');
            }}
          >
            <Heart size={17} />
          </button>
        </div>
      </div>

      <div className="product-card-info">
        <span className="product-card-category">{category}</span>
        <h3 className="product-card-title">{title}</h3>
        <div className="rating-row" aria-label={`${stars} star rating`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} size={14} fill={index < stars ? 'currentColor' : 'none'} />
          ))}
          <span style={{ color: 'var(--text-muted)', marginLeft: '4px', fontSize: '12px', fontWeight: 800 }}>
            {rating ? rating.toFixed(1) : '4.0'}
          </span>
        </div>

        <div className="product-card-price-box">
          <span className="discount-price">${discountedPrice.toFixed(2)}</span>
          {discount > 0 && (
            <span className="original-price">${price.toFixed(2)}</span>
          )}
        </div>

        {user?.role !== 'admin' && (
          <button
            className="product-card-btn"
            onClick={handleAddToCart}
            disabled={isOutOfStock || adding}
            aria-label={`Add ${title} to cart`}
          >
            <ShoppingCart size={15} />
            <span>
              {isOutOfStock 
                ? 'Out of Stock' 
                : adding 
                  ? 'Adding...' 
                  : 'Add To Cart'}
            </span>
          </button>
        )}
      </div>
    </motion.article>
  );
};

export default ProductCard;
