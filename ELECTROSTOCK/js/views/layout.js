import { ROLES } from '../utils/constantes.js';
import { iniciales } from '../utils/formato.js';

const ICONOS = {
    inicio: '<path d="M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5z"/><path d="M9 21v-7h6v7"/>',
    usuarios: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    categorias: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    proveedores: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/>',
    productos: '<path d="m21 16-9 5-9-5V8l9-5 9 5z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    entradas: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    salidas: '<path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 3h14"/>',
    movimientos: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    reportes: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    salir: '<path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
};

export function icono(nombre) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre] ?? ''}</svg>`;
}

export function renderizarCargaInicial(app) {
    app.innerHTML = `
        <main class="pantalla-carga">
            <div class="marca marca--carga"><span class="marca__simbolo">E</span><span>ElectroStock</span></div>
            <span class="cargador cargador--grande" aria-label="Comprobando sesion"></span>
            <p>Preparando el inventario...</p>
        </main>`;
}

export function renderizarLogin(app) {
    app.innerHTML = `
        <main class="login" id="contenido-principal">
            <section class="login__presentacion" aria-label="Presentacion de ElectroStock">
                <div class="login__contenido">
                    <div class="marca marca--clara"><span class="marca__simbolo">E</span><span>ElectroStock</span></div>
                    <p class="login__etiqueta">Control que da tranquilidad</p>
                    <h1>Tu inventario,<br><span>siempre bajo control.</span></h1>
                    <p>Administra productos, existencias y movimientos desde un solo lugar.</p>
                    <div class="login__beneficios">
                        <span><b>✓</b> Stock actualizado</span>
                        <span><b>✓</b> Alertas oportunas</span>
                        <span><b>✓</b> Movimientos seguros</span>
                    </div>
                </div>
                <div class="login__decoracion" aria-hidden="true"><span></span><span></span><span></span></div>
            </section>
            <section class="login__formulario-wrap">
                <div class="login__formulario">
                    <div class="login__icono" aria-hidden="true">E</div>
                    <p class="login__bienvenida">Bienvenido de nuevo</p>
                    <h2>Inicia sesion</h2>
                    <p class="texto-secundario">Ingresa tus credenciales para continuar.</p>
                    <form id="form-login" novalidate>
                        <div class="campo">
                            <label for="login-correo">Correo electronico</label>
                            <div class="campo__con-icono">
                                <span aria-hidden="true">@</span>
                                <input id="login-correo" name="correo" type="email" autocomplete="username" placeholder="nombre@correo.com" required>
                            </div>
                        </div>
                        <div class="campo">
                            <label for="login-password">Contraseña</label>
                            <div class="campo__con-icono">
                                <span aria-hidden="true">●</span>
                                <input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Ingresa tu contraseña" required>
                                <button class="boton-icono campo__mostrar" type="button" aria-label="Mostrar contraseña">Ver</button>
                            </div>
                        </div>
                        <p id="login-error" class="form-error" role="alert" hidden></p>
                        <button class="boton boton--primario boton--ancho boton--grande" type="submit">Ingresar</button>
                    </form>
                    <p class="login__ayuda">¿Problemas para ingresar? Contacta al administrador.</p>
                </div>
                <p class="login__pie">ElectroStock · Sistema de gestion de inventario</p>
            </section>
        </main>`;

    const mostrar = app.querySelector('.campo__mostrar');
    const password = app.querySelector('#login-password');
    mostrar.addEventListener('click', () => {
        const visible = password.type === 'text';
        password.type = visible ? 'password' : 'text';
        mostrar.textContent = visible ? 'Ver' : 'Ocultar';
        mostrar.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
    });
    app.querySelector('#login-correo').focus();
}

const NAVEGACION = [
    { ruta: 'inicio', etiqueta: 'Inicio' },
    { ruta: 'usuarios', etiqueta: 'Usuarios', admin: true },
    { ruta: 'categorias', etiqueta: 'Categorias', admin: true },
    { ruta: 'proveedores', etiqueta: 'Proveedores', admin: true },
    { ruta: 'productos', etiqueta: 'Productos' },
    { ruta: 'entradas', etiqueta: 'Entradas' },
    { ruta: 'salidas', etiqueta: 'Salidas' },
    { ruta: 'movimientos', etiqueta: 'Movimientos' },
    { ruta: 'reportes', etiqueta: 'Reportes', admin: true }
];

export function renderizarEstructura(app, perfil) {
    const esAdmin = perfil.rol === ROLES.ADMINISTRADOR;
    const opciones = NAVEGACION
        .filter((item) => !item.admin || esAdmin)
        .map((item) => `<a class="menu__enlace" href="#${item.ruta}" data-ruta="${item.ruta}">${icono(item.ruta)}<span>${item.etiqueta}</span></a>`)
        .join('');

    app.innerHTML = `
        <div class="aplicacion">
            <aside class="barra-lateral" id="barra-lateral">
                <div class="marca marca--clara barra-lateral__marca"><span class="marca__simbolo">E</span><span>ElectroStock</span></div>
                <p class="barra-lateral__seccion">Navegacion</p>
                <nav class="menu" aria-label="Menu principal">${opciones}</nav>
                <div class="barra-lateral__perfil">
                    <span class="avatar"></span>
                    <div><strong class="perfil-nombre"></strong><small class="perfil-rol"></small></div>
                    <button class="boton-icono boton-salir" type="button" title="Cerrar sesion" aria-label="Cerrar sesion">${icono('salir')}</button>
                </div>
            </aside>
            <div class="aplicacion__cuerpo">
                <header class="encabezado">
                    <button class="boton-icono encabezado__menu" type="button" aria-label="Abrir menu" aria-controls="barra-lateral">${icono('menu')}</button>
                    <div><p class="encabezado__saludo">Panel de control</p><h1 id="titulo-pagina">Inicio</h1></div>
                    <div class="encabezado__usuario"><span class="encabezado__nombre"></span><span class="avatar avatar--pequeno"></span></div>
                </header>
                <main id="contenido-principal" class="contenido" tabindex="-1">
                    <div id="vista"></div>
                </main>
            </div>
            <button class="menu-fondo" type="button" aria-label="Cerrar menu"></button>
        </div>`;

    app.querySelectorAll('.avatar').forEach((avatar) => { avatar.textContent = iniciales(perfil.nombre); });
    app.querySelector('.perfil-nombre').textContent = perfil.nombre;
    app.querySelector('.perfil-rol').textContent = esAdmin ? 'Administrador' : 'Empleado';
    app.querySelector('.encabezado__nombre').textContent = perfil.nombre;

    const alternarMenu = () => app.querySelector('.aplicacion').classList.toggle('aplicacion--menu-abierto');
    app.querySelector('.encabezado__menu').addEventListener('click', alternarMenu);
    app.querySelector('.menu-fondo').addEventListener('click', alternarMenu);
    app.querySelector('.menu').addEventListener('click', () => app.querySelector('.aplicacion').classList.remove('aplicacion--menu-abierto'));
}

export function actualizarRutaActiva(app, ruta, titulo) {
    app.querySelectorAll('.menu__enlace').forEach((enlace) => {
        const activa = enlace.dataset.ruta === ruta;
        enlace.classList.toggle('menu__enlace--activo', activa);
        if (activa) enlace.setAttribute('aria-current', 'page');
        else enlace.removeAttribute('aria-current');
    });
    const tituloPagina = app.querySelector('#titulo-pagina');
    if (tituloPagina) tituloPagina.textContent = titulo;
}
