import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentService } from '../../services/paymentService';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  paid: 'bg-green-100 text-green-700',
  created: 'bg-yellow-100 text-yellow-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-gray-100 text-gray-600',
};

const AdminPayments = () => {
  const queryClient = useQueryClient();
  const { data: payments, isLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: paymentService.getAllPayments,
  });

  const refund = useMutation({
    mutationFn: paymentService.refundPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      toast.success('Payment refunded');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div>
      <AdminPageHeader title="Payments" subtitle="Transaction history and refunds" />
      {isLoading ? <p className="dark:text-white">Loading...</p> : (
        <div className="space-y-3">
          {(payments || []).map((p: {
            _id: string;
            type: string;
            amount: number;
            status: string;
            description?: string;
            razorpayPaymentId?: string;
            createdAt: string;
            user?: { name: string; email: string };
          }) => (
            <div key={p._id} className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold dark:text-white capitalize">{p.type} Payment</p>
                <p className="text-sm text-gray-500">{p.user?.name} · {p.user?.email}</p>
                <p className="text-xs text-gray-400">{p.description || '—'}</p>
                <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-rose-500">₹{p.amount}</span>
                <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColors[p.status] || 'bg-gray-100'}`}>
                  {p.status}
                </span>
                {p.status === 'paid' && (
                  <button
                    onClick={() => refund.mutate(p._id)}
                    disabled={refund.isPending}
                    className="text-sm text-red-500 hover:underline"
                  >
                    Refund
                  </button>
                )}
              </div>
            </div>
          ))}
          {(!payments || payments.length === 0) && <p className="text-gray-500 text-center py-8">No payments yet</p>}
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
