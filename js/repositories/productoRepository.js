import { supabase } from '../config/supabase.js';

const CAMPOS_PRODUCTO = `
    id_producto,
    id_categoria,
    id_proveedor,
    codigo,
    nombre,
    marca,
    modelo,
    stock,
    stock_minimo,
    activo,
    categoria:categorias(id_categoria,nombre),
    proveedor:proveedores(id_proveedor,nombre)
`;

export async function listarProductos() {
    return supabase.from('productos').select(CAMPOS_PRODUCTO).order('nombre');
}

export async function insertarProducto(producto) {
    return supabase.from('productos').insert(producto).select(CAMPOS_PRODUCTO).single();
}

export async function actualizarProducto(idProducto, cambios) {
    return supabase.from('productos').update(cambios).eq('id_producto', idProducto).select(CAMPOS_PRODUCTO).single();
}
