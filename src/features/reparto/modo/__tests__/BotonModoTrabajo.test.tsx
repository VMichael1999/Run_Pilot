import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { BotonModoTrabajo } from '../BotonModoTrabajo';
import { useModoTrabajoStore } from '@store/useModoTrabajoStore';
import { useConductorStore } from '@store/useConductorStore';
import { mockSolicitudes } from '@features/conductor/data/mockSolicitudes';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}));

const boton = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  useModoTrabajoStore.setState({ modo: 'viajes', hasHydrated: true });
  useConductorStore.setState({ isOnline: false, solicitudActual: null, estadoViaje: null });
});

describe('BotonModoTrabajo', () => {
  it('desconectado pasa a reparto sin preguntar y avisa antes de cambiar', () => {
    const onCambio = jest.fn();
    render(<BotonModoTrabajo onCambio={onCambio} />);
    expect(screen.getByText('Modo repartidor')).toBeTruthy();
    fireEvent.press(boton('Cambiar a modo repartidor'));
    expect(onCambio).toHaveBeenCalled();
    expect(useModoTrabajoStore.getState().modo).toBe('reparto');
  });

  it('conectado confirma y sigue conectado en reparto', () => {
    useConductorStore.setState({ isOnline: true });
    render(<BotonModoTrabajo />);
    fireEvent.press(boton('Cambiar a modo repartidor'));
    expect(useModoTrabajoStore.getState().modo).toBe('viajes');
    expect(screen.getByText('Te desconectarás de viajes y te conectarás a pedidos')).toBeTruthy();

    fireEvent.press(boton('Cambiar a reparto'));
    expect(useModoTrabajoStore.getState().modo).toBe('reparto');
    expect(useConductorStore.getState().isOnline).toBe(true);
  });

  it('cancelar la confirmacion no cambia nada', () => {
    useConductorStore.setState({ isOnline: true });
    render(<BotonModoTrabajo />);
    fireEvent.press(boton('Cambiar a modo repartidor'));
    fireEvent.press(boton('Cancelar'));
    expect(useModoTrabajoStore.getState().modo).toBe('viajes');
  });

  it('con un viaje en curso se deshabilita y dice por que', () => {
    useConductorStore.setState({ isOnline: true, solicitudActual: mockSolicitudes[0], estadoViaje: 'en_camino' });
    render(<BotonModoTrabajo />);
    expect(boton('Cambiar a modo repartidor').props.accessibilityState).toMatchObject({ disabled: true });
    expect(screen.getByText('Termina tu viaje para cambiar de modo.')).toBeTruthy();
    fireEvent.press(boton('Cambiar a modo repartidor'));
    expect(useModoTrabajoStore.getState().modo).toBe('viajes');
  });

  it('en reparto dice "Volver a viajes" y vuelve', () => {
    useModoTrabajoStore.setState({ modo: 'reparto' });
    render(<BotonModoTrabajo />);
    fireEvent.press(boton('Volver a modo viajes'));
    expect(useModoTrabajoStore.getState().modo).toBe('viajes');
  });

  it('en reparto con un pedido en curso no deja volver', () => {
    useModoTrabajoStore.setState({ modo: 'reparto' });
    render(<BotonModoTrabajo pedidoEnCurso />);
    expect(screen.getByText('Termina tu pedido para cambiar de modo.')).toBeTruthy();
    fireEvent.press(boton('Volver a modo viajes'));
    expect(useModoTrabajoStore.getState().modo).toBe('reparto');
  });
});
