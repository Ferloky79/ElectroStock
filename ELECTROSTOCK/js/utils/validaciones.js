export function textoRequerido(valor) {
    return typeof valor === 'string' && valor.trim().length > 0;
}

export function correoValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor).trim());
}

export function enteroPositivo(valor) {
    const numero = Number(valor);
    return Number.isInteger(numero) && numero > 0;
}

export function enteroNoNegativo(valor) {
    const numero = Number(valor);
    return Number.isInteger(numero) && numero >= 0;
}

export function limpiarTexto(valor) {
    return String(valor ?? '').trim();
}

export function normalizarCodigo(valor) {
    return limpiarTexto(valor).toUpperCase();
}
