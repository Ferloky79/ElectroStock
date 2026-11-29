import { supabase } from '../config/supabase.js';

export async function listarProveedores() {
    return supabase.from('proveedores').select('*').order('nombre');
}

export async function insertarProveedor(proveedor) {
    return supabase.from('proveedores').insert(proveedor).select().single();
}

export async function actualizarProveedor(idProveedor, cambios) {
    return supabase.from('proveedores').update(cambios).eq('id_proveedor', idProveedor).select().single();
}
