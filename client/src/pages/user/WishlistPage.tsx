import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../../hooks/useWishlist';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';

const WishlistPage = () => {
  const { wishlist, isLoading, removeFromWishlist, moveToCart } = useWishlist();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    );
  }

  const products = wishlist?.products || [];

  if (products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Heart size={48} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-semibold dark:text-white mb-4">Your wishlist is empty</h2>
        <Link to="/search" className="px-8 py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 dark:text-white">My Wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {products.map((product: { _id: string; name: string; images?: string[]; price: number; discount?: number }) => {
          const finalPrice = product.discount
            ? Math.round(product.price * (1 - product.discount / 100))
            : product.price;
          return (
            <div key={product._id} className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm group">
              <Link to={`/product/${product._id}`}>
                <img
                  src={product.images?.[0] || 'https://via.placeholder.com/300'}
                  alt={product.name}
                  className="w-full aspect-[3/4] object-cover group-hover:scale-105 transition-transform"
                />
              </Link>
              <div className="p-4">
                <h3 className="font-medium dark:text-white truncate">{product.name}</h3>
                <p className="text-rose-500 font-semibold mt-1">₹{finalPrice}</p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => moveToCart.mutate(product._id)}
                    className="flex-1 flex items-center justify-center gap-1 py-2 bg-gray-900 dark:bg-rose-600 text-white text-sm rounded-lg"
                  >
                    <ShoppingCart size={14} /> Cart
                  </button>
                  <button
                    onClick={() => removeFromWishlist.mutate(product._id)}
                    className="p-2 border border-red-200 text-red-500 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WishlistPage;
