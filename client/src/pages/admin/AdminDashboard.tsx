import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { orderService } from '../../services/orderService';
import StatCard from '../../components/admin/StatCard';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { Users, Package, ShoppingBag, IndianRupee, ArrowRight, TrendingUp } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const AdminDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminService.getDashboard,
  });

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: orderService.getAllOrders,
  });

  const recentOrders = (orders || []).slice(0, 5);

  const quickLinks = [
    { to: '/admin/products', label: 'Add Product', desc: 'Manage inventory' },
    { to: '/admin/orders', label: 'View Orders', desc: 'Track deliveries' },
    { to: '/admin/users', label: 'Customers', desc: 'Manage users' },
    { to: '/admin/categories', label: 'Categories', desc: 'Organize catalog' },
  ];

  return (
    <div className="animate-fade-in">
      <AdminPageHeader
        title="Dashboard"
        subtitle="Overview of your Clothio store performance"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <StatCard label="Total Customers" value={stats?.totalUsers ?? 0} icon={Users} color="bg-blue-500" />
          <StatCard label="Total Products" value={stats?.totalProducts ?? 0} icon={Package} color="bg-rose-500" />
          <StatCard label="Total Orders" value={stats?.totalOrders ?? 0} icon={ShoppingBag} color="bg-violet-500" />
          <StatCard
            label="Total Revenue"
            value={`₹${(stats?.totalRevenue ?? 0).toLocaleString()}`}
            icon={IndianRupee}
            color="bg-emerald-500"
            trend="All time sales"
          />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold dark:text-white flex items-center gap-2">
              <TrendingUp size={18} className="text-rose-500" />
              Recent Orders
            </h2>
            <Link to="/admin/orders" className="text-sm text-rose-500 hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order: {
                _id: string;
                user?: { name: string };
                totalAmount: number;
                orderStatus: string;
                createdAt: string;
              }) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl"
                >
                  <div>
                    <p className="font-medium dark:text-white text-sm">
                      #{order._id.slice(-6).toUpperCase()} · {order.user?.name || 'Customer'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-rose-500">₹{order.totalAmount}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusColors[order.orderStatus] || ''}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold dark:text-white mb-6">Quick Actions</h2>
          <div className="space-y-3">
            {quickLinks.map(({ to, label, desc }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition group"
              >
                <div>
                  <p className="font-medium dark:text-white text-sm group-hover:text-rose-500">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
                <ArrowRight size={16} className="text-gray-400 group-hover:text-rose-500" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
