import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../../services/orderService';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { Search, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;

const statusBadge: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  processing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const AdminOrders = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: orderService.getAllOrders,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      orderService.updateStatus(id, { orderStatus: status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order status updated');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const filtered = (orders || []).filter((order: {
    _id: string;
    orderStatus: string;
    user?: { name: string; email: string };
  }) => {
    const matchStatus = filter === 'all' || order.orderStatus === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      order._id.toLowerCase().includes(q) ||
      order.user?.name?.toLowerCase().includes(q) ||
      order.user?.email?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <AdminPageHeader
        title="Orders"
        subtitle="Track and manage customer orders"
      />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID or customer..."
            className="w-full pl-11 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl dark:bg-gray-900 dark:text-white"
        >
          <option value="all">All Status</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <Package size={40} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order: {
            _id: string;
            user?: { name: string; email: string };
            totalAmount: number;
            orderStatus: string;
            paymentStatus: string;
            paymentMethod: string;
            createdAt: string;
            items: { name: string; quantity: number; price: number }[];
            shippingAddress?: { city: string; phone: string };
          }) => (
            <div
              key={order._id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-bold dark:text-white">#{order._id.slice(-8).toUpperCase()}</p>
                    <span className={`text-xs px-2.5 py-1 rounded-full capitalize font-medium ${statusBadge[order.orderStatus]}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {order.user?.name} · {order.user?.email}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentMethod?.toUpperCase()} · {order.paymentStatus}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-rose-500">₹{order.totalAmount}</p>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => updateStatus.mutate({ id: order._id, status: e.target.value })}
                    className="mt-2 text-sm px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg dark:bg-gray-800 dark:text-white"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-3">
                <p className="text-xs text-gray-500 mb-2">Items</p>
                <div className="flex flex-wrap gap-2">
                  {order.items?.map((item, i) => (
                    <span key={i} className="text-xs bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full dark:text-gray-300">
                      {item.name} × {item.quantity} (₹{item.price})
                    </span>
                  ))}
                </div>
                {order.shippingAddress && (
                  <p className="text-xs text-gray-500 mt-2">
                    Ship to: {order.shippingAddress.city} · {order.shippingAddress.phone}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
