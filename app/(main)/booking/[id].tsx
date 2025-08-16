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
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFacilityDetail } from '../../../src/hooks/useFacilityDetail';
import { Input } from '../../../src/components/forms/Input';
import { Button } from '../../../src/components/ui/Button';
import { apiService } from '../../../src/services/api';
import { FacilityBookingRequest } from '../../../src/types/facility';
import { z } from 'zod';

const facilityBookingSchema = z.object({
  notes: z.string().optional(),
});

type FacilityBookingFormData = z.infer<typeof facilityBookingSchema>;

export default function FacilityBookingScreen() {
  const { id, date, hour } = useLocalSearchParams<{ id: string; date?: string; hour?: string }>();
  const { data: facility, isLoading: facilityLoading } = useFacilityDetail(id || '');
  const [isBooking, setIsBooking] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<FacilityBookingFormData>({
    resolver: zodResolver(facilityBookingSchema),
    defaultValues: {
      notes: '',
    },
  });

  const bookingDate = date || new Date().toISOString().split('T')[0];
  const startHour = hour ? parseInt(hour) : 12;

  const getTimeSlotDisplay = (hour: number) => {
    const startTime = `${hour.toString().padStart(2, '0')}:00`;
    const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
    return `${startTime} - ${endTime}`;
  };

  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    
    return { day: day.toString(), month, year: year.toString() };
  };

  const onSubmit = async (data: FacilityBookingFormData) => {
    if (!facility) return;

    setIsBooking(true);
    
    try {
      const bookingRequest: FacilityBookingRequest = {
        facilityId: facility.id,
        bookingDate,
        startHour,
        ...(data.notes && { notes: data.notes }),
      };

      await apiService.createFacilityBooking(bookingRequest);

      Alert.alert(
        'Booking Confirmed!',
        'Your facility booking has been successfully created.',
        [{ text: 'OK', onPress: () => router.push('/(main)/(tabs)/') }]
      );
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        'There was an error creating your booking. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsBooking(false);
    }
  };

  if (facilityLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading facility...</Text>
      </View>
    );
  }

  if (!facility) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Facility not found</Text>
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  if (facility.status !== 'active') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>This facility is not available for booking</Text>
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  const dateDisplay = formatDateDisplay(bookingDate);

  return (
    <View style={styles.container}>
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
            <Text style={styles.facilityTitle}>{facility.name}</Text>
            
            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Text style={styles.infoIcon}>🕐</Text>
              </View>
              <Text style={styles.infoText}>{getTimeSlotDisplay(startHour)}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <View style={styles.iconContainer}>
                <Text style={styles.infoIcon}>📍</Text>
              </View>
              <Text style={styles.infoText}>Lantai 1, Utara</Text>
            </View>
          </View>
        </View>

        {/* Notes Section */}
        <View style={styles.notesContainer}>
          <Controller
            name="notes"
            control={control}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Catatan (Opsional)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholder="Tambahkan catatan khusus untuk reservasi Anda..."
                error={errors.notes?.message}
              />
            )}
          />
        </View>

        {/* Information Section */}
        <View style={styles.informationSection}>
          <Text style={styles.informationTitle}>Informasi</Text>
          <Text style={styles.informationText}>
            Pastikan tanggal dan waktu reservasi sudah sesuai sebelum melanjutkan. Perubahan setelah konfirmasi mungkin tidak dapat dilakukan.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.buttonContainer}>
        <Button
          title="Konfirmasi Sekarang"
          onPress={handleSubmit(onSubmit)}
          isLoading={isBooking}
          style={styles.confirmButton}
        />
        
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={isBooking}
        >
          <Text style={styles.cancelButtonText}>Batal</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F4F2',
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
  notesContainer: {
    marginHorizontal: 16,
    marginTop: 20,
  },
  informationSection: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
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
  confirmButton: {
    backgroundColor: '#2d5a3d',
    marginBottom: 12,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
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