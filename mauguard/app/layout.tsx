import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AuthProvider } from '../lib/AuthContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Figtree-Regular': require('../assets/font/Figtree-Regular.ttf'),
    'Figtree-Medium': require('../assets/font/Figtree-Medium.ttf'),
    'Figtree-SemiBold': require('../assets/font/Figtree-SemiBold.ttf'),
    'Figtree-Bold': require('../assets/font/Figtree-Bold.ttf'),
    'Figtree-ExtraBold': require('../assets/font/Figtree-ExtraBold.ttf'),
    'Figtree-Black': require('../assets/font/Figtree-Black.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  return (
    <AuthProvider>
      {!fontsLoaded ? null : (
        <Stack
          screenOptions={{
            gestureEnabled: true,
            gestureDirection: 'horizontal',
            contentStyle: { backgroundColor: "#FFFFFF" }
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen 
            name="(auth)" 
            options={{ 
              headerShown: false,
              presentation: 'card',
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(main)" options={{ headerShown: false }} />
        </Stack>
      )}
    </AuthProvider>
  );
}
