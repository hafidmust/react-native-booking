import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Facility } from '../types/facility';

export const useFacilities = (search?: string) => {
  return useQuery<Facility[]>({
    queryKey: ['facilities', search],
    queryFn: () => apiService.fetchFacilities(search),
  });
};