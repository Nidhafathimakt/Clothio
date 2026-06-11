import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Crown, Sparkles } from 'lucide-react';
import { subscriptionService } from '../../services/subscriptionService';
import { initiateRazorpayPayment } from '../../utils/razorpay';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const SubscriptionPage = () => {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: plans, isLoading } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: subscriptionService.getPlans,
  });

  const { data: mySub } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: subscriptionService.getMySubscription,
    enabled: isAuthenticated,
  });

  const subscribe = useMutation({
    mutationFn: async (planId: string) => {
      const { order, keyId, subscription } = await subscriptionService.subscribe(planId);
      return new Promise((resolve, reject) => {
        initiateRazorpayPayment({
          keyId,
          amount: order.amount / 100,
          orderId: order.id,
          description: 'Clothio Subscription',
          userName: user?.name,
          userEmail: user?.email,
          onSuccess: async (response) => {
            const sub = await subscriptionService.confirmPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            resolve(sub);
          },
          onFailure: reject,
        });
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      toast.success('Subscription activated!');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const cancel = useMutation({
    mutationFn: subscriptionService.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      toast.success('Subscription cancelled');
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Crown size={48} className="mx-auto text-rose-500 mb-4" />
        <h1 className="text-2xl font-bold dark:text-white mb-4">Premium Membership</h1>
        <p className="text-gray-500 mb-6">Login to view and manage your subscription</p>
        <Link to="/login" className="px-8 py-3 bg-rose-500 text-white rounded-xl">Login</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Sparkles className="mx-auto text-rose-500 mb-4" size={40} />
        <h1 className="text-3xl font-bold dark:text-white font-display">Clothio Premium</h1>
        <p className="text-gray-500 mt-2">Unlock exclusive fashion experiences</p>
      </div>

      {mySub && (
        <div className="max-w-lg mx-auto mb-10 p-6 bg-rose-50 dark:bg-rose-900/20 rounded-2xl border border-rose-200 dark:border-rose-800">
          <p className="font-semibold text-rose-600 dark:text-rose-400">Active Plan: {mySub.plan?.name}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Valid until {new Date(mySub.endDate).toLocaleDateString()}
          </p>
          <button onClick={() => cancel.mutate()} className="mt-3 text-sm text-red-500 hover:underline">Cancel subscription</button>
        </div>
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[...Array(3)].map((_, i) => <div key={i} className="h-80 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {(plans || []).map((plan: { _id: string; name: string; price: number; description: string; benefits: string[]; isPopular?: boolean }) => (
            <div
              key={plan._id}
              className={`bg-white dark:bg-gray-900 rounded-2xl border overflow-hidden ${
                plan.isPopular ? 'border-rose-500 shadow-lg shadow-rose-500/20 scale-105' : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              {plan.isPopular && (
                <div className="bg-rose-500 text-white text-center text-sm py-1 font-medium">Most Popular</div>
              )}
              <div className="p-6">
                <h3 className="text-xl font-bold dark:text-white">{plan.name}</h3>
                <p className="text-3xl font-bold mt-2 dark:text-white">₹{plan.price}<span className="text-sm font-normal text-gray-500">/mo</span></p>
                <p className="text-gray-500 text-sm mt-2">{plan.description}</p>
                <ul className="mt-6 space-y-3">
                  {plan.benefits?.map((b: string) => (
                    <li key={b} className="flex items-start gap-2 text-sm dark:text-gray-300">
                      <Check size={16} className="text-rose-500 mt-0.5 flex-shrink-0" />
                      {b}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => subscribe.mutate(plan._id)}
                  disabled={subscribe.isPending || !!mySub}
                  className={`w-full mt-6 py-3 rounded-xl font-medium transition disabled:opacity-50 ${
                    plan.isPopular ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-gray-900 dark:bg-gray-700 text-white hover:opacity-90'
                  }`}
                >
                  {mySub ? 'Current Plan' : subscribe.isPending ? 'Processing...' : 'Subscribe'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
