# ElectroStock

Sistema web de inventarios para una tienda de electrodomésticos, desarrollado como proyecto individual de Ingeniería en Sistemas de Información.

La aplicación usa HTML5, CSS3, JavaScript con módulos ES, Vite, Supabase JS, PostgreSQL y Supabase Auth. No usa frameworks de interfaz.

## Funcionalidades

- Inicio y cierre de sesión con validación del perfil activo.
- Dashboard con productos activos, unidades, alertas, movimientos y existencias por categoría.
- Gestión administrativa de usuarios, categorías, proveedores y productos.
- Consulta de productos e inventario para administradores y empleados.
- Registro atómico de entradas y salidas mediante funciones RPC.
- Historial de movimientos con responsable, filtros y detalle.
- Alertas de productos con stock menor o igual al mínimo.
- Reportes de existencias y movimientos para el administrador.
- Navegación hash, control de rutas por rol y diseño adaptable.

## Requisitos

- Node.js 22 o posterior. Supabase JS dejó de admitir Node.js 20 en 2026.
- npm 11 o posterior recomendado.
- Acceso al proyecto Supabase de ElectroStock.
- Contraseña configurada manualmente para al menos un usuario de demostración.

## Instalación

```bash
npm install
```

El archivo `package-lock.json` debe conservarse. En integración continua se recomienda `npm ci`.

## Configuración

1. Copie `.env.example` como `.env`.
2. Configure las variables:

```env
VITE_SUPABASE_URL=https://tzkhiiptefkrvlwzxnpj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REEMPLAZAR
```

La clave publicable puede utilizarse en el navegador. Nunca coloque una clave secreta o `service_role` en variables `VITE_*`.

## Ejecución

```bash
npm run dev
```

Vite mostrará la dirección local. Abra esa URL en un navegador moderno.

Para generar la versión de producción:

```bash
npm run build
npm run preview
```

## Usuarios y roles

- `ADMINISTRADOR`: acceso a todos los módulos.
- `EMPLEADO`: dashboard, productos, inventario, entradas, salidas, movimientos y alertas.

Usuarios de demostración existentes:

- `admin@electrostock.example`
- `empleado@electrostock.example`

Las contraseñas no están en el repositorio y deben configurarse manualmente en Supabase Auth.

## Arquitectura

```text
index.html
css/                 estilos globales y adaptables
js/
  config/            cliente Supabase centralizado
  controllers/       navegación y coordinación de casos de uso
  repositories/      consultas a tablas, RPC y Edge Function
  services/          validaciones y reglas de negocio
  views/             renderizado seguro de interfaces
  utils/             mensajes, formato, DOM y validaciones
tests/
  unit/              pruebas sin navegador
  e2e/               pruebas Playwright
docs/                 documentación académica y técnica
supabase/             notas sobre recursos remotos existentes
```

La autorización visible de rutas mejora la experiencia, pero la protección real corresponde a las políticas RLS, las funciones PostgreSQL y la Edge Function.

## Integración con Supabase

- Autenticación: `signInWithPassword`, `getUser` y `signOut`.
- Usuarios: Edge Function `gestionar-usuarios`.
- Entradas: RPC `registrar_entrada`.
- Salidas: RPC `registrar_salida`.
- Responsables: RPC `nombre_responsable`.
- Productos: nunca se envía `stock` en inserciones o actualizaciones.
- Movimientos: nunca se insertan o editan directamente desde el navegador.

## Pruebas

```bash
npm test
npm run test:e2e
```

Las pruebas E2E públicas no necesitan contraseñas: comprueban la pantalla de acceso, la protección de rutas y el error de credenciales mediante una respuesta simulada. Las pruebas completas por rol requieren credenciales de demostración configuradas fuera del repositorio.

Consulte [docs/PRUEBAS.md](docs/PRUEBAS.md) para los resultados ejecutados.

## Documentación

- [Trazabilidad](docs/TRAZABILIDAD.md)
- [Base de datos](docs/BASE_DE_DATOS.md)
- [Pruebas](docs/PRUEBAS.md)
- [Evidencias](docs/EVIDENCIAS.md)

## Seguridad

- No se incluye ninguna contraseña ni clave administrativa.
- `.env`, `node_modules`, `dist` y resultados de pruebas están ignorados por Git.
- Los errores internos de PostgreSQL no se muestran directamente.
- Los datos recuperados se insertan con `textContent`, no como HTML no confiable.
- Todas las operaciones sensibles se vuelven a validar en Supabase.
