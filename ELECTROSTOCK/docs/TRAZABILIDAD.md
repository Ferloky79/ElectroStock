# Matriz de trazabilidad

| Requisito | Caso de uso | Pantalla | Implementación principal |
|---|---|---|---|
| RF-01 Iniciar sesión | CU-01 | `#login` | `authService.js`, `appController.js`, `layout.js` |
| RF-02 Gestionar usuarios | CU-02 | `#usuarios` | `usuarioService.js`, `usuarioRepository.js`, `adminView.js` |
| RF-03 Gestionar categorías | CU-03 | `#categorias` | `categoriaService.js`, `categoriaRepository.js`, `adminView.js` |
| RF-04 Gestionar proveedores | CU-04 | `#proveedores` | `proveedorService.js`, `proveedorRepository.js`, `adminView.js` |
| RF-05 Gestionar productos | CU-05 | `#productos` | `productoService.js`, `productoRepository.js`, `adminView.js` |
| RF-06 Consultar inventario | CU-06 | `#productos`, `#inicio` | `inventarioService.js`, `dashboardView.js`, `adminView.js` |
| RF-07 Registrar entradas | CU-07 | `#entradas` | `movimientoService.js`, `movimientoRepository.js`, `movimientoView.js` |
| RF-08 Registrar salidas | CU-08 | `#salidas` | `movimientoService.js`, `movimientoRepository.js`, `movimientoView.js` |
| RF-09 Actualizar stock | CU-07, CU-08 | `#entradas`, `#salidas` | RPC `registrar_entrada` y `registrar_salida` |
| RF-10 Consultar movimientos | CU-09 | `#movimientos` | `movimientoService.js`, `movimientoView.js` |
| RF-11 Visualizar alertas | CU-10 | `#inicio` | `inventarioService.js`, `dashboardView.js` |
| RF-12 Generar reportes | CU-11 | `#reportes` | `reporteService.js`, `reporteView.js` |
| RF-13 Cerrar sesión | CU-12 | Encabezado y menú | `authService.js`, `appController.js`, `layout.js` |

## Reglas transversales

- Las rutas administrativas se validan en `appController.js` y se ocultan en `layout.js`.
- RLS, las RPC y la Edge Function son la autorización real del backend.
- `productoService.js` omite siempre la columna `stock`.
- `movimientoRepository.js` registra movimientos únicamente mediante RPC.
- `mensajes.js` centraliza los mensajes y el diálogo de confirmación.
- `dom.js` y las vistas insertan información dinámica mediante `textContent`.
