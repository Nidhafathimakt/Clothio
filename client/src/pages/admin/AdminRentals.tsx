import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rentalService } from '../../services/rentalService';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import toast from 'react-hot-toast';

const statusOptions = ['pending', 'confirmed', 'delivered', 'returned', 'cancelled'];

const AdminRentals = () => {
  const queryClient = useQueryClient();
  const { data: rentals, isLoading } = useQuery({
    queryKey: ['admin-rentals'],
    queryFn: rentalService.getAllRentals,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => rentalService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rentals'] });
      toast.success('Status updated');
    },
  });

  return (
    <div>
      <AdminPageHeader title="Rental Orders" subtitle="Manage dress and accessory rentals" />
      {isLoading ? <p className="dark:text-white">Loading...</p> : (
        <div className="space-y-4">
          {(rentals || []).map((r: { _id: string; productName: string; user?: { name: string }; startDate: string; endDate: string; totalAmount: number; status: string; durationDays: number }) => (
            <div key={r._id} className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold dark:text-white">{r.productName}</p>
                <p className="text-sm text-gray-500">{r.user?.name} · {r.durationDays} days</p>
                <p className="text-xs text-gray-400">{new Date(r.startDate).toLocaleDateString()} — {new Date(r.endDate).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-rose-500">₹{r.totalAmount}</span>
                <select value={r.status} onChange={(e) => updateStatus.mutate({ id: r._id, status: e.target.value })} className="px-3 py-2 border rounded-lg dark:bg-gray-800 dark:text-white text-sm">
                  {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
          {(!rentals || rentals.length === 0) && <p className="text-gray-500 text-center py-8">No rental orders yet</p>}
        </div>
      )}
    </div>
  );
};

export default AdminRentals;
