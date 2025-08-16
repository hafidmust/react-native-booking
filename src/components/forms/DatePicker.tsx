import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

interface DatePickerProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  error?: string;
  minimumDate?: Date;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  error,
  minimumDate,
}) => {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const indonesianDays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  // Get start of week (Monday)
  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
  };

  // Initialize current week based on selected date
  useEffect(() => {
    setCurrentWeekStart(getWeekStart(value));
  }, [value]);

  // Generate week dates
  const getWeekDates = (weekStart: Date) => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const isDateDisabled = (date: Date) => {
    if (!minimumDate) return false;
    return date < minimumDate;
  };

  const isSelectedDate = (date: Date) => {
    return (
      value.getDate() === date.getDate() &&
      value.getMonth() === date.getMonth() &&
      value.getFullYear() === date.getFullYear()
    );
  };

  const handleDateSelect = (date: Date) => {
    if (!isDateDisabled(date)) {
      onChange(date);
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeekStart = new Date(currentWeekStart);
    if (direction === 'prev') {
      newWeekStart.setDate(currentWeekStart.getDate() - 7);
    } else {
      newWeekStart.setDate(currentWeekStart.getDate() + 7);
    }
    setCurrentWeekStart(newWeekStart);
  };

  const handleMonthYearSelect = (month: number, year: number) => {
    const newDate = new Date(year, month, 1);
    const newWeekStart = getWeekStart(newDate);
    setCurrentWeekStart(newWeekStart);
    setShowMonthPicker(false);
  };

  const generateYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i <= currentYear + 5; i++) {
      years.push(i);
    }
    return years;
  };

  const getCurrentMonthYear = () => {
    const weekDates = getWeekDates(currentWeekStart);
    const middleDate = weekDates[3]; // Get Thursday as reference
    return `${months[middleDate.getMonth()]} ${middleDate.getFullYear()}`;
  };

  const weekDates = getWeekDates(currentWeekStart);

  return (
    <View style={styles.container}>
      {error && <Text style={styles.errorText}>{error}</Text>}
      
      <View style={styles.datePickerContainer}>
        {/* Header with title and month/year */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Choose Date</Text>
          <View style={styles.monthYearContainer}>
            <TouchableOpacity 
              style={styles.monthYearButton}
              onPress={() => setShowMonthPicker(!showMonthPicker)}
            >
              <Text style={styles.monthYearText}>
                {getCurrentMonthYear()}
              </Text>
              <Text style={styles.dropdownIcon}>{showMonthPicker ? '▲' : '▼'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Month/Year Picker */}
        {showMonthPicker && (
          <View style={styles.monthPickerContainer}>
            <ScrollView style={styles.monthPickerScroll} showsVerticalScrollIndicator={false}>
              {generateYears().map((year) => (
                <View key={year} style={styles.yearSection}>
                  <Text style={styles.yearTitle}>{year}</Text>
                  <View style={styles.monthsGrid}>
                    {months.map((month, index) => {
                      const currentDate = new Date();
                      const isCurrentMonth = currentDate.getMonth() === index && currentDate.getFullYear() === year;
                      const weekDates = getWeekDates(currentWeekStart);
                      const middleDate = weekDates[3];
                      const isSelectedMonth = middleDate.getMonth() === index && middleDate.getFullYear() === year;
                      
                      return (
                        <TouchableOpacity
                          key={month}
                          style={[
                            styles.monthButton,
                            isCurrentMonth && styles.currentMonthButton,
                            isSelectedMonth && styles.selectedMonthButton,
                          ]}
                          onPress={() => handleMonthYearSelect(index, year)}
                        >
                          <Text style={[
                            styles.monthButtonText,
                            isCurrentMonth && styles.currentMonthText,
                            isSelectedMonth && styles.selectedMonthText,
                          ]}>
                            {month.substring(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Week view */}
        <View style={styles.weekContainer}>
          {weekDates.map((date, index) => {
            const isSelected = isSelectedDate(date);
            const isDisabled = isDateDisabled(date);
            
            return (
              <View key={index} style={styles.dayContainer}>
                <Text style={styles.dayLabel}>
                  {indonesianDays[index]}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.dateButton,
                    isSelected && styles.selectedDateButton,
                    isDisabled && styles.disabledDateButton,
                  ]}
                  onPress={() => handleDateSelect(date)}
                  disabled={isDisabled}
                >
                  <Text style={[
                    styles.dateText,
                    isSelected && styles.selectedDateText,
                    isDisabled && styles.disabledDateText,
                  ]}>
                    {date.getDate()}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Navigation arrows (optional, hidden for now to match design) */}
        <View style={styles.navigationContainer}>
          <TouchableOpacity 
            onPress={() => navigateWeek('prev')} 
            style={styles.navButton}
          >
            <Text style={styles.navButtonText}>‹ Previous Week</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => navigateWeek('next')} 
            style={styles.navButton}
          >
            <Text style={styles.navButtonText}>Next Week ›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginBottom: 8,
  },
  datePickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  monthYearContainer: {
    alignItems: 'flex-end',
  },
  monthYearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  monthYearText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 4,
  },
  dropdownIcon: {
    fontSize: 10,
    color: '#666',
  },
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayContainer: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 12,
  },
  dateButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  selectedDateButton: {
    backgroundColor: '#2d5a3d',
  },
  disabledDateButton: {
    backgroundColor: '#f0f0f0',
    opacity: 0.5,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedDateText: {
    color: '#fff',
    fontWeight: '600',
  },
  disabledDateText: {
    color: '#ccc',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  navButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  navButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  monthPickerContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 16,
    maxHeight: 200,
  },
  monthPickerScroll: {
    padding: 16,
  },
  yearSection: {
    marginBottom: 20,
  },
  yearTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  monthButton: {
    width: '22%',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  currentMonthButton: {
    borderColor: '#007AFF',
    backgroundColor: '#f0f9ff',
  },
  selectedMonthButton: {
    backgroundColor: '#2d5a3d',
    borderColor: '#2d5a3d',
  },
  monthButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  currentMonthText: {
    color: '#007AFF',
  },
  selectedMonthText: {
    color: '#fff',
  },
});