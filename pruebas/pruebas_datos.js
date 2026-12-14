// Pruebas de datos y del traductor:
//   node pruebas/pruebas_datos.js
const { cargar } = require('./cargar');

const RD = cargar([
    'js/config.js',
    'js/compilador/tokens.js',
    'js/compilador/tokenizador.js',
    'js/compilador/automata.js',
    'js/compilador/semantico.js',
    'js/compilador/errores.js',
    'js/compilador/compilador.js',
    'js/compilador/traductor.js',
    'js/motor/mundo.js',
    'js/datos/niveles.js',
    'js/datos/conceptos.js',
    'js/datos/guia.js'
]);

let fallos = 0;

function verificar(condicion, mensaje) {
    if (!condicion) {
        fallos++;
        console.log('  ✗ ' + mensaje);
    }
}

/* 1) Conceptos */
console.log('1) Conceptos');
const ids = new Set(RD.CONCEPTOS.map(c => c.id));
verificar(ids.size === RD.CONCEPTOS.length, 'ids de conceptos repetidos');
verificar(RD.CONCEPTOS.length === 21, 'deben ser 21 conceptos (hay ' + RD.CONCEPTOS.length + ')');

for (const c of RD.CONCEPTOS) {
    verificar(
        RD.CATEGORIAS.some(k => k.id === c.categoria),
        c.id + ': categoría inexistente'
    );
    for (const campo of ['que', 'robodej', 'python', 'cpp', 'practica', 'error']) {
        verificar(typeof c[campo] === 'string' && c[campo].length > 0, c.id + ': falta ' + campo);
    }
    for (const r of c.relacionados) {
        verificar(ids.has(r), c.id + ': relacionado inexistente ' + r);
    }
}

for (const n of RD.NIVELES) {
    for (const id of n.desbloquea) {
        verificar(ids.has(id), 'nivel ' + n.numero + ': concepto inexistente ' + id);
    }
}

/* Todo concepto se puede conseguir: por nivel o por logro */
const porNivel = new Set(RD.NIVELES.flatMap(n => n.desbloquea));
for (const id of ids) {
    verificar(
        porNivel.has(id) || id === 'nombres-claros' || id === 'una-tarea',
        'concepto imposible de conseguir: ' + id
    );
}

/* Los conceptos de los errores existen */
const muestras = Object.keys(RD.CATALOGO_ERRORES);
for (const codigo of muestras) {
    const tarjeta = RD.describirError({
        codigo: codigo,
        tipo: 'sintactico',
        linea: 3,
        columna: 1,
        lexema: 'x',
        bloque: 'REPITE',
        robot: 'r1',
        casilla: '(1, 1)',
        nombre: 'f',
        faltan: 1,
        turnos: 400,
        diferencia: 2,
        otro: 'r2',
        disponibles: 'r1',
        declarados: 'r1',
        destino: 'r2',
        lider: 'r1'
    });
    verificar(ids.has(tarjeta.concepto), 'error ' + codigo + ': concepto inexistente ' + tarjeta.concepto);
    verificar(Array.isArray(tarjeta.pistas) && tarjeta.pistas.length >= 1, 'error ' + codigo + ': sin pistas');
}

/* 2) Guía */
console.log('2) Guía de instrucciones');
for (const carta of RD.GUIA) {
    verificar(
        RD.SECCIONES_GUIA.some(s => s.id === carta.seccion),
        carta.titulo + ': sección inexistente'
    );
    if (carta.mapa) {
        new RD.Mundo(carta.mapa, {});
    }
}

/* Cada palabra clave aparece en alguna carta */
const textoGuia = RD.GUIA.map(c => c.titulo + ' ' + (c.ejemplo || '') + ' ' + c.que).join(' ');
const claves = [
    'ROBOT',
    'INICIO',
    'FIN',
    'AVANZA',
    'RETROCEDE',
    'GIRA',
    'DERECHA',
    'IZQUIERDA',
    'SALTA',
    'ENCIENDE',
    'APAGA',
    'DETENTE',
    'ACTIVA_SENSOR',
    'FRENTE',
    'SENSOR_FRENTE',
    'OBSTACULO',
    'DESPEJADO',
    'BATERIA',
    'DISTANCIA',
    'REPITE',
    'FIN_REPITE',
    'SI',
    'SINO',
    'FIN_SI',
    'MIENTRAS',
    'FIN_MIENTRAS',
    'FUNCION',
    'FIN_FUNCION',
    'EJECUTA',
    'PARA',
    'SIGUE',
    'AVISA',
    'ESPERA',
    'AVISO'
];
for (const k of claves) {
    verificar(new RegExp('\\b' + k + '\\b').test(textoGuia), 'la guía no menciona ' + k);
}

/* Los ejemplos de la guía son código válido (dentro de un programa) */
for (const carta of RD.GUIA) {
    if (!carta.ejemplo || carta.seccion === 'juego' || carta.seccion === 'estructura' || /^ROBOT/.test(carta.ejemplo)) {
        continue;
    }
    const usaR2 = /\br2\b/.test(carta.ejemplo);
    const cabecera = usaR2 ? 'ROBOT r1\nROBOT r2\nINICIO\n' : 'ROBOT r1\nINICIO\n';
    const fuente = cabecera + carta.ejemplo + '\n' + (carta.titulo === 'EJECUTA nombre' ? '' : '') + 'FIN\n';
    let programa = fuente;
    if (carta.titulo === 'EJECUTA nombre') {
        programa = cabecera + 'FUNCION escalon\n  SALTA\nFIN_FUNCION\n' + carta.ejemplo + '\nFIN\n';
    }
    const r = RD.compilar(programa, null);
    verificar(r.ok, 'ejemplo de "' + carta.titulo + '" no compila: ' + (r.error && r.error.titulo));
}

/* 3) Traductor */
console.log('3) Traductor a Python y C++');
for (const n of RD.NIVELES) {
    const r = RD.compilar(n.solucion, RD.robotsDeNivel(n));
    verificar(r.ok, 'nivel ' + n.numero + ' no compila');
    const t = RD.traducir(r.ast);
    verificar(t.python.includes('from robodej import *'), 'nivel ' + n.numero + ': python sin cabecera');
    verificar(t.cpp.includes('int main()'), 'nivel ' + n.numero + ': c++ sin main');

    /* Llaves balanceadas en C++ */
    const abre = (t.cpp.match(/\{/g) || []).length;
    const cierra = (t.cpp.match(/\}/g) || []).length;
    verificar(abre === cierra, 'nivel ' + n.numero + ': llaves desbalanceadas en C++');

    /* Ninguna línea de Python termina en ":" sin cuerpo */
    const lineas = t.python.split('\n');
    lineas.forEach((l, i) => {
        if (/:\s*$/.test(l)) {
            const sangria = l.match(/^ */)[0].length;
            const siguiente = lineas[i + 1] || '';
            verificar(
                siguiente.match(/^ */)[0].length > sangria,
                'nivel ' + n.numero + ': bloque vacío en Python (' + l.trim() + ')'
            );
        }
    });

    if (n.numero === 8 || n.numero === 15) {
        console.log('\n--- Nivel ' + n.numero + ' en Python ---\n' + t.python + '\n--- en C++ ---\n' + t.cpp + '\n');
    }
}

/* 4) Código secreto */
console.log('4) Código secreto');
verificar(RD.huella(RD.codigoPremio()) === RD.CONFIG.huellaSecreta, 'la huella no coincide con el código');
verificar(RD.huella(' pila-lifo ') === RD.CONFIG.huellaSecreta, 'el código debe aceptar minúsculas y espacios');

console.log(fallos === 0 ? '\nTODAS LAS PRUEBAS DE DATOS PASARON' : '\nFALLARON ' + fallos + ' PRUEBAS');
process.exit(fallos === 0 ? 0 : 1);
