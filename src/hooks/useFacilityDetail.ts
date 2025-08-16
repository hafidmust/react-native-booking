import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Facility, FacilityAvailability } from '../types/facility';

export const useFacilityDetail = (id: string) => {
  return useQuery<Facility>({
    queryKey: ['facility', id],
    queryFn: () => apiService.fetchFacilityDetail(id),
    enabled: !!id,
  });
};

export const useFacilityAvailability = (id: string, date: string) => {
  return useQuery<FacilityAvailability>({
    queryKey: ['facility-availability', id, date],
    queryFn: () => apiService.fetchFacilityAvailability(id, date),
    enabled: !!id && !!date,
  });
};