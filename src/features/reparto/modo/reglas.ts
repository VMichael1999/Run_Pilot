import type { ModoTrabajo } from '@store/useModoTrabajoStore';

export interface CambioModo {
  destino: ModoTrabajo;
  /** No se cambia con un viaje o un pedido en curso. */
  permitido: boolean;
  /** Por que el boton esta deshabilitado. */
  motivo: string | null;
  /** Conectado: se confirma antes, porque cambia lo que le llega. */
  confirmar: boolean;
}

/**
 * Reglas del cambio entre viajes y reparto:
 * - los modos son excluyentes: siempre se pasa al otro
 * - con un viaje o pedido en curso no se puede cambiar
 * - si esta conectado, se confirma y sigue conectado en el nuevo modo
 */
export function cambioDeModo(p: {
  modo: ModoTrabajo;
  conectado: boolean;
  viajeEnCurso: boolean;
  pedidoEnCurso: boolean;
}): CambioModo {
  const destino: ModoTrabajo = p.modo === 'viajes' ? 'reparto' : 'viajes';
  const motivo = p.viajeEnCurso
    ? 'Termina tu viaje para cambiar de modo.'
    : p.pedidoEnCurso
      ? 'Termina tu pedido para cambiar de modo.'
      : null;
  return { destino, permitido: motivo === null, motivo, confirmar: p.conectado };
}

/** Texto de la hoja de confirmacion cuando esta conectado. */
export function textoConfirmacion(destino: ModoTrabajo): string {
  return destino === 'reparto'
    ? 'Te desconectarás de viajes y te conectarás a pedidos'
    : 'Te desconectarás de pedidos y te conectarás a viajes';
}
