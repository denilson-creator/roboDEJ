/* ============================================================
 * ROBODEJ · MUNDO
 *
 * El mapa del nivel: alturas de cada casilla, objetos (rocas,
 * placas objetivo, cargadores) y robots.
 *
 * Coordenadas:  x crece hacia el Este (↘ en pantalla)
 *               y crece hacia el Sur  (↙ en pantalla)
 * Altura 0 = no hay casilla (vacío).
 * ============================================================
 */

window.RD = window.RD || {};

RD.DIRECCIONES = ['N', 'E', 'S', 'O'];

RD.VECTOR = {
    N: [0, -1],
    E: [1, 0],
    S: [0, 1],
    O: [-1, 0]
};

RD.girar = function (dir, lado) {
    const i = RD.DIRECCIONES.indexOf(dir);
    const delta = lado === 'DERECHA' ? 1 : 3;
    return RD.DIRECCIONES[(i + delta) % 4];
};

RD.COLOR_ROBOT = {
    r1: 'r1',
    r2: 'r2'
};

RD.Mundo = class Mundo {
    /*
     * mapa: { alturas: [[...]], objetos: [...], robots: [...] }
     * bateria: configuración de batería del nivel
     */
    constructor(mapa, bateria) {
        this.alturas = mapa.alturas.map(fila => fila.slice());
        this.alto = this.alturas.length;
        this.ancho = Math.max(...this.alturas.map(f => f.length));

        this.objetos = (mapa.objetos || []).map(o => ({
            ...o,
            estado: o.tipo === 'objetivo' ? o.inicial || 'apagado' : undefined,
            final: o.tipo === 'objetivo' ? o.final || 'encendido' : undefined
        }));

        this.bateria = Object.assign(
            {
                inicial: 20,
                max: null,
                AVANZA: 1,
                RETROCEDE: null,
                SALTA: 1,
                GIRA: 0,
                ENCIENDE: 0,
                APAGA: null,
                cargador: 5
            },
            bateria || {}
        );

        if (this.bateria.max === null) {
            this.bateria.max = this.bateria.inicial;
        }
        if (this.bateria.RETROCEDE === null) {
            this.bateria.RETROCEDE = this.bateria.AVANZA;
        }
        if (this.bateria.APAGA === null) {
            this.bateria.APAGA = this.bateria.ENCIENDE;
        }

        this.robots = (mapa.robots || []).map(r => ({
            nombre: r.nombre,
            x: r.x,
            y: r.y,
            dir: r.mira || 'E',
            bateria: r.bateria !== undefined ? r.bateria : this.bateria.inicial,
            sensor: false,
            avisos: 0
        }));
    }

    altura(x, y) {
        if (y < 0 || y >= this.alto || x < 0 || x >= this.ancho) {
            return 0;
        }
        return this.alturas[y][x] || 0;
    }

    objetoEn(x, y, tipo) {
        return this.objetos.find(o => o.x === x && o.y === y && (!tipo || o.tipo === tipo)) || null;
    }

    robot(nombre) {
        return this.robots.find(r => r.nombre === nombre) || null;
    }

    robotEn(x, y, excepto = null) {
        return this.robots.find(r => r.x === x && r.y === y && r.nombre !== excepto) || null;
    }

    /*
     * ¿Qué ve el sensor del robot?
     * OBSTACULO si adelante no se puede AVANZAR: vacío, roca,
     * otro robot o un escalón.
     */
    sensor(robot) {
        const [vx, vy] = RD.VECTOR[robot.dir];
        const fx = robot.x + vx;
        const fy = robot.y + vy;
        const hFrente = this.altura(fx, fy);

        if (hFrente === 0) {
            return 'OBSTACULO';
        }
        if (this.objetoEn(fx, fy, 'roca')) {
            return 'OBSTACULO';
        }
        if (this.robotEn(fx, fy, robot.nombre)) {
            return 'OBSTACULO';
        }
        if (hFrente !== this.altura(robot.x, robot.y)) {
            return 'OBSTACULO';
        }
        return 'DESPEJADO';
    }

    distancia(a, b) {
        const ra = this.robot(a);
        const rb = this.robot(b);
        return Math.abs(ra.x - rb.x) + Math.abs(ra.y - rb.y);
    }

    objetivosPendientes() {
        return this.objetos.filter(o => o.tipo === 'objetivo' && o.estado !== o.final).length;
    }

    hayObjetivos() {
        return this.objetos.some(o => o.tipo === 'objetivo');
    }

    /*
     * Texto de una casilla para los mensajes: "(3, 2)"
     */
    static casilla(x, y) {
        return '(' + x + ', ' + y + ')';
    }
};
