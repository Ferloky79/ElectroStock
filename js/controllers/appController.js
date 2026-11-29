import {
    cerrarSesion,
    iniciarSesion,
    observarAutenticacion,
    restaurarSesion
} from '../services/authService.js';
import {
    cambiarEstadoCategoria,
    guardarCategoria,
    obtenerCategorias
} from '../services/categoriaService.js';
import {
    cambiarEstadoProveedor,
    guardarProveedor,
    obtenerProveedores
} from '../services/proveedorService.js';
import {
    cambiarEstadoProducto,
    guardarProducto,
    obtenerProductos
} from '../services/productoService.js';
import {
    cambiarEstadoUsuario,
    guardarUsuario,
    obtenerUsuarios
} from '../services/usuarioService.js';
import { agruparExistenciasPorCategoria, obtenerAlertasStock } from '../services/inventarioService.js';
import { confirmarMovimiento, obtenerMovimientos } from '../services/movimientoService.js';
import { generarReporteExistencias, generarReporteMovimientos } from '../services/reporteService.js';
import { ROLES, RUTAS_ADMINISTRADOR, RUTAS_VALIDAS, TIPOS_MOVIMIENTO } from '../utils/constantes.js';
import { establecerBotonCargando, mostrarCargando } from '../utils/dom.js';
import { mensajeParaError } from '../utils/errores.js';
import { MENSAJES, confirmar, mostrarMensaje } from '../utils/mensajes.js';
import { correoValido, textoRequerido } from '../utils/validaciones.js';
import {
    actualizarRutaActiva,
    renderizarCargaInicial,
    renderizarEstructura,
    renderizarLogin
} from '../views/layout.js';
import { renderizarDashboard } from '../views/dashboardView.js';
import {
    renderizarCategorias,
    renderizarProductos,
    renderizarProveedores,
    renderizarUsuarios
} from '../views/adminView.js';
import { renderizarMovimientos, renderizarRegistroMovimiento } from '../views/movimientoView.js';
import { renderizarReportes } from '../views/reporteView.js';

const TITULOS = {
    inicio: 'Inicio',
    usuarios: 'Usuarios',
    categorias: 'Categorias',
    proveedores: 'Proveedores',
    productos: 'Productos e inventario',
    entradas: 'Registro de entradas',
    salidas: 'Registro de salidas',
    movimientos: 'Historial de movimientos',
    reportes: 'Reportes'
};

export class AppController {
    constructor(app) {
        this.app = app;
        this.perfil = null;
        this.procesandoRuta = false;
        this.dejarDeObservar = null;
    }

    async iniciar() {
        renderizarCargaInicial(this.app);
        window.addEventListener('hashchange', () => this.manejarRuta());
        this.dejarDeObservar = observarAutenticacion((evento) => {
            if (evento === 'SIGNED_OUT' && this.perfil) this.mostrarLogin();
        });

        try {
            this.perfil = await restaurarSesion();
        } catch {
            this.perfil = null;
        }

        if (!this.perfil) {
            this.mostrarLogin();
            return;
        }
        this.mostrarAplicacion();
    }

    mostrarLogin() {
        this.perfil = null;
        if (window.location.hash !== '#login') history.replaceState(null, '', '#login');
        renderizarLogin(this.app);
        const formulario = this.app.querySelector('#form-login');
        formulario.addEventListener('submit', (evento) => this.procesarLogin(evento));
    }

    async procesarLogin(evento) {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        const correo = formulario.correo.value.trim();
        const password = formulario.password.value;
        const errorVista = formulario.querySelector('#login-error');
        if (!correoValido(correo) || !textoRequerido(password)) {
            errorVista.textContent = MENSAJES.MSG_05;
            errorVista.hidden = false;
            return;
        }

        const boton = formulario.querySelector('[type="submit"]');
        establecerBotonCargando(boton, true, 'Iniciando sesion...');
        errorVista.hidden = true;
        try {
            this.perfil = await iniciarSesion(correo, password);
            mostrarMensaje(MENSAJES.MSG_01, 'exito');
            window.location.hash = '#inicio';
            this.mostrarAplicacion();
        } catch (error) {
            errorVista.textContent = error?.code === 'PERFIL_INVALIDO'
                ? 'La cuenta no tiene un perfil activo. Contacta al administrador.'
                : MENSAJES.MSG_02;
            errorVista.hidden = false;
        } finally {
            establecerBotonCargando(boton, false);
        }
    }

    mostrarAplicacion() {
        renderizarEstructura(this.app, this.perfil);
        this.app.querySelector('.boton-salir').addEventListener('click', () => this.procesarCierreSesion());
        if (!RUTAS_VALIDAS.has(this.rutaActual())) window.location.hash = '#inicio';
        this.manejarRuta();
    }

    rutaActual() {
        return window.location.hash.replace(/^#/, '').split('?')[0] || 'inicio';
    }

    esAdministrador() {
        return this.perfil?.rol === ROLES.ADMINISTRADOR;
    }

    async manejarRuta() {
        if (!this.perfil || this.procesandoRuta) return;
        let ruta = this.rutaActual();
        if (!RUTAS_VALIDAS.has(ruta)) ruta = 'inicio';
        if (RUTAS_ADMINISTRADOR.has(ruta) && !this.esAdministrador()) {
            mostrarMensaje(MENSAJES.MSG_14, 'error');
            window.location.hash = '#inicio';
            return;
        }
        const vista = this.app.querySelector('#vista');
        if (!vista) return;
        actualizarRutaActiva(this.app, ruta, TITULOS[ruta]);
        mostrarCargando(vista);
        this.procesandoRuta = true;
        try {
            const acciones = {
                inicio: () => this.cargarDashboard(vista),
                usuarios: () => this.cargarUsuarios(vista),
                categorias: () => this.cargarCategorias(vista),
                proveedores: () => this.cargarProveedores(vista),
                productos: () => this.cargarProductos(vista),
                entradas: () => this.cargarRegistroMovimiento(vista, TIPOS_MOVIMIENTO.ENTRADA),
                salidas: () => this.cargarRegistroMovimiento(vista, TIPOS_MOVIMIENTO.SALIDA),
                movimientos: () => this.cargarMovimientos(vista),
                reportes: () => this.cargarReportes(vista)
            };
            await acciones[ruta]();
            this.app.querySelector('#contenido-principal')?.focus({ preventScroll: true });
        } catch (error) {
            vista.innerHTML = '<div class="estado-error"><span>!</span><h2>No fue posible cargar la informacion</h2><p>Comprueba tu conexion e intenta nuevamente.</p><button class="boton boton--primario" type="button">Reintentar</button></div>';
            vista.querySelector('button').addEventListener('click', () => this.manejarRuta());
            mostrarMensaje(mensajeParaError(error), 'error');
        } finally {
            this.procesandoRuta = false;
        }
    }

    async recargarRuta() {
        this.procesandoRuta = false;
        await this.manejarRuta();
    }

    async procesarCierreSesion() {
        const aceptado = await confirmar({ titulo: 'Cerrar sesion', mensaje: '¿Deseas finalizar la sesion actual?', textoConfirmar: 'Cerrar sesion' });
        if (!aceptado) return;
        try {
            await cerrarSesion();
            this.mostrarLogin();
            mostrarMensaje(MENSAJES.MSG_15, 'informacion');
        } catch {
            mostrarMensaje(MENSAJES.MSG_13, 'error');
        }
    }

    async cargarDashboard(vista) {
        const [productos, movimientos, alertas] = await Promise.all([
            obtenerProductos(),
            obtenerMovimientos(),
            obtenerAlertasStock()
        ]);
        renderizarDashboard(vista, {
            productos,
            movimientos,
            alertas,
            existenciasPorCategoria: agruparExistenciasPorCategoria(productos)
        });
    }

    async cargarUsuarios(vista) {
        const usuarios = await obtenerUsuarios();
        renderizarUsuarios(vista, usuarios, {
            onGuardar: async (datos, boton, dialogo) => {
                if (!datos.idUsuario && String(datos.password).length < 10) {
                    mostrarMensaje('La contrasena debe tener al menos 10 caracteres.', 'advertencia');
                    return;
                }
                establecerBotonCargando(boton, true);
                try {
                    await guardarUsuario(datos);
                    dialogo.close();
                    mostrarMensaje(datos.idUsuario ? MENSAJES.MSG_04 : MENSAJES.MSG_03, 'exito');
                    await this.recargarRuta();
                } catch (error) { mostrarMensaje(error.message === 'VALIDACION' ? MENSAJES.MSG_05 : mensajeParaError(error), 'error'); }
                finally { establecerBotonCargando(boton, false); }
            },
            onEstado: (usuario) => this.confirmarCambioEstado('usuario', usuario.nombre, usuario.activo, () => cambiarEstadoUsuario(usuario.id_usuario, !usuario.activo))
        });
    }

    async cargarCategorias(vista) {
        const categorias = await obtenerCategorias();
        renderizarCategorias(vista, categorias, {
            onGuardar: async (datos, boton, dialogo) => this.ejecutarGuardado({ datos, boton, dialogo, guardar: guardarCategoria }),
            onEstado: (categoria) => this.confirmarCambioEstado('categoria', categoria.nombre, categoria.activo, () => cambiarEstadoCategoria(categoria.id_categoria, !categoria.activo))
        });
    }

    async cargarProveedores(vista) {
        const proveedores = await obtenerProveedores();
        renderizarProveedores(vista, proveedores, {
            onGuardar: async (datos, boton, dialogo) => this.ejecutarGuardado({ datos, boton, dialogo, guardar: guardarProveedor }),
            onEstado: (proveedor) => this.confirmarCambioEstado('proveedor', proveedor.nombre, proveedor.activo, () => cambiarEstadoProveedor(proveedor.id_proveedor, !proveedor.activo))
        });
    }

    async cargarProductos(vista) {
        const [productos, categorias, proveedores] = await Promise.all([obtenerProductos(), obtenerCategorias(), obtenerProveedores()]);
        let abrirEdicion = () => {};
        renderizarProductos(vista, { productos, categorias, proveedores, esAdmin: this.esAdministrador() }, {
            registrarAperturaEdicion: (funcion) => { abrirEdicion = funcion; },
            onEditar: (producto) => abrirEdicion(producto),
            onGuardar: async (datos, boton, dialogo) => this.ejecutarGuardado({ datos, boton, dialogo, guardar: guardarProducto, contexto: 'producto' }),
            onEstado: (producto) => this.confirmarCambioEstado('producto', producto.nombre, producto.activo, () => cambiarEstadoProducto(producto.id_producto, !producto.activo))
        });
    }

    async ejecutarGuardado({ datos, boton, dialogo, guardar, contexto = '' }) {
        establecerBotonCargando(boton, true);
        try {
            await guardar(datos);
            dialogo.close();
            mostrarMensaje(Object.values(datos)[0] ? MENSAJES.MSG_04 : MENSAJES.MSG_03, 'exito');
            await this.recargarRuta();
        } catch (error) {
            mostrarMensaje(error.message === 'VALIDACION' ? MENSAJES.MSG_05 : mensajeParaError(error, contexto), 'error');
        } finally {
            establecerBotonCargando(boton, false);
        }
    }

    async confirmarCambioEstado(tipo, nombre, activo, ejecutar) {
        const aceptado = await confirmar({
            titulo: activo ? `Desactivar ${tipo}` : `Activar ${tipo}`,
            mensaje: activo ? `${MENSAJES.MSG_11} ${nombre}` : `¿Deseas activar ${nombre}?`,
            textoConfirmar: activo ? 'Desactivar' : 'Activar',
            peligro: activo
        });
        if (!aceptado) return;
        try {
            await ejecutar();
            mostrarMensaje(MENSAJES.MSG_04, 'exito');
            await this.recargarRuta();
        } catch (error) {
            mostrarMensaje(mensajeParaError(error), 'error');
        }
    }

    async cargarRegistroMovimiento(vista, tipo) {
        const productos = await obtenerProductos({ soloActivos: true });
        renderizarRegistroMovimiento(vista, { tipo, productos }, {
            onErrorCantidad: (mensaje) => mostrarMensaje(mensaje, 'advertencia'),
            onConfirmar: async ({ detalles, observacion, boton }) => {
                const aceptado = await confirmar({
                    titulo: `Confirmar ${tipo.toLowerCase()}`,
                    mensaje: `Se registraran ${detalles.reduce((total, item) => total + item.cantidad, 0)} unidades. Esta operacion no puede editarse despues.`,
                    textoConfirmar: 'Confirmar movimiento'
                });
                if (!aceptado) return;
                establecerBotonCargando(boton, true, 'Registrando...');
                try {
                    const idMovimiento = await confirmarMovimiento(tipo, detalles, observacion);
                    mostrarMensaje(`${tipo === TIPOS_MOVIMIENTO.ENTRADA ? MENSAJES.MSG_07 : MENSAJES.MSG_08} Movimiento #${idMovimiento}.`, 'exito');
                    await this.recargarRuta();
                } catch (error) {
                    mostrarMensaje(error.message === 'VALIDACION' ? MENSAJES.MSG_05 : mensajeParaError(error), 'error');
                } finally { establecerBotonCargando(boton, false); }
            }
        });
    }

    async cargarMovimientos(vista) {
        renderizarMovimientos(vista, await obtenerMovimientos());
    }

    async cargarReportes(vista) {
        const categorias = await obtenerCategorias();
        renderizarReportes(vista, categorias, {
            onExistencias: async (filtros, boton) => this.ejecutarReporte(() => generarReporteExistencias(filtros), boton),
            onMovimientos: async (filtros, boton) => this.ejecutarReporte(() => generarReporteMovimientos(filtros), boton)
        });
    }

    async ejecutarReporte(generar, boton) {
        establecerBotonCargando(boton, true, 'Generando...');
        try {
            const datos = await generar();
            if (!datos.length) mostrarMensaje(MENSAJES.MSG_12, 'informacion');
            return datos;
        } catch (error) {
            mostrarMensaje(mensajeParaError(error), 'error');
            return null;
        } finally { establecerBotonCargando(boton, false); }
    }
}
