# Pruebas de ElectroStock

Fecha de ejecución: 29 de noviembre de 2026.

## Resultados ejecutados

| Comprobación | Resultado |
|---|---|
| `npm install` | Correcto: 28 paquetes instalados, 0 vulnerabilidades reportadas |
| `npm audit signatures` | Correcto: 28 firmas y 21 attestations verificadas |
| `npm run build` | Correcto: 76 módulos transformados y `dist/` generado |
| `npm test` | Correcto: 6 pruebas aprobadas, 0 fallidas |
| `npm run test:e2e` | Correcto: 3 pruebas Chromium aprobadas, 0 fallidas |
| Revisión visual | Correcto: login inspeccionado en Chromium a 1280 × 720 px |
| Esquema remoto | Correcto: seis tablas con RLS y cantidades iniciales comprobadas en modo lectura |

## Pruebas automatizadas incluidas

- Validación de textos, correos, cantidades y códigos.
- Agrupación de existencias activas por categoría.
- Renderizado de la pantalla de inicio de sesión.
- Redirección de rutas privadas sin sesión.
- Mensaje seguro para credenciales inválidas.

## Pruebas que requieren credenciales

Las contraseñas de `admin@electrostock.example` y `empleado@electrostock.example` no fueron proporcionadas y, siguiendo el requisito del proyecto, no se inventaron ni almacenaron.

Por ello deben ejecutarse manualmente, cuando las contraseñas estén configuradas, las pruebas completas de permisos por rol, CRUD remoto, entradas, salidas, alertas, reportes y gestión de usuarios. Las validaciones de atomicidad, stock y RLS ya fueron comprobadas previamente a nivel SQL según la especificación recibida.

Estas pruebas se indican como pendientes y no se declaran exitosas.

## Lista de comprobación manual

1. Iniciar sesión con administrador y empleado.
2. Verificar que cada menú corresponda al rol.
3. Intentar acceder por hash a una ruta administrativa como empleado.
4. Crear registros de prueba claramente identificados y después desactivarlos.
5. Confirmar una entrada y verificar el aumento de stock.
6. Confirmar una salida válida y verificar la disminución.
7. Intentar una salida superior a las existencias.
8. Comprobar alertas, historial, detalle y reportes.
9. Recargar la página y confirmar persistencia de sesión y datos.
10. Cerrar sesión y comprobar el retorno a `#login`.
