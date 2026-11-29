import test from 'node:test';
import assert from 'node:assert/strict';
import {
    correoValido,
    enteroNoNegativo,
    enteroPositivo,
    normalizarCodigo,
    textoRequerido
} from '../../js/utils/validaciones.js';

test('valida campos de texto obligatorios', () => {
    assert.equal(textoRequerido(' Refrigeradora '), true);
    assert.equal(textoRequerido('   '), false);
    assert.equal(textoRequerido(null), false);
});

test('valida correos con estructura basica', () => {
    assert.equal(correoValido('admin@electrostock.example'), true);
    assert.equal(correoValido('correo-invalido'), false);
});

test('acepta cantidades enteras positivas y rechaza valores invalidos', () => {
    assert.equal(enteroPositivo('5'), true);
    assert.equal(enteroPositivo('0'), false);
    assert.equal(enteroPositivo('1.5'), false);
    assert.equal(enteroPositivo('-2'), false);
});

test('acepta cero para stock minimo', () => {
    assert.equal(enteroNoNegativo(0), true);
    assert.equal(enteroNoNegativo(-1), false);
});

test('normaliza codigos de producto', () => {
    assert.equal(normalizarCodigo('  elec-001 '), 'ELEC-001');
});
