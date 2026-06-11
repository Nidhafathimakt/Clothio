import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishlistService } from '../services/wishlistService';
import toast from 'react-hot-toast';

export const useWishlist = () => {
  const queryClient = useQueryClient();

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistService.getWishlist,
    retry: false,
  });

  const addToWishlist = useMutation({
    mutationFn: wishlistService.addProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Added to wishlist');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeFromWishlist = useMutation({
    mutationFn: wishlistService.removeProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Removed from wishlist');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const moveToCart = useMutation({
    mutationFn: wishlistService.moveToCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Moved to cart');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { wishlist, isLoading, addToWishlist, removeFromWishlist, moveToCart };
};
