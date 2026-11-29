import test from 'node:test';
import assert from 'node:assert/strict';
import { agruparExistenciasPorCategoria } from '../../js/utils/calculosInventario.js';

test('agrupa solo existencias de productos activos por categoria', () => {
    const productos = [
        { activo: true, stock: 3, categoria: { nombre: 'Cocina' } },
        { activo: true, stock: 7, categoria: { nombre: 'Cocina' } },
        { activo: false, stock: 20, categoria: { nombre: 'Cocina' } },
        { activo: true, stock: 2, categoria: { nombre: 'Climatizacion' } }
    ];

    assert.deepEqual(agruparExistenciasPorCategoria(productos), {
        Cocina: 10,
        Climatizacion: 2
    });
});
