const FORMATO_NUMERO = new Intl.NumberFormat('es-EC');
const FORMATO_FECHA = new Intl.DateTimeFormat('es-EC', {
    dateStyle: 'medium',
    timeStyle: 'short'
});

export function formatearNumero(valor) {
    return FORMATO_NUMERO.format(Number(valor) || 0);
}

export function formatearFecha(valor) {
    if (!valor) return '—';
    return FORMATO_FECHA.format(new Date(valor));
}

export function fechaParaFiltro(valor) {
    if (!valor) return '';
    const fecha = new Date(valor);
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

export function iniciales(nombre) {
    return String(nombre ?? 'U')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte[0].toUpperCase())
        .join('');
}
