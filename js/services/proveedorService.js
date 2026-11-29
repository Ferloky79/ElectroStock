import {
    actualizarProveedor,
    insertarProveedor,
    listarProveedores
} from '../repositories/proveedorRepository.js';
import { correoValido, limpiarTexto, textoRequerido } from '../utils/validaciones.js';

export async function obtenerProveedores({ soloActivos = false } = {}) {
    const { data, error } = await listarProveedores();
    if (error) throw error;
    return soloActivos ? data.filter((proveedor) => proveedor.activo) : data;
}

export async function guardarProveedor({ idProveedor, nombre, telefono, correo, direccion }) {
    if (!textoRequerido(nombre) || (correo && !correoValido(correo))) throw new Error('VALIDACION');
    const datos = {
        nombre: limpiarTexto(nombre),
        telefono: limpiarTexto(telefono) || null,
        correo: limpiarTexto(correo).toLowerCase() || null,
        direccion: limpiarTexto(direccion) || null
    };
    const resultado = idProveedor
        ? await actualizarProveedor(Number(idProveedor), datos)
        : await insertarProveedor({ ...datos, activo: true });
    if (resultado.error) throw resultado.error;
    return resultado.data;
}

export async function cambiarEstadoProveedor(idProveedor, activo) {
    const { data, error } = await actualizarProveedor(Number(idProveedor), { activo });
    if (error) throw error;
    return data;
}
