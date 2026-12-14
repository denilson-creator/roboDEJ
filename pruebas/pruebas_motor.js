// Pruebas del compilador y del intérprete (se ejecutan con: node pruebas/pruebas_motor.js)
const { cargar } = require('./cargar.js');

const RD = cargar([
    'js/config.js',
    'js/compilador/tokens.js',
    'js/compilador/tokenizador.js',
    'js/compilador/automata.js',
    'js/compilador/semantico.js',
    'js/compilador/errores.js',
    'js/compilador/compilador.js',
    'js/motor/mundo.js',
    'js/motor/interprete.js',
    'js/datos/niveles.js'
]);

let fallos = 0;
const ok = (cond, msg) => {
    if (!cond) {
        fallos++;
        console.log('  FALLO:', msg);
    }
};

/*
 * Ejecuta un programa completo sobre un mapa y devuelve el último evento
 */
function correr(nivel, codigo, indiceVariante = null) {
    const c = RD.compilar(codigo, RD.robotsDeNivel(nivel));
    if (!c.ok) {
        return { estado: 'compilacion', error: c.error };
    }
    const { mapa } = RD.elegirMapa(nivel, indiceVariante);
    const mundo = new RD.Mundo(mapa, nivel.bateria);
    const interp = new RD.Interprete(c.ast, mundo, { modoLibre: !!nivel.libre });
    let ev;
    let n = 0;
    do {
        ev = interp.paso();
        n++;
    } while ((ev.estado === 'sigue' || ev.estado === 'parada') && n < 2000);
    ev.turnos = interp.turno;
    return ev;
}

console.log('1) Soluciones de referencia de los 16 niveles (todas las variantes)');
for (const nivel of RD.NIVELES) {
    const variantes = nivel.variantes ? nivel.variantes.length : 1;
    for (let v = 0; v < variantes; v++) {
        const ev = correr(nivel, nivel.solucion, v);
        ok(
            ev.estado === 'victoria',
            'nivel ' +
                nivel.numero +
                ' variante ' +
                v +
                ' -> ' +
                ev.estado +
                ' ' +
                (ev.error ? ev.error.codigo + ': ' + ev.error.que : '')
        );
    }
    const lineas = RD.contarLineas(nivel.solucion);
    ok(
        lineas === nivel.optimo,
        'nivel ' + nivel.numero + ' optimo ' + nivel.optimo + ' pero la solución tiene ' + lineas + ' líneas'
    );
    console.log('   nivel', nivel.numero, nivel.nombre, '- variantes:', variantes, '- líneas:', lineas);
}

console.log('2) Errores de ejecución esperados');
const N = n => RD.NIVELES[n - 1];
const casos = [
    [N(1), 'ROBOT r1\nINICIO\n  AVANZA 5\nFIN', 'choque-borde'],
    [N(1), 'ROBOT r1\nINICIO\n  AVANZA 2\n  ENCIENDE\nFIN', 'nada-que-encender'],
    [N(1), 'ROBOT r1\nINICIO\n  AVANZA 3\nFIN', 'objetivo-incompleto'],
    [N(3), 'ROBOT r1\nINICIO\n  AVANZA 1\nFIN', 'choque-escalon'],
    [N(1), 'ROBOT r1\nINICIO\n  SALTA\nFIN', 'salto-sin-escalon'],
    [N(7), 'ROBOT r1\nINICIO\n  AVANZA 3\n  GIRA DERECHA\n  AVANZA 1\nFIN', 'choque-roca'],
    [N(1), 'ROBOT r1\nINICIO\n  REPITE 20\n    AVANZA 1\n    RETROCEDE 1\n  FIN_REPITE\nFIN', 'bateria-agotada'],
    [N(9), 'ROBOT r1\nINICIO\n  MIENTRAS SENSOR_FRENTE DESPEJADO\n    AVANZA 1\n  FIN_MIENTRAS\nFIN', 'sensor-apagado'],
    [N(9), 'ROBOT r1\nINICIO\n  MIENTRAS BATERIA > 0\n    GIRA DERECHA\n  FIN_MIENTRAS\nFIN', 'bucle-infinito'],
    [
        N(13),
        'ROBOT r1\nROBOT r2\nINICIO\n  MIENTRAS BATERIA > 0\n    PARA r2 GIRA DERECHA\n  FIN_MIENTRAS\nFIN',
        'bucle-sin-acciones'
    ],
    [N(15), 'ROBOT r1\nROBOT r2\nINICIO\n  AVANZA 4\n  ENCIENDE\nFIN', 'choque-robots'],
    [N(15), 'ROBOT r1\nROBOT r2\nINICIO\n  ESPERA AVISO\nFIN', 'bloqueo-mutuo'],
    [N(1), 'ROBOT r1\nINICIO\n  FUNCION f\n    EJECUTA f\n  FIN_FUNCION\n  EJECUTA f\nFIN', 'demasiada-recursion']
];
for (const [nivel, codigo, esperado] of casos) {
    const ev = correr(nivel, codigo, 0);
    const obtenido = ev.error ? ev.error.codigo : ev.estado;
    ok(obtenido === esperado, 'esperaba ' + esperado + ' y salió ' + obtenido + '\n' + codigo);
    console.log('   ', esperado.padEnd(22), '->', obtenido);
}

console.log('3) Puntos de parada');
{
    const nivel = N(1);
    const c = RD.compilar(nivel.solucion, ['r1']);
    const interp = new RD.Interprete(c.ast, new RD.Mundo(nivel.mapa, nivel.bateria), { puntosParada: new Set([4]) });
    const e1 = interp.paso();
    ok(e1.estado === 'sigue', 'primer paso avanza');
    let e;
    let paradas = 0;
    do {
        e = interp.paso();
        if (e.estado === 'parada') paradas++;
    } while (e.estado === 'sigue' || e.estado === 'parada');
    ok(
        paradas === 1 && e.estado === 'victoria',
        'se detiene una vez en la línea 4 y gana (' + paradas + ', ' + e.estado + ')'
    );
    console.log('    paradas:', paradas, 'final:', e.estado);
}

console.log('4) Error de compilación conocido');
{
    const ev = correr(N(1), 'ROBOT r1\nINICIO\n  REPITE 2\n    AVANZA 1\n  FIN_SI\nFIN');
    ok(ev.estado === 'compilacion' && ev.error.codigo === 'cierre-cruzado', 'cierre cruzado');
}

console.log('5) Caja de arena');
{
    const ev = correr(RD.CAJA_ARENA, RD.CAJA_ARENA.codigoInicial);
    ok(
        ev.estado === 'terminado',
        'caja de arena termina sin victoria: ' + ev.estado + (ev.error ? ' ' + ev.error.codigo : '')
    );
}

console.log(fallos === 0 ? '\nTODAS LAS PRUEBAS PASARON' : '\n' + fallos + ' FALLO(S)');
process.exit(fallos === 0 ? 0 : 1);
