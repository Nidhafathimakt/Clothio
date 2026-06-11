import { useQuery } from '@tanstack/react-query';
import { superAdminService } from '../../services/superAdminService';

const SuperAdminDashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['super-analytics'],
    queryFn: superAdminService.getAnalytics,
  });

  if (isLoading) return <p className="dark:text-white">Loading analytics...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8 dark:text-white">System Analytics</h1>
      <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
        {[
          { label: 'Users', value: data?.totalUsers },
          { label: 'Admins', value: data?.totalAdmins },
          { label: 'Products', value: data?.totalProducts },
          { label: 'Orders', value: data?.totalOrders },
          { label: 'Revenue', value: `₹${data?.totalRevenue || 0}` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <p className="text-gray-500 text-sm">{label}</p>
            <p className="text-2xl font-bold mt-1 dark:text-white">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
