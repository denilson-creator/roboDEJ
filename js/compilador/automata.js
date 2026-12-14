/* ============================================================
 * ROBODEJ · ANALIZADOR SINTÁCTICO (AUTÓMATA + PILA)
 *
 * Igual que el analizador de figuras, recorre una tabla
 *
 *     transiciones[estado][token] -> estado siguiente
 *
 * y una segunda tabla, accionesPila, que indica qué hacer con la
 * pila de bloques (abrir SI, cerrar FIN_REPITE, etc.).
 *
 * Formalmente es un autómata de pila determinista:
 *
 *     M = (Q, Σ, Γ, δ, q0, Z0, F)
 *     Q  = {0, ..., 23}
 *     Γ  = {Z0, PROGRAMA, SI, SINO, REPITE, MIENTRAS, FUNCION}
 *     q0 = 0,  F = {22}
 *
 * Nuevo en el juego: mientras reconoce, también construye el
 * AST (árbol del programa). Cada línea completa se convierte en
 * un nodo; los bloques se cuelgan de su padre.
 * ============================================================
 */

window.RD = window.RD || {};

RD.AnalizadorSintactico = class AnalizadorSintactico {
    static FONDO = 'Z0';
    static ESTADO_SENTENCIA = 5;
    static ESTADO_FINAL = 22;

    /*
     * Palabra que cierra cada tipo de bloque.
     */
    static CIERRES = {
        PROGRAMA: 'FIN',
        SI: 'SINO o FIN_SI',
        SINO: 'FIN_SI',
        REPITE: 'FIN_REPITE',
        MIENTRAS: 'FIN_MIENTRAS',
        FUNCION: 'FIN_FUNCION'
    };

    constructor(tokenizador, seguimientoActivo = true) {
        this.tokenizador = tokenizador;
        this.seguimientoActivo = seguimientoActivo;
        this.estadoActual = 0;
        this.pila = [];
        this.seguimiento = [];
        this.error = null;
        this.ast = null;

        const T = RD.T;

        const relacionales = {
            [T.MENOR]: 18,
            [T.MAYOR]: 18,
            [T.MENORIG]: 18,
            [T.MAYORIG]: 18,
            [T.IGUALIG]: 18,
            [T.DIFERENTE]: 18
        };

        /*
         * Instrucciones simples: las que pueden ir solas en una
         * línea o después de PARA robot.
         */
        const simples = {
            [T.AVANZA]: 6,
            [T.RETROCEDE]: 6,
            [T.GIRA]: 8,
            [T.DETENTE]: 7,
            [T.SALTA]: 7,
            [T.ENCIENDE]: 7,
            [T.APAGA]: 7,
            [T.ACTIVA_SENSOR]: 9,
            [T.EJECUTA]: 10,
            [T.AVISA]: 13,
            [T.ESPERA]: 23
        };

        /*
         * Solo se almacenan transiciones válidas; una combinación
         * ausente representa un error sintáctico.
         *
         *  0-4   encabezado: ROBOT id NL ... INICIO NL
         *  5     inicio de sentencia (lazo principal)
         *  6-13  instrucciones simples y PARA
         *  14    REPITE n
         *  15-20 condiciones de SI / MIENTRAS
         *  21    FUNCION nombre
         *  23    ESPERA -> AVISO
         *  7     "fin de sentencia": solo espera NL
         *  22    estado final tras FIN
         */
        this.transiciones = {
            0: { [T.NL]: 0, [T.ROBOT]: 1 },
            1: { [T.ID]: 2 },
            2: { [T.NL]: 3 },
            3: { [T.NL]: 3, [T.ROBOT]: 1, [T.INICIO]: 4 },
            4: { [T.NL]: 5 },
            5: {
                [T.NL]: 5,
                ...simples,
                [T.PARA]: 11,
                [T.REPITE]: 14,
                [T.SI]: 15,
                [T.MIENTRAS]: 15,
                [T.FUNCION]: 21,
                [T.SINO]: 7,
                [T.FIN_SI]: 7,
                [T.FIN_REPITE]: 7,
                [T.FIN_MIENTRAS]: 7,
                [T.FIN_FUNCION]: 7,
                [T.FINPROG]: 22
            },
            6: { [T.NUM]: 7 },
            7: { [T.NL]: 5 },
            8: { [T.DERECHA]: 7, [T.IZQUIERDA]: 7 },
            9: { [T.FRENTE]: 7 },
            10: { [T.ID]: 7 },
            11: { [T.ID]: 12 },
            12: { ...simples, [T.SIGUE]: 13 },
            13: { [T.ID]: 7 },
            14: { [T.NUM]: 7 },
            15: {
                [T.SENSOR_FRENTE]: 16,
                [T.BATERIA]: 17,
                [T.DISTANCIA]: 19
            },
            16: { [T.OBSTACULO]: 7, [T.DESPEJADO]: 7 },
            17: relacionales,
            18: { [T.NUM]: 7 },
            19: { [T.ID]: 20 },
            20: { [T.ID]: 17 },
            21: { [T.ID]: 7 },
            22: { [T.NL]: 22, [T.FIN]: 22 },
            23: { [T.AVISO]: 7 }
        };

        /*
         * Acciones sobre la pila asociadas a una transición.
         *
         *   op       : apilar | desapilar | cambiar | ninguna
         *   simbolo  : lo que se apila o lo que queda en el tope
         *   requiere : símbolos que deben estar en el tope
         */
        const F = AnalizadorSintactico.FONDO;

        this.accionesPila = {
            3: {
                [T.INICIO]: { op: 'apilar', simbolo: 'PROGRAMA', requiere: [F] }
            },
            5: {
                [T.SI]: { op: 'apilar', simbolo: 'SI', requiere: null },
                [T.MIENTRAS]: { op: 'apilar', simbolo: 'MIENTRAS', requiere: null },
                [T.REPITE]: { op: 'apilar', simbolo: 'REPITE', requiere: null },
                [T.FUNCION]: { op: 'apilar', simbolo: 'FUNCION', requiere: ['PROGRAMA'] },
                [T.SINO]: { op: 'cambiar', simbolo: 'SINO', requiere: ['SI'] },
                [T.FIN_SI]: { op: 'desapilar', simbolo: null, requiere: ['SI', 'SINO'] },
                [T.FIN_REPITE]: { op: 'desapilar', simbolo: null, requiere: ['REPITE'] },
                [T.FIN_MIENTRAS]: { op: 'desapilar', simbolo: null, requiere: ['MIENTRAS'] },
                [T.FIN_FUNCION]: { op: 'desapilar', simbolo: null, requiere: ['FUNCION'] },
                [T.FINPROG]: { op: 'desapilar', simbolo: null, requiere: ['PROGRAMA'] }
            },
            22: {
                [T.FIN]: { op: 'ninguna', simbolo: null, requiere: [F] }
            }
        };
    }

    /* ========================================================
     * ANALIZAR
     *
     * Devuelve true si el programa es válido. El AST queda en
     * this.ast y el error (si hay) en this.error.
     * ========================================================
     */
    analizar() {
        const T = RD.T;

        this.estadoActual = 0;
        this.pila = [{ simbolo: AnalizadorSintactico.FONDO, linea: 0 }];
        this.seguimiento = [];
        this.error = null;
        this.constructor_ = new RD.ConstructorAST();

        let sentencia = [];
        let paso = 1;

        while (true) {
            const token = this.tokenizador.getToken();
            const estadoAnterior = this.estadoActual;

            /*
             * Error léxico
             */
            if (token.token === T.ERROR) {
                this.registrarPaso(paso, estadoAnterior, token, null, '');
                this.error = this.crearError(
                    'lexico',
                    token,
                    token.lexema === 'numero' ? 'lex-numero' : 'lex-caracter'
                );
                return false;
            }

            const estadoSiguiente = (this.transiciones[estadoAnterior] || {})[token.token];

            /*
             * Error sintáctico: no hay transición
             */
            if (estadoSiguiente === undefined) {
                this.registrarPaso(paso, estadoAnterior, token, null, '');
                this.error = this.crearError('sintactico', token, this.codigoError(estadoAnterior, token));
                return false;
            }

            /*
             * Segunda verificación: la pila
             */
            const accion = (this.accionesPila[estadoAnterior] || {})[token.token] || null;

            if (accion !== null && !this.topeCumple(accion.requiere)) {
                this.registrarPaso(paso, estadoAnterior, token, null, '');
                this.error = this.crearError('pila', token, this.codigoErrorPila(token));
                return false;
            }

            const descripcion = this.aplicarAccion(accion, token);
            this.registrarPaso(paso, estadoAnterior, token, estadoSiguiente, descripcion);

            /*
             * Construcción del AST: se acumulan los tokens de la
             * línea y, cuando la línea termina bien, se convierte
             * en un nodo.
             */
            if (token.token === T.NL) {
                if (sentencia.length > 0) {
                    this.constructor_.agregar(sentencia);
                }
                sentencia = [];
            } else if (token.token !== T.FIN) {
                sentencia.push(token);
            }

            this.estadoActual = estadoSiguiente;

            if (token.token === T.FIN) {
                if (sentencia.length > 0) {
                    this.constructor_.agregar(sentencia);
                }
                this.ast = this.constructor_.programa;
                return true;
            }

            paso++;
        }
    }

    /* ========================================================
     * OPERACIONES DE PILA
     * ========================================================
     */
    tope() {
        return this.pila[this.pila.length - 1];
    }

    topeCumple(requiere) {
        if (requiere === null) {
            return true;
        }
        return requiere.includes(this.tope().simbolo);
    }

    aplicarAccion(accion, token) {
        if (accion === null) {
            return '';
        }

        switch (accion.op) {
            case 'apilar':
                this.pila.push({ simbolo: accion.simbolo, linea: token.linea });
                return 'push ' + accion.simbolo;

            case 'desapilar': {
                const quitado = this.pila.pop();
                return 'pop ' + quitado.simbolo;
            }

            case 'cambiar': {
                const i = this.pila.length - 1;
                const anterior = this.pila[i].simbolo;
                /*
                 * Se conserva la línea del SI original para los
                 * mensajes de error posteriores.
                 */
                this.pila[i].simbolo = accion.simbolo;
                return anterior + '->' + accion.simbolo;
            }
        }

        return '';
    }

    pilaComoTexto() {
        return this.pila.map(e => e.simbolo).join(' ');
    }

    registrarPaso(paso, estadoActual, token, estadoSiguiente, accion) {
        if (!this.seguimientoActivo) {
            return;
        }

        this.seguimiento.push({
            paso: paso,
            estadoActual: estadoActual,
            token: token.token,
            nombreToken: RD.nombreToken(token.token),
            lexema: token.lexema,
            linea: token.linea,
            columna: token.columna,
            estadoSiguiente: estadoSiguiente,
            accion: accion,
            pila: this.pilaComoTexto()
        });
    }

    /* ========================================================
     * ERRORES
     * ========================================================
     */
    crearError(tipo, token, codigo) {
        const tope = this.tope();

        return {
            tipo: tipo,
            codigo: codigo,
            linea: token.linea,
            columna: token.columna,
            estado: this.estadoActual,
            pila: this.pilaComoTexto(),
            token: token.token,
            nombreToken: RD.nombreToken(token.token),
            lexema: token.lexema,
            esperados: this.tokensEsperados(this.estadoActual),
            bloque: tope.simbolo,
            lineaBloque: tope.linea,
            cierre: AnalizadorSintactico.CIERRES[tope.simbolo] || ''
        };
    }

    /*
     * Los tokens esperados salen de la tabla de transiciones,
     * filtrados por la pila.
     */
    tokensEsperados(estado) {
        const esperados = [];
        const tabla = this.transiciones[estado] || {};

        for (const clave of Object.keys(tabla)) {
            const token = Number(clave);
            const accion = (this.accionesPila[estado] || {})[token] || null;

            if (accion !== null && !this.topeCumple(accion.requiere)) {
                continue;
            }

            esperados.push(RD.nombreToken(token));
        }

        return esperados;
    }

    /*
     * Código de error según el estado donde se trabó el autómata.
     */
    codigoError(estado, token) {
        const T = RD.T;

        if (token.token === T.FIN) {
            if (estado === AnalizadorSintactico.ESTADO_SENTENCIA) {
                return this.tope().simbolo === 'PROGRAMA' ? 'falta-fin' : 'bloque-sin-cerrar';
            }
            if (estado === 0) {
                return 'programa-vacio';
            }
        }

        /*
         * Instrucción escrita en minúsculas: avanza en vez de AVANZA
         */
        if (token.token === T.ID && (estado === 5 || estado === 12 || estado === 0 || estado === 3)) {
            const mayus = (token.lexema || '').toUpperCase();
            if (new RD.TablaLexica().existeLexema(mayus)) {
                return 'minusculas';
            }
        }

        /*
         * Un "=" suelto llega como error léxico, aquí no.
         */
        const porEstado = {
            0: 'sin-robot',
            1: 'falta-nombre-robot',
            2: 'robot-una-linea',
            3: 'falta-inicio',
            4: 'inicio-solo',
            5: 'instruccion-esperada',
            6: 'falta-numero',
            7: 'una-por-linea',
            8: 'falta-direccion',
            9: 'falta-frente',
            10: 'falta-nombre-ejecuta',
            11: 'falta-robot-para',
            12: 'para-invalido',
            13: 'falta-robot',
            14: 'falta-veces',
            15: 'falta-condicion',
            16: 'sensor-valor',
            17: 'falta-operador',
            18: 'falta-valor',
            19: 'distancia-robots',
            20: 'distancia-robots',
            21: 'falta-nombre-funcion',
            22: 'codigo-despues-fin',
            23: 'falta-aviso'
        };

        return porEstado[estado] || 'instruccion-esperada';
    }

    codigoErrorPila(token) {
        const T = RD.T;
        const simbolo = this.tope().simbolo;

        if (token.token === T.FUNCION) {
            return 'funcion-anidada';
        }
        if (token.token === T.SINO && simbolo === 'SINO') {
            return 'sino-duplicado';
        }
        if (token.token === T.SINO) {
            return 'sino-fuera';
        }
        if (simbolo === 'PROGRAMA') {
            return 'cierre-sin-abrir';
        }
        if (token.token === T.FINPROG) {
            return 'bloque-sin-cerrar';
        }
        return 'cierre-cruzado';
    }
};

/* ============================================================
 * CONSTRUCTOR DEL AST
 *
 * Recibe cada línea ya validada por el autómata y arma el árbol.
 * Usa su propia pila de nodos abiertos, paralela a la pila del
 * autómata: cada push abre un nodo, cada pop lo cierra.
 * ============================================================
 */

RD.ConstructorAST = class ConstructorAST {
    constructor() {
        this.programa = {
            tipo: 'programa',
            robots: [],
            funciones: {},
            cuerpo: [],
            lineaInicio: 0,
            lineaFin: 0
        };

        // Pila de listas donde se agregan las sentencias
        this.abiertos = [{ nodo: this.programa, lista: this.programa.cuerpo }];
    }

    get lista() {
        return this.abiertos[this.abiertos.length - 1].lista;
    }

    agregar(tokens) {
        const T = RD.T;
        const t0 = tokens[0];
        const linea = t0.linea;

        switch (t0.token) {
            case T.ROBOT:
                this.programa.robots.push({ nombre: tokens[1].lexema, linea: linea });
                return;

            case T.INICIO:
                this.programa.lineaInicio = linea;
                return;

            case T.FINPROG:
                this.programa.lineaFin = linea;
                this.abiertos.pop();
                return;

            case T.REPITE: {
                const nodo = {
                    tipo: 'repite',
                    linea: linea,
                    n: Number(tokens[1].lexema),
                    lexemaN: tokens[1].lexema,
                    cuerpo: []
                };
                this.lista.push(nodo);
                this.abiertos.push({ nodo: nodo, lista: nodo.cuerpo });
                return;
            }

            case T.SI: {
                const nodo = {
                    tipo: 'si',
                    linea: linea,
                    cond: this.condicion(tokens.slice(1)),
                    entonces: [],
                    sino: null,
                    lineaSino: 0
                };
                this.lista.push(nodo);
                this.abiertos.push({ nodo: nodo, lista: nodo.entonces });
                return;
            }

            case T.SINO: {
                const abierto = this.abiertos[this.abiertos.length - 1];
                abierto.nodo.sino = [];
                abierto.nodo.lineaSino = linea;
                abierto.lista = abierto.nodo.sino;
                return;
            }

            case T.MIENTRAS: {
                const nodo = { tipo: 'mientras', linea: linea, cond: this.condicion(tokens.slice(1)), cuerpo: [] };
                this.lista.push(nodo);
                this.abiertos.push({ nodo: nodo, lista: nodo.cuerpo });
                return;
            }

            case T.FUNCION: {
                const nombre = tokens[1].lexema;
                const nodo = { tipo: 'funcion', linea: linea, nombre: nombre, cuerpo: [] };
                if (!this.programa.funciones[nombre]) {
                    this.programa.funciones[nombre] = nodo;
                } else {
                    // Duplicada: la marca el semántico
                    nodo.duplicada = true;
                    this.programa.duplicadas = this.programa.duplicadas || [];
                    this.programa.duplicadas.push(nodo);
                }
                this.abiertos.push({ nodo: nodo, lista: nodo.cuerpo });
                return;
            }

            case T.FIN_SI:
            case T.FIN_REPITE:
            case T.FIN_MIENTRAS:
            case T.FIN_FUNCION: {
                const abierto = this.abiertos.pop();
                abierto.nodo.lineaFin = linea;
                return;
            }

            case T.PARA: {
                const robot = tokens[1].lexema;
                const instr = this.simple(tokens.slice(2), linea);
                this.lista.push({ tipo: 'para', linea: linea, robot: robot, instr: instr });
                return;
            }

            default:
                this.lista.push(this.simple(tokens, linea));
        }
    }

    /*
     * Instrucción simple (sin bloque)
     */
    simple(tokens, linea) {
        const T = RD.T;
        const t0 = tokens[0];

        switch (t0.token) {
            case T.AVANZA:
                return { tipo: 'avanza', linea: linea, n: Number(tokens[1].lexema), lexemaN: tokens[1].lexema };
            case T.RETROCEDE:
                return { tipo: 'retrocede', linea: linea, n: Number(tokens[1].lexema), lexemaN: tokens[1].lexema };
            case T.GIRA:
                return { tipo: 'gira', linea: linea, lado: tokens[1].lexema };
            case T.SALTA:
                return { tipo: 'salta', linea: linea };
            case T.ENCIENDE:
                return { tipo: 'enciende', linea: linea };
            case T.APAGA:
                return { tipo: 'apaga', linea: linea };
            case T.DETENTE:
                return { tipo: 'detente', linea: linea };
            case T.ACTIVA_SENSOR:
                return { tipo: 'sensor', linea: linea };
            case T.EJECUTA:
                return { tipo: 'ejecuta', linea: linea, nombre: tokens[1].lexema };
            case T.SIGUE:
                return { tipo: 'sigue', linea: linea, lider: tokens[1].lexema };
            case T.AVISA:
                return { tipo: 'avisa', linea: linea, destino: tokens[1].lexema };
            case T.ESPERA:
                return { tipo: 'espera', linea: linea };
        }

        return { tipo: 'desconocida', linea: linea };
    }

    /*
     * Condición de SI / MIENTRAS
     */
    condicion(tokens) {
        const T = RD.T;
        const t0 = tokens[0];

        if (t0.token === T.SENSOR_FRENTE) {
            return { tipo: 'sensor', valor: tokens[1].lexema };
        }

        if (t0.token === T.BATERIA) {
            return { tipo: 'bateria', op: tokens[1].lexema, n: Number(tokens[2].lexema) };
        }

        // DISTANCIA a b op n
        return {
            tipo: 'distancia',
            a: tokens[1].lexema,
            b: tokens[2].lexema,
            op: tokens[3].lexema,
            n: Number(tokens[4].lexema)
        };
    }
};
