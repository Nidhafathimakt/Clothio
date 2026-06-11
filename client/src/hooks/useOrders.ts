import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../services/orderService';
import toast from 'react-hot-toast';

export const useOrders = () => {
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: orderService.getMyOrders,
  });

  const placeOrder = useMutation({
    mutationFn: orderService.placeOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Order placed successfully');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const cancelOrder = useMutation({
    mutationFn: orderService.cancelOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order cancelled');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { orders, isLoading, placeOrder, cancelOrder };
};
