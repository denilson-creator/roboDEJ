/* ============================================================
 * ROBODEJ · ESCENA ISOMÉTRICA
 *
 * Dibuja el mapa en un <canvas> y anima cada turno.
 *
 * Orden de dibujo (algoritmo del pintor): primero lo que está
 * más lejos de la cámara (x + y menor), después lo más cercano.
 * ============================================================
 */

window.RD = window.RD || {};

RD.Escena = class Escena {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.sprites = new RD.Sprites();
        this.sprites.alListo = () => this.pedirDibujo();
        this.tweens = [];
        this.efectos = [];
        this.mundo = null;
        this.robots = [];
        this.placas = new Map();
        this.k = 0.6;
        this.ox = 0;
        this.oy = 0;
        this.corriendo = false;
        this.pedido = false;

        if (window.ResizeObserver) {
            new ResizeObserver(() => {
                if (this.mundo) {
                    this.calcularVista();
                    this.pedirDibujo();
                }
            }).observe(canvas);
        }
    }

    /* ========================================================
     * CARGAR UN MUNDO
     * ========================================================
     */
    cargar(mundo) {
        this.mundo = mundo;
        this.tweens = [];
        this.efectos = [];

        this.robots = mundo.robots.map(r => ({
            nombre: r.nombre,
            color: RD.Dibujo.COLORES[r.nombre] ? r.nombre : 'r1',
            x: r.x,
            y: r.y,
            z: this.alturaZ(r.x, r.y),
            dir: r.dir,
            pose: 'normal',
            sx: 1,
            sy: 1,
            extraProf: 0,
            dormido: false,
            esperando: false
        }));

        this.placas = new Map();
        for (const o of mundo.objetos) {
            if (o.tipo === 'objetivo') {
                this.placas.set(o.x + ',' + o.y, o.estado);
            }
        }

        this.calcularVista();
        this.pedirDibujo();
    }

    alturaZ(x, y) {
        const h = this.mundo.altura(Math.round(x), Math.round(y));
        return Math.max(0, h - 1) * RD.Dibujo.HB;
    }

    /*
     * Calcula el zoom y el centro para que el mapa quepa.
     */
    calcularVista() {
        const D = RD.Dibujo;
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const w = Math.max(200, rect.width);
        const h = Math.max(200, rect.height);

        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.dpr = dpr;
        this.ancho = w;
        this.alto = h;

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        const m = this.mundo;
        for (let y = 0; y < m.alto; y++) {
            for (let x = 0; x < m.ancho; x++) {
                const alt = m.altura(x, y);
                if (!alt) {
                    continue;
                }
                const top = (alt - 1) * D.HB;
                minX = Math.min(minX, (x - y - 1) * D.TW);
                maxX = Math.max(maxX, (x - y + 1) * D.TW);
                minY = Math.min(minY, (x + y) * D.TH - (top + 1.55) * D.TZ);
                maxY = Math.max(maxY, (x + y + 2) * D.TH + D.HB * D.TZ + 10);
            }
        }

        const k = Math.min((w - 30) / (maxX - minX), (h - 30) / (maxY - minY), 1.0);
        this.k = k;
        this.ox = w / 2 - ((minX + maxX) / 2) * k;
        this.oy = h / 2 - ((minY + maxY) / 2) * k;
        this.sprites.ajustarEscala(k * dpr);
    }

    proyectar(x, y, z) {
        const D = RD.Dibujo;
        return [this.ox + (x - y) * D.TW * this.k, this.oy + (x + y) * D.TH * this.k - z * D.TZ * this.k];
    }

    /* ========================================================
     * DIBUJAR UN CUADRO
     * ========================================================
     */
    pedirDibujo() {
        if (this.pedido) {
            return;
        }
        this.pedido = true;
        requestAnimationFrame(() => {
            this.pedido = false;
            if (!this.corriendo) {
                this.dibujar();
            }
        });
    }

    dibujar() {
        if (!this.mundo) {
            return;
        }

        const ctx = this.ctx;
        const m = this.mundo;
        const S = RD.Sprites;

        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        ctx.clearRect(0, 0, this.ancho, this.alto);

        /*
         * Lista de cosas a dibujar con su profundidad
         */
        const lista = [];

        for (let y = 0; y < m.alto; y++) {
            for (let x = 0; x < m.ancho; x++) {
                const h = m.altura(x, y);
                if (!h) {
                    continue;
                }
                const prof = x + y;
                lista.push({ prof: prof, orden: 0, x: x, tipo: 'bloque', cx: x, cy: y, h: h });

                const obj = m.objetoEn(x, y);
                if (obj) {
                    lista.push({ prof: prof + 0.1, orden: 1, x: x, tipo: 'objeto', obj: obj, cx: x, cy: y, h: h });
                }
            }
        }

        for (const r of this.robots) {
            lista.push({ prof: r.x + r.y + 0.5 + r.extraProf, orden: 2, x: r.x, tipo: 'robot', robot: r });
        }

        lista.sort((a, b) => a.prof - b.prof || a.orden - b.orden || a.x - b.x);

        for (const d of lista) {
            if (d.tipo === 'bloque') {
                const variante = (d.cx * 7 + d.cy * 3) % 4;
                const flores = (d.cx * 5 + d.cy * 3) % 7 === 2 && !m.objetoEn(d.cx, d.cy);
                const [px, py] = this.proyectar(d.cx, d.cy, (d.h - 1) * RD.Dibujo.HB);
                S.pintar(ctx, this.sprites.bloque(d.h, variante, flores), px, py, this.k);
            } else if (d.tipo === 'objeto') {
                const [px, py] = this.proyectar(d.cx, d.cy, (d.h - 1) * RD.Dibujo.HB);
                const estado = d.obj.tipo === 'objetivo' ? this.placas.get(d.cx + ',' + d.cy) : '';
                S.pintar(ctx, this.sprites.objeto(d.obj.tipo, estado, d.obj.final), px, py, this.k);
            } else {
                this.dibujarRobot(d.robot);
            }
        }

        this.dibujarEfectos();
    }

    dibujarRobot(r) {
        const ctx = this.ctx;
        const [px, py] = this.proyectar(r.x, r.y, r.z);
        const sprite = this.sprites.robot(r.color, r.dir, r.pose);

        /*
         * Aplastar / estirar alrededor de los pies
         */
        const [pieX, pieY] = this.proyectar(r.x + 0.5, r.y + 0.5, r.z);

        ctx.save();
        if (r.sx !== 1 || r.sy !== 1) {
            ctx.translate(pieX, pieY);
            ctx.scale(r.sx, r.sy);
            ctx.translate(-pieX, -pieY);
        }
        RD.Sprites.pintar(ctx, sprite, px, py, this.k);
        ctx.restore();

        /*
         * Etiqueta con el nombre cuando hay más de un robot
         */
        if (this.robots.length > 1) {
            const [ex, ey] = this.proyectar(r.x + 0.5, r.y + 0.5, r.z + 1.5);
            const col = RD.Dibujo.COLORES[r.color];
            ctx.font = '700 ' + Math.round(20 * Math.max(this.k, 0.6)) + 'px Caveat, cursive';
            ctx.textAlign = 'center';
            const w = 30 * Math.max(this.k, 0.6);
            ctx.fillStyle = col.claro;
            ctx.strokeStyle = RD.Dibujo.INK;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(ex, ey - 6, w * 0.75, w * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = RD.Dibujo.INK;
            ctx.fillText(r.nombre, ex, ey);
        }

        if (r.dormido) {
            this.textoFlotante('z z z', r, 1.45, 0.4, 18, '#6d655c');
        }
        if (r.esperando) {
            this.burbuja(r, '...');
        }
    }

    textoFlotante(texto, r, z, dx, tam, color) {
        const ctx = this.ctx;
        const [x, y] = this.proyectar(r.x + 0.5 + dx, r.y + 0.5 - dx, r.z + z);
        ctx.font = '700 ' + Math.round(tam * Math.max(this.k, 0.6) * 1.2) + 'px Caveat, cursive';
        ctx.textAlign = 'center';
        ctx.fillStyle = color;
        ctx.fillText(texto, x, y);
    }

    burbuja(r, texto) {
        const ctx = this.ctx;
        const [x, y] = this.proyectar(r.x + 0.5, r.y + 0.5, r.z + 1.7);
        const s = Math.max(this.k, 0.6);
        ctx.fillStyle = '#fffdf7';
        ctx.strokeStyle = RD.Dibujo.INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(x + 26 * s, y - 8 * s, 26 * s, 16 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = RD.Dibujo.INK;
        ctx.font = '700 ' + Math.round(26 * s) + 'px Caveat, cursive';
        ctx.textAlign = 'center';
        ctx.fillText(texto, x + 26 * s, y - 2 * s);
    }

    /* ========================================================
     * EFECTOS (polvo, conos, estrellas, confeti...)
     * ========================================================
     */
    efecto(tipo, datos, dur) {
        this.efectos.push({ tipo: tipo, datos: datos, inicio: performance.now(), dur: dur });
        this.arrancar();
    }

    dibujarEfectos() {
        const ctx = this.ctx;
        const ahora = performance.now();
        const s = Math.max(this.k, 0.5);

        this.efectos = this.efectos.filter(e => ahora - e.inicio < e.dur);

        for (const e of this.efectos) {
            const u = (ahora - e.inicio) / e.dur;
            const d = e.datos;

            ctx.save();

            switch (e.tipo) {
                case 'polvo': {
                    const [x, y] = this.proyectar(d.x + 0.5, d.y + 0.5, d.z);
                    ctx.globalAlpha = 1 - u;
                    ctx.fillStyle = '#e4ddcf';
                    ctx.strokeStyle = RD.Dibujo.INK;
                    ctx.lineWidth = 1;
                    for (let i = 0; i < 3; i++) {
                        ctx.beginPath();
                        ctx.arc(
                            x - (i * 10 - 10) * s,
                            y - u * 14 * s - i * 3,
                            (5 + i * 2) * s * (1 - u * 0.5),
                            0,
                            Math.PI * 2
                        );
                        ctx.fill();
                        ctx.stroke();
                    }
                    break;
                }

                case 'cono': {
                    const r = d.robot;
                    const [vx, vy] = RD.VECTOR[r.dir];
                    const o = this.proyectar(r.x + 0.5 + vx * 0.2, r.y + 0.5 + vy * 0.2, r.z + 0.75);
                    const px = -vy;
                    const py = vx;
                    const a = this.proyectar(
                        r.x + 0.5 + vx * 1.8 + px * 0.6,
                        r.y + 0.5 + vy * 1.8 + py * 0.6,
                        r.z + 0.05
                    );
                    const b = this.proyectar(
                        r.x + 0.5 + vx * 1.8 - px * 0.6,
                        r.y + 0.5 + vy * 1.8 - py * 0.6,
                        r.z + 0.05
                    );
                    ctx.globalAlpha = 0.45 * Math.sin(Math.PI * u);
                    ctx.fillStyle = '#ffe066';
                    ctx.strokeStyle = '#c9a227';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(...o);
                    ctx.lineTo(...a);
                    ctx.lineTo(...b);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    break;
                }

                case 'brillo': {
                    const [x, y] = this.proyectar(d.x + 0.5, d.y + 0.5, d.z + 0.03);
                    ctx.globalAlpha = 0.55 * Math.sin(Math.PI * u);
                    ctx.fillStyle = '#ffe066';
                    ctx.beginPath();
                    ctx.ellipse(x, y, 60 * this.k, 30 * this.k, 0, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                }

                case 'giro': {
                    const r = d.robot;
                    const [x, y] = this.proyectar(r.x + 0.5, r.y + 0.5, r.z + 0.75);
                    const lado = d.lado === 'DERECHA' ? 1 : -1;
                    ctx.globalAlpha = Math.sin(Math.PI * u);
                    ctx.strokeStyle = '#e05a47';
                    ctx.lineWidth = 2.4;
                    for (let i = 0; i < 2; i++) {
                        const cx = x + lado * (38 + i * 10) * this.k;
                        const radio = (14 + i * 8) * this.k;
                        ctx.beginPath();
                        if (lado > 0) {
                            ctx.arc(cx, y, radio, -0.9, 0.9);
                        } else {
                            ctx.arc(cx, y, radio, Math.PI - 0.9, Math.PI + 0.9);
                        }
                        ctx.stroke();
                    }
                    break;
                }

                case 'estrellas': {
                    const r = d.robot;
                    const [x, y] = this.proyectar(r.x + 0.5, r.y + 0.5, r.z + 1.45);
                    for (let j = 0; j < 3; j++) {
                        const a = u * 8 + j * 2.1;
                        this.estrella(x + Math.cos(a) * 28 * s, y + Math.sin(a) * 10 * s, 8 * s);
                    }
                    break;
                }

                case 'exclamacion': {
                    const r = d.robot;
                    ctx.globalAlpha = 1 - u * 0.5;
                    this.textoFlotante('¡!', r, 1.3 + u * 0.2, 0.45, 34, '#c0392b');
                    break;
                }

                case 'texto': {
                    const r = d.robot;
                    ctx.globalAlpha = 1 - u;
                    this.textoFlotante(d.texto, r, 1.35 + u * 0.4, 0.2, 24, d.color || '#3f7a2a');
                    break;
                }

                case 'aviso': {
                    const a = this.proyectar(d.desde.x + 0.5, d.desde.y + 0.5, d.desde.z + 1.3);
                    const b = this.proyectar(d.hasta.x + 0.5, d.hasta.y + 0.5, d.hasta.z + 1.3);
                    const x = a[0] + (b[0] - a[0]) * u;
                    const y = a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 60 * s;
                    ctx.fillStyle = '#fff6c2';
                    ctx.strokeStyle = RD.Dibujo.INK;
                    ctx.lineWidth = 1.5;
                    ctx.fillRect(x - 12 * s, y - 8 * s, 24 * s, 16 * s);
                    ctx.strokeRect(x - 12 * s, y - 8 * s, 24 * s, 16 * s);
                    ctx.beginPath();
                    ctx.moveTo(x - 12 * s, y - 8 * s);
                    ctx.lineTo(x, y + 1 * s);
                    ctx.lineTo(x + 12 * s, y - 8 * s);
                    ctx.stroke();
                    break;
                }

                case 'confeti': {
                    const cols = ['#f2a93b', '#4aa8b8', '#7cbf55', '#e05a47', '#7a5bc9', '#ffe066'];
                    for (let i = 0; i < 60; i++) {
                        const sx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
                        const x = this.ancho * Math.abs(sx);
                        const y = -20 + (this.alto + 40) * ((u * (0.8 + (i % 5) * 0.1) + (i % 7) * 0.05) % 1);
                        ctx.save();
                        ctx.translate(x, y);
                        ctx.rotate(u * 10 + i);
                        ctx.fillStyle = cols[i % cols.length];
                        ctx.fillRect(-6, -3, 12, 6);
                        ctx.restore();
                    }
                    break;
                }
            }

            ctx.restore();
        }
    }

    estrella(cx, cy, r) {
        const ctx = this.ctx;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const q = i % 2 ? r * 0.45 : r;
            ctx.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a));
        }
        ctx.closePath();
        ctx.fillStyle = '#ffe066';
        ctx.strokeStyle = RD.Dibujo.INK;
        ctx.lineWidth = 1.3;
        ctx.fill();
        ctx.stroke();
    }

    /* ========================================================
     * BUCLE DE ANIMACIÓN
     * ========================================================
     */
    animar(duracion, fn) {
        return new Promise(resolve => {
            this.tweens.push({ inicio: performance.now(), dur: Math.max(1, duracion), fn: fn, resolve: resolve });
            this.arrancar();
        });
    }

    arrancar() {
        if (this.corriendo) {
            return;
        }
        this.corriendo = true;

        const cuadro = () => {
            const ahora = performance.now();
            const terminados = [];

            for (const t of this.tweens) {
                const u = Math.min(1, (ahora - t.inicio) / t.dur);
                t.fn(u);
                if (u >= 1) {
                    terminados.push(t);
                }
            }

            this.tweens = this.tweens.filter(t => !terminados.includes(t));
            this.dibujar();

            for (const t of terminados) {
                t.resolve();
            }

            if (this.tweens.length > 0 || this.efectos.length > 0) {
                requestAnimationFrame(cuadro);
            } else {
                this.corriendo = false;
                this.dibujar();
            }
        };

        requestAnimationFrame(cuadro);
    }

    robot(nombre) {
        return this.robots.find(r => r.nombre === nombre);
    }

    /* ========================================================
     * ANIMAR UN TURNO
     * ========================================================
     */
    animarTurno(evento, duracion) {
        const promesas = [];

        for (const a of evento.acciones) {
            const r = this.robot(a.robot);
            if (!r) {
                continue;
            }
            r.esperando = false;
            promesas.push(this.animarAccion(r, a, duracion));
        }

        return Promise.all(promesas);
    }

    animarAccion(r, a, dur) {
        const D = RD.Dibujo;
        const z0 = this.alturaZ(a.desde.x, a.desde.y);
        const z1 = this.alturaZ(a.hasta.x, a.hasta.y);
        const poseFinal = () =>
            a.bateria !== undefined && a.bateria <= 1 && this.mundo.bateria.AVANZA > 0 ? 'bateria' : 'normal';

        switch (a.tipo) {
            case 'mover': {
                this.efecto('polvo', { x: a.desde.x, y: a.desde.y, z: z0 }, dur);
                const ciclo = ['normal', 'pasoA', 'normal', 'pasoB'];
                return this.animar(dur, u => {
                    r.x = a.desde.x + (a.hasta.x - a.desde.x) * u;
                    r.y = a.desde.y + (a.hasta.y - a.desde.y) * u;
                    r.z = z0;
                    r.pose = u >= 1 ? poseFinal() : ciclo[Math.floor(u * 8) % 4];
                }).then(() => this.alLlegar(r, a));
            }

            case 'saltar': {
                const haciaAdelante = a.hasta.x + a.hasta.y > a.desde.x + a.desde.y;
                return this.animar(dur * 1.2, u => {
                    if (u < 0.15) {
                        r.sx = 1 + 0.6 * u;
                        r.sy = 1 - 0.9 * u;
                        r.pose = 'normal';
                        return;
                    }
                    if (u < 0.85) {
                        const v = (u - 0.15) / 0.7;
                        r.sx = 1;
                        r.sy = 1;
                        r.x = a.desde.x + (a.hasta.x - a.desde.x) * v;
                        r.y = a.desde.y + (a.hasta.y - a.desde.y) * v;
                        r.z = z0 + (z1 - z0) * v + 1.8 * v * (1 - v) * 0.5;
                        r.pose = 'aire';
                        r.extraProf = haciaAdelante && v > 0.25 ? 0.6 : 0;
                        return;
                    }
                    const w = (u - 0.85) / 0.15;
                    r.x = a.hasta.x;
                    r.y = a.hasta.y;
                    r.z = z1;
                    r.extraProf = 0;
                    r.pose = 'normal';
                    r.sx = 1 + 0.1 * Math.sin(Math.PI * w);
                    r.sy = 1 - 0.16 * Math.sin(Math.PI * w);
                    if (u >= 1) {
                        r.sx = 1;
                        r.sy = 1;
                        r.pose = poseFinal();
                    }
                }).then(() => {
                    this.efecto('polvo', { x: a.hasta.x, y: a.hasta.y, z: z1 }, 400);
                    this.alLlegar(r, a);
                });
            }

            case 'girar': {
                this.efecto(
                    'giro',
                    { robot: r, lado: a.hasta.dir === RD.girar(a.desde.dir, 'DERECHA') ? 'DERECHA' : 'IZQUIERDA' },
                    dur
                );
                return this.animar(dur, u => {
                    r.dir = u < 0.5 ? a.desde.dir : a.hasta.dir;
                    r.sx = 1 - 0.12 * Math.sin(Math.PI * u);
                    r.sy = 1 + 0.05 * Math.sin(Math.PI * u);
                    if (u >= 1) {
                        r.sx = 1;
                        r.sy = 1;
                    }
                });
            }

            case 'encender':
            case 'apagar': {
                let cambiado = false;
                return this.animar(dur, u => {
                    r.pose = u > 0.15 && u < 0.75 ? 'sensor' : 'normal';
                    r.sy = 1 - 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.4));
                    r.sx = 1 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.4));
                    if (!cambiado && u >= 0.45 && a.placa) {
                        cambiado = true;
                        this.placas.set(a.placa.x + ',' + a.placa.y, a.placa.estado);
                        if (a.placa.estado === 'encendido') {
                            this.efecto('brillo', { x: a.placa.x, y: a.placa.y, z: z0 }, 700);
                        }
                    }
                    if (u >= 1) {
                        r.sx = 1;
                        r.sy = 1;
                        r.pose = poseFinal();
                    }
                });
            }

            case 'sensor':
                this.efecto('cono', { robot: r }, dur * 1.2);
                return this.animar(dur, u => {
                    r.pose = u < 1 ? 'sensor' : 'normal';
                });

            case 'avisar': {
                const destino = this.robot(a.destino);
                if (destino) {
                    this.efecto(
                        'aviso',
                        {
                            desde: { x: r.x, y: r.y, z: r.z },
                            hasta: { x: destino.x, y: destino.y, z: destino.z }
                        },
                        dur
                    );
                }
                return this.animar(dur, u => {
                    r.pose = u < 1 ? 'sensor' : 'normal';
                });
            }

            case 'esperar':
                r.esperando = true;
                return this.animar(dur, () => {});

            case 'detener':
                return this.animar(dur, u => {
                    if (u > 0.4) {
                        r.pose = 'detenido';
                        r.dormido = true;
                    }
                });
        }

        return this.animar(dur, () => {});
    }

    alLlegar(r, a) {
        if (a.recarga) {
            this.efecto('texto', { robot: r, texto: '+' + a.recarga + ' batería', color: '#3f7a2a' }, 1100);
        }
    }

    /* ========================================================
     * ANIMAR UN ERROR
     * ========================================================
     */
    animarError(crudo, duracion = 500) {
        const nombre = crudo.robotChoca || crudo.robot;
        const r = nombre ? this.robot(nombre) : null;

        if (!r) {
            return Promise.resolve();
        }

        if (crudo.hacia) {
            const x0 = r.x;
            const y0 = r.y;
            const dx = crudo.hacia.x - x0;
            const dy = crudo.hacia.y - y0;
            this.efecto('exclamacion', { robot: r }, 900);

            return this.animar(duracion, u => {
                const t = u < 0.5 ? (u / 0.5) * 0.3 : ((1 - u) / 0.5) * 0.3;
                r.x = x0 + dx * t;
                r.y = y0 + dy * t;
                r.pose = u > 0.5 ? 'choque' : 'normal';
                if (u >= 1) {
                    r.x = x0;
                    r.y = y0;
                }
            }).then(() => {
                this.efecto('estrellas', { robot: r }, 1800);
            });
        }

        if (crudo.codigo === 'bateria-agotada') {
            r.pose = 'bateria';
            this.efecto('texto', { robot: r, texto: 'sin batería', color: '#c0392b' }, 1400);
            this.pedirDibujo();
            return Promise.resolve();
        }

        if (crudo.codigo === 'bloqueo-mutuo') {
            for (const x of this.robots) {
                x.esperando = true;
            }
            this.pedirDibujo();
            return Promise.resolve();
        }

        r.pose = 'choque';
        this.efecto('estrellas', { robot: r }, 1500);
        return Promise.resolve();
    }

    /* ========================================================
     * ANIMAR LA VICTORIA
     * ========================================================
     */
    animarVictoria() {
        this.efecto('confeti', {}, 2600);
        const bases = this.robots.map(r => ({ r: r, z: r.z }));

        return this.animar(1500, u => {
            for (const b of bases) {
                const salto = Math.abs(Math.sin(u * Math.PI * 2));
                b.r.z = b.z + salto * 0.45;
                b.r.pose = salto > 0.1 ? 'victoria' : 'normal';
                b.r.dormido = false;
                b.r.esperando = false;
                if (u >= 1) {
                    b.r.z = b.z;
                    b.r.pose = 'victoria';
                }
            }
        });
    }
};
