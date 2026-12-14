/* ============================================================
 * ROBODEJ · ANÁLISIS SEMÁNTICO
 *
 * El autómata revisa que las palabras vengan en un orden válido.
 * El semántico revisa lo que la sintaxis no puede ver:
 *
 *   - que los robots usados estén declarados (y existan en el nivel)
 *   - que las funciones llamadas existan y no estén repetidas
 *   - que las cantidades de pasos y repeticiones sean enteras
 * ============================================================
 */

window.RD = window.RD || {};

RD.AnalizadorSemantico = class AnalizadorSemantico {
    /*
     * robotsNivel: nombres de robots que existen en el mapa
     * (null = no se valida contra un nivel)
     */
    constructor(ast, robotsNivel = null) {
        this.ast = ast;
        this.robotsNivel = robotsNivel;
        this.errores = [];
        this.declarados = new Set();
    }

    analizar() {
        const ast = this.ast;

        /*
         * 1. Robots declarados
         */
        for (const r of ast.robots) {
            if (this.declarados.has(r.nombre)) {
                this.error('robot-duplicado', r.linea, { robot: r.nombre });
                continue;
            }
            this.declarados.add(r.nombre);

            if (this.robotsNivel !== null && !this.robotsNivel.includes(r.nombre)) {
                this.error('robot-no-existe-nivel', r.linea, {
                    robot: r.nombre,
                    disponibles: this.robotsNivel.join(' y ')
                });
            }
        }

        /*
         * 2. Funciones repetidas o con nombre de robot
         */
        for (const f of ast.duplicadas || []) {
            this.error('funcion-duplicada', f.linea, { nombre: f.nombre, primera: ast.funciones[f.nombre].linea });
        }

        for (const nombre of Object.keys(ast.funciones)) {
            if (this.declarados.has(nombre)) {
                this.error('nombre-repetido', ast.funciones[nombre].linea, { nombre: nombre });
            }
        }

        /*
         * 3. Recorrer el cuerpo y las funciones
         */
        this.recorrer(ast.cuerpo);

        for (const nombre of Object.keys(ast.funciones)) {
            this.recorrer(ast.funciones[nombre].cuerpo);
        }

        this.errores.sort((a, b) => a.linea - b.linea);
        return this.errores.length === 0;
    }

    recorrer(lista) {
        for (const nodo of lista) {
            this.revisar(nodo);
        }
    }

    revisar(nodo, robotPara = null) {
        switch (nodo.tipo) {
            case 'avanza':
            case 'retrocede':
                this.entero(nodo, nodo.n, nodo.tipo.toUpperCase());
                break;

            case 'repite':
                this.entero(nodo, nodo.n, 'REPITE');
                this.recorrer(nodo.cuerpo);
                break;

            case 'si':
                this.condicion(nodo);
                this.recorrer(nodo.entonces);
                if (nodo.sino) {
                    this.recorrer(nodo.sino);
                }
                break;

            case 'mientras':
                this.condicion(nodo);
                this.recorrer(nodo.cuerpo);
                break;

            case 'ejecuta':
                if (!this.ast.funciones[nodo.nombre]) {
                    const parecida = this.parecida(nodo.nombre, Object.keys(this.ast.funciones));
                    this.error('funcion-no-existe', nodo.linea, { nombre: nodo.nombre, parecida: parecida });
                }
                break;

            case 'para':
                this.robot(nodo.robot, nodo.linea);
                this.revisar(nodo.instr, nodo.robot);
                break;

            case 'sigue':
                this.robot(nodo.lider, nodo.linea);
                if (robotPara !== null && robotPara === nodo.lider) {
                    this.error('sigue-mismo', nodo.linea, { robot: robotPara });
                }
                break;

            case 'avisa':
                this.robot(nodo.destino, nodo.linea);
                if (robotPara !== null && robotPara === nodo.destino) {
                    this.error('avisa-mismo', nodo.linea, { robot: robotPara });
                }
                break;
        }
    }

    condicion(nodo) {
        const c = nodo.cond;
        if (c.tipo === 'distancia') {
            this.robot(c.a, nodo.linea);
            this.robot(c.b, nodo.linea);
        }
    }

    robot(nombre, linea) {
        if (!this.declarados.has(nombre)) {
            this.error('robot-no-declarado', linea, {
                robot: nombre,
                declarados: Array.from(this.declarados).join(', ') || 'ninguno'
            });
        }
    }

    entero(nodo, n, instruccion) {
        if (!Number.isInteger(n)) {
            this.error('numero-no-entero', nodo.linea, { instruccion: instruccion, valor: n });
        }
    }

    /*
     * Busca un nombre parecido (para "¿quisiste decir...?")
     */
    parecida(nombre, opciones) {
        let mejor = null;
        let mejorDistancia = 3;

        for (const op of opciones) {
            const d = RD.distanciaEdicion(nombre.toLowerCase(), op.toLowerCase());
            if (d < mejorDistancia) {
                mejorDistancia = d;
                mejor = op;
            }
        }

        return mejor;
    }

    error(codigo, linea, datos = {}) {
        this.errores.push({ tipo: 'semantico', codigo: codigo, linea: linea, columna: 1, ...datos });
    }
};

/*
 * Distancia de edición (Levenshtein) para sugerir nombres.
 */
RD.distanciaEdicion = function (a, b) {
    const filas = a.length + 1;
    const columnas = b.length + 1;
    const d = [];

    for (let i = 0; i < filas; i++) {
        d.push(new Array(columnas).fill(0));
        d[i][0] = i;
    }
    for (let j = 0; j < columnas; j++) {
        d[0][j] = j;
    }

    for (let i = 1; i < filas; i++) {
        for (let j = 1; j < columnas; j++) {
            const costo = a[i - 1] === b[j - 1] ? 0 : 1;
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo);
        }
    }

    return d[a.length][b.length];
};
