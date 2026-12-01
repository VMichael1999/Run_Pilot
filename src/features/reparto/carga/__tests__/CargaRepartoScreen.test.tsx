import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { CargaRepartoScreen } from '../CargaRepartoScreen';
import { esperarCarga } from '../precarga';

const mockReplace = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ replace: mockReplace }),
}));

beforeEach(() => {
  jest.useFakeTimers();
  mockReplace.mockClear();
});
afterEach(() => jest.useRealTimers());

describe('reparto · carga del modo', () => {
  it('muestra "Repartidor" y la zona donde busca pedidos', () => {
    render(<CargaRepartoScreen />);
    expect(screen.getByText('Repartidor')).toBeTruthy();
    expect(screen.getByText('Buscando pedidos cerca de Lince…')).toBeTruthy();
  });

  it('dura al menos 600 ms y luego abre el inicio', async () => {
    render(<CargaRepartoScreen />);
    await act(async () => { jest.advanceTimersByTime(599); });
    expect(mockReplace).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(mockReplace).toHaveBeenCalledWith('RepartoHome');
  });

  it('si la precarga tarda mas, espera a que termine', async () => {
    let terminar: () => void = () => {};
    const precarga = () => new Promise<void>((r) => { terminar = r; });
    const listo = jest.fn();
    void esperarCarga(precarga, 600).then(listo);

    await act(async () => { jest.advanceTimersByTime(2000); });
    expect(listo).not.toHaveBeenCalled();
    await act(async () => { terminar(); });
    expect(listo).toHaveBeenCalled();
  });
});
