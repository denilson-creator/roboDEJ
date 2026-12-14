/* ============================================================
 * ROBODEJ · APLICACIÓN
 *
 * Navegación entre pantallas con el "#" de la dirección, así
 * el botón Atrás del navegador funciona:
 *
 *   #perfiles  #menu  #niveles  #nivel-5  #arena  #guia
 *   #biblioteca-secuencia  #libre  #compilador  #creditos
 *
 * El parámetro va después del primer guion (los nombres de
 * pantalla no tienen guiones; los de conceptos sí).
 * ============================================================
 */

window.RD = window.RD || {};

RD.App = {
    PANTALLAS: {
        perfiles: { id: 'pantalla-perfiles', titulo: 'Jugadores' },
        menu: { id: 'pantalla-menu', titulo: '' },
        niveles: { id: 'pantalla-niveles', titulo: 'Niveles' },
        nivel: { id: 'pantalla-juego', titulo: 'Nivel' },
        arena: { id: 'pantalla-juego', titulo: 'Caja de arena' },
        guia: { id: 'pantalla-guia', titulo: 'Guía' },
        biblioteca: { id: 'pantalla-biblioteca', titulo: 'Biblioteca' },
        libre: { id: 'pantalla-libre', titulo: 'Modo libre' },
        compilador: { id: 'pantalla-compilador', titulo: 'Por dentro del compilador' },
        laboratorio: { id: 'pantalla-laboratorio', titulo: '50 ejercicios de Compiladores' },
        creditos: { id: 'pantalla-creditos', titulo: 'Créditos' }
    },

    actual: null,
    pasos: 0,

    iniciar() {
        RD.Guardado.cargar();

        if (RD.Guardado.perfil()) {
            RD.Pantallas.aplicarOpciones();
        }

        /*
         * Guardar la clase original de cada pantalla para
         * poder limpiarla al volver a dibujarla
         */
        for (const main of RD.$$('.pantalla')) {
            main.dataset.base = main.className;
        }

        window.addEventListener('hashchange', () => {
            this.pasos++;
            this.desdeDireccion();
        });

        /*
         * El sonido necesita un primer gesto del jugador
         */
        document.addEventListener('pointerdown', () => RD.Sonido.preparar(), { once: true });

        this.desdeDireccion();
    },

    /*
     * Cambia de pantalla escribiendo en la dirección
     */
    ir(nombre, parametro) {
        let hash = '#' + nombre;

        if (parametro !== undefined && parametro !== null) {
            hash += '-' + encodeURIComponent(parametro);
        }

        if (location.hash === hash) {
            this.desdeDireccion();
        } else {
            location.hash = hash;
        }
    },

    volver() {
        if (this.pasos > 0) {
            this.pasos -= 2;
            history.back();
        } else {
            this.ir('menu');
        }
    },

    desdeDireccion() {
        const hash = location.hash.replace(/^#/, '');
        const guion = hash.indexOf('-');
        const nombre = (guion >= 0 ? hash.slice(0, guion) : hash) || 'menu';
        const resto = guion >= 0 ? hash.slice(guion + 1) : '';
        const parametro = resto ? decodeURIComponent(resto) : undefined;

        this.mostrar(nombre, parametro);
    },

    /*
     * Dibuja una pantalla
     */
    mostrar(nombre, parametro) {
        if (!RD.Guardado.perfil() && nombre !== 'perfiles') {
            nombre = 'perfiles';
        }

        if (!this.PANTALLAS[nombre]) {
            nombre = 'menu';
        }

        /*
         * Un nivel bloqueado manda al selector
         */
        let nivel = null;

        if (nombre === 'nivel') {
            nivel = RD.NIVELES.find(n => n.numero === Number(parametro));

            if (!nivel) {
                nombre = 'niveles';
            } else if (!RD.Guardado.abierto(nivel.numero)) {
                RD.aviso('Ese nivel todavía está cerrado');
                nombre = 'niveles';
            }
        }

        if (nombre === 'arena') {
            nivel = RD.CAJA_ARENA;
        }

        /*
         * Salir del juego (detiene la animación)
         */
        if (this.actual === 'nivel' || this.actual === 'arena') {
            RD.Juego.cerrar();
        }

        RD.Ventanas.cerrarTodas();

        for (const main of RD.$$('.pantalla')) {
            main.hidden = true;
        }

        const info = this.PANTALLAS[nombre];
        const pantalla = document.getElementById(info.id);

        RD.vaciar(pantalla);
        pantalla.className = pantalla.dataset.base || 'pantalla';
        pantalla.hidden = false;
        window.scrollTo(0, 0);

        this.actual = nombre;

        let titulo = info.titulo;

        try {
            switch (nombre) {
                case 'nivel':
                    titulo = 'Nivel ' + nivel.numero + ' · ' + nivel.nombre;
                    RD.Juego.abrir(nivel);
                    break;

                case 'arena':
                    RD.Juego.abrir(nivel);
                    break;

                case 'biblioteca':
                    RD.Pantallas.biblioteca(pantalla, parametro);
                    break;

                default:
                    if (typeof RD.Pantallas[nombre] !== 'function') {
                        throw new Error('No se cargó el módulo de la pantalla «' + nombre + '». Comprueba que extrajiste el ZIP completo.');
                    }
                    RD.Pantallas[nombre](pantalla, parametro);
            }
        } catch (error) {
            console.error('[RoboDEJ] Error al abrir la pantalla:', nombre, error);
            // No dejar al usuario con la pantalla vacía ante un fallo de carga.
            RD.vaciar(pantalla);
            const contenedor = RD.crear('section', { class: 'tarjeta', style: 'max-width:820px;margin:65px auto;padding:28px;' }, [
                RD.crear('h2', {}, 'No se pudo abrir esta pantalla'),
                RD.crear('p', {}, 'RoboDEJ encontró un problema al cargar el laboratorio o sus datos.'),
                RD.crear('pre', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;' }, error.message || String(error)),
                RD.crear('p', {}, 'Prueba a actualizar con Ctrl + F5. Si persiste, descomprime de nuevo todo el proyecto y ábrelo con Live Server.'),
                RD.boton('◀ Volver al menú', () => this.ir('menu'))
            ]);
            pantalla.appendChild(contenedor);
        }

        document.title = titulo ? titulo + ' · ' + RD.CONFIG.nombre : RD.CONFIG.nombre;
    }
};

window.addEventListener('DOMContentLoaded', () => RD.App.iniciar());
