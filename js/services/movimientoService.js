import {
    listarMovimientos,
    obtenerNombreResponsable,
    registrarMovimiento
} from '../repositories/movimientoRepository.js';
import { TIPOS_MOVIMIENTO } from '../utils/constantes.js';
import { enteroPositivo, limpiarTexto } from '../utils/validaciones.js';

export async function obtenerMovimientos() {
    const { data, error } = await listarMovimientos();
    if (error) throw error;

    const responsables = new Map();
    const ids = [...new Set(data.map((movimiento) => movimiento.id_usuario))];
    await Promise.all(ids.map(async (idUsuario) => {
        const resultado = await obtenerNombreResponsable(idUsuario);
        responsables.set(idUsuario, resultado.error ? 'Usuario' : (resultado.data || 'Usuario'));
    }));

    return data.map((movimiento) => ({
        ...movimiento,
        responsable: responsables.get(movimiento.id_usuario) ?? 'Usuario',
        cantidad_total: (movimiento.detalles ?? []).reduce((total, detalle) => total + detalle.cantidad, 0)
    }));
}

export async function confirmarMovimiento(tipo, detalles, observacion = '') {
    if (!Object.values(TIPOS_MOVIMIENTO).includes(tipo) || !Array.isArray(detalles) || detalles.length === 0) {
        throw new Error('VALIDACION');
    }
    const productosUnicos = new Set();
    const detallesLimpios = detalles.map((detalle) => {
        const idProducto = Number(detalle.id_producto);
        if (!Number.isInteger(idProducto) || !enteroPositivo(detalle.cantidad) || productosUnicos.has(idProducto)) {
            throw new Error('VALIDACION');
        }
        productosUnicos.add(idProducto);
        return { id_producto: idProducto, cantidad: Number(detalle.cantidad) };
    });

    const { data, error } = await registrarMovimiento(tipo, detallesLimpios, limpiarTexto(observacion));
    if (error) throw error;
    return data;
}
