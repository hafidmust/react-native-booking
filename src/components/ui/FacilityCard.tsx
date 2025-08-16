import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Facility } from '../../types/facility';

interface FacilityCardProps {
  facility: Facility;
}

export const FacilityCard: React.FC<FacilityCardProps> = ({ facility }) => {
  const handlePress = () => {
    router.push(`/detail/${facility.id}`);
  };

  const getFacilityIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('gym') || lowerName.includes('kebugaran')) return '🏋️';
    if (lowerName.includes('pool') || lowerName.includes('kolam')) return '🏊';
    if (lowerName.includes('meeting') || lowerName.includes('conference')) return '📋';
    if (lowerName.includes('kitchen') || lowerName.includes('cafe')) return '🍽️';
    if (lowerName.includes('library') || lowerName.includes('study')) return '📚';
    if (lowerName.includes('auditorium') || lowerName.includes('theater')) return '🎭';
    if (lowerName.includes('lab')) return '🔬';
    if (lowerName.includes('court') || lowerName.includes('sports')) return '⚽';
    if (lowerName.includes('bbq')) return '🍖';
    if (lowerName.includes('anak') || lowerName.includes('bermain')) return '🏰';
    if (lowerName.includes('serbaguna')) return '🏢';
    return '🏢';
  };

  const isAvailable = facility.status === 'active';
  const operationalHours = "06.00 - 22.00";
  const location = "Lantai 1, Utara";

  const getStatusText = () => {
    return isAvailable ? 'Tersedia' : 'Perbaikan';
  };

  const getStatusStyle = () => {
    return isAvailable ? styles.availableStatus : styles.maintenanceStatus;
  };

  const getStatusTextStyle = () => {
    return isAvailable ? styles.availableStatusText : styles.maintenanceStatusText;
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{getFacilityIcon(facility.name)}</Text>
        </View>
        
        {/* Main Content */}
        <View style={styles.textContent}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{facility.name}</Text>
            <View style={[styles.statusBadge, getStatusStyle()]}>
              <Text style={[styles.statusText, getStatusTextStyle()]}>
                {getStatusText()}
              </Text>
            </View>
          </View>
          <Text style={styles.operationalText}>
            Operasional: <Text style={styles.hours}>{operationalHours}</Text>
          </Text>
          <Text style={styles.locationText}>
            Lokasi: <Text style={styles.locationValue}>{location}</Text>
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  textContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  operationalText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  hours: {
    color: '#333',
    fontWeight: '400',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
  },
  locationValue: {
    color: '#333',
    fontWeight: '400',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  availableStatus: {
    backgroundColor: '#f0f9f0',
    borderColor: '#4CAF50',
  },
  maintenanceStatus: {
    backgroundColor: '#fef2f2',
    borderColor: '#f87171',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  availableStatusText: {
    color: '#4CAF50',
  },
  maintenanceStatusText: {
    color: '#f87171',
  },
});