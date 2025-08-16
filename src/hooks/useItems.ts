import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { Item, ItemDetail } from '../types/item';

export const useItems = () => {
  return useQuery<Item[]>({
    queryKey: ['items'],
    queryFn: apiService.fetchItems,
  });
};

export const useItemDetail = (id: string) => {
  return useQuery<ItemDetail>({
    queryKey: ['item', id],
    queryFn: () => apiService.fetchItemDetail(id),
    enabled: !!id,
  });
};