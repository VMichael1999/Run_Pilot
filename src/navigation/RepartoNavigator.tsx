import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RepartoStackParamList } from './types';
import { CargaRepartoScreen } from '@features/reparto/carga/CargaRepartoScreen';
import { RepartoHomeScreen } from '@features/reparto/home/RepartoHomeScreen';

const Stack = createNativeStackNavigator<RepartoStackParamList>();

/** Reemplaza a ConductorNavigator mientras dura el modo repartidor. */
export function RepartoNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CargaReparto" component={CargaRepartoScreen} />
      {/* El inicio entra con un fundido al terminar la carga */}
      <Stack.Screen name="RepartoHome" component={RepartoHomeScreen} options={{ animation: 'fade' }} />
    </Stack.Navigator>
  );
}
