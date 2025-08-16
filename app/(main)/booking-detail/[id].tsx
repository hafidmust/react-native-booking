import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  Alert,
  ActivityIndicator,
  TouchableOpacity 
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../../../src/services/api';
import { Button } from '../../../src/components/ui/Button';

interface BookingDetail {
  id: number;
  facilityId: number;
  facilityName: string;
  bookingDate: string;
  startHour: number;
  endHour: number;
  status: 'booked' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [isCancelling, setIsCancelling] = useState(false);

  // Fetch booking detail
  const { data: booking, isLoading, error } = useQuery<BookingDetail>({
    queryKey: ['booking', id],
    queryFn: async () => {
      // Since there's no specific booking detail endpoint, we'll get from bookings list
      const response = await apiService.fetchMyBookings();
      const bookings = response.bookings || response.data || response;
      return bookings.find((b: any) => b.id.toString() === id);
    },
    enabled: !!id,
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => apiService.cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
      Alert.alert(
        'Booking Cancelled',
        'Your booking has been cancelled successfully.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    },
    onError: (error) => {
      Alert.alert(
        'Cancel Failed',
        'Failed to cancel booking. Please try again.',
        [{ text: 'OK' }]
      );
    },
  });

  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return { day: day.toString(), month, year: year.toString() };
  };

  const formatDateIndonesian = (dateString: string) => {
    const date = new Date(dateString);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return `${dayName}, ${day} ${month} ${year}`;
  };

  const getTimeSlotDisplay = (startHour: number, endHour: number) => {
    const startTime = `${startHour.toString().padStart(2, '0')}:00`;
    const endTime = `${endHour.toString().padStart(2, '0')}:00`;
    return `${startTime} - ${endTime}`;
  };

  const handleCancelBooking = () => {
    if (!booking) return;

    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking? This action cannot be undone.',
      [
        { text: 'Keep Booking', style: 'cancel' },
        { 
          text: 'Cancel Booking', 
          style: 'destructive',
          onPress: () => {
            setIsCancelling(true);
            cancelMutation.mutate(booking.id.toString());
          }
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading booking details...</Text>
      </View>
    );
  }

  if (error || !booking) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Booking not found</Text>
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  const dateDisplay = formatDateDisplay(booking.bookingDate);
  const canCancel = booking.status === 'booked';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Booking</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        
        {/* Main Booking Card */}
        <View style={styles.bookingCard}>
          {/* Date Section - Left Side */}
          <View style={styles.dateSection}>
            <Text style={styles.dayNumber}>{dateDisplay.day}</Text>
            <Text style={styles.monthText}>{dateDisplay.month}</Text>
            <Text style={styles.yearText}>{dateDisplay.year}</Text>
          </View>
          
          {/* Divider */}
          <View style={styles.divider} />
          
          {/* Facility Info Section - Right Side */}
          <View style={styles.facilitySection}>
            <Text style={styles.facilityTitle}>{booking.facilityName}</Text>
            
            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Text style={styles.infoIcon}>🕐</Text>
              </View>
              <Text style={styles.infoText}>{getTimeSlotDisplay(booking.startHour, booking.endHour)}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Text style={styles.infoIcon}>📍</Text>
              </View>
              <Text style={styles.infoText}>Lantai 1, Utara</Text>
            </View>
          </View>
        </View>

        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status Booking</Text>
            <View style={[
              styles.statusBadge, 
              booking.status === 'booked' ? styles.bookedBadge : styles.cancelledBadge
            ]}>
              <Text style={[
                styles.statusText,
                booking.status === 'booked' ? styles.bookedText : styles.cancelledText
              ]}>
                {booking.status === 'booked' ? 'Active' : 'Cancelled'}
              </Text>
            </View>
          </View>
        </View>

        {/* Booking Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Detail Booking</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Booking ID</Text>
            <Text style={styles.detailValue}>#{booking.id}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tanggal Penggunaan</Text>
            <Text style={styles.detailValue}>{formatDateIndonesian(booking.bookingDate)}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Jam</Text>
            <Text style={styles.detailValue}>{getTimeSlotDisplay(booking.startHour, booking.endHour)}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Durasi</Text>
            <Text style={styles.detailValue}>60 Menit</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Tanggal Booking</Text>
            <Text style={styles.detailValue}>{formatDateIndonesian(booking.createdAt)}</Text>
          </View>
          
          {booking.notes && (
            <View style={styles.notesSection}>
              <Text style={styles.notesLabel}>Catatan</Text>
              <Text style={styles.notesText}>{booking.notes}</Text>
            </View>
          )}
        </View>

        {/* Information Section */}
        {canCancel && (
          <View style={styles.informationSection}>
            <Text style={styles.informationTitle}>Informasi Pembatalan</Text>
            <Text style={styles.informationText}>
              Pembatalan booking dapat dilakukan sebelum waktu penggunaan. Setelah dibatalkan, booking tidak dapat dikembalikan.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Buttons */}
      {canCancel && (
        <View style={styles.buttonContainer}>
          <Button
            title="Batalkan Booking"
            onPress={handleCancelBooking}
            isLoading={isCancelling || cancelMutation.isPending}
            style={styles.cancelBookingButton}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F4F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: '#F8F4F2',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#333',
    fontWeight: '300',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  bookingCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  dateSection: {
    alignItems: 'center',
    minWidth: 80,
  },
  dayNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: '#2d5a3d',
    lineHeight: 52,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginTop: 4,
  },
  yearText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  divider: {
    width: 1,
    height: 80,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 20,
  },
  facilitySection: {
    flex: 1,
  },
  facilityTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoIcon: {
    fontSize: 16,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '400',
  },
  statusCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  bookedBadge: {
    backgroundColor: '#f0f9f0',
    borderColor: '#4CAF50',
  },
  cancelledBadge: {
    backgroundColor: '#fef2f2',
    borderColor: '#f87171',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  bookedText: {
    color: '#4CAF50',
  },
  cancelledText: {
    color: '#f87171',
  },
  detailsCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
  },
  notesSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f5f5f5',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  informationSection: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 100,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  informationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  informationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  cancelBookingButton: {
    backgroundColor: '#dc3545',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F4F2',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F8F4F2',
  },
  errorText: {
    fontSize: 18,
    color: '#e74c3c',
    marginBottom: 20,
    textAlign: 'center',
  },
});