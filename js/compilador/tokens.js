/* ============================================================
 * ROBODEJ · TOKENS Y TABLA LÉXICA
 *
 * Misma arquitectura que graficador.php y la versión PHP:
 *
 *   TablaLexica -> Tokenizador -> getToken() -> AnalizadorSintactico
 * ============================================================
 */

window.RD = window.RD || {};

/* ============================================================
 * TOKENS DEL LENGUAJE
 * ============================================================
 */

RD.T = {
    // Estructura del programa
    ROBOT: 0,
    INICIO: 1,
    FINPROG: 2,        // palabra reservada FIN (cierre del programa)

    // Movimiento
    AVANZA: 3,
    RETROCEDE: 4,
    GIRA: 5,
    DERECHA: 6,
    IZQUIERDA: 7,
    DETENTE: 8,
    SALTA: 9,

    // Luces
    ENCIENDE: 10,
    APAGA: 11,

    // Sensor
    ACTIVA_SENSOR: 12,
    FRENTE: 13,

    // Control
    SI: 14,
    SINO: 15,
    FIN_SI: 16,
    REPITE: 17,
    FIN_REPITE: 18,
    MIENTRAS: 19,
    FIN_MIENTRAS: 20,

    // Condiciones
    SENSOR_FRENTE: 21,
    OBSTACULO: 22,
    DESPEJADO: 23,
    BATERIA: 24,
    DISTANCIA: 25,

    // Funciones
    FUNCION: 26,
    FIN_FUNCION: 27,
    EJECUTA: 28,

    // Dos robots
    PARA: 29,
    SIGUE: 30,
    AVISA: 31,
    ESPERA: 32,
    AVISO: 33,

    // Operadores relacionales
    MENOR: 40,         // <
    MAYOR: 41,         // >
    MENORIG: 42,       // <=
    MAYORIG: 43,       // >=
    IGUALIG: 44,       // ==
    DIFERENTE: 45,     // !=

    // Elementos variables
    ID: 50,
    NUM: 51,
    CADENA: 52,
    NL: 53,            // salto de línea (fin de sentencia)

    FIN: 666,          // fin del código fuente
    ERROR: 999
};


/* ============================================================
 * CLASE TABLA LÉXICA
 *
 * Contiene los lexemas que forman parte de la definición
 * fija del lenguaje.
 * ============================================================
 */

RD.TablaLexica = class TablaLexica {

    constructor() {
        this.porToken = new Map();
        this.porLexema = new Map();

        const T = RD.T;

        /*
         * Palabras reservadas
         */
        const reservadas = [
            'ROBOT', 'INICIO', 'AVANZA', 'RETROCEDE', 'GIRA', 'DERECHA',
            'IZQUIERDA', 'DETENTE', 'SALTA', 'ENCIENDE', 'APAGA',
            'ACTIVA_SENSOR', 'FRENTE', 'SI', 'SINO', 'FIN_SI', 'REPITE',
            'FIN_REPITE', 'MIENTRAS', 'FIN_MIENTRAS', 'SENSOR_FRENTE',
            'OBSTACULO', 'DESPEJADO', 'BATERIA', 'DISTANCIA', 'FUNCION',
            'FIN_FUNCION', 'EJECUTA', 'PARA', 'SIGUE', 'AVISA', 'ESPERA',
            'AVISO'
        ];

        for (const palabra of reservadas) {
            this.agregar(T[palabra], palabra, 'palabra_reservada');
        }

        // FIN cierra el programa; su token se llama FINPROG
        this.agregar(T.FINPROG, 'FIN', 'palabra_reservada');

        /*
         * Operadores relacionales.
         *
         * buscarLexemaMasLargo() elige "<=" antes que "<".
         */
        this.agregar(T.MENOR, '<', 'operador');
        this.agregar(T.MAYOR, '>', 'operador');
        this.agregar(T.MENORIG, '<=', 'operador');
        this.agregar(T.MAYORIG, '>=', 'operador');
        this.agregar(T.IGUALIG, '==', 'operador');
        this.agregar(T.DIFERENTE, '!=', 'operador');
    }


    agregar(token, lexema, tipo) {
        const dato = {
            token: token,
            lexema: lexema,
            tipo: tipo
        };

        /*
         * Índice por TOKEN
         */
        this.porToken.set(token, dato);

        /*
         * Índice por LEXEMA
         */
        this.porLexema.set(lexema, dato);
    }


    buscarPorToken(token) {
        return this.porToken.get(token) || null;
    }


    buscarPorLexema(lexema) {
        return this.porLexema.get(lexema) || null;
    }


    existeLexema(lexema) {
        return this.porLexema.has(lexema);
    }


    /*
     * Busca el lexema válido MÁS LARGO que exista
     * en la TablaLexica desde una posición determinada.
     */
    buscarLexemaMasLargo(codigo, posicion) {
        let encontrado = null;

        for (const [lexema, datos] of this.porLexema) {

            /*
             * Las palabras reservadas formadas por letras
             * se reconocen antes en el Tokenizador.
             */
            if (/[A-Za-z]/.test(lexema[0])) {
                continue;
            }

            const fragmento = codigo.substr(posicion, lexema.length);

            if (fragmento === lexema) {
                if (encontrado === null || lexema.length > encontrado.longitud) {
                    encontrado = {
                        token: datos.token,
                        lexema: lexema,
                        tipo: datos.tipo,
                        longitud: lexema.length
                    };
                }
            }
        }

        return encontrado;
    }


    getTabla() {
        return this.porToken;
    }
};


/* ============================================================
 * CLASE TOKEN
 *
 * Cada llamada a getToken() devuelve un objeto Token.
 * ============================================================
 */

RD.Token = class Token {

    constructor(token, lexema, linea, columna) {
        this.token = token;
        this.lexema = lexema;
        this.linea = linea;
        this.columna = columna;
    }


    mostrar() {
        return 'Token(' + this.token + ')\t'
            + 'Lexema(' + (this.lexema === null ? 'null' : this.lexema) + ')\t'
            + 'Linea(' + this.linea + ')\t'
            + 'Columna(' + this.columna + ')';
    }
};


/*
 * Nombre legible de un token (para trazas y mensajes).
 */
RD.nombreToken = function (codigo) {
    for (const nombre in RD.T) {
        if (RD.T[nombre] === codigo) {
            return nombre;
        }
    }
    return 'TOKEN_' + codigo;
};
