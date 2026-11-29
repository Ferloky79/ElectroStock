import { crearCelda, crearElemento } from '../utils/dom.js';
import { formatearFecha, formatearNumero, fechaParaFiltro } from '../utils/formato.js';
import { TIPOS_MOVIMIENTO } from '../utils/constantes.js';
import { boton, configurarCierreDialogo, encabezadoPagina, filaVacia } from './componentes.js';

export function renderizarRegistroMovimiento(contenedor, { tipo, productos }, acciones) {
    const esEntrada = tipo === TIPOS_MOVIMIENTO.ENTRADA;
    const titulo = esEntrada ? 'Registrar entrada' : 'Registrar salida';
    const descripcion = esEntrada ? 'Agrega mercaderia al inventario de forma segura.' : 'Registra unidades que salen del inventario.';
    contenedor.innerHTML = `
        <div class="pagina-encabezado"><div><h2>${titulo}</h2><p>${descripcion}</p></div></div>
        <section class="movimiento-rejilla">
            <article class="tarjeta movimiento-selector"><div class="tarjeta__titulo"><div><h3>Agregar producto</h3><p>Selecciona un producto e indica la cantidad.</p></div><span class="paso">1</span></div><div class="campo"><label for="movimiento-producto">Producto activo</label><select id="movimiento-producto"><option value="">Selecciona un producto</option></select></div><div class="producto-seleccionado" id="producto-seleccionado" hidden></div><div class="campo"><label for="movimiento-cantidad">Cantidad</label><input id="movimiento-cantidad" type="number" min="1" step="1" value="1"></div><button class="boton boton--secundario boton--ancho" id="agregar-detalle" type="button">+ Agregar al movimiento</button></article>
            <article class="tarjeta movimiento-resumen"><div class="tarjeta__titulo"><div><h3>Detalle del movimiento</h3><p>Revisa los productos antes de confirmar.</p></div><span class="paso">2</span></div><div class="tabla-contenedor"><table><thead><tr><th>Producto</th><th class="texto-derecha">Disponible</th><th>Cantidad</th><th></th></tr></thead><tbody id="detalle-temporal"></tbody></table></div><div class="movimiento-total"><span>Total de unidades</span><strong id="total-unidades">0</strong></div><div class="campo"><label for="movimiento-observacion">Observacion <span class="opcional">(opcional)</span></label><textarea id="movimiento-observacion" rows="3" maxlength="500" placeholder="Agrega una referencia para este movimiento"></textarea></div><button class="boton boton--primario boton--ancho boton--grande" id="confirmar-movimiento" type="button" disabled>Confirmar ${esEntrada ? 'entrada' : 'salida'}</button><p class="movimiento-nota">La operacion se guarda completa en una sola transaccion.</p></article>
        </section>`;

    const select = contenedor.querySelector('#movimiento-producto');
    productos.forEach((producto) => {
        select.append(crearElemento('option', { value: producto.id_producto, text: `${producto.codigo} · ${producto.nombre}${esEntrada ? '' : ` (${producto.stock} disponibles)`}` }));
    });
    const cantidadInput = contenedor.querySelector('#movimiento-cantidad');
    const cuerpo = contenedor.querySelector('#detalle-temporal');
    const confirmar = contenedor.querySelector('#confirmar-movimiento');
    const detalles = [];

    const productoActual = () => productos.find((producto) => producto.id_producto === Number(select.value));
    const mostrarProducto = () => {
        const producto = productoActual();
        const tarjeta = contenedor.querySelector('#producto-seleccionado');
        if (!producto) { tarjeta.hidden = true; tarjeta.replaceChildren(); return; }
        tarjeta.hidden = false;
        tarjeta.replaceChildren(
            crearElemento('span', { className: 'producto-tabla__icono', text: '□' }),
            crearElemento('div', {}, [crearElemento('strong', { text: producto.nombre }), crearElemento('small', { text: `${producto.marca} ${producto.modelo}` })]),
            crearElemento('b', { text: `${producto.stock} u.` })
        );
    };

    const dibujar = () => {
        cuerpo.replaceChildren();
        detalles.forEach((detalle, indice) => {
            const fila = crearElemento('tr');
            const identidad = crearElemento('td');
            identidad.append(crearElemento('div', { className: 'producto-tabla' }, [crearElemento('span', { className: 'producto-tabla__icono', text: '□' }), crearElemento('div', {}, [crearElemento('strong', { text: detalle.nombre }), crearElemento('small', { text: detalle.codigo })])]));
            const cantidad = crearElemento('input', { type: 'number', min: 1, step: 1, value: detalle.cantidad, className: 'cantidad-tabla', 'aria-label': `Cantidad de ${detalle.nombre}` });
            cantidad.addEventListener('change', () => {
                const nueva = Number(cantidad.value);
                if (!Number.isInteger(nueva) || nueva <= 0 || (!esEntrada && nueva > detalle.stock)) {
                    acciones.onErrorCantidad(esEntrada ? 'La cantidad debe ser un entero positivo.' : `Solo hay ${detalle.stock} unidades disponibles.`);
                    cantidad.value = detalle.cantidad;
                    return;
                }
                detalle.cantidad = nueva;
                dibujar();
            });
            const celdaCantidad = crearElemento('td'); celdaCantidad.append(cantidad);
            const quitar = boton('×', 'boton--quitar', { 'aria-label': `Retirar ${detalle.nombre}` });
            quitar.addEventListener('click', () => { detalles.splice(indice, 1); dibujar(); });
            const celdaQuitar = crearElemento('td'); celdaQuitar.append(quitar);
            fila.append(identidad, crearCelda(formatearNumero(detalle.stock), 'texto-derecha'), celdaCantidad, celdaQuitar);
            cuerpo.append(fila);
        });
        if (!detalles.length) cuerpo.append(filaVacia(4, 'Agrega al menos un producto.'));
        contenedor.querySelector('#total-unidades').textContent = formatearNumero(detalles.reduce((total, item) => total + item.cantidad, 0));
        confirmar.disabled = detalles.length === 0;
    };

    contenedor.querySelector('#agregar-detalle').addEventListener('click', () => {
        const producto = productoActual();
        const cantidad = Number(cantidadInput.value);
        if (!producto || !Number.isInteger(cantidad) || cantidad <= 0) { acciones.onErrorCantidad('Selecciona un producto e ingresa una cantidad valida.'); return; }
        if (detalles.some((detalle) => detalle.id_producto === producto.id_producto)) { acciones.onErrorCantidad('El producto ya esta agregado. Edita su cantidad en la tabla.'); return; }
        if (!esEntrada && cantidad > producto.stock) { acciones.onErrorCantidad(`Solo hay ${producto.stock} unidades disponibles.`); return; }
        detalles.push({ id_producto: producto.id_producto, codigo: producto.codigo, nombre: producto.nombre, stock: producto.stock, cantidad });
        select.value = ''; cantidadInput.value = 1; mostrarProducto(); dibujar();
    });
    select.addEventListener('change', mostrarProducto);
    confirmar.addEventListener('click', () => acciones.onConfirmar({
        detalles: detalles.map(({ id_producto, cantidad }) => ({ id_producto, cantidad })),
        observacion: contenedor.querySelector('#movimiento-observacion').value,
        boton: confirmar
    }));
    dibujar();
}

export function renderizarMovimientos(contenedor, movimientos) {
    contenedor.replaceChildren(encabezadoPagina('Historial de movimientos', 'Consulta las entradas y salidas confirmadas.'));
    const tarjeta = crearElemento('article', { className: 'tarjeta' });
    tarjeta.innerHTML = '<div class="filtros filtros--multiples"><select id="filtro-tipo" aria-label="Filtrar por tipo"><option value="">Todos los tipos</option><option value="ENTRADA">Entradas</option><option value="SALIDA">Salidas</option></select><label class="campo-filtro"><span>Desde</span><input id="filtro-desde" type="date"></label><label class="campo-filtro"><span>Hasta</span><input id="filtro-hasta" type="date"></label></div><div class="tabla-contenedor"><table><thead><tr><th>ID</th><th>Fecha</th><th>Tipo</th><th>Responsable</th><th>Observacion</th><th class="texto-derecha">Unidades</th><th>Detalle</th></tr></thead><tbody></tbody></table></div><dialog class="dialogo" id="dialogo-detalle"><div class="dialogo__contenido dialogo__contenido--ancho"><div class="dialogo__encabezado"><div><p class="sobrelinea">Movimiento confirmado</p><h3>Detalle</h3></div><button class="boton-icono" type="button" data-cerrar-dialogo aria-label="Cerrar">×</button></div><div id="resumen-movimiento" class="resumen-movimiento"></div><div class="tabla-contenedor"><table><thead><tr><th>Codigo</th><th>Producto</th><th class="texto-derecha">Cantidad</th></tr></thead><tbody id="detalle-movimiento"></tbody></table></div><div class="dialogo__acciones"><button class="boton boton--secundario" type="button" data-cerrar-dialogo>Cerrar</button></div></div></dialog>';
    contenedor.append(tarjeta);
    const cuerpo = tarjeta.querySelector('tbody');
    const dialogo = tarjeta.querySelector('#dialogo-detalle');
    configurarCierreDialogo(dialogo);
    const dibujar = () => {
        const tipo = tarjeta.querySelector('#filtro-tipo').value;
        const desde = tarjeta.querySelector('#filtro-desde').value;
        const hasta = tarjeta.querySelector('#filtro-hasta').value;
        const filtrados = movimientos.filter((movimiento) => {
            const fecha = fechaParaFiltro(movimiento.fecha);
            return (!tipo || movimiento.tipo === tipo) && (!desde || fecha >= desde) && (!hasta || fecha <= hasta);
        });
        cuerpo.replaceChildren();
        filtrados.forEach((movimiento) => {
            const fila = crearElemento('tr');
            fila.append(crearCelda(`#${movimiento.id_movimiento}`, 'texto-fuerte'), crearCelda(formatearFecha(movimiento.fecha)));
            const tipoCelda = crearElemento('td'); tipoCelda.append(crearElemento('span', { className: `insignia insignia--${movimiento.tipo.toLowerCase()}`, text: movimiento.tipo })); fila.append(tipoCelda, crearCelda(movimiento.responsable), crearCelda(movimiento.observacion), crearCelda(formatearNumero(movimiento.cantidad_total), 'texto-derecha texto-fuerte'));
            const ver = boton('Ver detalle', 'boton--texto');
            ver.addEventListener('click', () => {
                dialogo.querySelector('h3').textContent = `Movimiento #${movimiento.id_movimiento}`;
                const resumen = dialogo.querySelector('#resumen-movimiento');
                resumen.replaceChildren(crearElemento('div', {}, [crearElemento('small', { text: 'Tipo' }), crearElemento('strong', { text: movimiento.tipo })]), crearElemento('div', {}, [crearElemento('small', { text: 'Fecha' }), crearElemento('strong', { text: formatearFecha(movimiento.fecha) })]), crearElemento('div', {}, [crearElemento('small', { text: 'Responsable' }), crearElemento('strong', { text: movimiento.responsable })]));
                const detalles = dialogo.querySelector('#detalle-movimiento'); detalles.replaceChildren();
                (movimiento.detalles ?? []).forEach((detalle) => { const detalleFila = crearElemento('tr'); detalleFila.append(crearCelda(detalle.producto?.codigo), crearCelda(detalle.producto?.nombre), crearCelda(formatearNumero(detalle.cantidad), 'texto-derecha texto-fuerte')); detalles.append(detalleFila); });
                dialogo.showModal();
            });
            const verCelda = crearElemento('td'); verCelda.append(ver); fila.append(verCelda); cuerpo.append(fila);
        });
        if (!filtrados.length) cuerpo.append(filaVacia(7));
    };
    ['#filtro-tipo', '#filtro-desde', '#filtro-hasta'].forEach((selector) => tarjeta.querySelector(selector).addEventListener('change', dibujar));
    dibujar();
}
