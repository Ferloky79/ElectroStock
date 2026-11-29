import { crearCelda, crearElemento, crearEstado } from '../utils/dom.js';
import { formatearNumero } from '../utils/formato.js';
import { ROLES } from '../utils/constantes.js';
import {
    abrirDialogo,
    boton,
    botonesAccion,
    configurarCierreDialogo,
    encabezadoPagina,
    filaVacia
} from './componentes.js';

function prepararDialogo(contenedor, selector) {
    const dialogo = contenedor.querySelector(selector);
    configurarCierreDialogo(dialogo);
    return dialogo;
}

export function renderizarUsuarios(contenedor, usuarios, acciones) {
    contenedor.innerHTML = `
        <div class="pagina-encabezado"><div><h2>Gestion de usuarios</h2><p>Administra el acceso y los roles del personal.</p></div><button class="boton boton--primario" id="nuevo-usuario" type="button">+ Nuevo usuario</button></div>
        <article class="tarjeta"><div class="filtros"><label class="buscador"><span aria-hidden="true">⌕</span><input id="buscar-usuario" type="search" placeholder="Buscar por nombre o correo" aria-label="Buscar usuarios"></label><select id="filtro-rol" aria-label="Filtrar por rol"><option value="">Todos los roles</option><option value="ADMINISTRADOR">Administrador</option><option value="EMPLEADO">Empleado</option></select></div><div class="tabla-contenedor"><table><thead><tr><th>Usuario</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead><tbody></tbody></table></div></article>
        <dialog class="dialogo" id="dialogo-usuario"><form method="dialog" class="dialogo__contenido" id="form-usuario"><div class="dialogo__encabezado"><div><p class="sobrelinea">Administracion</p><h3>Nuevo usuario</h3></div><button class="boton-icono" type="button" data-cerrar-dialogo aria-label="Cerrar">×</button></div><input type="hidden" name="idUsuario"><div class="form-rejilla"><div class="campo campo--completo"><label for="usuario-nombre">Nombre completo *</label><input id="usuario-nombre" name="nombre" required maxlength="120"></div><div class="campo campo--completo"><label for="usuario-correo">Correo electronico *</label><input id="usuario-correo" name="correo" type="email" required></div><div class="campo"><label for="usuario-rol">Rol *</label><select id="usuario-rol" name="rol" required><option value="EMPLEADO">Empleado</option><option value="ADMINISTRADOR">Administrador</option></select></div><div class="campo" data-campo-password><label for="usuario-password">Contrasena *</label><input id="usuario-password" name="password" type="password" minlength="10" autocomplete="new-password"><small>Minimo 10 caracteres.</small></div></div><div class="dialogo__acciones"><button class="boton boton--secundario" type="button" data-cerrar-dialogo>Cancelar</button><button class="boton boton--primario" type="submit">Guardar usuario</button></div></form></dialog>`;

    const cuerpo = contenedor.querySelector('tbody');
    const dialogo = prepararDialogo(contenedor, '#dialogo-usuario');
    const formulario = contenedor.querySelector('#form-usuario');

    const dibujar = () => {
        const termino = contenedor.querySelector('#buscar-usuario').value.toLowerCase().trim();
        const rol = contenedor.querySelector('#filtro-rol').value;
        const filtrados = usuarios.filter((usuario) => (!termino || `${usuario.nombre} ${usuario.correo}`.toLowerCase().includes(termino)) && (!rol || usuario.rol === rol));
        cuerpo.replaceChildren();
        filtrados.forEach((usuario) => {
            const fila = crearElemento('tr');
            const identidad = crearElemento('td');
            identidad.append(crearElemento('div', { className: 'identidad-tabla' }, [crearElemento('span', { className: 'avatar avatar--tabla', text: usuario.nombre.slice(0, 2).toUpperCase() }), crearElemento('strong', { text: usuario.nombre })]));
            fila.append(identidad, crearCelda(usuario.correo));
            const celdaRol = crearElemento('td');
            celdaRol.append(crearElemento('span', { className: `insignia insignia--rol-${usuario.rol.toLowerCase()}`, text: usuario.rol === ROLES.ADMINISTRADOR ? 'Administrador' : 'Empleado' }));
            const celdaEstado = crearElemento('td');
            celdaEstado.append(crearEstado(usuario.activo));
            const celdaAcciones = crearElemento('td');
            celdaAcciones.append(botonesAccion({
                activo: usuario.activo,
                editar: () => {
                    formulario.reset();
                    formulario.idUsuario.value = usuario.id_usuario;
                    formulario.nombre.value = usuario.nombre;
                    formulario.correo.value = usuario.correo;
                    formulario.rol.value = usuario.rol;
                    formulario.querySelector('[data-campo-password]').hidden = true;
                    formulario.querySelector('h3').textContent = 'Editar usuario';
                    abrirDialogo(dialogo);
                },
                estado: () => acciones.onEstado(usuario)
            }));
            fila.append(celdaRol, celdaEstado, celdaAcciones);
            cuerpo.append(fila);
        });
        if (!filtrados.length) cuerpo.append(filaVacia(5));
    };

    contenedor.querySelector('#nuevo-usuario').addEventListener('click', () => {
        formulario.reset();
        formulario.idUsuario.value = '';
        formulario.querySelector('[data-campo-password]').hidden = false;
        formulario.querySelector('h3').textContent = 'Nuevo usuario';
        abrirDialogo(dialogo);
    });
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        acciones.onGuardar(Object.fromEntries(new FormData(formulario)), formulario.querySelector('[type="submit"]'), dialogo);
    });
    contenedor.querySelector('#buscar-usuario').addEventListener('input', dibujar);
    contenedor.querySelector('#filtro-rol').addEventListener('change', dibujar);
    dibujar();
}

export function renderizarCategorias(contenedor, categorias, acciones) {
    contenedor.innerHTML = `
        <div class="pagina-encabezado"><div><h2>Categorias</h2><p>Organiza los productos por tipo de electrodomestico.</p></div><button class="boton boton--primario" id="nueva-categoria" type="button">+ Nueva categoria</button></div>
        <article class="tarjeta"><div class="filtros"><label class="buscador"><span aria-hidden="true">⌕</span><input id="buscar-categoria" type="search" placeholder="Buscar categoria" aria-label="Buscar categorias"></label></div><div class="tabla-contenedor"><table><thead><tr><th>Nombre</th><th>Descripcion</th><th>Estado</th><th>Acciones</th></tr></thead><tbody></tbody></table></div></article>
        <dialog class="dialogo" id="dialogo-categoria"><form method="dialog" class="dialogo__contenido" id="form-categoria"><div class="dialogo__encabezado"><div><p class="sobrelinea">Catalogo</p><h3>Nueva categoria</h3></div><button class="boton-icono" type="button" data-cerrar-dialogo aria-label="Cerrar">×</button></div><input type="hidden" name="idCategoria"><div class="campo"><label for="categoria-nombre">Nombre *</label><input id="categoria-nombre" name="nombre" required maxlength="80"></div><div class="campo"><label for="categoria-descripcion">Descripcion</label><textarea id="categoria-descripcion" name="descripcion" rows="4" maxlength="300"></textarea></div><div class="dialogo__acciones"><button class="boton boton--secundario" type="button" data-cerrar-dialogo>Cancelar</button><button class="boton boton--primario" type="submit">Guardar categoria</button></div></form></dialog>`;
    const cuerpo = contenedor.querySelector('tbody');
    const dialogo = prepararDialogo(contenedor, '#dialogo-categoria');
    const formulario = contenedor.querySelector('#form-categoria');
    const dibujar = () => {
        const termino = contenedor.querySelector('#buscar-categoria').value.toLowerCase().trim();
        const filtradas = categorias.filter((item) => !termino || `${item.nombre} ${item.descripcion ?? ''}`.toLowerCase().includes(termino));
        cuerpo.replaceChildren();
        filtradas.forEach((categoria) => {
            const fila = crearElemento('tr');
            fila.append(crearCelda(categoria.nombre, 'texto-fuerte'), crearCelda(categoria.descripcion));
            const estado = crearElemento('td'); estado.append(crearEstado(categoria.activo));
            const accionesCelda = crearElemento('td'); accionesCelda.append(botonesAccion({ activo: categoria.activo, editar: () => {
                formulario.reset(); formulario.idCategoria.value = categoria.id_categoria; formulario.nombre.value = categoria.nombre; formulario.descripcion.value = categoria.descripcion ?? ''; formulario.querySelector('h3').textContent = 'Editar categoria'; abrirDialogo(dialogo);
            }, estado: () => acciones.onEstado(categoria) }));
            fila.append(estado, accionesCelda); cuerpo.append(fila);
        });
        if (!filtradas.length) cuerpo.append(filaVacia(4));
    };
    contenedor.querySelector('#nueva-categoria').addEventListener('click', () => { formulario.reset(); formulario.idCategoria.value = ''; formulario.querySelector('h3').textContent = 'Nueva categoria'; abrirDialogo(dialogo); });
    formulario.addEventListener('submit', (evento) => { evento.preventDefault(); acciones.onGuardar(Object.fromEntries(new FormData(formulario)), formulario.querySelector('[type="submit"]'), dialogo); });
    contenedor.querySelector('#buscar-categoria').addEventListener('input', dibujar);
    dibujar();
}

export function renderizarProveedores(contenedor, proveedores, acciones) {
    contenedor.innerHTML = `
        <div class="pagina-encabezado"><div><h2>Proveedores</h2><p>Gestiona la informacion de los proveedores principales.</p></div><button class="boton boton--primario" id="nuevo-proveedor" type="button">+ Nuevo proveedor</button></div>
        <article class="tarjeta"><div class="filtros"><label class="buscador"><span aria-hidden="true">⌕</span><input id="buscar-proveedor" type="search" placeholder="Buscar proveedor" aria-label="Buscar proveedores"></label></div><div class="tabla-contenedor"><table><thead><tr><th>Proveedor</th><th>Contacto</th><th>Direccion</th><th>Estado</th><th>Acciones</th></tr></thead><tbody></tbody></table></div></article>
        <dialog class="dialogo" id="dialogo-proveedor"><form method="dialog" class="dialogo__contenido dialogo__contenido--ancho" id="form-proveedor"><div class="dialogo__encabezado"><div><p class="sobrelinea">Abastecimiento</p><h3>Nuevo proveedor</h3></div><button class="boton-icono" type="button" data-cerrar-dialogo aria-label="Cerrar">×</button></div><input type="hidden" name="idProveedor"><div class="form-rejilla"><div class="campo campo--completo"><label for="proveedor-nombre">Nombre *</label><input id="proveedor-nombre" name="nombre" required></div><div class="campo"><label for="proveedor-telefono">Telefono</label><input id="proveedor-telefono" name="telefono" type="tel"></div><div class="campo"><label for="proveedor-correo">Correo</label><input id="proveedor-correo" name="correo" type="email"></div><div class="campo campo--completo"><label for="proveedor-direccion">Direccion</label><textarea id="proveedor-direccion" name="direccion" rows="3"></textarea></div></div><div class="dialogo__acciones"><button class="boton boton--secundario" type="button" data-cerrar-dialogo>Cancelar</button><button class="boton boton--primario" type="submit">Guardar proveedor</button></div></form></dialog>`;
    const cuerpo = contenedor.querySelector('tbody');
    const dialogo = prepararDialogo(contenedor, '#dialogo-proveedor');
    const formulario = contenedor.querySelector('#form-proveedor');
    const dibujar = () => {
        const termino = contenedor.querySelector('#buscar-proveedor').value.toLowerCase().trim();
        const filtrados = proveedores.filter((item) => !termino || `${item.nombre} ${item.correo ?? ''} ${item.telefono ?? ''}`.toLowerCase().includes(termino));
        cuerpo.replaceChildren();
        filtrados.forEach((proveedor) => {
            const fila = crearElemento('tr');
            fila.append(crearCelda(proveedor.nombre, 'texto-fuerte'), crearCelda([proveedor.telefono, proveedor.correo].filter(Boolean).join(' · ')), crearCelda(proveedor.direccion));
            const estado = crearElemento('td'); estado.append(crearEstado(proveedor.activo));
            const accionesCelda = crearElemento('td'); accionesCelda.append(botonesAccion({ activo: proveedor.activo, editar: () => {
                formulario.reset(); formulario.idProveedor.value = proveedor.id_proveedor; formulario.nombre.value = proveedor.nombre; formulario.telefono.value = proveedor.telefono ?? ''; formulario.correo.value = proveedor.correo ?? ''; formulario.direccion.value = proveedor.direccion ?? ''; formulario.querySelector('h3').textContent = 'Editar proveedor'; abrirDialogo(dialogo);
            }, estado: () => acciones.onEstado(proveedor) }));
            fila.append(estado, accionesCelda); cuerpo.append(fila);
        });
        if (!filtrados.length) cuerpo.append(filaVacia(5));
    };
    contenedor.querySelector('#nuevo-proveedor').addEventListener('click', () => { formulario.reset(); formulario.idProveedor.value = ''; formulario.querySelector('h3').textContent = 'Nuevo proveedor'; abrirDialogo(dialogo); });
    formulario.addEventListener('submit', (evento) => { evento.preventDefault(); acciones.onGuardar(Object.fromEntries(new FormData(formulario)), formulario.querySelector('[type="submit"]'), dialogo); });
    contenedor.querySelector('#buscar-proveedor').addEventListener('input', dibujar);
    dibujar();
}

export function renderizarProductos(contenedor, { productos, categorias, proveedores, esAdmin }, acciones) {
    const nuevo = esAdmin ? '<button class="boton boton--primario" id="nuevo-producto" type="button">+ Nuevo producto</button>' : '';
    contenedor.innerHTML = `
        <div class="pagina-encabezado"><div><h2>Productos e inventario</h2><p>Consulta las existencias y la informacion del catalogo.</p></div>${nuevo}</div>
        <article class="tarjeta"><div class="filtros filtros--multiples"><label class="buscador"><span aria-hidden="true">⌕</span><input id="buscar-producto" type="search" placeholder="Buscar por nombre o codigo" aria-label="Buscar productos"></label><select id="filtro-categoria" aria-label="Filtrar por categoria"><option value="">Todas las categorias</option></select><select id="filtro-estado" aria-label="Filtrar por estado"><option value="">Todos</option><option value="activo">Activos</option><option value="inactivo">Inactivos</option><option value="bajo">Stock bajo</option></select></div><div class="tabla-contenedor"><table><thead><tr><th>Producto</th><th>Categoria</th><th>Proveedor</th><th>Marca / Modelo</th><th class="texto-derecha">Stock</th><th class="texto-derecha">Minimo</th><th>Estado</th>${esAdmin ? '<th>Acciones</th>' : ''}</tr></thead><tbody></tbody></table></div></article>
        ${esAdmin ? '<dialog class="dialogo" id="dialogo-producto"><form method="dialog" class="dialogo__contenido dialogo__contenido--ancho" id="form-producto"><div class="dialogo__encabezado"><div><p class="sobrelinea">Catalogo</p><h3>Nuevo producto</h3></div><button class="boton-icono" type="button" data-cerrar-dialogo aria-label="Cerrar">×</button></div><input type="hidden" name="idProducto"><div class="form-rejilla"><div class="campo"><label for="producto-codigo">Codigo *</label><input id="producto-codigo" name="codigo" required></div><div class="campo"><label for="producto-nombre">Nombre *</label><input id="producto-nombre" name="nombre" required></div><div class="campo"><label for="producto-marca">Marca *</label><input id="producto-marca" name="marca" required></div><div class="campo"><label for="producto-modelo">Modelo *</label><input id="producto-modelo" name="modelo" required></div><div class="campo"><label for="producto-categoria">Categoria *</label><select id="producto-categoria" name="idCategoria" required></select></div><div class="campo"><label for="producto-proveedor">Proveedor *</label><select id="producto-proveedor" name="idProveedor" required></select></div><div class="campo"><label for="producto-minimo">Stock minimo *</label><input id="producto-minimo" name="stockMinimo" type="number" min="0" step="1" value="5" required></div><div class="nota-formulario campo--completo"><b>Stock inicial: 0</b><span>Las existencias solo cambian al registrar entradas o salidas.</span></div></div><div class="dialogo__acciones"><button class="boton boton--secundario" type="button" data-cerrar-dialogo>Cancelar</button><button class="boton boton--primario" type="submit">Guardar producto</button></div></form></dialog>' : ''}`;
    const filtroCategoria = contenedor.querySelector('#filtro-categoria');
    categorias.forEach((categoria) => filtroCategoria.append(crearElemento('option', { value: categoria.id_categoria, text: categoria.nombre })));
    const cuerpo = contenedor.querySelector('tbody');
    const dibujar = () => {
        const termino = contenedor.querySelector('#buscar-producto').value.toLowerCase().trim();
        const categoria = filtroCategoria.value;
        const estado = contenedor.querySelector('#filtro-estado').value;
        const filtrados = productos.filter((producto) => {
            const coincideTexto = !termino || `${producto.codigo} ${producto.nombre}`.toLowerCase().includes(termino);
            const coincideCategoria = !categoria || String(producto.id_categoria) === categoria;
            const coincideEstado = !estado || (estado === 'activo' && producto.activo) || (estado === 'inactivo' && !producto.activo) || (estado === 'bajo' && producto.activo && producto.stock <= producto.stock_minimo);
            return coincideTexto && coincideCategoria && coincideEstado;
        });
        cuerpo.replaceChildren();
        filtrados.forEach((producto) => {
            const fila = crearElemento('tr');
            const productoCelda = crearElemento('td'); productoCelda.append(crearElemento('div', { className: 'producto-tabla' }, [crearElemento('span', { className: 'producto-tabla__icono', text: '□' }), crearElemento('div', {}, [crearElemento('strong', { text: producto.nombre }), crearElemento('small', { text: producto.codigo })])]));
            fila.append(productoCelda, crearCelda(producto.categoria?.nombre), crearCelda(producto.proveedor?.nombre), crearCelda(`${producto.marca} · ${producto.modelo}`));
            const stock = crearElemento('td', { className: `texto-derecha texto-fuerte ${producto.stock <= producto.stock_minimo ? 'texto-alerta' : ''}`, text: formatearNumero(producto.stock) });
            fila.append(stock, crearCelda(formatearNumero(producto.stock_minimo), 'texto-derecha'));
            const estadoCelda = crearElemento('td'); estadoCelda.append(crearEstado(producto.activo)); fila.append(estadoCelda);
            if (esAdmin) {
                const accionesCelda = crearElemento('td'); accionesCelda.append(botonesAccion({ activo: producto.activo, editar: () => acciones.onEditar(producto), estado: () => acciones.onEstado(producto) })); fila.append(accionesCelda);
            }
            cuerpo.append(fila);
        });
        if (!filtrados.length) cuerpo.append(filaVacia(esAdmin ? 8 : 7));
    };
    ['#buscar-producto', '#filtro-categoria', '#filtro-estado'].forEach((selector) => contenedor.querySelector(selector).addEventListener(selector.includes('buscar') ? 'input' : 'change', dibujar));
    if (esAdmin) {
        const dialogo = prepararDialogo(contenedor, '#dialogo-producto');
        const formulario = contenedor.querySelector('#form-producto');
        const selectCategoria = formulario.idCategoria;
        const selectProveedor = formulario.idProveedor;
        categorias.filter((item) => item.activo).forEach((item) => selectCategoria.append(crearElemento('option', { value: item.id_categoria, text: item.nombre })));
        proveedores.filter((item) => item.activo).forEach((item) => selectProveedor.append(crearElemento('option', { value: item.id_proveedor, text: item.nombre })));
        const abrirProducto = (producto = null) => {
            formulario.reset(); formulario.idProducto.value = producto?.id_producto ?? ''; formulario.codigo.value = producto?.codigo ?? ''; formulario.nombre.value = producto?.nombre ?? ''; formulario.marca.value = producto?.marca ?? ''; formulario.modelo.value = producto?.modelo ?? ''; formulario.stockMinimo.value = producto?.stock_minimo ?? 5; formulario.idCategoria.value = producto?.id_categoria ?? selectCategoria.options[0]?.value ?? ''; formulario.idProveedor.value = producto?.id_proveedor ?? selectProveedor.options[0]?.value ?? ''; formulario.querySelector('h3').textContent = producto ? 'Editar producto' : 'Nuevo producto'; abrirDialogo(dialogo);
        };
        contenedor.querySelector('#nuevo-producto').addEventListener('click', () => abrirProducto());
        acciones.registrarAperturaEdicion(abrirProducto);
        formulario.addEventListener('submit', (evento) => { evento.preventDefault(); acciones.onGuardar(Object.fromEntries(new FormData(formulario)), formulario.querySelector('[type="submit"]'), dialogo); });
    }
    dibujar();
}
