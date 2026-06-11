import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Truck, Shirt, X } from 'lucide-react';
import { rentalService } from '../../services/rentalService';
import { initiateRazorpayPayment } from '../../utils/razorpay';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const RentalServicePage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [bookingProduct, setBookingProduct] = useState<{
    _id: string; name: string; pricePerDay: number; minDays: number; maxDays: number; sizes?: string[]; colors?: string[];
  } | null>(null);
  const [form, setForm] = useState({ startDate: '', durationDays: 4, size: '', color: '', street: '', city: '', phone: '' });

  const { data: products, isLoading } = useQuery({
    queryKey: ['rental-products'],
    queryFn: rentalService.getProducts,
  });

  const { data: myRentals } = useQuery({
    queryKey: ['my-rentals'],
    queryFn: rentalService.getMyRentals,
    enabled: isAuthenticated,
  });

  const bookRental = useMutation({
    mutationFn: async () => {
      if (!bookingProduct) throw new Error('No product selected');
      const { order, keyId } = await rentalService.bookRental({
        productId: bookingProduct._id,
        startDate: form.startDate,
        durationDays: form.durationDays,
        size: form.size,
        color: form.color,
        shippingAddress: { street: form.street, city: form.city, phone: form.phone },
      });
      return new Promise((resolve, reject) => {
        initiateRazorpayPayment({
          keyId,
          amount: order.amount / 100,
          orderId: order.id,
          description: `Rental: ${bookingProduct.name}`,
          userName: user?.name,
          userEmail: user?.email,
          onSuccess: async (response) => {
            const rental = await rentalService.confirmPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            resolve(rental);
          },
          onFailure: reject,
        });
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
      setBookingProduct(null);
      toast.success('Rental booked successfully!');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleRent = (product: typeof bookingProduct) => {
    if (!isAuthenticated) {
      toast.error('Please login to rent');
      navigate('/login');
      return;
    }
    setBookingProduct(product);
    setForm({ ...form, durationDays: product?.minDays || 4 });
  };

  return (
    <div className="dark:bg-gray-950">
      <div className="relative h-[400px] md:h-[500px]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200)' }}>
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-white mb-4 font-display">Dress Rental Service</h1>
            <p className="text-xl text-white/90 max-w-lg">Wear designer pieces for special occasions without the retail price</p>
          </div>
        </div>
      </div>

      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 dark:text-white">How It Works</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shirt, title: 'Choose', desc: 'Pick your perfect piece' },
              { icon: Calendar, title: 'Book Dates', desc: 'Select 4-8 day rental' },
              { icon: Truck, title: 'Receive', desc: 'Delivered before event' },
              { icon: Clock, title: 'Return', desc: 'Easy prepaid return' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center">
                <div className="bg-rose-100 dark:bg-rose-900/30 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icon className="text-rose-500" size={24} />
                </div>
                <h3 className="font-semibold dark:text-white">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 dark:text-white">Featured Rentals</h2>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => <div key={i} className="h-72 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(products || []).map((p: { _id: string; name: string; brand: string; pricePerDay: number; retailPrice: number; images?: string[]; minDays: number; maxDays: number; sizes?: string[]; colors?: string[] }) => (
                <div key={p._id} className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition group">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <img src={p.images?.[0] || 'https://via.placeholder.com/300'} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-3 right-3 bg-rose-500 text-white text-xs px-2 py-1 rounded-full">Rental</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium dark:text-white">{p.name}</h3>
                    <p className="text-sm text-gray-500">{p.brand}</p>
                    <div className="flex justify-between items-center mt-3">
                      <div>
                        <p className="font-bold text-rose-500">₹{p.pricePerDay}/day</p>
                        <p className="text-xs text-gray-400">Retail: ₹{p.retailPrice?.toLocaleString()}</p>
                      </div>
                      <button onClick={() => handleRent(p)} className="bg-gray-900 dark:bg-rose-600 text-white px-4 py-2 rounded-lg text-sm hover:opacity-90">
                        Rent Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {isAuthenticated && myRentals?.length > 0 && (
        <section className="py-12 bg-gray-50 dark:bg-gray-900">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6 dark:text-white">My Rentals</h2>
            <div className="space-y-4">
              {myRentals.map((r: { _id: string; productName: string; startDate: string; endDate: string; totalAmount: number; status: string }) => (
                <div key={r._id} className="bg-white dark:bg-gray-800 p-4 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="font-medium dark:text-white">{r.productName}</p>
                    <p className="text-sm text-gray-500">{new Date(r.startDate).toLocaleDateString()} — {new Date(r.endDate).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-rose-500">₹{r.totalAmount}</p>
                    <span className="text-xs capitalize px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full">{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {bookingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold dark:text-white">Book: {bookingProduct.name}</h3>
              <button onClick={() => setBookingProduct(null)}><X size={20} className="dark:text-white" /></button>
            </div>
            <div className="space-y-3">
              <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" required />
              <select value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white">
                {Array.from({ length: bookingProduct.maxDays - bookingProduct.minDays + 1 }, (_, i) => bookingProduct.minDays + i).map((d) => (
                  <option key={d} value={d}>{d} days — ₹{bookingProduct.pricePerDay * d}</option>
                ))}
              </select>
              <input placeholder="Street address" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <p className="text-lg font-bold text-rose-500">Total: ₹{bookingProduct.pricePerDay * form.durationDays}</p>
              <button
                onClick={() => bookRental.mutate()}
                disabled={!form.startDate || bookRental.isPending}
                className="w-full py-3 bg-rose-500 text-white rounded-xl hover:bg-rose-600 disabled:opacity-50"
              >
                {bookRental.isPending ? 'Processing...' : 'Pay & Book'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalServicePage;
