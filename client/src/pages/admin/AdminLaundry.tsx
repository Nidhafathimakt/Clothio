import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { laundryService } from '../../services/laundryService';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import toast from 'react-hot-toast';

const statusOptions = ['scheduled', 'picked_up', 'processing', 'ready', 'delivered', 'cancelled'];

const AdminLaundry = () => {
  const queryClient = useQueryClient();
  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-laundry'],
    queryFn: laundryService.getAllOrders,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => laundryService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-laundry'] });
      toast.success('Status updated');
    },
  });

  return (
    <div>
      <AdminPageHeader title="Laundry Orders" subtitle="Manage pickup and delivery requests" />
      {isLoading ? <p className="dark:text-white">Loading...</p> : (
        <div className="space-y-4">
          {(orders || []).map((o: { _id: string; serviceType: string; user?: { name: string }; pickupDate: string; pickupTime: string; totalAmount: number; status: string; itemCount: number }) => (
            <div key={o._id} className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold dark:text-white capitalize">{o.serviceType.replace('_', ' ')}</p>
                <p className="text-sm text-gray-500">{o.user?.name} · {o.itemCount} items</p>
                <p className="text-xs text-gray-400">Pickup: {new Date(o.pickupDate).toLocaleDateString()} at {o.pickupTime}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-rose-500">₹{o.totalAmount}</span>
                <select value={o.status} onChange={(e) => updateStatus.mutate({ id: o._id, status: e.target.value })} className="px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-white text-sm">
                  {statusOptions.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
          ))}
          {(!orders || orders.length === 0) && <p className="text-gray-500 text-center py-8">No laundry orders yet</p>}
        </div>
      )}
    </div>
  );
};

export default AdminLaundry;
