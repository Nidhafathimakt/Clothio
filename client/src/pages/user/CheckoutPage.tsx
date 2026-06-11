import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { initiateRazorpayPayment } from '../../utils/razorpay';
import toast from 'react-hot-toast';

interface CheckoutForm {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  paymentMethod: string;
}

const CheckoutPage = () => {
  const { cart } = useCart();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm<CheckoutForm>({
    defaultValues: { paymentMethod: 'cod' },
  });

  const paymentMethod = watch('paymentMethod');
  const items = cart?.items || [];
  const total = items.reduce((sum: number, item: { product: { price: number; discount?: number }; quantity: number }) => {
    const price = item.product.discount
      ? Math.round(item.product.price * (1 - item.product.discount / 100))
      : item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const onSubmit = async (data: CheckoutForm) => {
    try {
      if (data.paymentMethod === 'razorpay') {
        const order = await orderService.placeOrder({
          shippingAddress: data,
          paymentMethod: 'razorpay',
        });

        const { order: razorpayOrder, keyId } = await paymentService.createPayment({
          amount: total,
          orderId: order._id,
          description: `Clothio Order #${order._id.slice(-6)}`,
        });

        await new Promise<void>((resolve, reject) => {
          initiateRazorpayPayment({
            keyId,
            amount: total,
            orderId: razorpayOrder.id,
            description: 'Clothio Purchase',
            userName: user?.name,
            userEmail: user?.email,
            onSuccess: async (response) => {
              try {
                await paymentService.verifyPayment({
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                });
                queryClient.invalidateQueries({ queryKey: ['orders'] });
                queryClient.invalidateQueries({ queryKey: ['cart'] });
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            onFailure: () => reject(new Error('Payment cancelled')),
          });
        });

        toast.success('Payment successful!');
        navigate('/order-success');
      } else {
        await orderService.placeOrder({
          shippingAddress: data,
          paymentMethod: data.paymentMethod,
        });
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['cart'] });
        toast.success('Order placed successfully');
        navigate('/order-success');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Checkout failed');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="dark:text-white">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8 dark:text-white">Checkout</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {(['street', 'city', 'state', 'zipCode', 'phone'] as const).map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300 capitalize">{field}</label>
            <input
              {...register(field, { required: true })}
              className="w-full px-4 py-2.5 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">Payment Method</label>
          <select {...register('paymentMethod')} className="w-full px-4 py-2.5 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white">
            <option value="cod">Cash on Delivery</option>
            <option value="razorpay">Razorpay (Card / UPI / Net Banking)</option>
          </select>
          {paymentMethod === 'razorpay' && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Secure payment powered by Razorpay</p>
          )}
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <div className="flex justify-between font-bold text-lg dark:text-white">
            <span>Total</span>
            <span className="text-rose-500">₹{total}</span>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-rose-500 text-white rounded-lg hover:bg-rose-600 disabled:opacity-50"
        >
          {isSubmitting
            ? paymentMethod === 'razorpay' ? 'Processing payment...' : 'Placing Order...'
            : paymentMethod === 'razorpay' ? 'Pay & Place Order' : 'Place Order'}
        </button>
      </form>
    </div>
  );
};

export default CheckoutPage;
