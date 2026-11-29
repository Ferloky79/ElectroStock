import { supabase } from '../config/supabase.js';
import { obtenerPerfil } from '../repositories/usuarioRepository.js';

async function validarPerfil(user) {
    if (!user) return null;
    const { data: perfil, error } = await obtenerPerfil(user.id);
    if (error || !perfil || !perfil.activo) {
        await supabase.auth.signOut();
        return null;
    }
    return perfil;
}

export async function iniciarSesion(correo, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: correo,
        password
    });
    if (error) throw error;

    const perfil = await validarPerfil(data.user);
    if (!perfil) {
        const errorPerfil = new Error('Perfil inexistente o inactivo.');
        errorPerfil.code = 'PERFIL_INVALIDO';
        throw errorPerfil;
    }
    return perfil;
}

export async function restaurarSesion() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return validarPerfil(data.user);
}

export async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

export function observarAutenticacion(callback) {
    const { data } = supabase.auth.onAuthStateChange((evento) => callback(evento));
    return () => data.subscription.unsubscribe();
}
