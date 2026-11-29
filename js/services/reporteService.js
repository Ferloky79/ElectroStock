import { obtenerProductos } from './productoService.js';
import { obtenerMovimientos } from './movimientoService.js';
import { fechaParaFiltro } from '../utils/formato.js';

export async function generarReporteExistencias({ categoria = '', estado = '' } = {}) {
    const productos = await obtenerProductos();
    return productos.filter((producto) => {
        const coincideCategoria = !categoria || String(producto.id_categoria) === String(categoria);
        const coincideEstado = !estado || (estado === 'BAJO'
            ? producto.activo && producto.stock <= producto.stock_minimo
            : String(producto.activo) === estado);
        return coincideCategoria && coincideEstado;
    });
}

export async function generarReporteMovimientos({ tipo = '', desde = '', hasta = '' } = {}) {
    const movimientos = await obtenerMovimientos();
    return movimientos.filter((movimiento) => {
        const fecha = fechaParaFiltro(movimiento.fecha);
        return (!tipo || movimiento.tipo === tipo)
            && (!desde || fecha >= desde)
            && (!hasta || fecha <= hasta);
    });
}
