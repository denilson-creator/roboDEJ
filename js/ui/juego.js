/* ============================================================
 * ROBODEJ · PANTALLA DE JUEGO
 *
 * Une el editor, el compilador, el intérprete y la escena.
 *
 * Estados:
 *   editando  → el jugador escribe
 *   corriendo → el robot ejecuta turno tras turno
 *   pausado   → detenido en un punto de parada o paso a paso
 *   fin       → ganó o hubo un error (puede corregir y volver)
 * ============================================================
 */

window.RD = window.RD || {};

RD.Juego = {
    // Duración de un turno según la velocidad (1 = lento, 5 = rápido)
    DURACIONES: [1000, 720, 500, 330, 190],

    // Flechas de dirección tal como se ven en la pantalla isométrica
    FLECHAS: { N: '↗', E: '↘', S: '↙', O: '↖' },

    nivel: null,
    libre: false,
    estado: 'editando',
    corrida: 0,
    fallos: 0,
    indice: null,

    /* ========================================================
     * ABRIR UN NIVEL
     * ========================================================
     */
    abrir(nivel, opciones = {}) {
        this.nivel = nivel;
        this.libre = !!nivel.libre;
        this.estado = 'editando';
        this.corrida++;
        this.fallos = 0;
        this.interprete = null;
        this.ast = null;

        const pantalla = RD.$('#pantalla-juego');
        RD.vaciar(pantalla);
        this.construir(pantalla);

        /*
         * Código guardado o código inicial
         */
        const guardado = RD.Guardado.nivel(nivel.numero).codigo;
        this.editor.valor = guardado || nivel.codigoInicial;

        this.cargarMapa(0);
        this.actualizarBotones();

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => this.escena.pedirDibujo());
        }

        if (!this.libre && !RD.Guardado.ganado(nivel.numero) && !opciones.sinIntro) {
            this.mostrarIntro();
        }
    },

    cerrar() {
        this.corrida++;
        this.estado = 'editando';
        RD.Ventanas.cerrarTodas();
    },

    /* ========================================================
     * CONSTRUIR LA PANTALLA
     * ========================================================
     */
    construir(pantalla) {
        const C = RD.crear;
        const nivel = this.nivel;
        const B = RD.boton;

        /*
         * Barra superior
         */
        const izquierda = [
            B(
                '◀ ' + (this.libre ? 'Modo libre' : 'Niveles'),
                () => RD.App.ir(this.libre ? 'libre' : 'niveles'),
                'chico'
            )
        ];

        const derecha = [];

        if (!this.libre) {
            derecha.push(B('Misión', () => this.mostrarIntro(), 'chico'));
            derecha.push(B('Guía del nivel', () => RD.Ventanas.guiaNivel(nivel, this.mapa), 'chico amarillo'));
        }

        derecha.push(B('Instrucciones', () => RD.Pantallas.ventanaGuia(), 'chico'));
        derecha.push(B('Biblioteca', () => RD.App.ir('biblioteca'), 'chico morado'));
        derecha.push(this.botonSonido());

        const titulo = this.libre ? 'Caja de arena' : 'Nivel ' + nivel.numero;

        const barra = C('header', { class: 'barra' }, [
            izquierda,
            C('h1', {}, titulo),
            this.libre ? null : C('span', { class: 'nivel-nombre' }, nivel.nombre),
            C('div', { class: 'espacio' }),
            derecha
        ]);

        /*
         * Columna del código
         */
        this.fichas = C('div', { class: 'fichas-robots' });
        const columnaCodigo = C('section', { class: 'columna-codigo', 'aria-label': 'Código' }, [this.fichas]);

        this.editor = new RD.Editor(columnaCodigo, {
            titulo: 'Tu programa',
            reto: this.libre ? null : nivel.optimo,
            alCambiar: codigo => this.alCambiarCodigo(codigo),
            alEjecutar: () => this.ejecutar(false)
        });

        const abajo = C('div', { class: 'abajo-codigo' });
        columnaCodigo.appendChild(abajo);

        const dosRobots = RD.robotsDeNivel(nivel).length > 1;
        new RD.Paleta(abajo, this.editor, { abierta: this.libre || nivel.mundo <= 2, dosRobots: dosRobots });

        this.listaBitacora = C('ol', { 'aria-live': 'polite' });
        abajo.appendChild(C('div', { class: 'bitacora' }, [C('h3', {}, 'Bitácora'), this.listaBitacora]));

        /*
         * Columna de la escena
         */
        this.canvas = C('canvas', { role: 'img', 'aria-label': 'Mapa del nivel' });
        this.cartelMision = C('div', { class: 'mision tarjeta' });

        const escena = C('div', { class: 'escena' }, [this.canvas, this.cartelMision]);

        this.botonEjecutar = B('▶ Ejecutar', () => this.ejecutar(false), 'principal', { title: 'Ctrl + Enter' });
        this.botonPaso = B('⏭ Paso a paso', () => this.ejecutar(true), 'amarillo');
        this.botonPausa = B('⏸ Pausa', () => this.pausar());
        this.botonReiniciar = B('↺ Reiniciar', () => this.reiniciar());

        const velocidadGuardada = RD.Guardado.opcion('velocidad') || 3;

        this.rango = C('input', {
            type: 'range',
            min: '1',
            max: '5',
            step: '1',
            value: String(velocidadGuardada),
            'aria-label': 'Velocidad',
            oninput: () => RD.Guardado.opcion('velocidad', Number(this.rango.value))
        });

        this.contador = C('span', { class: 'contador' }, 'Turno 0');

        const controles = C('div', { class: 'controles' }, [
            this.botonEjecutar,
            this.botonPaso,
            this.botonPausa,
            this.botonReiniciar,
            C('label', { class: 'velocidad' }, ['🐢', this.rango, '🐇']),
            this.contador,
            B('Python · C++', () => this.mostrarTraduccion(), 'chico morado')
        ]);

        const columnaEscena = C('section', { class: 'columna-escena', 'aria-label': 'Mapa' }, [escena, controles]);

        RD.agregar(pantalla, [barra, columnaCodigo, columnaEscena]);

        this.escena = new RD.Escena(this.canvas);
    },

    botonSonido() {
        const texto = () => (RD.Sonido.activo ? '🔊' : '🔇');
        const boton = RD.boton(
            texto(),
            () => {
                RD.Sonido.alternar();
                RD.Guardado.opcion('sonido', RD.Sonido.activo);
                boton.textContent = texto();
            },
            'chico icono',
            { 'aria-label': 'Sonido', title: 'Sonido' }
        );

        return boton;
    },

    /* ========================================================
     * MAPA
     * indice: null = variante al azar (mapa sorpresa)
     * ========================================================
     */
    cargarMapa(indice) {
        const elegido = RD.elegirMapa(this.nivel, indice);
        this.mapa = elegido.mapa;
        this.indice = elegido.indice;
        this.mundo = new RD.Mundo(this.mapa, this.nivel.bateria);
        this.escena.cargar(this.mundo);
        this.actualizarFichas();
        this.actualizarCartel();
        this.contador.textContent = 'Turno 0';
    },

    actualizarCartel() {
        const C = RD.crear;
        RD.vaciar(this.cartelMision);

        this.cartelMision.appendChild(C('span', {}, this.nivel.mision));

        if (this.nivel.variantes) {
            this.cartelMision.appendChild(
                C(
                    'div',
                    { class: 'suave' },
                    '🎲 Mapa sorpresa ' + (this.indice + 1) + ' de ' + this.nivel.variantes.length
                )
            );
        }
    },

    actualizarFichas() {
        const C = RD.crear;
        const max = this.mundo.bateria.max;
        RD.vaciar(this.fichas);

        for (const r of this.mundo.robots) {
            const color = RD.Dibujo.COLORES[r.nombre] || RD.Dibujo.COLORES.r1;
            const razon = Math.max(0, r.bateria) / max;
            const llenas = Math.round(razon * 10);
            const bateria = C('span', { class: 'bateria' + (razon <= 0.25 ? ' baja' : razon <= 0.5 ? ' media' : '') });

            for (let i = 0; i < 10; i++) {
                bateria.appendChild(C('i', { class: i < llenas ? 'on' : '' }));
            }

            this.fichas.appendChild(
                C('div', { class: 'ficha-robot', vars: { '--color-robot': color.claro } }, [
                    C('span', { class: 'nombre' }, r.nombre),
                    C('span', { class: 'direccion', title: 'Mira hacia ' + r.dir }, this.FLECHAS[r.dir] + ' ' + r.dir),
                    bateria,
                    C('span', { class: 'bateria-num' }, r.bateria + '/' + max)
                ])
            );
        }
    },

    /* ========================================================
     * CÓDIGO
     * ========================================================
     */
    alCambiarCodigo(codigo) {
        clearTimeout(this.temporizador);
        this.temporizador = setTimeout(() => {
            RD.Guardado.guardarCodigo(this.nivel.numero, codigo);
        }, 400);
    },

    robotsNivel() {
        return RD.robotsDeNivel(this.nivel);
    },

    /* ========================================================
     * EJECUTAR / PASO A PASO / PAUSA / REINICIAR
     * ========================================================
     */
    async ejecutar(paso) {
        RD.Sonido.preparar();

        if (this.estado === 'corriendo') {
            return;
        }

        if (this.estado === 'pausado') {
            if (paso) {
                await this.unPaso(this.corrida);
                this.actualizarBotones();
            } else {
                this.estado = 'corriendo';
                this.bucle();
            }
            return;
        }

        /*
         * editando o fin: compilar y empezar de cero
         */
        if (!this.preparar()) {
            return;
        }

        if (paso) {
            this.estado = 'pausado';
            this.anotar(null, '⏭ Paso a paso: pulsa otra vez para el siguiente turno', 'aviso');
            await this.unPaso(this.corrida);
            this.actualizarBotones();
        } else {
            this.estado = 'corriendo';
            this.bucle();
        }
    },

    /*
     * Compila y deja todo listo para correr
     */
    preparar() {
        const codigo = this.editor.valor;
        const r = RD.compilar(codigo, this.robotsNivel());

        RD.Guardado.guardarCodigo(this.nivel.numero, codigo);

        if (!r.ok) {
            this.estado = 'editando';
            this.fallar(r.error, codigo);
            return false;
        }

        this.corrida++;
        this.ast = r.ast;
        this.codigoEjecutado = codigo;

        // Mapa sorpresa: una variante nueva en cada ejecución
        this.cargarMapa(null);

        this.interprete = new RD.Interprete(r.ast, this.mundo, {
            puntosParada: new Set(this.editor.paradas),
            modoLibre: this.libre
        });

        RD.vaciar(this.listaBitacora);
        this.editor.limpiarMarcas();
        this.editor.bloquear(true);
        return true;
    },

    async bucle() {
        const corrida = this.corrida;
        this.actualizarBotones();

        while (this.estado === 'corriendo' && corrida === this.corrida) {
            const seguir = await this.unPaso(corrida);

            if (!seguir) {
                break;
            }
        }

        if (corrida === this.corrida) {
            this.actualizarBotones();
        }
    },

    /*
     * Ejecuta un turno y lo anima. Devuelve true si hay que seguir.
     */
    async unPaso(corrida) {
        const ev = this.interprete.paso();

        for (const x of ev.log) {
            this.anotar(x.robot, x.texto, x.aviso ? 'aviso' : '', ev.turno);
        }

        if (ev.estado === 'parada') {
            this.estado = 'pausado';
            this.editor.marcarLineas(ev.lineas);
            this.editor.marcarParada(ev.linea);
            this.anotar(
                null,
                '⏸ Punto de parada en la línea ' + ev.linea + '. Sigue con Paso a paso o Ejecutar.',
                'aviso'
            );
            this.actualizarBotones();
            return false;
        }

        if (ev.lineas) {
            this.editor.marcarLineas(ev.lineas);
        }

        if (ev.acciones.length) {
            this.sonar(ev.acciones);
            await this.escena.animarTurno(ev, this.duracion());
        }

        if (corrida !== this.corrida) {
            return false;
        }

        this.actualizarFichas();
        this.contador.textContent = 'Turno ' + (ev.turno || 0);

        if (ev.estado === 'sigue') {
            return true;
        }

        if (ev.estado === 'victoria') {
            await this.ganar(corrida);
            return false;
        }

        if (ev.estado === 'terminado') {
            this.terminarLibre();
            return false;
        }

        if (ev.estado === 'error') {
            await this.perder(ev, corrida);
            return false;
        }

        return false;
    },

    duracion() {
        const v = Number(this.rango.value) || 3;
        return this.DURACIONES[v - 1];
    },

    /*
     * Un sonido por tipo de acción en el turno
     */
    sonar(acciones) {
        const tipos = new Set();

        for (const a of acciones) {
            const clave = a.recarga ? 'recarga' : a.tipo;

            if (!tipos.has(clave)) {
                tipos.add(clave);
                RD.Sonido.accion(a.tipo, a.recarga);
            }
        }
    },

    pausar() {
        if (this.estado === 'corriendo') {
            this.estado = 'pausado';
            this.anotar(null, '⏸ En pausa', 'aviso');
            this.actualizarBotones();
        }
    },

    reiniciar() {
        this.corrida++;
        this.estado = 'editando';
        this.interprete = null;
        this.editor.bloquear(false);
        this.editor.limpiarMarcas();
        this.cargarMapa(this.indice);
        RD.vaciar(this.listaBitacora);
        this.actualizarBotones();
        this.editor.enfocar();
    },

    actualizarBotones() {
        const e = this.estado;

        this.botonEjecutar.disabled = e === 'corriendo';
        this.botonPaso.disabled = e === 'corriendo';
        this.botonPausa.disabled = e !== 'corriendo';
        this.botonEjecutar.textContent = e === 'pausado' ? '▶ Continuar' : '▶ Ejecutar';
        this.botonReiniciar.textContent = e === 'corriendo' || e === 'pausado' ? '■ Detener' : '↺ Reiniciar';
    },

    /* ========================================================
     * BITÁCORA
     * ========================================================
     */
    anotar(robot, texto, clase = '', turno = null) {
        const C = RD.crear;
        const partes = [];

        if (turno) {
            partes.push('T' + turno + ' ');
        }

        if (robot) {
            partes.push(C('b', { class: robot === 'r2' ? 'r2' : 'r1' }, robot + ': '));
        }

        partes.push(texto);

        this.listaBitacora.appendChild(C('li', { class: clase }, partes));

        while (this.listaBitacora.children.length > 250) {
            this.listaBitacora.firstChild.remove();
        }

        this.listaBitacora.scrollTop = this.listaBitacora.scrollHeight;
    },

    /* ========================================================
     * ERRORES
     * ========================================================
     */
    fallar(error, codigo) {
        this.fallos++;

        if (!this.libre) {
            RD.Guardado.sumarFallo(this.nivel.numero);
        }

        RD.Sonido.error();
        this.editor.marcarError(error.linea);
        this.anotar(null, '✗ ' + error.titulo + (error.linea ? ' (línea ' + error.linea + ')' : ''), 'error');

        const nuevo = RD.Guardado.desbloquearConcepto(error.concepto);

        RD.Ventanas.error({
            error: error,
            codigo: codigo,
            conceptoNuevo: nuevo,
            alBiblioteca: id => RD.App.ir('biblioteca', id),
            alCerrar: () => this.editor.enfocar()
        });
    },

    async perder(ev, corrida) {
        this.estado = 'fin';
        this.editor.bloquear(false);

        await this.escena.animarError(ev.errorCrudo, this.duracion());

        if (corrida !== this.corrida) {
            return;
        }

        await RD.esperar(350);
        this.fallar(ev.error, this.codigoEjecutado);
    },

    /* ========================================================
     * VICTORIA
     * ========================================================
     */
    async ganar(corrida) {
        this.estado = 'fin';
        this.editor.bloquear(false);
        this.editor.limpiarMarcas();
        this.anotar(null, '★ ¡Todas las placas listas!', 'ok');

        RD.Sonido.victoria();
        await this.escena.animarVictoria();

        if (corrida !== this.corrida) {
            return;
        }

        const nivel = this.nivel;
        const lineas = RD.contarLineas(this.codigoEjecutado);
        const criterios = [
            { ok: true, texto: 'Completaste el nivel' },
            { ok: this.fallos < 3, texto: 'Menos de 3 intentos fallidos (tuviste ' + this.fallos + ')' },
            { ok: lineas <= nivel.optimo, texto: 'Reto: ' + nivel.optimo + ' líneas o menos (usaste ' + lineas + ')' }
        ];
        const estrellas = criterios.filter(c => c.ok).length;
        const primera = RD.Guardado.registrarVictoria(nivel.numero, estrellas, lineas);

        /*
         * Conceptos del nivel y logros de buenas prácticas
         */
        const nuevos = nivel.desbloquea.filter(id => RD.Guardado.desbloquearConcepto(id));
        const logros = this.revisarLogros(nuevos);

        if (nuevos.length) {
            RD.Sonido.desbloqueo();
        }

        const siguiente = RD.NIVELES.find(n => n.numero === nivel.numero + 1);
        const ultimo = !siguiente;
        const mostrarPremio = ultimo && !RD.Guardado.tieneLogro('premio-visto');

        RD.Ventanas.victoria({
            nivel: nivel,
            estrellas: estrellas,
            criterios: criterios,
            usadas: RD.instruccionesUsadas(this.ast),
            lineas: lineas,
            nuevos: nuevos,
            logros: logros,
            alSiguiente: siguiente ? () => RD.App.ir('nivel', siguiente.numero) : null,
            alRepetir: () => this.reiniciar(),
            alTraducir: () => RD.Ventanas.traductor(this.codigoEjecutado, this.ast),
            alBiblioteca: id => RD.App.ir('biblioteca', id)
        });

        /*
         * Al terminar el último nivel por primera vez, el código
         * secreto aparece encima de la tarjeta de victoria
         */
        if (mostrarPremio) {
            RD.Guardado.darLogro('premio-visto');
            RD.Ventanas.premio();
        }

        if (primera && siguiente) {
            this.anotar(null, '🔓 Se abrió el nivel ' + siguiente.numero, 'ok');
        }
    },

    /*
     * Buenas prácticas que se premian con conceptos extra
     */
    revisarLogros(nuevos) {
        const logros = [];
        const funciones = Object.values(this.ast.funciones);
        const usos = this.interprete ? this.interprete.usos : {};

        const conNombreClaro = funciones.find(
            f => f.nombre.length >= 4 && !/^(nombre|funcion|func|f\d*)$/i.test(f.nombre)
        );

        if (conNombreClaro && RD.Guardado.desbloquearConcepto('nombres-claros')) {
            nuevos.push('nombres-claros');
            logros.push(
                'Buena práctica: tu función "' + conNombreClaro.nombre + '" tiene un nombre que dice lo que hace.'
            );
        }

        const usadas = funciones.filter(f => usos[f.nombre] > 0);

        if (usadas.length >= 2 && RD.Guardado.desbloquearConcepto('una-tarea')) {
            nuevos.push('una-tarea');
            logros.push(
                'Buena práctica: dividiste el trabajo en ' + usadas.length + ' funciones, cada una con su tarea.'
            );
        }

        return logros;
    },

    terminarLibre() {
        this.estado = 'fin';
        this.editor.bloquear(false);
        this.editor.limpiarMarcas();
        this.anotar(null, '■ Programa terminado', 'ok');
        RD.aviso('Programa terminado. ¡Prueba otra idea!');
    },

    /* ========================================================
     * VENTANAS DEL NIVEL
     * ========================================================
     */
    mostrarIntro() {
        RD.Ventanas.intro(this.nivel, this.mapa, () => RD.Ventanas.guiaNivel(this.nivel, this.mapa));
    },

    mostrarTraduccion() {
        const codigo = this.editor.valor;
        const r = RD.compilar(codigo, this.robotsNivel());

        if (!r.ok) {
            RD.aviso('Primero corrige el error de la línea ' + (r.error.linea || '?') + ': ' + r.error.titulo);
            this.editor.marcarError(r.error.linea);
            return;
        }

        RD.Ventanas.traductor(codigo, r.ast);
    }
};
