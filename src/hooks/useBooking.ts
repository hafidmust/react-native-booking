import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';

export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ itemId, bookingData }: { itemId: string; bookingData: any }) => 
      apiService.createBooking(itemId, bookingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
};