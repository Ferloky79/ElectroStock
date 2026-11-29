export function agruparExistenciasPorCategoria(productos) {
    return productos
        .filter((producto) => producto.activo)
        .reduce((grupos, producto) => {
            const categoria = producto.categoria?.nombre ?? 'Sin categoria';
            grupos[categoria] = (grupos[categoria] ?? 0) + producto.stock;
            return grupos;
        }, {});
}
