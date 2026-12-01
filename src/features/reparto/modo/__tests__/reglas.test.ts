import { cambioDeModo, textoConfirmacion } from '../reglas';

const base = { conectado: false, viajeEnCurso: false, pedidoEnCurso: false };

describe('reparto · reglas del cambio de modo', () => {
  it('los modos son excluyentes: siempre pasa al otro', () => {
    expect(cambioDeModo({ ...base, modo: 'viajes' }).destino).toBe('reparto');
    expect(cambioDeModo({ ...base, modo: 'reparto' }).destino).toBe('viajes');
  });

  it('desconectado cambia sin confirmar', () => {
    expect(cambioDeModo({ ...base, modo: 'viajes' })).toEqual({
      destino: 'reparto', permitido: true, motivo: null, confirmar: false,
    });
  });

  it('conectado pide confirmacion', () => {
    expect(cambioDeModo({ ...base, modo: 'viajes', conectado: true }).confirmar).toBe(true);
  });

  it('con un viaje en curso no se puede y dice por que', () => {
    expect(cambioDeModo({ ...base, modo: 'viajes', conectado: true, viajeEnCurso: true })).toMatchObject({
      permitido: false,
      motivo: 'Termina tu viaje para cambiar de modo.',
    });
  });

  it('con un pedido en curso no se puede y dice por que', () => {
    expect(cambioDeModo({ ...base, modo: 'reparto', pedidoEnCurso: true })).toMatchObject({
      permitido: false,
      motivo: 'Termina tu pedido para cambiar de modo.',
    });
  });

  it('texto de la hoja segun el modo al que pasa', () => {
    expect(textoConfirmacion('reparto')).toBe('Te desconectarás de viajes y te conectarás a pedidos');
    expect(textoConfirmacion('viajes')).toBe('Te desconectarás de pedidos y te conectarás a viajes');
  });
});
