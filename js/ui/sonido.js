/* ============================================================
 * ROBODEJ · SONIDOS
 *
 * Sonidos cortos hechos con Web Audio (sin archivos).
 * El contexto de audio se crea con el primer clic del jugador,
 * porque los navegadores no dejan sonar nada antes.
 * ============================================================
 */

window.RD = window.RD || {};

RD.Sonido = {
    activo: true,
    ctx: null,

    preparar() {
        if (this.ctx) {
            return this.ctx;
        }

        const Contexto = window.AudioContext || window.webkitAudioContext;

        if (!Contexto) {
            return null;
        }

        try {
            this.ctx = new Contexto();
        } catch (e) {
            this.ctx = null;
        }

        return this.ctx;
    },

    alternar() {
        this.activo = !this.activo;
        return this.activo;
    },

    /*
     * Una nota: frecuencia inicial, final, duración y forma de onda
     */
    nota(f0, f1, dur, forma = 'triangle', volumen = 0.12, retraso = 0) {
        if (!this.activo) {
            return;
        }

        const ctx = this.preparar();

        if (!ctx) {
            return;
        }

        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        const t = ctx.currentTime + retraso;
        const osc = ctx.createOscillator();
        const vol = ctx.createGain();

        osc.type = forma;
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);

        vol.gain.setValueAtTime(0.0001, t);
        vol.gain.exponentialRampToValueAtTime(volumen, t + 0.015);
        vol.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(vol);
        vol.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
    },

    clic() {
        this.nota(660, 520, 0.06, 'square', 0.04);
    },

    paso() {
        this.nota(240, 180, 0.07, 'triangle', 0.07);
    },

    salto() {
        this.nota(300, 720, 0.18, 'triangle', 0.09);
    },

    giro() {
        this.nota(420, 520, 0.08, 'sine', 0.06);
    },

    encender() {
        this.nota(520, 520, 0.08, 'square', 0.05);
        this.nota(780, 780, 0.12, 'square', 0.05, 0.08);
    },

    apagar() {
        this.nota(600, 300, 0.16, 'square', 0.05);
    },

    sensor() {
        this.nota(900, 1300, 0.12, 'sine', 0.05);
    },

    avisar() {
        this.nota(700, 900, 0.08, 'sine', 0.06);
        this.nota(900, 1100, 0.08, 'sine', 0.06, 0.09);
    },

    recarga() {
        this.nota(400, 900, 0.3, 'sine', 0.07);
    },

    error() {
        this.nota(220, 110, 0.32, 'sawtooth', 0.07);
    },

    victoria() {
        const notas = [523, 659, 784, 1047];

        notas.forEach((f, i) => {
            this.nota(f, f, 0.18, 'triangle', 0.1, i * 0.12);
        });
    },

    desbloqueo() {
        this.nota(784, 784, 0.1, 'triangle', 0.08);
        this.nota(1175, 1175, 0.2, 'triangle', 0.08, 0.1);
    },

    /*
     * Sonido según el tipo de acción del turno
     */
    accion(tipo, recarga) {
        if (recarga) {
            this.recarga();
            return;
        }

        switch (tipo) {
            case 'mover':
                this.paso();
                break;
            case 'saltar':
                this.salto();
                break;
            case 'girar':
                this.giro();
                break;
            case 'encender':
                this.encender();
                break;
            case 'apagar':
                this.apagar();
                break;
            case 'sensor':
                this.sensor();
                break;
            case 'avisar':
                this.avisar();
                break;
        }
    }
};
