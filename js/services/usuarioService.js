import { invocarGestionUsuarios, listarUsuarios } from '../repositories/usuarioRepository.js';
import { ROLES } from '../utils/constantes.js';
import { correoValido, limpiarTexto, textoRequerido } from '../utils/validaciones.js';

export async function obtenerUsuarios() {
    const { data, error } = await listarUsuarios();
    if (error) throw error;
    return data;
}

export async function guardarUsuario({ idUsuario, nombre, correo, rol, password }) {
    const rolValido = Object.values(ROLES).includes(rol);
    const passwordValido = idUsuario || (typeof password === 'string' && password.length >= 10);
    if (!textoRequerido(nombre) || !correoValido(correo) || !rolValido || !passwordValido) {
        throw new Error('VALIDACION');
    }
    const cuerpo = {
        accion: idUsuario ? 'editar' : 'crear',
        nombre: limpiarTexto(nombre),
        correo: limpiarTexto(correo).toLowerCase(),
        rol
    };
    if (idUsuario) cuerpo.id_usuario = idUsuario;
    else cuerpo.password = password;

    const { data, error } = await invocarGestionUsuarios(cuerpo);
    if (error) throw error;
    return data;
}

export async function cambiarEstadoUsuario(idUsuario, activo) {
    const { data, error } = await invocarGestionUsuarios({
        accion: activo ? 'activar' : 'desactivar',
        id_usuario: idUsuario
    });
    if (error) throw error;
    return data;
}
