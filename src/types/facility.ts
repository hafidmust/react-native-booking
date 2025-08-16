export interface FacilityImage {
  id: number;
  originalName: string;
  filename: string;
  filePath: string;
  mimeType: string;
  size: number;
  extension: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Facility {
  id: number;
  name: string;
  description: string;
  maxCapacity: number;
  maxAdvanceBookingDays: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  images?: FacilityImage[];
}

export interface TimeSlot {
  hour: number;
  startTime: string;
  endTime: string;
  available: boolean;
  currentBookings: number;
  maxCapacity: number;
}

export interface FacilityAvailability {
  date: string;
  dayName: string;
  fullyBooked: boolean;
  timeSlots: TimeSlot[];
}

export interface FacilityBookingRequest {
  facilityId: number;
  bookingDate: string;
  startHour: number;
  notes?: string;
}