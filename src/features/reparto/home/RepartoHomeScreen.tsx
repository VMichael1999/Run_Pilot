import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@theme/useAppTheme';
import { Type } from '@theme/fonts';
import { Spacing } from '@theme/spacing';
import { BotonModoTrabajo } from '../modo/BotonModoTrabajo';

/**
 * Provisional: el inicio conectado (rep-03) y el menu de reparto (rep-10) llegan en
 * los siguientes pasos. Por ahora solo permite volver a viajes.
 */
export function RepartoHomeScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.xl },
      ]}
    >
      <View style={styles.body}>
        <Text style={[Type.title, { color: theme.text }]}>Modo repartidor</Text>
        <Text style={[Type.body, { color: theme.textMuted }]}>El inicio de reparto llega en el siguiente paso.</Text>
      </View>
      <BotonModoTrabajo />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: Spacing.lg, justifyContent: 'space-between' },
  body: { gap: Spacing.sm },
});
