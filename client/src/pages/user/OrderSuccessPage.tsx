import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const OrderSuccessPage = () => (
  <div className="container mx-auto px-4 py-20 text-center animate-fade-in">
    <CheckCircle size={64} className="mx-auto text-green-500 mb-6" />
    <h1 className="text-3xl font-bold dark:text-white mb-4">Order Placed Successfully!</h1>
    <p className="text-gray-500 mb-8">Thank you for shopping with Clothio. You will receive a confirmation shortly.</p>
    <div className="flex gap-4 justify-center">
      <Link to="/profile" className="px-6 py-3 bg-gray-900 dark:bg-rose-600 text-white rounded-lg">
        View Orders
      </Link>
      <Link to="/" className="px-6 py-3 border border-gray-300 dark:border-gray-600 dark:text-white rounded-lg">
        Continue Shopping
      </Link>
    </div>
  </div>
);

export default OrderSuccessPage;
