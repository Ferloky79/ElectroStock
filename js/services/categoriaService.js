import {
    actualizarCategoria,
    insertarCategoria,
    listarCategorias
} from '../repositories/categoriaRepository.js';
import { limpiarTexto, textoRequerido } from '../utils/validaciones.js';

export async function obtenerCategorias({ soloActivas = false } = {}) {
    const { data, error } = await listarCategorias();
    if (error) throw error;
    return soloActivas ? data.filter((categoria) => categoria.activo) : data;
}

export async function guardarCategoria({ idCategoria, nombre, descripcion }) {
    if (!textoRequerido(nombre)) throw new Error('VALIDACION');
    const datos = {
        nombre: limpiarTexto(nombre),
        descripcion: limpiarTexto(descripcion) || null
    };
    const resultado = idCategoria
        ? await actualizarCategoria(Number(idCategoria), datos)
        : await insertarCategoria({ ...datos, activo: true });
    if (resultado.error) throw resultado.error;
    return resultado.data;
}

export async function cambiarEstadoCategoria(idCategoria, activo) {
    const { data, error } = await actualizarCategoria(Number(idCategoria), { activo });
    if (error) throw error;
    return data;
}
