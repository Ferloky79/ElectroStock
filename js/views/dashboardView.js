import { crearCelda, crearElemento } from '../utils/dom.js';
import { formatearFecha, formatearNumero } from '../utils/formato.js';
import { encabezadoPagina, filaVacia } from './componentes.js';

function tarjetaIndicador(etiqueta, valor, nota, tipo) {
    return crearElemento('article', { className: `indicador indicador--${tipo}` }, [
        crearElemento('div', { className: 'indicador__icono', text: tipo === 'productos' ? '▦' : tipo === 'unidades' ? '□' : tipo === 'alertas' ? '!' : '↻' }),
        crearElemento('div', {}, [
            crearElemento('p', { text: etiqueta }),
            crearElemento('strong', { text: formatearNumero(valor) }),
            crearElemento('small', { text: nota })
        ])
    ]);
}

export function renderizarDashboard(contenedor, { productos, movimientos, alertas, existenciasPorCategoria }) {
    contenedor.replaceChildren();
    contenedor.append(encabezadoPagina('Resumen del inventario', 'Informacion actualizada directamente desde Supabase.'));

    const activos = productos.filter((producto) => producto.activo);
    const unidades = activos.reduce((total, producto) => total + producto.stock, 0);
    const indicadores = crearElemento('section', { className: 'indicadores', 'aria-label': 'Indicadores principales' }, [
        tarjetaIndicador('Productos activos', activos.length, 'Catalogo disponible', 'productos'),
        tarjetaIndicador('Unidades disponibles', unidades, 'Existencias totales', 'unidades'),
        tarjetaIndicador('Stock bajo', alertas.length, alertas.length ? 'Requieren atencion' : 'Sin alertas', 'alertas'),
        tarjetaIndicador('Movimientos', movimientos.length, 'Registros historicos', 'movimientos')
    ]);
    contenedor.append(indicadores);

    const rejilla = crearElemento('section', { className: 'dashboard-rejilla' });
    const grafico = crearElemento('article', { className: 'tarjeta dashboard-grafico' });
    grafico.append(crearElemento('div', { className: 'tarjeta__titulo' }, [
        crearElemento('div', {}, [crearElemento('h3', { text: 'Existencias por categoria' }), crearElemento('p', { text: 'Unidades disponibles actualmente' })])
    ]));
    const barras = crearElemento('div', { className: 'grafico-barras' });
    const entradas = Object.entries(existenciasPorCategoria).sort((a, b) => b[1] - a[1]);
    const maximo = Math.max(...entradas.map(([, valor]) => valor), 1);
    entradas.forEach(([categoria, valor]) => {
        const fila = crearElemento('div', { className: 'grafico-barras__fila' }, [
            crearElemento('span', { className: 'grafico-barras__etiqueta', text: categoria }),
            crearElemento('div', { className: 'grafico-barras__pista' }, [
                crearElemento('span', { className: 'grafico-barras__barra', style: `width:${Math.max(4, (valor / maximo) * 100)}%` })
            ]),
            crearElemento('strong', { text: formatearNumero(valor) })
        ]);
        barras.append(fila);
    });
    if (!entradas.length) barras.append(crearElemento('p', { className: 'tabla-vacia', text: 'No hay datos para mostrar.' }));
    grafico.append(barras);

    const alertasTarjeta = crearElemento('article', { className: 'tarjeta' });
    alertasTarjeta.append(crearElemento('div', { className: 'tarjeta__titulo' }, [
        crearElemento('div', {}, [crearElemento('h3', { text: 'Alertas de stock' }), crearElemento('p', { text: 'Productos en o bajo el minimo' })]),
        crearElemento('span', { className: 'contador-alerta', text: alertas.length })
    ]));
    const listaAlertas = crearElemento('div', { className: 'lista-alertas' });
    alertas.slice(0, 6).forEach((producto) => {
        const severidad = producto.stock === 0 ? 'critica' : 'baja';
        listaAlertas.append(crearElemento('div', { className: `alerta-stock alerta-stock--${severidad}` }, [
            crearElemento('span', { className: 'alerta-stock__icono', text: '!' }),
            crearElemento('div', {}, [crearElemento('strong', { text: producto.nombre }), crearElemento('small', { text: `${producto.codigo} · Minimo ${producto.stock_minimo}` })]),
            crearElemento('b', { text: `${producto.stock} u.` })
        ]));
    });
    if (!alertas.length) listaAlertas.append(crearElemento('p', { className: 'estado-correcto', text: '✓ Todos los productos tienen existencias suficientes.' }));
    alertasTarjeta.append(listaAlertas);
    rejilla.append(grafico, alertasTarjeta);
    contenedor.append(rejilla);

    const recientes = crearElemento('article', { className: 'tarjeta' });
    recientes.append(crearElemento('div', { className: 'tarjeta__titulo' }, [
        crearElemento('div', {}, [crearElemento('h3', { text: 'Movimientos recientes' }), crearElemento('p', { text: 'Ultimas operaciones confirmadas' })]),
        crearElemento('a', { className: 'enlace', href: '#movimientos', text: 'Ver historial' })
    ]));
    const tablaWrap = crearElemento('div', { className: 'tabla-contenedor' });
    tablaWrap.innerHTML = '<table><thead><tr><th>Movimiento</th><th>Fecha</th><th>Tipo</th><th>Responsable</th><th class="texto-derecha">Unidades</th></tr></thead><tbody></tbody></table>';
    const cuerpo = tablaWrap.querySelector('tbody');
    movimientos.slice(0, 6).forEach((movimiento) => {
        const fila = crearElemento('tr');
        fila.append(
            crearCelda(`#${movimiento.id_movimiento}`),
            crearCelda(formatearFecha(movimiento.fecha)),
            crearCelda(movimiento.tipo),
            crearCelda(movimiento.responsable),
            crearCelda(formatearNumero(movimiento.cantidad_total), 'texto-derecha texto-fuerte')
        );
        fila.children[2].replaceChildren(crearElemento('span', { className: `insignia insignia--${movimiento.tipo.toLowerCase()}`, text: movimiento.tipo }));
        cuerpo.append(fila);
    });
    if (!movimientos.length) cuerpo.append(filaVacia(5));
    recientes.append(tablaWrap);
    contenedor.append(recientes);
}
