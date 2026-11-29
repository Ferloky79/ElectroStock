export const ROLES = Object.freeze({
    ADMINISTRADOR: 'ADMINISTRADOR',
    EMPLEADO: 'EMPLEADO'
});

export const TIPOS_MOVIMIENTO = Object.freeze({
    ENTRADA: 'ENTRADA',
    SALIDA: 'SALIDA'
});

export const RUTAS_ADMINISTRADOR = new Set([
    'usuarios',
    'categorias',
    'proveedores',
    'reportes'
]);

export const RUTAS_VALIDAS = new Set([
    'inicio',
    'usuarios',
    'categorias',
    'proveedores',
    'productos',
    'entradas',
    'salidas',
    'movimientos',
    'reportes'
]);
