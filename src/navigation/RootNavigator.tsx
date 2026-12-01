import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { useAuthStore } from '@store/useAuthStore';
import { useModoTrabajoStore } from '@store/useModoTrabajoStore';
import { AuthNavigator } from './AuthNavigator';
import { ConductorNavigator } from './ConductorNavigator';
import { RepartoNavigator } from './RepartoNavigator';
import { SplashScreen } from '@features/auth/SplashScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const modo = useModoTrabajoStore((state) => state.modo);

  // Al abrir la app vuelve el ultimo modo (se lee mientras se inicia sesion)
  useEffect(() => {
    void useModoTrabajoStore.getState().cargar();
  }, []);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Auth" component={AuthNavigator} />
        </>
      ) : modo === 'reparto' ? (
        <Stack.Screen name="RepartoApp" component={RepartoNavigator} options={{ animation: 'fade' }} />
      ) : (
        <Stack.Screen name="ConductorApp" component={ConductorNavigator} options={{ animation: 'fade' }} />
      )}
    </Stack.Navigator>
  );
}
