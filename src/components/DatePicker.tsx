import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface DatePickerProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

export const DatePicker = ({ selectedDate, onDateSelect }: DatePickerProps) => {
  const getDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const formatDayName = (date: Date) => {
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    return days[date.getDay()];
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pilih Tanggal</Text>
        <View style={styles.monthContainer}>
          <Text style={styles.month}>July 2025</Text>
        </View>
      </View>
      <View style={styles.datesContainer}>
        {getDates().map((date, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dateItem,
              date.getDate() === selectedDate.getDate() && styles.selectedDate,
            ]}
            onPress={() => onDateSelect(date)}
          >
            <Text style={styles.dayName}>{formatDayName(date)}</Text>
            <Text
              style={[
                styles.dateNumber,
                date.getDate() === selectedDate.getDate() && styles.selectedDateText,
              ]}
            >
              {date.getDate()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  monthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  month: {
    fontSize: 16,
    color: '#1B4332',
    fontWeight: '500',
  },
  datesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateItem: {
    alignItems: 'center',
    padding: 8,
    width: 45,
  },
  selectedDate: {
    backgroundColor: '#1B4332',
    borderRadius: 24,
  },
  dayName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateNumber: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedDateText: {
    color: '#fff',
  },
});