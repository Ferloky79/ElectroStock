import { crearCelda, crearElemento, crearEstado } from '../utils/dom.js';

export function encabezadoPagina(titulo, descripcion, accion = null) {
    const cabecera = crearElemento('div', { className: 'pagina-encabezado' });
    const textos = crearElemento('div', {}, [
        crearElemento('h2', { text: titulo }),
        crearElemento('p', { text: descripcion })
    ]);
    cabecera.append(textos);
    if (accion) cabecera.append(accion);
    return cabecera;
}

export function boton(texto, clase = 'boton--primario', opciones = {}) {
    return crearElemento('button', {
        className: `boton ${clase}`,
        type: opciones.type ?? 'button',
        text: texto,
        ...opciones
    });
}

export function botonesAccion({ editar, estado, activo }) {
    const grupo = crearElemento('div', { className: 'acciones-tabla' });
    if (editar) grupo.append(boton('Editar', 'boton--texto', { onclick: editar, 'aria-label': 'Editar registro' }));
    if (estado) grupo.append(boton(activo ? 'Desactivar' : 'Activar', activo ? 'boton--texto-peligro' : 'boton--texto-exito', {
        onclick: estado,
        'aria-label': activo ? 'Desactivar registro' : 'Activar registro'
    }));
    return grupo;
}

export function filaVacia(columnas, texto = 'No se encontraron resultados.') {
    const fila = crearElemento('tr');
    const celda = crearElemento('td', { className: 'tabla-vacia', colSpan: columnas, text: texto });
    fila.append(celda);
    return fila;
}

export function filaEstadoBase(valores, activo, acciones = null) {
    const fila = crearElemento('tr');
    valores.forEach((valor) => fila.append(crearCelda(valor)));
    const celdaEstado = crearElemento('td');
    celdaEstado.append(crearEstado(activo));
    fila.append(celdaEstado);
    if (acciones) {
        const celdaAcciones = crearElemento('td');
        celdaAcciones.append(acciones);
        fila.append(celdaAcciones);
    }
    return fila;
}

export function abrirDialogo(dialogo) {
    if (!dialogo.open) dialogo.showModal();
}

export function cerrarDialogo(dialogo) {
    if (dialogo.open) dialogo.close();
}

export function configurarCierreDialogo(dialogo) {
    dialogo.querySelectorAll('[data-cerrar-dialogo]').forEach((botonCerrar) => {
        botonCerrar.addEventListener('click', () => cerrarDialogo(dialogo));
    });
    dialogo.addEventListener('click', (evento) => {
        if (evento.target === dialogo) cerrarDialogo(dialogo);
    });
}
