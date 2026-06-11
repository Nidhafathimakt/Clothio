import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '../services/cartService';
import { useDispatch } from 'react-redux';
import { setCartCount } from '../redux/slices/cartSlice';
import toast from 'react-hot-toast';

export const useCart = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartService.getCart,
    retry: false,
  });

  useEffect(() => {
    if (cart?.items) {
      const count = cart.items.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0);
      dispatch(setCartCount(count));
    }
  }, [cart, dispatch]);

  const addToCart = useMutation({
    mutationFn: cartService.addItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Added to cart');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateItem = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartService.updateItem(itemId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (err: Error) => toast.error(err.message),
  });

  const removeItem = useMutation({
    mutationFn: cartService.removeItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Removed from cart');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { cart, isLoading, addToCart, updateItem, removeItem };
};
