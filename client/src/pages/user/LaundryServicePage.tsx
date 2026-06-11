import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Sparkles, Clock, Truck, Shield, X } from 'lucide-react';
import { laundryService } from '../../services/laundryService';
import { initiateRazorpayPayment } from '../../utils/razorpay';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const SERVICE_LABELS: Record<string, string> = {
  dry_cleaning: 'Dry Cleaning',
  wash_fold: 'Wash & Fold',
  specialty_care: 'Specialty Care',
};

const LaundryServicePage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    serviceType: 'dry_cleaning',
    pickupDate: '',
    pickupTime: '10:00 AM',
    itemCount: 1,
    weight: 0,
    specialInstructions: '',
    street: '',
    city: '',
    phone: '',
  });

  const { data: pricing } = useQuery({
    queryKey: ['laundry-pricing'],
    queryFn: laundryService.getPricing,
  });

  const { data: myOrders } = useQuery({
    queryKey: ['my-laundry'],
    queryFn: laundryService.getMyOrders,
    enabled: isAuthenticated,
  });

  const schedulePickup = useMutation({
    mutationFn: async () => {
      const { order, keyId } = await laundryService.schedulePickup({
        ...form,
        address: { street: form.street, city: form.city, phone: form.phone },
      });
      return new Promise((resolve, reject) => {
        initiateRazorpayPayment({
          keyId,
          amount: order.amount / 100,
          orderId: order.id,
          description: 'Clothio Laundry',
          userName: user?.name,
          userEmail: user?.email,
          onSuccess: async (response) => {
            const laundry = await laundryService.confirmPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            resolve(laundry);
          },
          onFailure: reject,
        });
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-laundry'] });
      setShowModal(false);
      toast.success('Pickup scheduled successfully!');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const openSchedule = () => {
    if (!isAuthenticated) {
      toast.error('Please login to schedule pickup');
      navigate('/login');
      return;
    }
    setShowModal(true);
  };

  const services = [
    { type: 'dry_cleaning', title: 'Dry Cleaning', desc: 'Professional care for delicate fabrics', price: pricing?.dry_cleaning || 299 },
    { type: 'wash_fold', title: 'Wash & Fold', desc: 'Complete laundry with folding', price: pricing?.wash_fold || 99 },
    { type: 'specialty_care', title: 'Specialty Care', desc: 'Designer & ethnic wear cleaning', price: pricing?.specialty_care || 499 },
  ];

  return (
    <div className="dark:bg-gray-950">
      <div className="relative h-[400px] md:h-[500px]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=1200)' }}>
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-white mb-4 font-display">Professional Laundry</h1>
            <p className="text-xl text-white/90 max-w-lg mb-6">Expert care for your precious garments, delivered to your doorstep</p>
            <button onClick={openSchedule} className="bg-white text-gray-900 px-8 py-3 rounded-xl font-medium hover:bg-gray-100 transition">
              Schedule Pickup
            </button>
          </div>
        </div>
      </div>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 dark:text-white">Our Services</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {services.map((s) => (
              <div key={s.type} className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm text-center border border-gray-100 dark:border-gray-800 hover:shadow-md transition">
                <div className="bg-emerald-100 dark:bg-emerald-900/30 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="text-emerald-600" size={24} />
                </div>
                <h3 className="text-xl font-semibold dark:text-white mb-2">{s.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">{s.desc}</p>
                <p className="font-bold text-emerald-600">From ₹{s.price}</p>
                <button onClick={() => { setForm({ ...form, serviceType: s.type }); openSchedule(); }} className="mt-4 text-sm text-rose-500 hover:underline">
                  Book now →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 grid md:grid-cols-3 gap-8">
          {[
            { icon: Clock, title: 'Time-Saving', desc: 'Save hours each week on laundry' },
            { icon: Truck, title: 'Free Pickup & Delivery', desc: 'Doorstep service included' },
            { icon: Shield, title: 'Garment Protection', desc: 'All items insured during cleaning' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4">
              <div className="bg-emerald-100 dark:bg-emerald-900/30 p-3 rounded-xl h-fit">
                <Icon className="text-emerald-600" size={22} />
              </div>
              <div>
                <h3 className="font-semibold dark:text-white">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isAuthenticated && myOrders?.length > 0 && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6 dark:text-white">My Laundry Orders</h2>
            <div className="space-y-3">
              {myOrders.map((o: { _id: string; serviceType: string; pickupDate: string; pickupTime: string; totalAmount: number; status: string }) => (
                <div key={o._id} className="bg-white dark:bg-gray-900 p-4 rounded-xl flex justify-between border border-gray-100 dark:border-gray-800">
                  <div>
                    <p className="font-medium dark:text-white">{SERVICE_LABELS[o.serviceType] || o.serviceType}</p>
                    <p className="text-sm text-gray-500">Pickup: {new Date(o.pickupDate).toLocaleDateString()} at {o.pickupTime}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-rose-500">₹{o.totalAmount}</p>
                    <span className="text-xs capitalize px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full dark:text-gray-300">{o.status.replace('_', ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold dark:text-white">Schedule Pickup</h3>
              <button onClick={() => setShowModal(false)}><X size={20} className="dark:text-white" /></button>
            </div>
            <div className="space-y-3">
              <select value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white">
                {services.map((s) => <option key={s.type} value={s.type}>{s.title} — ₹{s.price}</option>)}
              </select>
              <input type="date" value={form.pickupDate} onChange={(e) => setForm({ ...form, pickupDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" required />
              <select value={form.pickupTime} onChange={(e) => setForm({ ...form, pickupTime: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white">
                {['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '4:00 PM', '6:00 PM'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <input type="number" min={1} placeholder="Number of items" value={form.itemCount} onChange={(e) => setForm({ ...form, itemCount: Number(e.target.value) })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <input placeholder="Street address" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" />
              <textarea placeholder="Special instructions (optional)" value={form.specialInstructions} onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white" rows={2} />
              <button
                onClick={() => schedulePickup.mutate()}
                disabled={!form.pickupDate || schedulePickup.isPending}
                className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50"
              >
                {schedulePickup.isPending ? 'Processing...' : 'Pay & Schedule Pickup'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaundryServicePage;
