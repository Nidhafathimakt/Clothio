import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';

interface Product {
  _id: string;
  name: string;
  price: number;
  discount?: number;
  images?: string[];
  discountPrice?: number;
  rating?: number;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();

  const finalPrice = product.discount
    ? Math.round(product.price * (1 - product.discount / 100))
    : product.price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    addToCart.mutate({ productId: product._id, quantity: 1 });
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    addToWishlist.mutate(product._id);
  };

  return (
    <Link to={`/product/${product._id}`} className="group block animate-slide-up">
      <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
        <div className="relative aspect-[3/4] overflow-hidden">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/400x500?text=Clothio'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.discount ? (
            <span className="absolute top-3 left-3 bg-rose-500 text-white text-xs px-2 py-1 rounded-full">
              -{product.discount}%
            </span>
          ) : null}
          <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleAddToWishlist}
              className="p-2 bg-white rounded-full shadow hover:bg-rose-50 text-gray-700"
              title="Add to wishlist"
            >
              <Heart size={16} />
            </button>
            <button
              onClick={handleAddToCart}
              className="p-2 bg-white rounded-full shadow hover:bg-rose-50 text-gray-700"
              title="Add to cart"
            >
              <ShoppingCart size={16} />
            </button>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-medium text-gray-900 dark:text-white truncate">{product.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-rose-500 font-semibold">₹{finalPrice}</span>
            {product.discount ? (
              <span className="text-gray-400 line-through text-sm">₹{product.price}</span>
            ) : null}
          </div>
          {product.rating ? (
            <p className="text-yellow-500 text-sm mt-1">★ {product.rating.toFixed(1)}</p>
          ) : null}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
