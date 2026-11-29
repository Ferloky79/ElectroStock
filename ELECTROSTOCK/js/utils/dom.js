export function crearElemento(etiqueta, opciones = {}, hijos = []) {
    const elemento = document.createElement(etiqueta);
    Object.entries(opciones).forEach(([clave, valor]) => {
        if (clave === 'className') elemento.className = valor;
        else if (clave === 'text') elemento.textContent = valor;
        else if (clave.startsWith('data-')) elemento.setAttribute(clave, valor);
        else if (clave in elemento) elemento[clave] = valor;
        else elemento.setAttribute(clave, valor);
    });
    const lista = Array.isArray(hijos) ? hijos : [hijos];
    lista.filter((hijo) => hijo !== null && hijo !== undefined).forEach((hijo) => {
        elemento.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
    });
    return elemento;
}

export function crearCelda(texto, clase = '') {
    return crearElemento('td', { className: clase, text: texto ?? '—' });
}

export function crearEstado(activo) {
    return crearElemento('span', {
        className: `insignia ${activo ? 'insignia--activo' : 'insignia--inactivo'}`,
        text: activo ? 'Activo' : 'Inactivo'
    });
}

export function mostrarCargando(contenedor, texto = 'Cargando informacion...') {
    contenedor.innerHTML = '<div class="estado-carga" role="status"><span class="cargador"></span><p></p></div>';
    contenedor.querySelector('p').textContent = texto;
}

export function mostrarVacio(contenedor, texto) {
    contenedor.replaceChildren(crearElemento('div', { className: 'estado-vacio' }, [
        crearElemento('span', { className: 'estado-vacio__icono', text: '⌕', 'aria-hidden': 'true' }),
        crearElemento('p', { text: texto })
    ]));
}

export function establecerBotonCargando(boton, cargando, texto = 'Procesando...') {
    if (!boton) return;
    if (cargando) {
        boton.dataset.textoOriginal = boton.textContent;
        boton.textContent = texto;
        boton.disabled = true;
        boton.setAttribute('aria-busy', 'true');
    } else {
        boton.textContent = boton.dataset.textoOriginal || boton.textContent;
        boton.disabled = false;
        boton.removeAttribute('aria-busy');
    }
}
