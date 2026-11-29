import { MENSAJES } from './mensajes.js';

export function mensajeParaError(error, contexto = '') {
    const codigo = String(error?.code ?? '').toLowerCase();
    const detalle = String(error?.message ?? error?.context ?? '').toLowerCase();

    if (codigo === '23505' && contexto === 'producto') return MENSAJES.MSG_06;
    if (codigo === '23505') return 'Ya existe un registro con estos datos.';
    if (codigo === '42501' || detalle.includes('permission') || detalle.includes('permis')) return MENSAJES.MSG_14;
    if (detalle.includes('insuficiente') || detalle.includes('insufficient')) return MENSAJES.MSG_09;
    if (detalle.includes('stock') && detalle.includes('desactiv')) return 'No se puede desactivar un producto con existencias.';
    if (detalle.includes('producto') && detalle.includes('activ')) return 'La operacion incluye un producto inactivo.';
    if (detalle.includes('categoria') && detalle.includes('producto')) return 'No se puede desactivar una categoria relacionada con productos activos.';
    if (detalle.includes('proveedor') && detalle.includes('producto')) return 'No se puede desactivar un proveedor relacionado con productos activos.';
    return MENSAJES.MSG_13;
}
