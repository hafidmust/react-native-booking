export interface ProfileUser {
  id: number;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileResponse {
  message: string;
  user: ProfileUser;
}

export interface UpdateProfileRequest {
  email?: string;
  name?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface UpdateProfileFormData {
  email: string;
  name: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}