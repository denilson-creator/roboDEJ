/* ============================================================
 * ROBODEJ · TOKENIZADOR
 *
 * Lee el código fuente.
 *
 * Cada llamada a:
 *
 * getToken()
 *
 * devuelve UN objeto Token.
 *
 * Cambios respecto a graficador.php (igual que la versión PHP):
 *   1. El salto de línea es un token (NL): RoboDEJ no usa ';'.
 *   2. Los identificadores admiten '_' (FIN_SI, ACTIVA_SENSOR...).
 *   3. Operadores de 1 y 2 caracteres con el lexema más largo.
 *   4. Nuevo: los comentarios empiezan con # y llegan hasta el
 *      final de la línea (se ignoran).
 * ============================================================
 */

window.RD = window.RD || {};

RD.Tokenizador = class Tokenizador {
    constructor(codigo, tablaLexica) {
        this.codigo = codigo;
        this.tablaLexica = tablaLexica;
        this.indice = 0;
        this.linea = 1;
        this.columna = 1;
    }

    /* ========================================================
     * GET TOKEN
     * ========================================================
     */
    getToken() {
        const T = RD.T;

        /*
         * Ignorar espacios, tabulaciones, retornos de carro
         * y comentarios. El salto de línea NO se ignora.
         */
        this.omitirEspacios();

        /*
         * FIN DEL CÓDIGO
         */
        if (this.finCodigo()) {
            return new RD.Token(T.FIN, null, this.linea, this.columna);
        }

        /*
         * Guardamos dónde comienza el token.
         */
        const lineaInicial = this.linea;
        const columnaInicial = this.columna;
        const caracter = this.codigo[this.indice];

        /* ====================================================
         * SALTO DE LÍNEA
         * ====================================================
         */
        if (caracter === '\n') {
            this.avanzar();
            return new RD.Token(T.NL, '\\n', lineaInicial, columnaInicial);
        }

        /* ====================================================
         * IDENTIFICADOR O PALABRA RESERVADA
         * ====================================================
         */
        if (this.esLetra(caracter)) {
            const lexema = this.leerIdentificador();

            /*
             * Primero buscamos si el lexema está definido
             * dentro de TablaLexica.
             */
            const elemento = this.tablaLexica.buscarPorLexema(lexema);

            /*
             * Si existe, es una palabra reservada.
             */
            if (elemento !== null) {
                return new RD.Token(elemento.token, lexema, lineaInicial, columnaInicial);
            }

            /*
             * Si no es palabra reservada,
             * entonces es un identificador.
             */
            return new RD.Token(T.ID, lexema, lineaInicial, columnaInicial);
        }

        /* ====================================================
         * NÚMERO
         * ====================================================
         */
        if (this.esDigito(caracter)) {
            const lexema = this.leerNumero();

            /*
             * Si leerNumero devuelve null,
             * el número tiene un formato incorrecto.
             */
            if (lexema === null) {
                return new RD.Token(T.ERROR, 'numero', lineaInicial, columnaInicial);
            }

            return new RD.Token(T.NUM, lexema, lineaInicial, columnaInicial);
        }

        /* ====================================================
         * LEXEMA FIJO (operadores)
         * ====================================================
         */
        const elemento = this.leerLexemaFijo();

        if (elemento !== null) {
            return new RD.Token(elemento.token, elemento.lexema, lineaInicial, columnaInicial);
        }

        /* ====================================================
         * CARÁCTER DESCONOCIDO
         * ====================================================
         */
        this.avanzar();
        return new RD.Token(T.ERROR, caracter, lineaInicial, columnaInicial);
    }

    /* ========================================================
     * Lista completa de tokens (útil para mostrar el flujo)
     * ========================================================
     */
    todos() {
        const lista = [];

        while (true) {
            const token = this.getToken();
            lista.push(token);

            if (token.token === RD.T.FIN || token.token === RD.T.ERROR) {
                break;
            }
        }

        return lista;
    }

    /* ========================================================
     * OMITIR ESPACIOS EN BLANCO Y COMENTARIOS
     * ========================================================
     */
    omitirEspacios() {
        while (!this.finCodigo()) {
            const caracter = this.codigo[this.indice];

            /*
             * Comentario: desde # hasta el final de la línea.
             */
            if (caracter === '#') {
                while (!this.finCodigo() && this.codigo[this.indice] !== '\n') {
                    this.avanzar();
                }
                continue;
            }

            /*
             * El salto de línea se detiene aquí para que
             * getToken() lo devuelva como NL.
             */
            if (caracter === '\n') {
                break;
            }

            if (caracter !== ' ' && caracter !== '\t' && caracter !== '\r') {
                break;
            }

            this.avanzar();
        }
    }

    /* ========================================================
     * LEER IDENTIFICADOR
     *
     * Comienza con letra; después letras, números o '_'.
     * ========================================================
     */
    leerIdentificador() {
        let lexema = '';

        while (!this.finCodigo()) {
            const caracter = this.codigo[this.indice];

            if (!this.esLetra(caracter) && !this.esDigito(caracter) && caracter !== '_') {
                break;
            }

            lexema += caracter;
            this.avanzar();
        }

        return lexema;
    }

    /* ========================================================
     * LEER NÚMERO
     *
     * Permite 10, 120, 3.14. No permite 12.4.5
     * ========================================================
     */
    leerNumero() {
        let lexema = '';
        let cantidadPuntos = 0;

        while (!this.finCodigo()) {
            const caracter = this.codigo[this.indice];

            if (this.esDigito(caracter)) {
                lexema += caracter;
                this.avanzar();
                continue;
            }

            if (caracter === '.') {
                cantidadPuntos++;

                /*
                 * Solo permitimos un punto decimal.
                 * Consumimos el resto para no quedar detenidos.
                 */
                if (cantidadPuntos > 1) {
                    while (!this.finCodigo() && /[0-9.]/.test(this.codigo[this.indice])) {
                        this.avanzar();
                    }
                    return null;
                }

                lexema += caracter;
                this.avanzar();
                continue;
            }

            break;
        }

        return lexema;
    }

    /* ========================================================
     * LEER LEXEMA FIJO
     *
     * Busca siempre el lexema válido más largo.
     * ========================================================
     */
    leerLexemaFijo() {
        const elemento = this.tablaLexica.buscarLexemaMasLargo(this.codigo, this.indice);

        if (elemento === null) {
            return null;
        }

        /*
         * Avanzar tantos caracteres como tenga el lexema.
         */
        for (let i = 0; i < elemento.longitud; i++) {
            this.avanzar();
        }

        return elemento;
    }

    /* ========================================================
     * AVANZAR UNA POSICIÓN
     * ========================================================
     */
    avanzar() {
        if (this.finCodigo()) {
            return;
        }

        /*
         * Si encontramos salto de línea,
         * incrementamos línea y reiniciamos columna.
         */
        if (this.codigo[this.indice] === '\n') {
            this.linea++;
            this.columna = 1;
        } else {
            this.columna++;
        }

        this.indice++;
    }

    finCodigo() {
        return this.indice >= this.codigo.length;
    }

    esLetra(c) {
        return /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(c);
    }

    esDigito(c) {
        return c >= '0' && c <= '9';
    }
};
