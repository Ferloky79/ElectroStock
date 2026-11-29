import { crearCelda, crearElemento } from '../utils/dom.js';
import { formatearFecha, formatearNumero } from '../utils/formato.js';
import { encabezadoPagina, filaVacia } from './componentes.js';

export function renderizarReportes(contenedor, categorias, acciones) {
    contenedor.replaceChildren(encabezadoPagina('Reportes', 'Genera consultas administrativas de existencias y movimientos.'));
    const tabs = crearElemento('div', { className: 'pestanas', role: 'tablist', 'aria-label': 'Tipos de reporte' });
    tabs.innerHTML = '<button class="pestana pestana--activa" type="button" role="tab" aria-selected="true" data-reporte="existencias">Reporte de existencias</button><button class="pestana" type="button" role="tab" aria-selected="false" data-reporte="movimientos">Reporte de movimientos</button>';
    contenedor.append(tabs);

    const existencias = crearElemento('section', { className: 'tarjeta reporte-panel', id: 'reporte-existencias' });
    existencias.innerHTML = '<div class="tarjeta__titulo"><div><h3>Existencias actuales</h3><p>Filtra el catalogo por categoria y estado.</p></div></div><form class="filtros filtros--reporte" id="form-reporte-existencias"><div class="campo"><label for="reporte-categoria">Categoria</label><select id="reporte-categoria" name="categoria"><option value="">Todas</option></select></div><div class="campo"><label for="reporte-estado">Estado</label><select id="reporte-estado" name="estado"><option value="">Todos</option><option value="true">Activos</option><option value="false">Inactivos</option><option value="BAJO">Stock bajo</option></select></div><button class="boton boton--primario" type="submit">Generar reporte</button></form><div class="reporte-resumen" id="resumen-existencias"></div><div class="tabla-contenedor"><table><thead><tr><th>Codigo</th><th>Producto</th><th>Categoria</th><th class="texto-derecha">Stock</th><th class="texto-derecha">Minimo</th><th>Estado</th></tr></thead><tbody></tbody></table></div>';
    categorias.forEach((categoria) => existencias.querySelector('#reporte-categoria').append(crearElemento('option', { value: categoria.id_categoria, text: categoria.nombre })));

    const movimientos = crearElemento('section', { className: 'tarjeta reporte-panel', id: 'reporte-movimientos', hidden: true });
    movimientos.innerHTML = '<div class="tarjeta__titulo"><div><h3>Movimientos registrados</h3><p>Consulta operaciones por tipo y periodo.</p></div></div><form class="filtros filtros--reporte" id="form-reporte-movimientos"><div class="campo"><label for="reporte-tipo">Tipo</label><select id="reporte-tipo" name="tipo"><option value="">Todos</option><option value="ENTRADA">Entradas</option><option value="SALIDA">Salidas</option></select></div><div class="campo"><label for="reporte-desde">Desde</label><input id="reporte-desde" name="desde" type="date"></div><div class="campo"><label for="reporte-hasta">Hasta</label><input id="reporte-hasta" name="hasta" type="date"></div><button class="boton boton--primario" type="submit">Generar reporte</button></form><div class="reporte-resumen" id="resumen-movimientos"></div><div class="tabla-contenedor"><table><thead><tr><th>ID</th><th>Fecha</th><th>Tipo</th><th>Responsable</th><th class="texto-derecha">Unidades</th></tr></thead><tbody></tbody></table></div>';
    contenedor.append(existencias, movimientos);

    tabs.addEventListener('click', (evento) => {
        const pestana = evento.target.closest('[data-reporte]');
        if (!pestana) return;
        tabs.querySelectorAll('.pestana').forEach((item) => { const activa = item === pestana; item.classList.toggle('pestana--activa', activa); item.setAttribute('aria-selected', String(activa)); });
        existencias.hidden = pestana.dataset.reporte !== 'existencias';
        movimientos.hidden = pestana.dataset.reporte !== 'movimientos';
    });

    existencias.querySelector('form').addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const datos = Object.fromEntries(new FormData(evento.currentTarget));
        const productos = await acciones.onExistencias(datos, evento.submitter);
        if (!productos) return;
        const cuerpo = existencias.querySelector('tbody'); cuerpo.replaceChildren();
        productos.forEach((producto) => { const fila = crearElemento('tr'); fila.append(crearCelda(producto.codigo), crearCelda(producto.nombre, 'texto-fuerte'), crearCelda(producto.categoria?.nombre), crearCelda(formatearNumero(producto.stock), 'texto-derecha'), crearCelda(formatearNumero(producto.stock_minimo), 'texto-derecha'), crearCelda(producto.activo ? 'Activo' : 'Inactivo')); cuerpo.append(fila); });
        if (!productos.length) cuerpo.append(filaVacia(6));
        const total = productos.reduce((suma, producto) => suma + producto.stock, 0);
        existencias.querySelector('#resumen-existencias').replaceChildren(crearElemento('span', { text: `${productos.length} productos` }), crearElemento('strong', { text: `${formatearNumero(total)} unidades` }));
    });

    movimientos.querySelector('form').addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const datos = Object.fromEntries(new FormData(evento.currentTarget));
        const registros = await acciones.onMovimientos(datos, evento.submitter);
        if (!registros) return;
        const cuerpo = movimientos.querySelector('tbody'); cuerpo.replaceChildren();
        registros.forEach((movimiento) => { const fila = crearElemento('tr'); fila.append(crearCelda(`#${movimiento.id_movimiento}`), crearCelda(formatearFecha(movimiento.fecha)), crearCelda(movimiento.tipo), crearCelda(movimiento.responsable), crearCelda(formatearNumero(movimiento.cantidad_total), 'texto-derecha texto-fuerte')); cuerpo.append(fila); });
        if (!registros.length) cuerpo.append(filaVacia(5));
        const total = registros.reduce((suma, movimiento) => suma + movimiento.cantidad_total, 0);
        movimientos.querySelector('#resumen-movimientos').replaceChildren(crearElemento('span', { text: `${registros.length} movimientos` }), crearElemento('strong', { text: `${formatearNumero(total)} unidades` }));
    });
}
