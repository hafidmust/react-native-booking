import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useFacilities } from '../../../src/hooks/useFacilities';
import { FacilityCard } from '../../../src/components/ui/FacilityCard';
import { Facility } from '../../../src/types/facility';

export default function FacilitiesScreen() {
  const { data: facilities, isLoading, error } = useFacilities('');

  const renderFacility = ({ item }: { item: Facility }) => (
    <FacilityCard facility={item} />
  );

  const navigateToBookings = () => {
    router.push('/(main)/(tabs)/bookings');
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading facilities...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error loading facilities</Text>
        <Text style={styles.errorSubtext}>Please try again later</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      

      {/* Active Bookings Banner */}
      <TouchableOpacity style={styles.bookingsBanner} onPress={navigateToBookings}>
        <View style={styles.bookingsContent}>
          <Text style={styles.bookingsTitle}>3 Booking Sedang Aktif</Text>
          <Text style={styles.bookingsSubtitle}>Lihat daftar pemesanan</Text>
        </View>
        <Text style={styles.bookingsArrow}>›</Text>
      </TouchableOpacity>

      {/* Facilities List */}
      <FlatList
        data={facilities}
        renderItem={renderFacility}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No facilities found</Text>
            </View>
          ) : null
        }
      />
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
    paddingBottom: 16,
    backgroundColor: '#F8F4F2',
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
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 32,
  },
  bookingsBanner: {
    backgroundColor: '#2d5a3d',
    marginHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookingsContent: {
    flex: 1,
  },
  bookingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  bookingsSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  bookingsArrow: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '300',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F4F2',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
    fontWeight: '600',
    marginBottom: 4,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 4,
  },
});