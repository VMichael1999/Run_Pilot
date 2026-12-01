import * as SecureStore from 'expo-secure-store';
import { useModoTrabajoStore } from '../useModoTrabajoStore';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(() => Promise.resolve()),
}));

const mocked = SecureStore as jest.Mocked<typeof SecureStore>;

beforeEach(() => {
  jest.clearAllMocks();
  useModoTrabajoStore.setState({ modo: 'viajes', hasHydrated: false });
});

describe('useModoTrabajoStore', () => {
  it('sin modo guardado empieza en viajes', async () => {
    mocked.getItemAsync.mockResolvedValueOnce(null);
    await useModoTrabajoStore.getState().cargar();
    expect(useModoTrabajoStore.getState()).toMatchObject({ modo: 'viajes', hasHydrated: true });
  });

  it('al abrir la app vuelve el ultimo modo', async () => {
    mocked.getItemAsync.mockResolvedValueOnce('reparto');
    await useModoTrabajoStore.getState().cargar();
    expect(useModoTrabajoStore.getState().modo).toBe('reparto');
  });

  it('un valor desconocido vuelve a viajes', async () => {
    mocked.getItemAsync.mockResolvedValueOnce('market');
    await useModoTrabajoStore.getState().cargar();
    expect(useModoTrabajoStore.getState().modo).toBe('viajes');
  });

  it('si falla la lectura igual termina de hidratar', async () => {
    mocked.getItemAsync.mockRejectedValueOnce(new Error('keystore'));
    await useModoTrabajoStore.getState().cargar();
    expect(useModoTrabajoStore.getState()).toMatchObject({ modo: 'viajes', hasHydrated: true });
  });

  it('cambiar de modo lo guarda', () => {
    useModoTrabajoStore.getState().setModo('reparto');
    expect(useModoTrabajoStore.getState().modo).toBe('reparto');
    expect(mocked.setItemAsync).toHaveBeenCalledWith('runpilot.modoTrabajo', 'reparto');
  });
});
