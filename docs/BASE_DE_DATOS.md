# Base de datos de ElectroStock

Proyecto Supabase: `tzkhiiptefkrvlwzxnpj`.

La estructura fue verificada de forma no destructiva el 29 de noviembre de 2026. Las seis tablas tienen RLS habilitado. Este repositorio no crea, reemplaza ni migra la base existente.

## Tablas

### `usuarios`

Perfil enlazado a `auth.users` mediante `id_usuario`. Contiene nombre, correo único, rol (`ADMINISTRADOR` o `EMPLEADO`) y estado lógico.

### `categorias`

Catálogo de categorías con identificador entero, nombre único sin distinguir mayúsculas, descripción y estado lógico.

### `proveedores`

Proveedores principales con nombre, teléfono, correo, dirección y estado lógico.

### `productos`

Catálogo relacionado con una categoría y un proveedor. Contiene código único, nombre, marca, modelo, `stock`, `stock_minimo` y estado. El frontend nunca escribe `stock`.

### `movimientos`

Cabecera inmutable de una entrada o salida. Registra usuario responsable, fecha, tipo y observación.

### `detalle_movimiento`

Líneas de cada movimiento. Relaciona movimiento, producto y cantidad positiva; no admite el mismo producto dos veces en un movimiento.

## Funciones PostgreSQL

### `registrar_entrada(p_detalles jsonb, p_observacion text)`

Valida al usuario y los productos, agrupa duplicados, crea movimiento y detalles, e incrementa el stock dentro de una transacción.

### `registrar_salida(p_detalles jsonb, p_observacion text)`

Ejecuta el proceso transaccional equivalente y además comprueba existencias suficientes antes de reducir el stock.

### `nombre_responsable(p_id uuid)`

Retorna el nombre que se muestra en el historial sin obligar a un empleado a consultar perfiles ajenos.

## Edge Function

`gestionar-usuarios` está activa y admite las acciones `crear`, `editar`, `activar` y `desactivar`. La revisión confirmó que extrae el token `Bearer`, consulta el usuario autenticado y exige un perfil administrador activo antes de utilizar privilegios administrativos.

La función impide que el administrador retire sus propios permisos o desactive su cuenta. La creación requiere una contraseña de al menos 10 caracteres.

## Estado comprobado

| Dato | Total |
|---|---:|
| Productos | 30 |
| Categorías | 6 |
| Proveedores | 5 |
| Perfiles | 2 |
| Movimientos | 10 |
| Detalles | 50 |
| Unidades | 272 |
| Productos con stock bajo | 6 |

Estos valores sirven como referencia inicial. La interfaz siempre los calcula a partir de los datos actuales.
