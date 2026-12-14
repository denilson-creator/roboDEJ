/* ============================================================
 * ROBODEJ · GUARDADO DE PERFILES
 *
 * Todo se guarda en el navegador (localStorage). Si el
 * navegador no lo permite, el juego funciona igual pero el
 * progreso dura solo mientras la página esté abierta.
 *
 * Estructura:
 *   {
 *     version: 1,
 *     actual: 'id del perfil',
 *     perfiles: {
 *       id: {
 *         id, nombre, creado,
 *         niveles: { '1': { ganado, estrellas, codigo, lineas, fallos } },
 *         conceptos: ['secuencia', ...],
 *         nuevos: ['secuencia'],         // aún no vistos
 *         logros: [...],
 *         premio: false,                 // código secreto
 *         opciones: { velocidad, sonido }
 *       }
 *     }
 *   }
 * ============================================================
 */

window.RD = window.RD || {};

RD.Guardado = {
    CLAVE: 'robodej.v1',
    datos: null,
    persistente: true,

    /* ========================================================
     * LEER Y ESCRIBIR
     * ========================================================
     */
    cargar() {
        let texto = null;

        try {
            texto = window.localStorage.getItem(this.CLAVE);
        } catch (e) {
            this.persistente = false;
        }

        try {
            this.datos = texto ? JSON.parse(texto) : null;
        } catch (e) {
            this.datos = null;
        }

        if (!this.datos || !this.datos.perfiles) {
            this.datos = { version: 1, actual: null, perfiles: {} };
        }

        if (this.datos.actual && !this.datos.perfiles[this.datos.actual]) {
            this.datos.actual = null;
        }

        return this.datos;
    },

    guardar() {
        if (!this.persistente) {
            return;
        }

        try {
            window.localStorage.setItem(this.CLAVE, JSON.stringify(this.datos));
        } catch (e) {
            this.persistente = false;
        }
    },

    /* ========================================================
     * PERFILES
     * ========================================================
     */
    perfiles() {
        return Object.values(this.datos.perfiles).sort((a, b) => a.creado - b.creado);
    },

    perfil() {
        return this.datos.actual ? this.datos.perfiles[this.datos.actual] : null;
    },

    nuevoPerfil(nombre) {
        const limpio =
            String(nombre || '')
                .trim()
                .slice(0, 24) || 'Jugador';
        const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);

        this.datos.perfiles[id] = {
            id: id,
            nombre: limpio,
            creado: Date.now(),
            niveles: {},
            conceptos: [],
            nuevos: [],
            logros: [],
            premio: false,
            opciones: { velocidad: 3, sonido: true }
        };

        this.datos.actual = id;
        this.guardar();
        return this.datos.perfiles[id];
    },

    elegir(id) {
        if (this.datos.perfiles[id]) {
            this.datos.actual = id;
            this.guardar();
        }
    },

    salir() {
        this.datos.actual = null;
        this.guardar();
    },

    borrarPerfil(id) {
        delete this.datos.perfiles[id];

        if (this.datos.actual === id) {
            this.datos.actual = null;
        }

        this.guardar();
    },

    /*
     * Exportar / importar un perfil como archivo .json
     */
    exportar() {
        const p = this.perfil();
        return JSON.stringify({ robodej: 1, perfil: p }, null, 2);
    },

    importar(texto) {
        let objeto;

        try {
            objeto = JSON.parse(texto);
        } catch (e) {
            return null;
        }

        const p = objeto && objeto.perfil;

        if (!p || typeof p.nombre !== 'string' || typeof p.niveles !== 'object') {
            return null;
        }

        const nuevo = this.nuevoPerfil(p.nombre);
        nuevo.niveles = p.niveles || {};
        nuevo.conceptos = Array.isArray(p.conceptos) ? p.conceptos : [];
        nuevo.nuevos = [];
        nuevo.logros = Array.isArray(p.logros) ? p.logros : [];
        nuevo.premio = !!p.premio;
        nuevo.opciones = Object.assign({ velocidad: 3, sonido: true }, p.opciones || {});

        this.guardar();
        return nuevo;
    },

    /* ========================================================
     * NIVELES
     * ========================================================
     */
    nivel(numero) {
        const p = this.perfil();
        const clave = String(numero);

        if (!p.niveles[clave]) {
            p.niveles[clave] = { ganado: false, estrellas: 0, codigo: null, lineas: null, fallos: 0 };
        }

        return p.niveles[clave];
    },

    guardarCodigo(numero, codigo) {
        this.nivel(numero).codigo = codigo;
        this.guardar();
    },

    sumarFallo(numero) {
        this.nivel(numero).fallos++;
        this.guardar();
    },

    /*
     * Registra una victoria. Devuelve true si es la primera.
     */
    registrarVictoria(numero, estrellas, lineas) {
        const n = this.nivel(numero);
        const primera = !n.ganado;

        n.ganado = true;
        n.estrellas = Math.max(n.estrellas, estrellas);
        n.lineas = n.lineas === null ? lineas : Math.min(n.lineas, lineas);

        this.guardar();
        return primera;
    },

    /*
     * Un nivel está abierto si es el primero o si se ganó el anterior
     */
    abierto(numero) {
        if (numero <= 1) {
            return true;
        }
        const anterior = this.perfil().niveles[String(numero - 1)];
        return !!(anterior && anterior.ganado);
    },

    ganado(numero) {
        const n = this.perfil().niveles[String(numero)];
        return !!(n && n.ganado);
    },

    /*
     * Primer nivel sin ganar (el "actual")
     */
    nivelActual() {
        for (const nivel of RD.NIVELES) {
            if (!this.ganado(nivel.numero)) {
                return nivel.numero;
            }
        }
        return RD.NIVELES.length;
    },

    totalEstrellas() {
        let total = 0;

        for (const n of Object.values(this.perfil().niveles)) {
            total += n.estrellas || 0;
        }

        return total;
    },

    nivelesGanados() {
        return Object.values(this.perfil().niveles).filter(n => n.ganado).length;
    },

    /* ========================================================
     * BIBLIOTECA Y LOGROS
     * ========================================================
     */
    tieneConcepto(id) {
        return this.perfil().conceptos.includes(id);
    },

    /*
     * Devuelve true si el concepto es nuevo
     */
    desbloquearConcepto(id) {
        const p = this.perfil();

        if (!id || p.conceptos.includes(id) || !RD.concepto(id)) {
            return false;
        }

        p.conceptos.push(id);
        p.nuevos.push(id);
        this.guardar();
        return true;
    },

    marcarVisto(id) {
        const p = this.perfil();
        p.nuevos = p.nuevos.filter(x => x !== id);
        this.guardar();
    },

    tieneLogro(id) {
        return this.perfil().logros.includes(id);
    },

    darLogro(id) {
        const p = this.perfil();

        if (p.logros.includes(id)) {
            return false;
        }

        p.logros.push(id);
        this.guardar();
        return true;
    },

    opcion(nombre, valor) {
        const p = this.perfil();

        if (!p) {
            return undefined;
        }

        if (valor !== undefined) {
            p.opciones[nombre] = valor;
            this.guardar();
        }

        return p.opciones[nombre];
    }
};
