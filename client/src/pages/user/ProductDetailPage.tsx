import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useProduct } from '../../hooks/useProducts';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { useAuth } from '../../context/AuthContext';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useProduct(id || '');
  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  if (isLoading) return <div className="container mx-auto px-4 py-12"><ProductCardSkeleton /></div>;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const finalPrice = product.discount
    ? Math.round(product.price * (1 - product.discount / 100))
    : product.price;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to cart');
      return;
    }
    addToCart.mutate({ productId: product._id, quantity, size: selectedSize, color: selectedColor });
  };

  const handleAddToWishlist = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist');
      return;
    }
    addToWishlist.mutate(product._id);
  };

  return (
    <div className="container mx-auto px-4 py-12 animate-fade-in">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/600'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="text-rose-500 text-sm uppercase tracking-wider mb-2">{product.brand}</p>
          <h1 className="text-3xl font-bold dark:text-white mb-4">{product.name}</h1>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl font-bold text-rose-500">₹{finalPrice}</span>
            {product.discount ? (
              <>
                <span className="text-gray-400 line-through">₹{product.price}</span>
                <span className="bg-rose-100 text-rose-600 text-sm px-2 py-0.5 rounded">-{product.discount}%</span>
              </>
            ) : null}
          </div>
          {product.rating > 0 && (
            <div className="flex items-center gap-1 text-yellow-500 mb-4">
              <Star size={16} fill="currentColor" />
              <span>{product.rating} ({product.numReviews} reviews)</span>
            </div>
          )}
          <p className="text-gray-600 dark:text-gray-400 mb-6">{product.description}</p>

          {product.sizes?.length > 0 && (
            <div className="mb-4">
              <p className="font-medium mb-2 dark:text-white">Size</p>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size: string) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 border rounded-lg text-sm ${
                      selectedSize === size ? 'border-rose-500 bg-rose-50 text-rose-600' : 'dark:border-gray-600 dark:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors?.length > 0 && (
            <div className="mb-6">
              <p className="font-medium mb-2 dark:text-white">Color</p>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color: string) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 border rounded-lg text-sm ${
                      selectedColor === color ? 'border-rose-500 bg-rose-50 text-rose-600' : 'dark:border-gray-600 dark:text-white'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border rounded-lg dark:border-gray-600">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 dark:text-white">-</button>
              <span className="px-4 dark:text-white">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-2 dark:text-white">+</button>
            </div>
            <span className="text-sm text-gray-500">{product.stock} in stock</span>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-900 dark:bg-rose-600 text-white rounded-lg hover:opacity-90"
            >
              <ShoppingCart size={18} /> Add to Cart
            </button>
            <button
              onClick={handleAddToWishlist}
              className="p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-rose-50 dark:hover:bg-gray-700"
            >
              <Heart size={20} />
            </button>
          </div>

          <Link to="/ai-design" className="block mt-4 text-center text-rose-500 hover:underline text-sm">
            Get AI styling suggestions for this look →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
