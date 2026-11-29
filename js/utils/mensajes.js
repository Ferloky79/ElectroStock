export const MENSAJES = Object.freeze({
    MSG_01: 'Sesión iniciada correctamente.',
    MSG_02: 'Correo o contraseña incorrectos.',
    MSG_03: 'Registro realizado correctamente.',
    MSG_04: 'Información actualizada correctamente.',
    MSG_05: 'Complete los campos obligatorios.',
    MSG_06: 'El código del producto ya se encuentra registrado.',
    MSG_07: 'Entrada registrada correctamente.',
    MSG_08: 'Salida registrada correctamente.',
    MSG_09: 'Stock insuficiente para realizar la operación.',
    MSG_10: 'El producto ha alcanzado su stock mínimo.',
    MSG_11: '¿Está seguro de que desea desactivar este registro?',
    MSG_12: 'No se encontraron resultados.',
    MSG_13: 'No se pudo completar la operación. Intente nuevamente.',
    MSG_14: 'No dispone de permisos para realizar esta operación.',
    MSG_15: 'La sesión ha finalizado.'
});

const ICONOS = {
    exito: '✓',
    error: '!',
    advertencia: '!',
    informacion: 'i'
};

export function mostrarMensaje(texto, tipo = 'informacion', duracion = 4200) {
    const contenedor = document.querySelector('#mensajes');
    if (!contenedor) return;

    const mensaje = document.createElement('div');
    mensaje.className = `mensaje mensaje--${tipo}`;
    mensaje.setAttribute('role', tipo === 'error' ? 'alert' : 'status');

    const icono = document.createElement('span');
    icono.className = 'mensaje__icono';
    icono.setAttribute('aria-hidden', 'true');
    icono.textContent = ICONOS[tipo] ?? ICONOS.informacion;

    const contenido = document.createElement('span');
    contenido.textContent = texto;

    const cerrar = document.createElement('button');
    cerrar.className = 'mensaje__cerrar';
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar mensaje');
    cerrar.textContent = '×';
    cerrar.addEventListener('click', () => mensaje.remove());

    mensaje.append(icono, contenido, cerrar);
    contenedor.append(mensaje);
    window.setTimeout(() => mensaje.remove(), duracion);
}

export function confirmar({ titulo = 'Confirmar operacion', mensaje, textoConfirmar = 'Confirmar', peligro = false }) {
    return new Promise((resolve) => {
        const raiz = document.querySelector('#modal-root');
        const fondo = document.createElement('div');
        fondo.className = 'modal-fondo';
        fondo.innerHTML = `
            <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
                <div class="modal__icono" aria-hidden="true">!</div>
                <h2 id="modal-titulo"></h2>
                <p class="modal__mensaje"></p>
                <div class="modal__acciones">
                    <button class="boton boton--secundario" type="button" data-accion="cancelar">Cancelar</button>
                    <button class="boton ${peligro ? 'boton--peligro' : 'boton--primario'}" type="button" data-accion="confirmar"></button>
                </div>
            </section>`;

        fondo.querySelector('#modal-titulo').textContent = titulo;
        fondo.querySelector('.modal__mensaje').textContent = mensaje;
        fondo.querySelector('[data-accion="confirmar"]').textContent = textoConfirmar;

        const finalizar = (resultado) => {
            fondo.remove();
            resolve(resultado);
        };

        fondo.addEventListener('click', (evento) => {
            if (evento.target === fondo || evento.target.closest('[data-accion="cancelar"]')) finalizar(false);
            if (evento.target.closest('[data-accion="confirmar"]')) finalizar(true);
        });
        fondo.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape') finalizar(false);
        });
        raiz.replaceChildren(fondo);
        fondo.querySelector('[data-accion="cancelar"]').focus();
    });
}
