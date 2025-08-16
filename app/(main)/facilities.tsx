import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useFacilities } from '../../src/hooks/useFacilities';
import { Facility } from '../../src/types/facility';

export default function FacilitiesScreen() {
  const [search, setSearch] = useState('');
  const { data: facilities, isLoading, error } = useFacilities(search);

  const getFacilityIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('gym')) return '🏋️';
    if (lowerName.includes('bbq')) return '♨️';
    if (lowerName.includes('kolam') || lowerName.includes('renang')) return '🏊';
    if (lowerName.includes('bermain')) return '🎮';
    if (lowerName.includes('serbaguna')) return '🏢';
    return '🏢';
  };

  const renderFacility = ({ item }: { item: Facility }) => (
    <View style={styles.facilityCard}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{getFacilityIcon(item.name)}</Text>
      </View>
      <View style={styles.contentContainer}>
        <Text style={styles.facilityName}>{item.name}</Text>
        <Text style={styles.operationalText}>
          Operasional: {item.maxCapacity || '06:00 - 22:00'}
        </Text>
        <Text style={styles.locationText}>
          Lokasi: {item.maxAdvanceBookingDays || 'Lantai 1, Utara'}
        </Text>
      </View>
      <View style={[
        styles.statusBadge,
        item.status === 'active' ? styles.availableBadge : styles.maintenanceBadge
      ]}>
        <Text style={[
          styles.statusText,
          item.status === 'active' ? styles.availableText : styles.maintenanceText
        ]}>
          {item.status === 'active' ? 'Tersedia' : 'Perbaikan'}
        </Text>
      </View>
    </View>
  );

  // Active Bookings Card
  const renderActiveBookings = () => (
    <TouchableOpacity 
      style={styles.activeBookingsCard}
      onPress={() => router.push('/(main)/bookings')}
    >
      <Text style={styles.activeBookingsTitle}>3 Booking Sedang Aktif</Text>
      <Text style={styles.activeBookingsSubtitle}>Lihat daftar pemesanan</Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading facilities...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error loading facilities</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={facilities}
        renderItem={renderFacility}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderActiveBookings}
        style={styles.list}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F4F2',
  },
  activeBookingsCard: {
    backgroundColor: '#1B4332',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  activeBookingsTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  activeBookingsSubtitle: {
    color: '#fff',
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 16,
  },
  facilityCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  contentContainer: {
    flex: 1,
  },
  facilityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  operationalText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 8,
  },
  availableBadge: {
    backgroundColor: '#E8F5E9',
  },
  maintenanceBadge: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  availableText: {
    color: '#2E7D32',
  },
  maintenanceText: {
    color: '#C62828',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
  },
});