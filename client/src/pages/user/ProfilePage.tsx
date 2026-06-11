import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { useOrders } from '../../hooks/useOrders';
import { rentalService } from '../../services/rentalService';
import { laundryService } from '../../services/laundryService';
import { subscriptionService } from '../../services/subscriptionService';
import { paymentService } from '../../services/paymentService';
import toast from 'react-hot-toast';

type Tab = 'profile' | 'orders' | 'rentals' | 'laundry' | 'subscription' | 'payments';

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    processing: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };
  return map[status] || 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
};

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const { orders, isLoading: ordersLoading, cancelOrder } = useOrders();
  const queryClient = useQueryClient();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  const { data: rentals, isLoading: rentalsLoading } = useQuery({
    queryKey: ['my-rentals'],
    queryFn: rentalService.getMyRentals,
    enabled: activeTab === 'rentals',
  });

  const { data: laundryOrders, isLoading: laundryLoading } = useQuery({
    queryKey: ['my-laundry'],
    queryFn: laundryService.getMyOrders,
    enabled: activeTab === 'laundry',
  });

  const { data: mySub } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: subscriptionService.getMySubscription,
    enabled: activeTab === 'subscription',
  });

  const { data: payments, isLoading: paymentsLoading } = useQuery({
    queryKey: ['my-payments'],
    queryFn: paymentService.getMyPayments,
    enabled: activeTab === 'payments',
  });

  const cancelRental = useMutation({
    mutationFn: rentalService.cancelRental,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
      toast.success('Rental cancelled');
    },
  });

  const cancelLaundry = useMutation({
    mutationFn: laundryService.cancelOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-laundry'] });
      toast.success('Laundry order cancelled');
    },
  });

  const cancelSub = useMutation({
    mutationFn: subscriptionService.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      toast.success('Subscription cancelled');
    },
  });

  const handlePasswordChange = async () => {
    try {
      await authService.changePassword(oldPassword, newPassword);
      toast.success('Password updated');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to change password');
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  if (!user) return null;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'orders', label: 'Orders' },
    { id: 'rentals', label: 'Rentals' },
    { id: 'laundry', label: 'Laundry' },
    { id: 'subscription', label: 'Subscription' },
    { id: 'payments', label: 'Payments' },
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8 dark:text-white">My Account</h1>

      <div className="flex gap-2 mb-8 border-b dark:border-gray-700 overflow-x-auto">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`pb-3 px-3 whitespace-nowrap font-medium border-b-2 transition text-sm ${
              activeTab === id ? 'border-rose-500 text-rose-500' : 'border-transparent text-gray-500 dark:text-gray-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm space-y-4">
          <div><span className="text-gray-500">Name:</span> <span className="dark:text-white ml-2">{user.name}</span></div>
          <div><span className="text-gray-500">Email:</span> <span className="dark:text-white ml-2">{user.email}</span></div>
          <div><span className="text-gray-500">Phone:</span> <span className="dark:text-white ml-2">{user.phone || '—'}</span></div>
          <div><span className="text-gray-500">Role:</span> <span className="dark:text-white ml-2 capitalize">{user.role}</span></div>
          <hr className="dark:border-gray-700" />
          <h3 className="font-semibold dark:text-white">Change Password</h3>
          <input type="password" placeholder="Current password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          <button onClick={handlePasswordChange} className="px-6 py-2 bg-rose-500 text-white rounded-lg">Update Password</button>
          <button onClick={handleLogout} className="block w-full mt-4 py-3 bg-red-600 text-white rounded-lg">Logout</button>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {ordersLoading && <p className="dark:text-white">Loading orders...</p>}
          {(orders || []).map((order: { _id: string; orderStatus: string; paymentStatus?: string; totalAmount: number; createdAt: string; items: { name: string; quantity: number }[] }) => (
            <div key={order._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-medium dark:text-white">Order #{order._id.slice(-6)}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm capitalize ${statusBadge(order.orderStatus)}`}>{order.orderStatus}</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{order.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}</p>
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-rose-500">₹{order.totalAmount}</span>
                  {order.paymentStatus && (
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full capitalize ${statusBadge(order.paymentStatus)}`}>{order.paymentStatus}</span>
                  )}
                </div>
                {['pending', 'processing'].includes(order.orderStatus) && (
                  <button onClick={() => cancelOrder.mutate(order._id)} className="text-sm text-red-500 hover:underline">Cancel</button>
                )}
              </div>
            </div>
          ))}
          {!ordersLoading && (!orders || orders.length === 0) && <p className="text-gray-500 text-center py-8">No orders yet.</p>}
        </div>
      )}

      {activeTab === 'rentals' && (
        <div className="space-y-4">
          {rentalsLoading && <p className="dark:text-white">Loading rentals...</p>}
          {(rentals || []).map((r: { _id: string; productName: string; startDate: string; endDate: string; returnDate: string; totalAmount: number; status: string; durationDays: number }) => (
            <div key={r._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <p className="font-medium dark:text-white">{r.productName}</p>
                <span className={`px-3 py-1 rounded-full text-sm capitalize ${statusBadge(r.status)}`}>{r.status}</span>
              </div>
              <p className="text-sm text-gray-500">{r.durationDays} days · {new Date(r.startDate).toLocaleDateString()} — {new Date(r.endDate).toLocaleDateString()}</p>
              <p className="text-xs text-gray-400">Return by: {new Date(r.returnDate).toLocaleDateString()}</p>
              <div className="flex justify-between items-center mt-3">
                <span className="font-bold text-rose-500">₹{r.totalAmount}</span>
                {['pending', 'confirmed'].includes(r.status) && (
                  <button onClick={() => cancelRental.mutate(r._id)} className="text-sm text-red-500 hover:underline">Cancel</button>
                )}
              </div>
            </div>
          ))}
          {!rentalsLoading && (!rentals || rentals.length === 0) && <p className="text-gray-500 text-center py-8">No rental bookings yet.</p>}
        </div>
      )}

      {activeTab === 'laundry' && (
        <div className="space-y-4">
          {laundryLoading && <p className="dark:text-white">Loading laundry orders...</p>}
          {(laundryOrders || []).map((o: { _id: string; serviceType: string; pickupDate: string; pickupTime: string; status: string; totalAmount: number }) => (
            <div key={o._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <p className="font-medium dark:text-white capitalize">{o.serviceType} Service</p>
                <span className={`px-3 py-1 rounded-full text-sm capitalize ${statusBadge(o.status)}`}>{o.status}</span>
              </div>
              <p className="text-sm text-gray-500">Pickup: {new Date(o.pickupDate).toLocaleDateString()} at {o.pickupTime}</p>
              <div className="flex justify-between items-center mt-3">
                <span className="font-bold text-rose-500">₹{o.totalAmount}</span>
                {['pending', 'scheduled'].includes(o.status) && (
                  <button onClick={() => cancelLaundry.mutate(o._id)} className="text-sm text-red-500 hover:underline">Cancel</button>
                )}
              </div>
            </div>
          ))}
          {!laundryLoading && (!laundryOrders || laundryOrders.length === 0) && <p className="text-gray-500 text-center py-8">No laundry orders yet.</p>}
        </div>
      )}

      {activeTab === 'subscription' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          {mySub ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Crown className="text-rose-500" size={28} />
                <div>
                  <p className="font-semibold dark:text-white">{mySub.plan?.name || 'Premium Plan'}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusBadge(mySub.status)}`}>{mySub.status}</span>
                </div>
              </div>
              <p className="text-sm text-gray-500">Valid until: {new Date(mySub.endDate).toLocaleDateString()}</p>
              {mySub.status === 'active' && (
                <button onClick={() => cancelSub.mutate()} className="text-sm text-red-500 hover:underline">Cancel Subscription</button>
              )}
            </div>
          ) : (
            <div className="text-center py-6">
              <Crown className="mx-auto text-gray-400 mb-3" size={36} />
              <p className="text-gray-500 mb-4">No active subscription</p>
              <Link to="/subscriptions" className="px-6 py-2 bg-rose-500 text-white rounded-lg inline-block">View Plans</Link>
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-4">
          {paymentsLoading && <p className="dark:text-white">Loading payments...</p>}
          {(payments || []).map((p: { _id: string; type: string; amount: number; status: string; description?: string; createdAt: string }) => (
            <div key={p._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm flex justify-between items-center">
              <div>
                <p className="font-medium dark:text-white capitalize">{p.type}</p>
                <p className="text-sm text-gray-500">{p.description || '—'}</p>
                <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-rose-500">₹{p.amount}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusBadge(p.status)}`}>{p.status}</span>
              </div>
            </div>
          ))}
          {!paymentsLoading && (!payments || payments.length === 0) && <p className="text-gray-500 text-center py-8">No payment history yet.</p>}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
