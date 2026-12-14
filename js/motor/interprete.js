/* ============================================================
 * ROBODEJ · INTÉRPRETE
 *
 * Cada robot ejecuta el programa como su propio HILO, al mismo
 * tiempo que los demás (un turno = una acción por robot).
 *
 * Reglas:
 *   - Una instrucción sin PARA la ejecuta el robot de ese hilo.
 *   - "PARA r X" solo la ejecuta el hilo de r; los demás la saltan.
 *     Es como un SI que pregunta "¿soy r?".
 *   - Las estructuras de control (REPITE, SI, MIENTRAS, EJECUTA)
 *     no gastan turno: se evalúan hasta llegar a una acción.
 *   - PARA r2 SIGUE r1: r2 copia cada acción de r1 hasta que r1
 *     termine (por DETENTE o al llegar al final). Después r2
 *     continúa con su programa.
 *   - AVISA / ESPERA AVISO funcionan como un semáforo:
 *     AVISA suma un aviso; ESPERA consume uno o espera.
 *
 * Los hilos se programan con funciones generadoras (function*):
 * cada "yield" entrega la acción del turno.
 * ============================================================
 */

window.RD = window.RD || {};

RD.ErrorEjecucion = class ErrorEjecucion {
    constructor(codigo, datos) {
        this.codigo = codigo;
        this.datos = datos;
    }
};

RD.Interprete = class Interprete {
    static LIMITE_TURNOS = 400;
    static LIMITE_OPERACIONES = 4000;
    static LIMITE_RECURSION = 40;

    /*
     * opciones:
     *   puntosParada : Set de líneas con punto de parada
     *   modoLibre    : true = no hay objetivos que cumplir
     */
    constructor(ast, mundo, opciones = {}) {
        this.ast = ast;
        this.mundo = mundo;
        this.puntosParada = opciones.puntosParada || new Set();
        this.modoLibre = !!opciones.modoLibre;
        this.turno = 0;
        this.terminado = false;
        this.usos = {}; // cuántas veces se llamó cada función

        /*
         * Un hilo por cada robot declarado que exista en el mapa
         */
        this.hilos = [];

        for (const declarado of ast.robots) {
            const robot = mundo.robot(declarado.nombre);

            if (!robot) {
                continue;
            }

            const hilo = {
                robot: robot,
                ops: 0,
                profundidad: 0,
                terminado: false,
                pendiente: null,
                siguiendo: null,
                linea: 0,
                generador: null
            };

            hilo.generador = this.programaDe(hilo);
            this.hilos.push(hilo);
        }
    }

    /* ========================================================
     * PROGRAMA DE UN HILO
     * ========================================================
     */
    *programaDe(hilo) {
        try {
            yield* this.ejecutar(this.ast.cuerpo, hilo);
        } catch (e) {
            if (e === Interprete.DETENIDO) {
                return;
            }
            throw e;
        }
    }

    *ejecutar(lista, hilo) {
        for (const nodo of lista) {
            yield* this.sentencia(nodo, hilo);
        }
    }

    *sentencia(nodo, hilo) {
        const robot = hilo.robot;

        this.contar(hilo, nodo);

        /*
         * PARA otro robot: este hilo la salta sin gastar turno
         */
        if (nodo.tipo === 'para' && nodo.robot !== robot.nombre) {
            return;
        }

        /*
         * Punto de parada (antes de ejecutar la línea)
         */
        if (this.puntosParada.has(nodo.linea)) {
            yield { tipo: 'parada', linea: nodo.linea };
        }

        hilo.linea = nodo.linea;

        switch (nodo.tipo) {
            case 'para':
                yield* this.sentencia(nodo.instr, hilo);
                return;

            case 'avanza':
                for (let i = 0; i < nodo.n; i++) {
                    yield { tipo: 'mover', sentido: 1, linea: nodo.linea };
                }
                return;

            case 'retrocede':
                for (let i = 0; i < nodo.n; i++) {
                    yield { tipo: 'mover', sentido: -1, linea: nodo.linea };
                }
                return;

            case 'gira':
                yield { tipo: 'girar', lado: nodo.lado, linea: nodo.linea };
                return;

            case 'salta':
                yield { tipo: 'saltar', linea: nodo.linea };
                return;

            case 'enciende':
                yield { tipo: 'encender', linea: nodo.linea };
                return;

            case 'apaga':
                yield { tipo: 'apagar', linea: nodo.linea };
                return;

            case 'sensor':
                yield { tipo: 'sensor', linea: nodo.linea };
                return;

            case 'detente':
                yield { tipo: 'detener', linea: nodo.linea };
                throw Interprete.DETENIDO;

            case 'avisa':
                yield { tipo: 'avisar', destino: nodo.destino, linea: nodo.linea };
                return;

            case 'espera':
                while (robot.avisos === 0) {
                    yield { tipo: 'esperar', linea: nodo.linea };
                }
                robot.avisos--;
                return;

            case 'sigue':
                yield { tipo: 'sigue', lider: nodo.lider, linea: nodo.linea };
                return;

            case 'repite':
                for (let i = 0; i < nodo.n; i++) {
                    yield* this.ejecutar(nodo.cuerpo, hilo);
                }
                return;

            case 'si':
                if (this.evaluar(nodo.cond, hilo, nodo)) {
                    yield* this.ejecutar(nodo.entonces, hilo);
                } else if (nodo.sino) {
                    yield* this.ejecutar(nodo.sino, hilo);
                }
                return;

            case 'mientras':
                while (this.evaluar(nodo.cond, hilo, nodo)) {
                    this.contar(hilo, nodo);
                    yield* this.ejecutar(nodo.cuerpo, hilo);
                }
                return;

            case 'ejecuta': {
                const funcion = this.ast.funciones[nodo.nombre];
                this.usos[nodo.nombre] = (this.usos[nodo.nombre] || 0) + 1;
                hilo.profundidad++;

                if (hilo.profundidad > Interprete.LIMITE_RECURSION) {
                    throw new RD.ErrorEjecucion('demasiada-recursion', { nombre: nodo.nombre, linea: nodo.linea });
                }

                yield* this.ejecutar(funcion.cuerpo, hilo);
                hilo.profundidad--;
                return;
            }
        }
    }

    /*
     * Cuenta operaciones sin acción para detectar bucles vacíos
     */
    contar(hilo, nodo) {
        hilo.ops++;

        if (hilo.ops > Interprete.LIMITE_OPERACIONES) {
            throw new RD.ErrorEjecucion('bucle-sin-acciones', { robot: hilo.robot.nombre, linea: nodo.linea });
        }
    }

    /* ========================================================
     * CONDICIONES
     * ========================================================
     */
    evaluar(cond, hilo, nodo) {
        const robot = hilo.robot;

        if (cond.tipo === 'sensor') {
            if (!robot.sensor) {
                throw new RD.ErrorEjecucion('sensor-apagado', { robot: robot.nombre, linea: nodo.linea });
            }
            return this.mundo.sensor(robot) === cond.valor;
        }

        if (cond.tipo === 'bateria') {
            return Interprete.comparar(robot.bateria, cond.op, cond.n);
        }

        // distancia
        return Interprete.comparar(this.mundo.distancia(cond.a, cond.b), cond.op, cond.n);
    }

    static comparar(a, op, b) {
        switch (op) {
            case '<':
                return a < b;
            case '>':
                return a > b;
            case '<=':
                return a <= b;
            case '>=':
                return a >= b;
            case '==':
                return a === b;
            case '!=':
                return a !== b;
        }
        return false;
    }

    /* ========================================================
     * TOMAR LA SIGUIENTE ACCIÓN DE UN HILO
     * ========================================================
     */
    sacar(hilo) {
        hilo.ops = 0;
        const r = hilo.generador.next();

        if (r.done) {
            hilo.terminado = true;
            return { tipo: 'fin' };
        }

        return r.value;
    }

    /* ========================================================
     * UN TURNO
     *
     * Devuelve un evento con lo que pasó, para animarlo:
     *   estado: 'sigue' | 'parada' | 'victoria' | 'terminado' | 'error'
     * ========================================================
     */
    paso() {
        if (this.terminado) {
            return { estado: 'terminado', acciones: [], log: [] };
        }

        const log = [];

        try {
            /*
             * 1. Pedir la acción pendiente de cada hilo que no
             *    esté siguiendo a otro.
             */
            const pedir = hilo => {
                if (hilo.pendiente === null) {
                    hilo.pendiente = this.sacar(hilo);
                }

                /*
                 * SIGUE no gasta turno: empieza a copiar ya
                 */
                while (hilo.pendiente && hilo.pendiente.tipo === 'sigue') {
                    const lider = this.hilos.find(h => h.robot.nombre === hilo.pendiente.lider);

                    if (lider && !lider.terminado) {
                        hilo.siguiendo = lider;
                        hilo.lineaSigue = hilo.pendiente.linea;
                        hilo.pendiente = null;
                        log.push({ robot: hilo.robot.nombre, texto: 'empieza a seguir a ' + lider.robot.nombre });
                        return;
                    }

                    // El líder ya terminó: no hay a quién seguir
                    hilo.pendiente = this.sacar(hilo);
                }
            };

            for (const hilo of this.hilos) {
                if (!hilo.terminado && !hilo.siguiendo) {
                    pedir(hilo);
                }
            }

            /*
             * Si el líder terminó, el seguidor vuelve a su programa
             */
            for (const hilo of this.hilos) {
                if (hilo.siguiendo && !hilo.terminado && hilo.siguiendo.terminado) {
                    hilo.siguiendo = null;
                    log.push({ robot: hilo.robot.nombre, texto: 'deja de seguir y continúa su programa' });
                    pedir(hilo);
                }
            }

            /*
             * 2. Puntos de parada
             */
            const paradas = this.hilos.filter(h => h.pendiente && h.pendiente.tipo === 'parada');

            if (paradas.length > 0) {
                const info = paradas.map(h => ({ robot: h.robot.nombre, linea: h.pendiente.linea }));

                for (const h of paradas) {
                    h.pendiente = null;
                }

                return {
                    estado: 'parada',
                    lineas: info,
                    linea: info[0].linea,
                    acciones: [],
                    log: log
                };
            }

            /*
             * 3. Armar la lista de acciones de este turno
             */
            const acciones = [];

            for (const hilo of this.hilos) {
                if (hilo.terminado || hilo.siguiendo) {
                    continue;
                }
                const a = hilo.pendiente;
                hilo.pendiente = null;

                if (!a || a.tipo === 'fin') {
                    continue;
                }

                acciones.push({ hilo: hilo, robot: hilo.robot, accion: a });
            }

            /*
             * Los seguidores copian la acción de su líder
             */
            for (const hilo of this.hilos) {
                if (!hilo.siguiendo || hilo.terminado) {
                    continue;
                }

                const delLider = acciones.find(x => x.hilo === hilo.siguiendo);

                if (!delLider || hilo.siguiendo.terminado) {
                    // El líder terminó: el seguidor vuelve a su programa
                    hilo.siguiendo = null;
                    log.push({ robot: hilo.robot.nombre, texto: 'deja de seguir y continúa su programa' });

                    if (!delLider) {
                        continue;
                    }
                }

                const copia = Interprete.copiar(delLider.accion);
                acciones.push({ hilo: hilo, robot: hilo.robot, accion: copia, copiada: true });
            }

            if (acciones.length === 0) {
                return this.finalizar(log);
            }

            /*
             * 4. Bloqueo mutuo: todos esperan
             */
            if (acciones.every(x => x.accion.tipo === 'esperar')) {
                throw new RD.ErrorEjecucion('bloqueo-mutuo', { linea: acciones[0].accion.linea });
            }

            this.turno++;

            if (this.turno > Interprete.LIMITE_TURNOS) {
                throw new RD.ErrorEjecucion('bucle-infinito', {
                    turnos: Interprete.LIMITE_TURNOS,
                    linea: acciones[0].accion.linea
                });
            }

            /*
             * 5. Resolver el turno
             */
            const resultado = this.resolver(acciones, log);

            /*
             * 6. ¿Terminaron todos?
             */
            if (this.hilos.every(h => h.terminado)) {
                const fin = this.finalizar(log);
                fin.acciones = resultado;
                return fin;
            }

            return {
                estado: 'sigue',
                turno: this.turno,
                acciones: resultado,
                lineas: this.lineasActuales(),
                log: log
            };
        } catch (e) {
            if (e instanceof RD.ErrorEjecucion) {
                return this.fallar(e, log);
            }
            throw e;
        }
    }

    /*
     * Copia de una acción para un seguidor
     */
    static copiar(a) {
        switch (a.tipo) {
            case 'mover':
            case 'girar':
            case 'saltar':
            case 'encender':
            case 'apagar':
            case 'sensor':
                return { ...a, copiada: true };
        }
        return { tipo: 'esperar', linea: a.linea, copiada: true };
    }

    lineasActuales() {
        return this.hilos.map(h => ({
            robot: h.robot.nombre,
            linea: h.terminado ? 0 : h.siguiendo ? h.lineaSigue : h.linea
        }));
    }

    /* ========================================================
     * RESOLVER LAS ACCIONES DE UN TURNO (simultáneas)
     * ========================================================
     */
    resolver(acciones, log) {
        const m = this.mundo;
        const b = m.bateria;
        const animar = [];

        /*
         * a) Batería
         */
        const costo = a => {
            switch (a.tipo) {
                case 'mover':
                    return a.sentido > 0 ? b.AVANZA : b.RETROCEDE;
                case 'saltar':
                    return b.SALTA;
                case 'girar':
                    return b.GIRA;
                case 'encender':
                    return b.ENCIENDE;
                case 'apagar':
                    return b.APAGA;
            }
            return 0;
        };

        for (const x of acciones) {
            x.costo = costo(x.accion);

            if (x.robot.bateria < x.costo) {
                throw new RD.ErrorEjecucion('bateria-agotada', {
                    robot: x.robot.nombre,
                    turno: this.turno,
                    linea: x.accion.linea
                });
            }
        }

        /*
         * b) Destinos de los movimientos
         */
        for (const x of acciones) {
            const r = x.robot;
            x.desde = { x: r.x, y: r.y, h: m.altura(r.x, r.y), dir: r.dir };
            x.hasta = { ...x.desde };

            const a = x.accion;

            if (a.tipo === 'mover' || a.tipo === 'saltar') {
                const [vx, vy] = RD.VECTOR[r.dir];
                const s = a.tipo === 'mover' ? a.sentido : 1;
                const tx = r.x + vx * s;
                const ty = r.y + vy * s;
                const h0 = m.altura(r.x, r.y);
                const h1 = m.altura(tx, ty);
                const casilla = RD.Mundo.casilla(tx, ty);
                const datos = {
                    robot: r.nombre,
                    casilla: casilla,
                    linea: a.linea,
                    hacia: { x: tx, y: ty },
                    accionFallida: a.tipo
                };

                if (h1 === 0) {
                    throw new RD.ErrorEjecucion('choque-borde', datos);
                }
                if (m.objetoEn(tx, ty, 'roca')) {
                    throw new RD.ErrorEjecucion('choque-roca', datos);
                }

                if (a.tipo === 'mover' && h1 !== h0) {
                    throw new RD.ErrorEjecucion('choque-escalon', datos);
                }
                if (a.tipo === 'saltar' && h1 === h0) {
                    throw new RD.ErrorEjecucion('salto-sin-escalon', datos);
                }
                if (a.tipo === 'saltar' && Math.abs(h1 - h0) > 1) {
                    throw new RD.ErrorEjecucion('salto-muy-alto', { ...datos, diferencia: Math.abs(h1 - h0) });
                }

                x.hasta = { x: tx, y: ty, h: h1, dir: r.dir };
            }

            if (a.tipo === 'girar') {
                x.hasta.dir = RD.girar(r.dir, a.lado);
            }
        }

        /*
         * c) Choques entre robots (destinos iguales o intercambio)
         */
        const finales = m.robots.map(r => {
            const x = acciones.find(z => z.robot === r);
            return {
                robot: r,
                desde: { x: r.x, y: r.y },
                hasta: x ? { x: x.hasta.x, y: x.hasta.y } : { x: r.x, y: r.y }
            };
        });

        for (let i = 0; i < finales.length; i++) {
            for (let j = i + 1; j < finales.length; j++) {
                const A = finales[i];
                const B = finales[j];
                const mismoDestino = A.hasta.x === B.hasta.x && A.hasta.y === B.hasta.y;
                const cruce =
                    A.hasta.x === B.desde.x &&
                    A.hasta.y === B.desde.y &&
                    B.hasta.x === A.desde.x &&
                    B.hasta.y === A.desde.y &&
                    !(A.desde.x === A.hasta.x && A.desde.y === A.hasta.y);

                if (mismoDestino || cruce) {
                    const mueve =
                        acciones.find(
                            z => z.robot === A.robot && (z.hasta.x !== z.desde.x || z.hasta.y !== z.desde.y)
                        ) || acciones.find(z => z.robot === B.robot);
                    const casilla = RD.Mundo.casilla(
                        mismoDestino ? A.hasta.x : B.desde.x,
                        mismoDestino ? A.hasta.y : B.desde.y
                    );
                    throw new RD.ErrorEjecucion('choque-robots', {
                        robot: A.robot.nombre,
                        otro: B.robot.nombre,
                        casilla: casilla,
                        linea: mueve ? mueve.accion.linea : 0,
                        hacia: mismoDestino ? A.hasta : B.desde,
                        robotChoca: mueve ? mueve.robot.nombre : A.robot.nombre
                    });
                }
            }
        }

        /*
         * d) Aplicar
         */
        const avisos = [];

        for (const x of acciones) {
            const r = x.robot;
            const a = x.accion;

            r.bateria -= x.costo;
            r.x = x.hasta.x;
            r.y = x.hasta.y;
            r.dir = x.hasta.dir;

            const evento = {
                robot: r.nombre,
                tipo: a.tipo,
                desde: x.desde,
                hasta: x.hasta,
                linea: a.linea,
                copiada: !!x.copiada,
                bateria: r.bateria
            };

            switch (a.tipo) {
                case 'mover':
                    log.push({
                        robot: r.nombre,
                        texto: (a.sentido > 0 ? 'AVANZA' : 'RETROCEDE') + ' → ' + RD.Mundo.casilla(r.x, r.y)
                    });
                    break;

                case 'saltar':
                    log.push({
                        robot: r.nombre,
                        texto: 'SALTA → ' + RD.Mundo.casilla(r.x, r.y) + ' nivel ' + x.hasta.h
                    });
                    break;

                case 'girar':
                    log.push({ robot: r.nombre, texto: 'GIRA ' + a.lado + ' → mira ' + r.dir });
                    break;

                case 'encender':
                case 'apagar': {
                    const placa = m.objetoEn(r.x, r.y, 'objetivo');
                    const nuevo = a.tipo === 'encender' ? 'encendido' : 'apagado';

                    if (!placa) {
                        throw new RD.ErrorEjecucion(a.tipo === 'encender' ? 'nada-que-encender' : 'nada-que-apagar', {
                            robot: r.nombre,
                            casilla: RD.Mundo.casilla(r.x, r.y),
                            linea: a.linea
                        });
                    }

                    if (placa.estado === nuevo) {
                        log.push({ robot: r.nombre, texto: 'la placa ya estaba ' + nuevo, aviso: true });
                    } else {
                        placa.estado = nuevo;
                        log.push({
                            robot: r.nombre,
                            texto:
                                (a.tipo === 'encender' ? 'ENCIENDE' : 'APAGA') +
                                ' la placa ' +
                                RD.Mundo.casilla(r.x, r.y)
                        });
                    }
                    evento.placa = { x: r.x, y: r.y, estado: placa.estado };
                    break;
                }

                case 'sensor':
                    r.sensor = true;
                    log.push({ robot: r.nombre, texto: 'ACTIVA_SENSOR FRENTE' });
                    break;

                case 'avisar':
                    avisos.push(a.destino);
                    log.push({ robot: r.nombre, texto: 'AVISA a ' + a.destino });
                    evento.destino = a.destino;
                    break;

                case 'esperar':
                    log.push({ robot: r.nombre, texto: 'espera un aviso...', aviso: true });
                    break;

                case 'detener':
                    log.push({ robot: r.nombre, texto: 'DETENTE' });
                    break;
            }

            /*
             * Cargador: al llegar a su casilla recarga
             */
            if ((a.tipo === 'mover' || a.tipo === 'saltar') && m.objetoEn(r.x, r.y, 'cargador')) {
                const antes = r.bateria;
                r.bateria = Math.min(b.max, r.bateria + b.cargador);
                evento.recarga = r.bateria - antes;
                log.push({ robot: r.nombre, texto: 'recarga +' + (r.bateria - antes) + ' de batería' });
            }

            animar.push(evento);
        }

        /*
         * e) Los avisos llegan al final del turno
         */
        for (const destino of avisos) {
            const r = m.robot(destino);
            if (r) {
                r.avisos++;
            }
        }

        return animar;
    }

    /* ========================================================
     * FIN DEL PROGRAMA
     * ========================================================
     */
    finalizar(log) {
        this.terminado = true;

        if (this.modoLibre || !this.mundo.hayObjetivos()) {
            return { estado: 'terminado', acciones: [], log: log, turno: this.turno };
        }

        const faltan = this.mundo.objetivosPendientes();

        if (faltan === 0) {
            return { estado: 'victoria', acciones: [], log: log, turno: this.turno };
        }

        return this.fallar(new RD.ErrorEjecucion('objetivo-incompleto', { faltan: faltan, linea: 0 }), log);
    }

    fallar(e, log) {
        this.terminado = true;

        const crudo = {
            tipo: 'ejecucion',
            codigo: e.codigo,
            linea: e.datos.linea || 0,
            columna: 1,
            turno: this.turno,
            ...e.datos
        };

        return {
            estado: 'error',
            error: RD.describirError(crudo),
            errorCrudo: crudo,
            acciones: [],
            log: log,
            turno: this.turno
        };
    }
};

// Señal interna para terminar un hilo con DETENTE
RD.Interprete.DETENIDO = { detenido: true };
