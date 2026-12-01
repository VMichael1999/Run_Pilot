import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/** viajes: recibe pasajeros. reparto: recibe pedidos. Son excluyentes. */
export type ModoTrabajo = 'viajes' | 'reparto';

interface ModoTrabajoState {
  modo: ModoTrabajo;
  hasHydrated: boolean;
  cargar: () => Promise<void>;
  setModo: (modo: ModoTrabajo) => void;
}

const MODO_KEY = 'runpilot.modoTrabajo';

function parse(value: string | null): ModoTrabajo {
  return value === 'reparto' ? 'reparto' : 'viajes';
}

function readModoFromWeb(): ModoTrabajo {
  if (typeof globalThis.localStorage === 'undefined') return 'viajes';
  return parse(globalThis.localStorage.getItem(MODO_KEY));
}

async function persistModo(modo: ModoTrabajo) {
  if (Platform.OS === 'web') {
    if (typeof globalThis.localStorage === 'undefined') return;
    globalThis.localStorage.setItem(MODO_KEY, modo);
    return;
  }
  await SecureStore.setItemAsync(MODO_KEY, modo);
}

/** Ultimo modo elegido: al abrir la app vuelve el mismo. */
export const useModoTrabajoStore = create<ModoTrabajoState>((set) => ({
  modo: Platform.OS === 'web' ? readModoFromWeb() : 'viajes',
  hasHydrated: Platform.OS === 'web',
  cargar: async () => {
    if (Platform.OS === 'web') {
      set({ modo: readModoFromWeb(), hasHydrated: true });
      return;
    }
    try {
      const value = await SecureStore.getItemAsync(MODO_KEY);
      set({ modo: parse(value), hasHydrated: true });
    } catch {
      set({ hasHydrated: true });
    }
  },
  setModo: (modo) => {
    set({ modo });
    void persistModo(modo);
  },
}));
