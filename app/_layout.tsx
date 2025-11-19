import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { AvailabilityProvider } from '@/contexts/AvailabilityContext';
import { MenuProvider } from '@/contexts/MenuContext';
import { OrderProvider } from '@/contexts/OrderContext';
import LoginScreen from '@/components/LoginScreen';

function AppContent() {
  const { isAuthenticated } = useAuth();
  useFrameworkReady();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <AvailabilityProvider>
      <MenuProvider>
        <OrderProvider>
          <CartProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="+not-found" />
            </Stack>
            <StatusBar style="auto" />
          </CartProvider>
        </OrderProvider>
      </MenuProvider>
    </AvailabilityProvider>
  );
}

export default function RootLayout() {
  useFrameworkReady();
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}