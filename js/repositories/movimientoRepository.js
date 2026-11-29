import { supabase } from '../config/supabase.js';

const CAMPOS_MOVIMIENTO = `
    id_movimiento,
    id_usuario,
    fecha,
    tipo,
    observacion,
    detalles:detalle_movimiento(
        id_detalle,
        id_producto,
        cantidad,
        producto:productos(codigo,nombre)
    )
`;

export async function listarMovimientos() {
    return supabase.from('movimientos').select(CAMPOS_MOVIMIENTO).order('fecha', { ascending: false });
}

export async function registrarMovimiento(tipo, detalles, observacion) {
    const funcion = tipo === 'ENTRADA' ? 'registrar_entrada' : 'registrar_salida';
    return supabase.rpc(funcion, {
        p_detalles: detalles,
        p_observacion: observacion || null
    });
}

export async function obtenerNombreResponsable(idUsuario) {
    return supabase.rpc('nombre_responsable', { p_id: idUsuario });
}
