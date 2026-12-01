import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RepartoStackParamList } from '@navigation/types';
import { Palette } from '@theme/colors';
import { Weight } from '@theme/fonts';
import { Spacing } from '@theme/spacing';
import { mockReparto } from '../data/mockReparto';
import { CARGA_MINIMA_MS, esperarCarga } from './precarga';

type Nav = NativeStackNavigationProp<RepartoStackParamList, 'CargaReparto'>;

const LOGO = 112;
const LINE_W = 150;

/**
 * Carga al pasar a reparto: el logo queda fijo y la linea lima se llena una vez
 * mientras se prepara el modo; despues el inicio entra con un fundido.
 */
export function CargaRepartoScreen() {
  const navigation = useNavigation<Nav>();
  const reducedMotion = useReducedMotion();
  const progreso = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (!reducedMotion) {
      progreso.value = withTiming(1, { duration: CARGA_MINIMA_MS, easing: Easing.linear });
    }
    let vivo = true;
    void esperarCarga().then(() => {
      if (vivo) navigation.replace('RepartoHome');
    });
    return () => { vivo = false; };
  }, [navigation, progreso, reducedMotion]);

  const fillStyle = useAnimatedStyle(() => ({ width: progreso.value * LINE_W }));

  return (
    <View style={styles.container}>
      <Image
        source={require('../../../../assets/icon.png')}
        style={styles.logo}
        accessibilityIgnoresInvertColors
        accessibilityRole="image"
        accessibilityLabel="Run Pilot"
      />
      <Text style={styles.word}>Repartidor</Text>
      <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel="Cargando el modo repartidor">
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <Text style={styles.small}>Buscando pedidos cerca de {mockReparto.zona}…</Text>
    </View>
  );
}

// Medidas del HTML (.trans)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.modeLoading,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  logo: { width: LOGO, height: LOGO, borderRadius: 26 },
  word: { fontWeight: Weight.semibold, fontSize: 30, lineHeight: 36, letterSpacing: -0.3, color: Palette.lime },
  track: {
    width: LINE_W,
    height: 4,
    borderRadius: 4,
    backgroundColor: Palette.splashTrack,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4, backgroundColor: Palette.lime },
  small: { fontSize: 12.5, lineHeight: 17, color: Palette.splashText, maxWidth: 220, textAlign: 'center' },
});
