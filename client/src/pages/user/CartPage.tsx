import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { ProductCardSkeleton } from '../../components/ui/Skeleton';

const CartPage = () => {
  const { cart, isLoading, updateItem, removeItem } = useCart();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <ProductCardSkeleton />
      </div>
    );
  }

  const items = cart?.items || [];

  const total = items.reduce((sum: number, item: { product: { price: number; discount?: number }; quantity: number }) => {
    const price = item.product.discount
      ? Math.round(item.product.price * (1 - item.product.discount / 100))
      : item.product.price;
    return sum + price * item.quantity;
  }, 0);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-semibold dark:text-white mb-4">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Add some beautiful pieces to get started.</p>
        <Link to="/search" className="px-8 py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8 dark:text-white">Shopping Cart</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item: { _id: string; product: { _id: string; name: string; images?: string[]; price: number; discount?: number }; quantity: number }) => {
            const price = item.product.discount
              ? Math.round(item.product.price * (1 - item.product.discount / 100))
              : item.product.price;
            return (
              <div key={item._id} className="flex gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
                <img
                  src={item.product.images?.[0] || 'https://via.placeholder.com/100'}
                  alt={item.product.name}
                  className="w-24 h-28 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <Link to={`/product/${item.product._id}`} className="font-medium dark:text-white hover:text-rose-500">
                    {item.product.name}
                  </Link>
                  <p className="text-rose-500 font-semibold mt-1">₹{price}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() => updateItem.mutate({ itemId: item._id, quantity: item.quantity - 1 })}
                      className="p-1 border rounded dark:border-gray-600"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateItem.mutate({ itemId: item._id, quantity: item.quantity + 1 })}
                      className="p-1 border rounded dark:border-gray-600"
                    >
                      <Plus size={16} />
                    </button>
                    <button
                      onClick={() => removeItem.mutate(item._id)}
                      className="ml-auto text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm h-fit">
          <h3 className="text-lg font-semibold mb-4 dark:text-white">Order Summary</h3>
          <div className="flex justify-between mb-2 dark:text-gray-300">
            <span>Subtotal</span>
            <span>₹{total}</span>
          </div>
          <div className="flex justify-between mb-4 dark:text-gray-300">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t pt-4 dark:text-white">
            <span>Total</span>
            <span className="text-rose-500">₹{total}</span>
          </div>
          <Link
            to="/checkout"
            className="block w-full mt-6 py-3 bg-gray-900 dark:bg-rose-600 text-white text-center rounded-lg hover:opacity-90 transition"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
