import { supabase } from '../config/supabase.js';

export async function obtenerPerfil(idUsuario) {
    return supabase
        .from('usuarios')
        .select('id_usuario,nombre,correo,rol,activo')
        .eq('id_usuario', idUsuario)
        .maybeSingle();
}

export async function listarUsuarios() {
    return supabase.from('usuarios').select('id_usuario,nombre,correo,rol,activo').order('nombre');
}

export async function invocarGestionUsuarios(datos) {
    return supabase.functions.invoke('gestionar-usuarios', { body: datos });
}
