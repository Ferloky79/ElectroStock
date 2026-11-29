import { supabase } from '../config/supabase.js';

export async function listarCategorias() {
    return supabase.from('categorias').select('*').order('nombre');
}

export async function insertarCategoria(categoria) {
    return supabase.from('categorias').insert(categoria).select().single();
}

export async function actualizarCategoria(idCategoria, cambios) {
    return supabase.from('categorias').update(cambios).eq('id_categoria', idCategoria).select().single();
}
