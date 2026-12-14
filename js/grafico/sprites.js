/* ============================================================
 * ROBODEJ · SPRITES
 *
 * Generar un dibujo con rough.js es lento para hacerlo 60 veces
 * por segundo. Por eso cada dibujo se genera UNA vez como SVG,
 * se convierte en imagen y se guarda en una caché.
 *
 * Clave del sprite = qué se dibuja + a qué escala.
 * ============================================================
 */

window.RD = window.RD || {};

RD.Sprites = class Sprites {
    /*
     * Cajas: tamaño del lienzo de cada tipo de sprite y dónde
     * queda el origen de la casilla (esquina x=0, y=0, arriba).
     */
    static CAJA_ROBOT = { w: 240, h: 300, ax: 120, ay: 180 };
    static CAJA_OBJETO = { w: 200, h: 210, ax: 100, ay: 110 };

    static cajaBloque(niveles) {
        return { w: 210, h: 50 + 92 + niveles * RD.Dibujo.HB * RD.Dibujo.TZ + 30, ax: 105, ay: 40 };
    }

    constructor() {
        this.cache = new Map();
        this.escala = 1;
        this.alListo = null;
        this.pendientes = 0;
    }

    /*
     * Cambia la escala de dibujo (zoom de la escena * densidad
     * de píxeles de la pantalla). Vacía la caché si cambió.
     */
    ajustarEscala(escala) {
        const redondeada = Math.round(escala * 50) / 50;

        if (redondeada !== this.escala) {
            this.escala = redondeada;
            this.cache.clear();
        }
    }

    obtener(clave, caja, dibujar) {
        const k = this.escala;
        const llave = clave + '@' + k;
        let entrada = this.cache.get(llave);

        if (entrada) {
            return entrada;
        }

        RD.Dibujo.sembrar(clave);
        const fragmento = dibujar({ cx: caja.ax, cy: caja.ay, k: 1 });
        const svg =
            '<svg xmlns="http://www.w3.org/2000/svg" width="' +
            Math.ceil(caja.w * k) +
            '" height="' +
            Math.ceil(caja.h * k) +
            '" viewBox="0 0 ' +
            caja.w +
            ' ' +
            caja.h +
            '">' +
            fragmento +
            '</svg>';

        const img = new Image();
        entrada = { img: img, listo: false, caja: caja };
        this.pendientes++;

        img.onload = () => {
            entrada.listo = true;
            this.pendientes--;
            if (this.alListo) {
                this.alListo();
            }
        };
        img.onerror = () => {
            this.pendientes--;
        };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

        this.cache.set(llave, entrada);
        return entrada;
    }

    /* ========================================================
     * Atajos por tipo de dibujo
     * ========================================================
     */
    robot(color, dir, pose) {
        const P = Sprites.POSES[pose] || Sprites.POSES.normal;
        return this.obtener('robot:' + color + ':' + dir + ':' + pose, Sprites.CAJA_ROBOT, o =>
            RD.Dibujo.robot(o, color, dir, P.est, P.opts)
        );
    }

    bloque(niveles, variante, flores) {
        return this.obtener(
            'bloque:' + niveles + ':' + variante + ':' + (flores ? 1 : 0),
            Sprites.cajaBloque(niveles),
            o => RD.Dibujo.bloque(o, niveles, variante * 5 + niveles, { flores: flores })
        );
    }

    objeto(tipo, estado, meta) {
        return this.obtener('obj:' + tipo + ':' + (estado || '') + ':' + (meta || ''), Sprites.CAJA_OBJETO, o => {
            if (tipo === 'objetivo') {
                return RD.Dibujo.objetivo(o, estado === 'encendido', meta);
            }
            if (tipo === 'roca') {
                return RD.Dibujo.roca(o);
            }
            return RD.Dibujo.cargador(o);
        });
    }

    /*
     * Dibuja un sprite en el canvas con el origen de la casilla
     * en (x, y). escalaVista = zoom en píxeles CSS.
     */
    static pintar(ctx, entrada, x, y, escalaVista) {
        if (!entrada || !entrada.listo) {
            return false;
        }
        const c = entrada.caja;
        ctx.drawImage(
            entrada.img,
            x - c.ax * escalaVista,
            y - c.ay * escalaVista,
            c.w * escalaVista,
            c.h * escalaVista
        );
        return true;
    }
};

/*
 * Poses del robot. Caminar alterna 3 poses (8 cuadros por casilla).
 */
RD.Sprites.POSES = {
    normal: { est: 'normal', opts: {} },
    pasoA: { est: 'normal', opts: { paso: 0.12, dz: 0.05 } },
    pasoB: { est: 'normal', opts: { paso: -0.12, dz: 0.05 } },
    aire: { est: 'normal', opts: { paso: 0.08, dz: 0.03, aire: true } },
    sensor: { est: 'sensor', opts: {} },
    bateria: { est: 'bateria', opts: {} },
    choque: { est: 'choque', opts: {} },
    detenido: { est: 'detenido', opts: {} },
    victoria: { est: 'normal', opts: { brazos: 'arriba' } },
    victoriaAire: { est: 'normal', opts: { brazos: 'arriba', aire: true } }
};
