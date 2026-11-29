import { obtenerProductos } from './productoService.js';
export { agruparExistenciasPorCategoria } from '../utils/calculosInventario.js';

export async function obtenerInventario() {
    return obtenerProductos();
}

export async function obtenerAlertasStock() {
    const productos = await obtenerProductos({ soloActivos: true });
    return productos
        .filter((producto) => producto.stock <= producto.stock_minimo)
        .sort((a, b) => (a.stock - a.stock_minimo) - (b.stock - b.stock_minimo));
}

