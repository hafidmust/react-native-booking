import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert, 
  ScrollView, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform 
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../../../src/store/authStore';
import { useProfile, useUpdateProfile } from '../../../src/hooks/useProfile';
import { Input } from '../../../src/components/forms/Input';
import { Button } from '../../../src/components/ui/Button';
import { updateProfileSchema, UpdateProfileFormData } from '../../../src/utils/profileValidation';
import { UpdateProfileRequest } from '../../../src/types/profile';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { data: profileData, isLoading: profileLoading, error: profileError } = useProfile();
  const updateProfileMutation = useUpdateProfile();
  const [isEditing, setIsEditing] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      email: '',
      name: '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  React.useEffect(() => {
    if (profileData?.user) {
      reset({
        email: profileData.user.email,
        name: profileData.user.name,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  }, [profileData, reset]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          }
        }
      ]
    );
  };

  const onUpdateProfile = async (data: UpdateProfileFormData) => {
    try {
      const updateData: UpdateProfileRequest = {
        email: data.email,
        name: data.name,
      };

      // Only include password fields if new password is provided
      if (data.newPassword && data.currentPassword) {
        updateData.currentPassword = data.currentPassword;
        updateData.newPassword = data.newPassword;
      }

      await updateProfileMutation.mutateAsync(updateData);
      
      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditing(false);
      
      // Reset password fields
      reset({
        ...data,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  const navigateToFacilities = () => {
    router.push('/(main)/(tabs)/');
  };

  const navigateToBookings = () => {
    router.push('/(main)/(tabs)/bookings');
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset form when canceling edit
      if (profileData?.user) {
        reset({
          email: profileData.user.email,
          name: profileData.user.name,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      }
    }
    setIsEditing(!isEditing);
  };

  if (profileLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (profileError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading profile</Text>
        <Button title="Retry" onPress={() => router.replace('/(main)/(tabs)/profile')} />
      </View>
    );
  }

  const currentUser = profileData?.user || user;

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* User Info Section */}
          <View style={styles.userSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            {!isEditing ? (
              <>
                <Text style={styles.userName}>{currentUser?.name || 'User'}</Text>
                <Text style={styles.userEmail}>{currentUser?.email || 'No email'}</Text>
              </>
            ) : (
              <View style={styles.editForm}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Full Name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.name?.message}
                    />
                  )}
                />

                <Controller
                  name="email"
                  control={control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Email"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      error={errors.email?.message}
                    />
                  )}
                />

                <Text style={styles.sectionLabel}>Change Password (Optional)</Text>
                
                <Controller
                  name="currentPassword"
                  control={control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Current Password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      error={errors.currentPassword?.message}
                    />
                  )}
                />

                <Controller
                  name="newPassword"
                  control={control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="New Password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      error={errors.newPassword?.message}
                    />
                  )}
                />

                <Controller
                  name="confirmPassword"
                  control={control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Confirm New Password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      error={errors.confirmPassword?.message}
                    />
                  )}
                />
              </View>
            )}

            <View style={styles.editButtonContainer}>
              {!isEditing ? (
                <TouchableOpacity style={styles.editButton} onPress={handleEditToggle}>
                  <Text style={styles.editButtonText}>Edit Profile</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.editActions}>
                  <Button
                    title="Save Changes"
                    onPress={handleSubmit(onUpdateProfile)}
                    isLoading={updateProfileMutation.isPending}
                  />
                  <Button
                    title="Cancel"
                    variant="secondary"
                    onPress={handleEditToggle}
                    disabled={updateProfileMutation.isPending}
                  />
                </View>
              )}
            </View>
          </View>

          {!isEditing && (
            <>
              {/* Quick Actions */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                
                <TouchableOpacity style={styles.menuItem} onPress={navigateToFacilities}>
                  <Text style={styles.menuIcon}>🏢</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuText}>Browse Facilities</Text>
                    <Text style={styles.menuSubtext}>Find and book facilities</Text>
                  </View>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem} onPress={navigateToBookings}>
                  <Text style={styles.menuIcon}>📋</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuText}>My Bookings</Text>
                    <Text style={styles.menuSubtext}>View booking history</Text>
                  </View>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              </View>

              {/* Account Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Account Information</Text>
                
                <View style={styles.menuItem}>
                  <Text style={styles.menuIcon}>📧</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuText}>Email</Text>
                    <Text style={styles.menuSubtext}>{currentUser?.email || 'Not set'}</Text>
                  </View>
                </View>

                <View style={styles.menuItem}>
                  <Text style={styles.menuIcon}>👤</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuText}>Full Name</Text>
                    <Text style={styles.menuSubtext}>{currentUser?.name || 'Not set'}</Text>
                  </View>
                </View>

                {profileData?.user && (
                  <View style={styles.menuItem}>
                    <Text style={styles.menuIcon}>📅</Text>
                    <View style={styles.menuContent}>
                      <Text style={styles.menuText}>Member Since</Text>
                      <Text style={styles.menuSubtext}>
                        {new Date(profileData.user.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {/* App Info Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>App Information</Text>
                
                <View style={styles.menuItem}>
                  <Text style={styles.menuIcon}>ℹ️</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuText}>Version</Text>
                    <Text style={styles.menuSubtext}>1.0.0</Text>
                  </View>
                </View>
              </View>

              {/* Logout Button */}
              <View style={styles.logoutSection}>
                <Button
                  title="Logout"
                  onPress={handleLogout}
                  variant="secondary"
                />
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  },
  errorText: {
    fontSize: 18,
    color: '#e74c3c',
    marginBottom: 20,
    textAlign: 'center',
  },
  userSection: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  editForm: {
    width: '100%',
    marginTop: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  editButtonContainer: {
    width: '100%',
    marginTop: 16,
  },
  editButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  editActions: {
    gap: 8,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#f8f9fa',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 16,
    width: 32,
    textAlign: 'center',
  },
  menuContent: {
    flex: 1,
  },
  menuText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  menuSubtext: {
    fontSize: 14,
    color: '#666',
  },
  menuArrow: {
    fontSize: 20,
    color: '#ccc',
    fontWeight: '300',
  },
  logoutSection: {
    padding: 20,
    marginTop: 20,
  },
});