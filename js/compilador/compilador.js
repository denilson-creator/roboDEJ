/* ============================================================
 * ROBODEJ · COMPILADOR (fachada)
 *
 * Une las tres etapas:
 *
 *   código --> Tokenizador --> AnalizadorSintactico --> AST
 *                                                        |
 *                                 AnalizadorSemantico <--+
 *
 * Devuelve el AST listo para el intérprete, o el primer error
 * ya convertido en tarjeta didáctica.
 * ============================================================
 */

window.RD = window.RD || {};

RD.compilar = function (codigo, robotsNivel = null) {
    const tabla = new RD.TablaLexica();

    /*
     * Flujo de tokens (para mostrarlo en el modo
     * "Por dentro del compilador")
     */
    const tokens = new RD.Tokenizador(codigo, tabla).todos();

    /*
     * Análisis sintáctico: autómata + pila + AST
     */
    const parser = new RD.AnalizadorSintactico(new RD.Tokenizador(codigo, tabla), true);
    const valido = parser.analizar();

    if (!valido) {
        return {
            ok: false,
            etapa: parser.error.tipo,
            error: RD.describirError(parser.error),
            errorCrudo: parser.error,
            tokens: tokens,
            traza: parser.seguimiento,
            ast: null
        };
    }

    /*
     * Análisis semántico
     */
    const semantico = new RD.AnalizadorSemantico(parser.ast, robotsNivel);

    if (!semantico.analizar()) {
        const primero = semantico.errores[0];

        return {
            ok: false,
            etapa: 'semantico',
            error: RD.describirError(primero),
            errorCrudo: primero,
            tokens: tokens,
            traza: parser.seguimiento,
            ast: parser.ast,
            erroresSemanticos: semantico.errores
        };
    }

    return {
        ok: true,
        etapa: 'listo',
        error: null,
        tokens: tokens,
        traza: parser.seguimiento,
        ast: parser.ast,
        erroresSemanticos: []
    };
};

/*
 * Cuenta las líneas con instrucciones (sin ROBOT, INICIO, FIN,
 * líneas vacías ni comentarios). Sirve para el reto de estrellas.
 */
RD.contarLineas = function (codigo) {
    let total = 0;

    for (const bruta of codigo.split('\n')) {
        const linea = bruta.replace(/#.*$/, '').trim();

        if (linea === '') {
            continue;
        }
        if (/^(ROBOT\b|INICIO$|FIN$)/.test(linea)) {
            continue;
        }

        total++;
    }

    return total;
};

/*
 * Lista de instrucciones usadas en el programa (para la tarjeta
 * de victoria "Lo que usaste").
 */
RD.instruccionesUsadas = function (ast) {
    const usadas = new Set();

    const nombres = {
        avanza: 'AVANZA',
        retrocede: 'RETROCEDE',
        gira: 'GIRA',
        salta: 'SALTA',
        enciende: 'ENCIENDE',
        apaga: 'APAGA',
        detente: 'DETENTE',
        sensor: 'SENSOR',
        ejecuta: 'FUNCION',
        sigue: 'SIGUE',
        avisa: 'AVISA',
        espera: 'ESPERA',
        repite: 'REPITE',
        si: 'SI / SINO',
        mientras: 'MIENTRAS',
        para: 'PARA'
    };

    const visitar = lista => {
        for (const n of lista) {
            if (nombres[n.tipo]) {
                usadas.add(nombres[n.tipo]);
            }
            if (n.tipo === 'para') {
                visitar([n.instr]);
            }
            if (n.cuerpo) {
                visitar(n.cuerpo);
            }
            if (n.entonces) {
                visitar(n.entonces);
            }
            if (n.sino) {
                visitar(n.sino);
            }
            if (n.cond && n.cond.tipo === 'distancia') {
                usadas.add('DISTANCIA');
            }
            if (n.cond && n.cond.tipo === 'bateria') {
                usadas.add('BATERIA');
            }
        }
    };

    visitar(ast.cuerpo);

    for (const f of Object.values(ast.funciones)) {
        visitar(f.cuerpo);
    }

    return Array.from(usadas);
};
