import {
    actualizarProducto,
    insertarProducto,
    listarProductos
} from '../repositories/productoRepository.js';
import {
    enteroNoNegativo,
    limpiarTexto,
    normalizarCodigo,
    textoRequerido
} from '../utils/validaciones.js';

export async function obtenerProductos({ soloActivos = false } = {}) {
    const { data, error } = await listarProductos();
    if (error) throw error;
    return soloActivos ? data.filter((producto) => producto.activo) : data;
}

export async function guardarProducto(datosFormulario) {
    const { idProducto, idCategoria, idProveedor, codigo, nombre, marca, modelo, stockMinimo } = datosFormulario;
    const valido = textoRequerido(codigo)
        && textoRequerido(nombre)
        && textoRequerido(marca)
        && textoRequerido(modelo)
        && Number.isInteger(Number(idCategoria))
        && Number.isInteger(Number(idProveedor))
        && enteroNoNegativo(stockMinimo);
    if (!valido) throw new Error('VALIDACION');

    // Stock se omite intencionalmente: solo las funciones RPC pueden modificarlo.
    const producto = {
        id_categoria: Number(idCategoria),
        id_proveedor: Number(idProveedor),
        codigo: normalizarCodigo(codigo),
        nombre: limpiarTexto(nombre),
        marca: limpiarTexto(marca),
        modelo: limpiarTexto(modelo),
        stock_minimo: Number(stockMinimo)
    };
    const resultado = idProducto
        ? await actualizarProducto(Number(idProducto), producto)
        : await insertarProducto({ ...producto, activo: true });
    if (resultado.error) throw resultado.error;
    return resultado.data;
}

export async function cambiarEstadoProducto(idProducto, activo) {
    const { data, error } = await actualizarProducto(Number(idProducto), { activo });
    if (error) throw error;
    return data;
}
