import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Image, 
  StyleSheet, 
  Dimensions,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert 
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFacilityDetail, useFacilityAvailability } from '../../../src/hooks/useFacilityDetail';
import { Button } from '../../../src/components/ui/Button';
import { DatePicker } from '../../../src/components/forms/DatePicker';
import { TimeSlot, FacilityImage } from '../../../src/types/facility';

const { width } = Dimensions.get('window');

export default function FacilityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<number | null>(null);
  
  const { data: facility, isLoading: facilityLoading, error: facilityError } = useFacilityDetail(id || '');
  const { data: availability, isLoading: availabilityLoading } = useFacilityAvailability(
    id || '', 
    selectedDate.toISOString().split('T')[0]
  );

  const handleBookNow = () => {
    if (selectedTimeSlot) {
      const bookingDate = selectedDate.toISOString().split('T')[0];
      router.push(`/(main)/booking/${id}?date=${bookingDate}&hour=${selectedTimeSlot}`);
    } else {
      Alert.alert('Please select a time slot', 'You need to select an available time slot before booking.');
    }
  };

  const renderImage = ({ item }: { item: FacilityImage }) => (
    <Image source={{ uri: item.filePath }} style={styles.galleryImage} />
  );

  const handleTimeSlotSelect = (hour: number, available: boolean) => {
    if (!available) return;
    
    if (selectedTimeSlot === hour) {
      setSelectedTimeSlot(null);
    } else {
      setSelectedTimeSlot(hour);
    }
  };

  const renderTimeSlot = ({ item }: { item: TimeSlot }) => {
    const isSelected = selectedTimeSlot === item.hour;
    
    return (
      <TouchableOpacity
        style={[
          styles.timeSlot,
          item.available ? styles.availableSlot : styles.unavailableSlot,
          isSelected && styles.selectedSlot
        ]}
        disabled={!item.available}
        onPress={() => handleTimeSlotSelect(item.hour, item.available)}
      >
        <Text style={[
          styles.timeText,
          item.available ? styles.availableTimeText : styles.unavailableTimeText,
          isSelected && styles.selectedTimeText
        ]}>
          {item.startTime} - {item.endTime}
        </Text>
      </TouchableOpacity>
    );
  };

  if (facilityLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading facility...</Text>
      </View>
    );
  }

  if (facilityError || !facility) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Facility not found</Text>
        <Button title="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {facility.images && facility.images.length > 0 && (
        <Image source={{ uri: facility.images[0].filePath }} style={styles.mainImage} />
      )}
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{facility.name}</Text>
            <View style={[
              styles.statusBadge, 
              { backgroundColor: facility.status === 'active' ? '#4CAF50' : '#9E9E9E' }
            ]}>
              <Text style={styles.statusText}>{facility.status}</Text>
            </View>
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Capacity:</Text>
            <Text style={styles.infoValue}>{facility.maxCapacity} people</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Advance Booking:</Text>
            <Text style={styles.infoValue}>{facility.maxAdvanceBookingDays} days</Text>
          </View>
        </View>
        
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{facility.description}</Text>

        {facility.images && facility.images.length > 1 && (
          <>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <FlatList
              data={facility.images}
              renderItem={renderImage}
              keyExtractor={(image) => image.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.gallery}
            />
          </>
        )}

        <Text style={styles.sectionTitle}>Availability</Text>
        <View style={styles.datePickerContainer}>
          <DatePicker
            label="Choose Date"
            value={selectedDate}
            onChange={(date) => {
              setSelectedDate(date);
              setSelectedTimeSlot(null);
            }}
            minimumDate={new Date()}
          />
        </View>

        {availabilityLoading ? (
          <View style={styles.availabilityLoading}>
            <ActivityIndicator size="small" color="#007AFF" />
            <Text style={styles.loadingText}>Loading availability...</Text>
          </View>
        ) : availability ? (
          <View style={styles.availabilitySection}>
            <View style={styles.availabilityHeader}>
              <Text style={styles.availabilityDate}>
                {availability.dayName}, {availability.date}
              </Text>
              {availability.fullyBooked && (
                <Text style={styles.fullyBookedText}>Fully Booked</Text>
              )}
            </View>
            
            <Text style={styles.timeSlotsTitle}>Choose Hour</Text>
            <FlatList
              data={availability.timeSlots}
              renderItem={renderTimeSlot}
              keyExtractor={(slot) => slot.hour.toString()}
              numColumns={2}
              scrollEnabled={false}
              contentContainerStyle={styles.timeSlotsContainer}
            />
          </View>
        ) : (
          <Text style={styles.noAvailabilityText}>No availability data</Text>
        )}

        <View style={styles.bookingSection}>
          <Button
           style={styles.bookButton}
            title={selectedTimeSlot ? "Book Now" : "Select a Time Slot"}
            onPress={handleBookNow}
            disabled={facility.status !== 'active' || !selectedTimeSlot}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F4F2',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F4F2',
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
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: '#666',
  },
  mainImage: {
    width: width,
    height: 250,
    backgroundColor: '#f0f0f0',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fff',
    textTransform: 'capitalize',
  },
  infoSection: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  gallery: {
    paddingVertical: 8,
  },
  galleryImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f0f0f0',
  },
  datePickerContainer: {
    marginBottom: 20,
  },
  availabilityLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  availabilitySection: {
    marginTop: 8,
  },
  availabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  availabilityDate: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  fullyBookedText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#e74c3c',
    backgroundColor: '#ffeaea',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeSlotsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginBottom: 12,
  },
  timeSlotsContainer: {
    paddingHorizontal: 8,
  },
  timeSlot: {
    flex: 1,
    margin: 4,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
  },
  availableSlot: {
    backgroundColor: '#f5f5f5',
  },
  unavailableSlot: {
    backgroundColor: '#e0e0e0',
    opacity: 0.6,
  },
  selectedSlot: {
    backgroundColor: '#2d5a3d',
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  availableTimeText: {
    color: '#333',
  },
  unavailableTimeText: {
    color: '#999',
  },
  selectedTimeText: {
    color: '#fff',
  },
  noAvailabilityText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    padding: 20,
  },
  bookingSection: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  bookButton: {
    backgroundColor: '#2d5a3d',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
});