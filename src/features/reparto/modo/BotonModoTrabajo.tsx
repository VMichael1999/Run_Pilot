import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@shared/components/ui';
import { useAppTheme } from '@theme/useAppTheme';
import { Palette } from '@theme/colors';
import { Weight, Type } from '@theme/fonts';
import { BorderRadius, Spacing } from '@theme/spacing';
import { useConductorStore } from '@store/useConductorStore';
import { useModoTrabajoStore } from '@store/useModoTrabajoStore';
import { hayViajeEnCurso } from '@features/conductor/burbuja/reglas';
import { cambioDeModo, textoConfirmacion } from './reglas';

interface Props {
  /** Aun no hay pedidos en curso: llega con el flujo del pedido. */
  pedidoEnCurso?: boolean;
  /** Se llama justo antes de cambiar (p. ej. para cerrar el menu). */
  onCambio?: () => void;
}

/**
 * Boton al fondo del menu para pasar a reparto ("Modo repartidor", lima) o volver
 * a viajes ("Volver a viajes", superficie con borde). Con un viaje o pedido en
 * curso se deshabilita y dice por que; conectado, confirma antes de cambiar.
 */
export function BotonModoTrabajo({ pedidoEnCurso = false, onCambio }: Props) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const modo = useModoTrabajoStore((s) => s.modo);
  const setModo = useModoTrabajoStore((s) => s.setModo);
  const conectado = useConductorStore((s) => s.isOnline);
  const viajeEnCurso = useConductorStore((s) => hayViajeEnCurso(s.solicitudActual, s.estadoViaje));
  const [confirmando, setConfirmando] = useState(false);

  const cambio = cambioDeModo({ modo, conectado, viajeEnCurso, pedidoEnCurso });
  const aReparto = cambio.destino === 'reparto';

  // Conectado se conserva: el estado vive en el store del conductor y no se toca
  const cambiar = () => {
    setConfirmando(false);
    onCambio?.();
    setModo(cambio.destino);
  };

  const fg = aReparto ? Palette.ink : theme.text;

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={aReparto ? 'Cambiar a modo repartidor' : 'Volver a modo viajes'}
        accessibilityHint={cambio.motivo ?? undefined}
        accessibilityState={{ disabled: !cambio.permitido }}
        disabled={!cambio.permitido}
        onPress={() => (cambio.confirmar ? setConfirmando(true) : cambiar())}
        style={({ pressed }) => [
          styles.btn,
          aReparto
            ? { backgroundColor: Palette.lime }
            : { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.divider },
          !cambio.permitido && styles.off,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name={aReparto ? 'bag-outline' : 'car-outline'} size={20} color={fg} />
        <Text style={[styles.label, { color: fg }]}>{aReparto ? 'Modo repartidor' : 'Volver a viajes'}</Text>
        <Ionicons name="chevron-forward" size={20} color={fg} />
      </Pressable>
      {cambio.motivo && <Text style={[Type.detail, styles.motivo, { color: theme.textMuted }]}>{cambio.motivo}</Text>}

      <Modal visible={confirmando} transparent animationType="fade" onRequestClose={() => setConfirmando(false)}>
        <Pressable style={[styles.backdrop, { backgroundColor: theme.scrim }]} onPress={() => setConfirmando(false)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: theme.surface, paddingBottom: insets.bottom + Spacing.xl }]}
            accessibilityViewIsModal
          >
            <Text accessibilityRole="header" style={[Type.title, { color: theme.text }]}>
              {aReparto ? 'Cambiar a modo repartidor' : 'Volver a viajes'}
            </Text>
            <Text style={[Type.body, { color: theme.textMuted }]}>{textoConfirmacion(cambio.destino)}</Text>
            <AppButton label={aReparto ? 'Cambiar a reparto' : 'Volver a viajes'} onPress={cambiar} />
            <AppButton label="Cancelar" variant="ghost" size="md" onPress={() => setConfirmando(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.xs + 2 },
  // Medidas del HTML: 52 de alto, radio 14, 14 de lado, 12 entre icono y texto
  btn: {
    height: 52,
    borderRadius: BorderRadius.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: 14,
  },
  label: { flex: 1, fontWeight: Weight.bold, fontSize: 15.5, lineHeight: 20 },
  off: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  motivo: { paddingHorizontal: Spacing.xs + 2 },
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: BorderRadius.sheet,
    borderTopRightRadius: BorderRadius.sheet,
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.lg + 2,
    gap: 14,
  },
});
