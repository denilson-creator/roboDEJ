/* ============================================================
 * ROBODEJ · TRADUCTOR (RoboDEJ → Python y C++)
 *
 * Recorre el AST y escribe el mismo programa en otros dos
 * lenguajes, para que el jugador vea que las ideas son las
 * mismas: solo cambia la forma de escribirlas.
 *
 * Con un robot:     las instrucciones van sueltas.
 * Con dos robots:   todo va dentro de programa(yo), que cada
 *                   robot ejecuta a la vez (como dos hilos).
 * ============================================================
 */

window.RD = window.RD || {};

RD.Traductor = class Traductor {
    constructor(ast) {
        this.ast = ast;
        this.varios = ast.robots.length > 1;
        this.lineas = [];
    }

    /* ========================================================
     * UTILIDADES
     * ========================================================
     */
    escribir(nivel, texto) {
        this.lineas.push('    '.repeat(nivel) + texto);
    }

    resultado() {
        const texto = this.lineas.join('\n');
        this.lineas = [];
        return texto;
    }

    /*
     * Prefijo de las llamadas: "yo." solo si hay varios robots
     */
    yo() {
        return this.varios ? 'yo.' : '';
    }

    /* ========================================================
     * PYTHON
     * ========================================================
     */
    python() {
        const ast = this.ast;

        this.escribir(0, '# Traducido de RoboDEJ a Python');
        this.escribir(0, 'from robodej import *');
        this.escribir(0, '');

        if (this.varios) {
            for (const r of ast.robots) {
                this.escribir(0, r.nombre + ' = Robot("' + r.nombre + '")');
            }
            this.escribir(0, '');
        }

        /*
         * Funciones definidas por el jugador
         */
        for (const f of Object.values(ast.funciones)) {
            const parametro = this.varios ? 'yo' : '';
            this.escribir(0, 'def ' + f.nombre + '(' + parametro + '):');
            this.cuerpoPython(f.cuerpo, 1);
            this.escribir(0, '');
        }

        /*
         * Programa principal
         */
        if (this.varios) {
            this.escribir(0, 'def programa(yo):');
            this.cuerpoPython(ast.cuerpo, 1);
            this.escribir(0, '');
            this.escribir(0, '# Todos los robots ejecutan programa(yo) a la vez (hilos)');
            this.escribir(0, 'ejecutar_a_la_vez(programa, [' + ast.robots.map(r => r.nombre).join(', ') + '])');
        } else {
            this.escribir(0, '# Programa principal');
            this.cuerpoPython(ast.cuerpo, 0);
        }

        return this.resultado();
    }

    cuerpoPython(lista, nivel) {
        if (lista.length === 0) {
            this.escribir(nivel, 'pass');
            return;
        }

        for (const nodo of lista) {
            this.sentenciaPython(nodo, nivel);
        }
    }

    sentenciaPython(nodo, nivel) {
        const yo = this.yo();

        switch (nodo.tipo) {
            case 'avanza':
                this.escribir(nivel, yo + 'avanza(' + nodo.n + ')');
                return;

            case 'retrocede':
                this.escribir(nivel, yo + 'retrocede(' + nodo.n + ')');
                return;

            case 'gira':
                this.escribir(nivel, yo + 'gira("' + nodo.lado.toLowerCase() + '")');
                return;

            case 'salta':
                this.escribir(nivel, yo + 'salta()');
                return;

            case 'enciende':
                this.escribir(nivel, yo + 'enciende()');
                return;

            case 'apaga':
                this.escribir(nivel, yo + 'apaga()');
                return;

            case 'detente':
                this.escribir(nivel, yo + 'detente()   # este robot termina aquí');
                return;

            case 'sensor':
                this.escribir(nivel, yo + 'activa_sensor()');
                return;

            case 'ejecuta':
                this.escribir(nivel, nodo.nombre + '(' + (this.varios ? 'yo' : '') + ')');
                return;

            case 'sigue':
                this.escribir(nivel, yo + 'sigue(' + nodo.lider + ')   # copia lo que hace ' + nodo.lider);
                return;

            case 'avisa':
                this.escribir(nivel, nodo.destino + '.aviso.release()   # AVISA (signal)');
                return;

            case 'espera':
                this.escribir(nivel, 'yo.aviso.acquire()   # ESPERA AVISO (wait)');
                return;

            case 'para':
                this.escribir(nivel, 'if yo.nombre == "' + nodo.robot + '":');
                this.sentenciaPython(nodo.instr, nivel + 1);
                return;

            case 'repite':
                this.escribir(nivel, 'for _ in range(' + nodo.n + '):');
                this.cuerpoPython(nodo.cuerpo, nivel + 1);
                return;

            case 'si':
                this.escribir(nivel, 'if ' + this.condicionPython(nodo.cond) + ':');
                this.cuerpoPython(nodo.entonces, nivel + 1);
                if (nodo.sino) {
                    this.escribir(nivel, 'else:');
                    this.cuerpoPython(nodo.sino, nivel + 1);
                }
                return;

            case 'mientras':
                this.escribir(nivel, 'while ' + this.condicionPython(nodo.cond) + ':');
                this.cuerpoPython(nodo.cuerpo, nivel + 1);
                return;
        }
    }

    condicionPython(cond) {
        const yo = this.yo();

        if (cond.tipo === 'sensor') {
            return yo + 'sensor_frente() == ' + cond.valor;
        }
        if (cond.tipo === 'bateria') {
            return yo + 'bateria() ' + cond.op + ' ' + cond.n;
        }
        return 'distancia(' + cond.a + ', ' + cond.b + ') ' + cond.op + ' ' + cond.n;
    }

    /* ========================================================
     * C++
     * ========================================================
     */
    cpp() {
        const ast = this.ast;
        const parametro = this.varios ? 'Robot& yo' : '';

        this.escribir(0, '// Traducido de RoboDEJ a C++');
        this.escribir(0, '#include "robodej.h"');
        this.escribir(0, '');

        if (this.varios) {
            for (const r of ast.robots) {
                this.escribir(0, 'Robot ' + r.nombre + '("' + r.nombre + '");');
            }
            this.escribir(0, '');
        }

        for (const f of Object.values(ast.funciones)) {
            this.escribir(0, 'void ' + f.nombre + '(' + parametro + ') {');
            this.cuerpoCpp(f.cuerpo, 1, 0);
            this.escribir(0, '}');
            this.escribir(0, '');
        }

        if (this.varios) {
            this.escribir(0, 'void programa(Robot& yo) {');
            this.cuerpoCpp(ast.cuerpo, 1, 0);
            this.escribir(0, '}');
            this.escribir(0, '');
            this.escribir(0, 'int main() {');
            this.escribir(1, '// Todos los robots ejecutan programa(yo) a la vez (hilos)');
            this.escribir(1, 'ejecutarALaVez(programa, {' + ast.robots.map(r => '&' + r.nombre).join(', ') + '});');
            this.escribir(1, 'return 0;');
            this.escribir(0, '}');
        } else {
            this.escribir(0, 'int main() {');
            this.cuerpoCpp(ast.cuerpo, 1, 0);
            this.escribir(1, 'return 0;');
            this.escribir(0, '}');
        }

        return this.resultado();
    }

    /*
     * profundidad: cuántos for hay abiertos (para usar i, j, k...)
     */
    cuerpoCpp(lista, nivel, profundidad) {
        for (const nodo of lista) {
            this.sentenciaCpp(nodo, nivel, profundidad);
        }
    }

    sentenciaCpp(nodo, nivel, profundidad) {
        const yo = this.yo();

        switch (nodo.tipo) {
            case 'avanza':
                this.escribir(nivel, yo + 'avanza(' + nodo.n + ');');
                return;

            case 'retrocede':
                this.escribir(nivel, yo + 'retrocede(' + nodo.n + ');');
                return;

            case 'gira':
                this.escribir(nivel, yo + 'gira(' + nodo.lado + ');');
                return;

            case 'salta':
                this.escribir(nivel, yo + 'salta();');
                return;

            case 'enciende':
                this.escribir(nivel, yo + 'enciende();');
                return;

            case 'apaga':
                this.escribir(nivel, yo + 'apaga();');
                return;

            case 'detente':
                this.escribir(nivel, yo + 'detente();   // este robot termina aquí');
                return;

            case 'sensor':
                this.escribir(nivel, yo + 'activaSensor();');
                return;

            case 'ejecuta':
                this.escribir(nivel, nodo.nombre + '(' + (this.varios ? 'yo' : '') + ');');
                return;

            case 'sigue':
                this.escribir(nivel, yo + 'sigue(' + nodo.lider + ');   // copia lo que hace ' + nodo.lider);
                return;

            case 'avisa':
                this.escribir(nivel, 'sem_post(&' + nodo.destino + '.aviso);   // AVISA (signal)');
                return;

            case 'espera':
                this.escribir(nivel, 'sem_wait(&yo.aviso);   // ESPERA AVISO (wait)');
                return;

            case 'para':
                this.escribir(nivel, 'if (yo.nombre == "' + nodo.robot + '") {');
                this.sentenciaCpp(nodo.instr, nivel + 1, profundidad);
                this.escribir(nivel, '}');
                return;

            case 'repite': {
                const v = 'ijkmn'[profundidad] || 'i' + profundidad;
                this.escribir(nivel, 'for (int ' + v + ' = 0; ' + v + ' < ' + nodo.n + '; ' + v + '++) {');
                this.cuerpoCpp(nodo.cuerpo, nivel + 1, profundidad + 1);
                this.escribir(nivel, '}');
                return;
            }

            case 'si':
                this.escribir(nivel, 'if (' + this.condicionCpp(nodo.cond) + ') {');
                this.cuerpoCpp(nodo.entonces, nivel + 1, profundidad);
                if (nodo.sino) {
                    this.escribir(nivel, '} else {');
                    this.cuerpoCpp(nodo.sino, nivel + 1, profundidad);
                }
                this.escribir(nivel, '}');
                return;

            case 'mientras':
                this.escribir(nivel, 'while (' + this.condicionCpp(nodo.cond) + ') {');
                this.cuerpoCpp(nodo.cuerpo, nivel + 1, profundidad);
                this.escribir(nivel, '}');
                return;
        }
    }

    condicionCpp(cond) {
        const yo = this.yo();

        if (cond.tipo === 'sensor') {
            return yo + 'sensorFrente() == ' + cond.valor;
        }
        if (cond.tipo === 'bateria') {
            return yo + 'bateria() ' + cond.op + ' ' + cond.n;
        }
        return 'distancia(' + cond.a + ', ' + cond.b + ') ' + cond.op + ' ' + cond.n;
    }
};

/*
 * Atajo: devuelve { python, cpp } a partir del AST
 */
RD.traducir = function (ast) {
    return {
        python: new RD.Traductor(ast).python(),
        cpp: new RD.Traductor(ast).cpp()
    };
};
