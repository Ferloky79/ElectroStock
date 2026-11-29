# Evidencias para el documento académico

Las capturas deben obtenerse después de configurar las contraseñas de demostración. No se incluyen capturas simuladas porque el requisito solicita interfaces con datos reales.

## Capturas requeridas

1. `#login`: formulario sin contraseña visible.
2. `#inicio`: cuatro indicadores, gráfico, movimientos y alertas.
3. `#usuarios`: tabla con el administrador autenticado, sin contraseñas.
4. `#categorias`: catálogo y estados.
5. `#proveedores`: listado de proveedores.
6. `#productos`: inventario, filtros y stock.
7. `#entradas`: productos agregados a la tabla temporal.
8. `#salidas`: existencias disponibles y tabla temporal.
9. `#movimientos`: historial y diálogo de detalle.
10. `#reportes`: resultado de existencias o movimientos.

Use una ventana de al menos 1440 × 900 px, oculte datos privados y guarde las imágenes con nombres descriptivos dentro de una carpeta local que no contenga credenciales.

## Fragmentos recomendados para el apartado 9.4

- `js/services/authService.js`: validación de usuario auténtico y perfil activo.
- `js/services/productoService.js`: omisión deliberada de `stock`.
- `js/services/movimientoService.js`: validación de detalles y llamada única.
- `js/repositories/movimientoRepository.js`: uso de RPC y `nombre_responsable`.
- `js/controllers/appController.js`: control de rutas y permisos.
- `js/views/movimientoView.js`: tabla temporal editable antes de confirmar.
