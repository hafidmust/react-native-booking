export interface Booking {
  id: number;
  facilityId: number;
  userId: number;
  bookingDate: string;
  startHour: number;
  endHour: number;
  status: 'booked' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingListResponse {
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
  total: number;
  bookings: Booking[];
}

export interface BookingFilters {
  page?: number;
  pageSize?: number;
  status?: 'booked' | 'cancelled';
  sort?: 'asc' | 'desc';
}