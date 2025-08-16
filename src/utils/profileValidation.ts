import { z } from 'zod';

export const updateProfileSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.string().optional(),
}).refine((data) => {
  // If newPassword is provided, currentPassword must also be provided
  if (data.newPassword && !data.currentPassword) {
    return false;
  }
  // If newPassword is provided, confirmPassword must match
  if (data.newPassword && data.newPassword !== data.confirmPassword) {
    return false;
  }
  // If currentPassword is provided, newPassword must also be provided
  if (data.currentPassword && !data.newPassword) {
    return false;
  }
  return true;
}, {
  message: "Password fields must be properly filled",
  path: ["newPassword"], // This will show the error on the newPassword field
}).refine((data) => {
  // Specific validation for password confirmation
  if (data.newPassword && data.newPassword !== data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
}).refine((data) => {
  // Validate new password length if provided
  if (data.newPassword && data.newPassword.length < 6) {
    return false;
  }
  return true;
}, {
  message: "New password must be at least 6 characters",
  path: ["newPassword"],
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;