import { LoginCredentials, RegisterCredentials, AuthResponse } from '../types/auth';
import { tokenStorage } from './storage';

const API_BASE_URL = 'https://booking-api.hyge.web.id';

class ApiService {
  private async getAuthHeaders() {
    const token = await tokenStorage.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async makeRequest(url: string, options: RequestInit = {}) {
    console.log('🌐 API Request:', {
      url,
      method: options.method || 'GET',
      headers: options.headers,
      body: options.body,
    });

    const response = await fetch(url, options);
    
    console.log('📡 API Response:', {
      url,
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ API Error:', errorText);
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ API Data:', data);
    return data;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return this.makeRequest(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(credentials),
    });
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    return this.makeRequest(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(credentials),
    });
  }

  async fetchUserProfile() {
    return this.makeRequest(`${API_BASE_URL}/user/profile`, {
      headers: await this.getAuthHeaders(),
    });
  }

  async fetchItems() {
    return this.makeRequest(`${API_BASE_URL}/items`, {
      headers: await this.getAuthHeaders(),
    });
  }

  async fetchItemDetail(id: string) {
    return this.makeRequest(`${API_BASE_URL}/items/${id}`, {
      headers: await this.getAuthHeaders(),
    });
  }

  async createBooking(itemId: string, bookingData: any) {
    return this.makeRequest(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ itemId, ...bookingData }),
    });
  }

  async fetchFacilities(search?: string) {
    const url = search 
      ? `${API_BASE_URL}/facilities?search=${encodeURIComponent(search)}`
      : `${API_BASE_URL}/facilities`;
    return this.makeRequest(url, {
      headers: await this.getAuthHeaders(),
    });
  }

  async fetchFacilityDetail(id: string) {
    return this.makeRequest(`${API_BASE_URL}/facilities/${id}`, {
      headers: await this.getAuthHeaders(),
    });
  }

  async fetchFacilityAvailability(id: string, date: string) {
    return this.makeRequest(`${API_BASE_URL}/facilities/${id}/availability/daily?date=${date}`, {
      headers: await this.getAuthHeaders(),
    });
  }

  async createFacilityBooking(bookingData: { facilityId: number; bookingDate: string; startHour: number; notes?: string }) {
    return this.makeRequest(`${API_BASE_URL}/facilities/bookings`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(bookingData),
    });
  }

  async fetchMyBookings(params?: { 
    page?: number; 
    pageSize?: number; 
    status?: 'booked' | 'cancelled'; 
    sort?: 'asc' | 'desc' 
  }) {
    const searchParams = new URLSearchParams();
    
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.pageSize) searchParams.append('pageSize', params.pageSize.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.sort) searchParams.append('sortDirection', params.sort);

    const url = `${API_BASE_URL}/facilities/bookings/my${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    
    return this.makeRequest(url, {
      headers: await this.getAuthHeaders(),
    });
  }

  async fetchProfile() {
    return this.makeRequest(`${API_BASE_URL}/auth/profile`, {
      headers: await this.getAuthHeaders(),
    });
  }

  async updateProfile(profileData: { 
    email?: string; 
    name?: string; 
    currentPassword?: string; 
    newPassword?: string; 
  }) {
    return this.makeRequest(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(profileData),
    });
  }

  async cancelBooking(bookingId: string) {
    return this.makeRequest(`${API_BASE_URL}/facilities/bookings/${bookingId}`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
  }
}

export const apiService = new ApiService();