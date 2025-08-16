import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { BookingListResponse, BookingFilters } from '../types/booking';

export const useMyBookings = (filters?: BookingFilters) => {
  return useQuery<BookingListResponse>({
    queryKey: ['my-bookings', filters],
    queryFn: () => apiService.fetchMyBookings(filters),
  });
};