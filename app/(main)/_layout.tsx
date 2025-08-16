import { Stack } from 'expo-router';

export default function MainLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="detail/[id]" options={{ title: 'Details' }} />
      <Stack.Screen name="booking/[id]" options={{ title: 'Book Now' }} />
    </Stack>
  );
}