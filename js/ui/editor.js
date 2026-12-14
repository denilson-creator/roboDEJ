/* ============================================================
 * ROBODEJ · EDITOR DE CÓDIGO
 *
 * Un <textarea> transparente encima de un <pre> con colores.
 * El jugador escribe en el textarea; el <pre> muestra el mismo
 * texto resaltado. Sin autocompletado (a propósito): escribir
 * cada instrucción ayuda a aprenderla.
 *
 *   margen (números y puntos de parada) | marcas | pre | textarea
 * ============================================================
 */

window.RD = window.RD || {};

RD.Editor = class Editor {
    static BLOQUES = new Set([
        'ROBOT',
        'INICIO',
        'FIN',
        'REPITE',
        'FIN_REPITE',
        'SI',
        'SINO',
        'FIN_SI',
        'MIENTRAS',
        'FIN_MIENTRAS',
        'FUNCION',
        'FIN_FUNCION'
    ]);

    static CLAVES = new Set([
        'AVANZA',
        'RETROCEDE',
        'GIRA',
        'DERECHA',
        'IZQUIERDA',
        'DETENTE',
        'SALTA',
        'ENCIENDE',
        'APAGA',
        'ACTIVA_SENSOR',
        'FRENTE',
        'SENSOR_FRENTE',
        'OBSTACULO',
        'DESPEJADO',
        'BATERIA',
        'DISTANCIA',
        'EJECUTA',
        'PARA',
        'SIGUE',
        'AVISA',
        'ESPERA',
        'AVISO'
    ]);

    // Líneas que abren un bloque: la siguiente va más adentro
    static ABRE = /^(INICIO|REPITE|SI|SINO|MIENTRAS|FUNCION)\b/;

    static SANGRIA = '  ';

    /*
     * opciones:
     *   titulo         : texto de la cabecera
     *   alCambiar      : fn(codigo) cuando cambia el texto
     *   alEjecutar     : fn() con Ctrl + Enter
     *   reto           : número de líneas del reto (opcional)
     */
    constructor(contenedor, opciones = {}) {
        this.opciones = opciones;
        this.paradas = new Set();
        this.soloLectura = false;
        this.altoLinea = 27;
        this.margenArriba = 8;

        this.construir(contenedor);
        this.escuchar();
    }

    /* ========================================================
     * CONSTRUCCIÓN
     * ========================================================
     */
    construir(contenedor) {
        const C = RD.crear;

        this.chipLineas = C('span', { class: 'chip' }, '0 líneas');
        this.zonaBotones = C('span', { class: 'botones-editor' });

        this.titulo = C('div', { class: 'editor-titulo' }, [
            C('span', {}, this.opciones.titulo || 'Tu programa'),
            C('span', { class: 'espacio' }),
            this.zonaBotones,
            this.chipLineas
        ]);

        this.margenInterno = C('div', { class: 'margen-interno' });
        this.margen = C('div', { class: 'margen', title: 'Clic en un número: punto de parada' }, this.margenInterno);

        this.marcas = C('div', { class: 'marcas', 'aria-hidden': 'true' });
        this.pre = C('pre', { 'aria-hidden': 'true' });

        this.ta = C('textarea', {
            spellcheck: 'false',
            autocapitalize: 'off',
            autocomplete: 'off',
            autocorrect: 'off',
            wrap: 'off',
            'aria-label': 'Código del programa'
        });

        this.area = C('div', { class: 'area' }, [this.marcas, this.pre, this.ta]);

        this.raiz = C('div', { class: 'editor' }, [
            this.titulo,
            C('div', { class: 'editor-cuerpo' }, [this.margen, this.area])
        ]);

        contenedor.appendChild(this.raiz);
    }

    escuchar() {
        this.ta.addEventListener('input', () => this.alEntrada());
        this.ta.addEventListener('scroll', () => this.sincronizarScroll());
        this.ta.addEventListener('keydown', e => this.alTecla(e));

        this.margen.addEventListener('click', e => {
            const num = e.target.closest('.num-linea');

            if (num) {
                this.alternarParada(Number(num.dataset.linea));
            }
        });
    }

    /* ========================================================
     * VALOR
     * ========================================================
     */
    get valor() {
        return this.ta.value;
    }

    set valor(texto) {
        this.ta.value = texto;
        this.alEntrada(true);
    }

    alEntrada(silencioso = false) {
        this.limpiarError();
        this.pintar();

        if (!silencioso && this.opciones.alCambiar) {
            this.opciones.alCambiar(this.ta.value);
        }
    }

    /*
     * Redibuja el texto con colores, los números de línea y
     * el contador
     */
    pintar() {
        const texto = this.ta.value;
        const lineas = texto.split('\n');
        const robots = new Set();

        for (const m of texto.matchAll(/^\s*ROBOT\s+([^\s#]+)/gm)) {
            robots.add(m[1]);
        }

        this.pre.innerHTML = lineas.map(l => this.resaltar(l, robots)).join('\n') + '\n ';

        /*
         * Los puntos de parada de líneas que ya no existen se borran
         */
        for (const p of Array.from(this.paradas)) {
            if (p > lineas.length) {
                this.paradas.delete(p);
            }
        }

        let numeros = '';

        for (let i = 1; i <= lineas.length; i++) {
            const clase = this.paradas.has(i) ? 'num-linea parada' : 'num-linea';
            numeros += '<div class="' + clase + '" data-linea="' + i + '">' + i + '</div>';
        }

        this.margenInterno.innerHTML = numeros;

        const n = RD.contarLineas(texto);
        let etiqueta = n + (n === 1 ? ' línea' : ' líneas');

        if (this.opciones.reto) {
            etiqueta += ' · reto ' + this.opciones.reto;
        }

        this.chipLineas.textContent = etiqueta;
        this.sincronizarScroll();
    }

    /*
     * Colorea una línea (el texto del jugador se escapa siempre)
     */
    resaltar(linea, robots) {
        const posComentario = linea.indexOf('#');
        const codigo = posComentario >= 0 ? linea.slice(0, posComentario) : linea;
        const comentario = posComentario >= 0 ? linea.slice(posComentario) : '';
        const partes = codigo.match(/\s+|[A-Za-zÁÉÍÓÚÑáéíóúñ_][\wÁÉÍÓÚÑáéíóúñ]*|\d+(?:\.\d*)?|[<>=!]=?|./g) || [];
        let html = '';

        for (const p of partes) {
            const seguro = RD.escapar(p);

            if (Editor.BLOQUES.has(p)) {
                html += '<span class="tk-bloque">' + seguro + '</span>';
            } else if (Editor.CLAVES.has(p)) {
                html += '<span class="tk-clave">' + seguro + '</span>';
            } else if (/^\d/.test(p)) {
                html += '<span class="tk-num">' + seguro + '</span>';
            } else if (robots.has(p)) {
                html += '<span class="tk-robot">' + seguro + '</span>';
            } else {
                html += seguro;
            }
        }

        if (comentario) {
            html += '<span class="tk-coment">' + RD.escapar(comentario) + '</span>';
        }

        return html;
    }

    sincronizarScroll() {
        const x = this.ta.scrollLeft;
        const y = this.ta.scrollTop;

        this.pre.style.transform = 'translate(' + -x + 'px, ' + -y + 'px)';
        this.marcas.style.transform = 'translateY(' + -y + 'px)';
        this.margenInterno.style.transform = 'translateY(' + -y + 'px)';
    }

    /* ========================================================
     * TECLADO
     * ========================================================
     */
    alTecla(e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            if (this.opciones.alEjecutar) {
                this.opciones.alEjecutar();
            }
            return;
        }

        if (this.soloLectura) {
            return;
        }

        if (e.key === 'Tab') {
            e.preventDefault();

            if (e.shiftKey) {
                this.cambiarSangria(-1);
            } else if (this.ta.selectionStart !== this.ta.selectionEnd && this.seleccionMultilinea()) {
                this.cambiarSangria(1);
            } else {
                this.insertarTexto(Editor.SANGRIA);
            }
            return;
        }

        if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            this.nuevaLinea();
        }
    }

    seleccionMultilinea() {
        const v = this.ta.value;
        return v.slice(this.ta.selectionStart, this.ta.selectionEnd).includes('\n');
    }

    /*
     * Enter: mantiene la sangría y, si la línea abre un bloque,
     * agrega un nivel más.
     */
    nuevaLinea() {
        const v = this.ta.value;
        const pos = this.ta.selectionStart;
        const inicio = v.lastIndexOf('\n', pos - 1) + 1;
        const actual = v.slice(inicio, pos);
        let sangria = actual.match(/^[ \t]*/)[0];

        if (Editor.ABRE.test(actual.trim())) {
            sangria += Editor.SANGRIA;
        }

        this.insertarTexto('\n' + sangria);
    }

    /*
     * Sube (+1) o baja (-1) la sangría de las líneas elegidas
     */
    cambiarSangria(sentido) {
        const ta = this.ta;
        const v = ta.value;
        const inicio = v.lastIndexOf('\n', ta.selectionStart - 1) + 1;
        let fin = v.indexOf('\n', ta.selectionEnd);

        if (fin === -1) {
            fin = v.length;
        }

        const bloque = v.slice(inicio, fin);
        const lineas = bloque.split('\n');
        const nuevas = lineas.map(l => {
            if (sentido > 0) {
                return Editor.SANGRIA + l;
            }
            return l.replace(/^ {1,2}|^\t/, '');
        });
        const resultado = nuevas.join('\n');

        ta.setSelectionRange(inicio, fin);
        this.insertarTexto(resultado);
        ta.setSelectionRange(inicio, inicio + resultado.length);
    }

    /*
     * Inserta texto donde está el cursor. Usa execCommand para
     * que Ctrl + Z siga funcionando; si no existe, setRangeText.
     */
    insertarTexto(texto) {
        const ta = this.ta;
        let hecho = false;

        ta.focus();

        try {
            hecho = document.execCommand('insertText', false, texto);
        } catch (e) {
            hecho = false;
        }

        if (!hecho) {
            ta.setRangeText(texto, ta.selectionStart, ta.selectionEnd, 'end');
            this.alEntrada();
        }
    }

    /*
     * Inserta un bloque de la paleta. "|" marca dónde queda el
     * cursor. Si la línea actual está vacía se usa esa; si no,
     * se agrega una línea nueva debajo.
     */
    insertarBloque(plantilla) {
        if (this.soloLectura) {
            return;
        }

        const ta = this.ta;
        const v = ta.value;
        const pos = ta.selectionStart;
        const inicio = v.lastIndexOf('\n', pos - 1) + 1;
        let fin = v.indexOf('\n', pos);

        if (fin === -1) {
            fin = v.length;
        }

        const actual = v.slice(inicio, fin);
        const limpia = actual.replace(/#.*$/, '').trim();
        let sangria = actual.match(/^[ \t]*/)[0];
        let desde;
        let hasta;
        let prefijo;

        if (limpia === '') {
            // Línea vacía: se reemplaza
            desde = inicio;
            hasta = fin;
            prefijo = '';

            if (sangria === '' && this.dentroDePrograma(inicio)) {
                sangria = Editor.SANGRIA;
            }
        } else if (/^(FIN|ROBOT\b)/.test(limpia) && !/^FIN_/.test(limpia)) {
            // Sobre FIN o ROBOT: se inserta antes de FIN
            const posFin = v.search(/^[ \t]*FIN[ \t]*(#.*)?$/m);
            const lugar = posFin >= 0 ? posFin : v.length;
            desde = lugar;
            hasta = lugar;
            prefijo = '';
            sangria = Editor.SANGRIA;
            plantilla = plantilla + '\n';
        } else {
            // Línea con código: se agrega una nueva debajo
            desde = fin;
            hasta = fin;
            prefijo = '\n';

            if (Editor.ABRE.test(limpia)) {
                sangria += Editor.SANGRIA;
            }
        }

        const conSangria = plantilla
            .split('\n')
            .map((l, i) => (l === '' && i > 0 ? '' : sangria + l))
            .join('\n');

        const cursor = conSangria.indexOf('|');
        const texto = prefijo + conSangria.replace('|', '');

        ta.focus();
        ta.setSelectionRange(desde, hasta);
        this.insertarTexto(texto);

        if (cursor >= 0) {
            const lugar = desde + prefijo.length + cursor;
            ta.setSelectionRange(lugar, lugar);
        }
    }

    /*
     * ¿La posición está entre INICIO y FIN?
     */
    dentroDePrograma(pos) {
        const antes = this.ta.value.slice(0, pos);
        return /^[ \t]*INICIO\b/m.test(antes) && !/^[ \t]*FIN[ \t]*$/m.test(antes);
    }

    /* ========================================================
     * PUNTOS DE PARADA
     * ========================================================
     */
    alternarParada(linea) {
        if (this.paradas.has(linea)) {
            this.paradas.delete(linea);
        } else {
            this.paradas.add(linea);
        }

        this.pintar();

        if (this.opciones.alCambiarParadas) {
            this.opciones.alCambiarParadas(this.paradas);
        }
    }

    /* ========================================================
     * SOLO LECTURA (mientras el robot se mueve)
     * ========================================================
     */
    bloquear(si) {
        this.soloLectura = si;
        this.ta.readOnly = si;
        this.raiz.classList.toggle('bloqueado', si);
    }

    /* ========================================================
     * MARCAS (línea que ejecuta cada robot, error, parada)
     * ========================================================
     */
    topDe(linea) {
        return this.margenArriba + (linea - 1) * this.altoLinea;
    }

    /*
     * lineas: [{ robot: 'r1', linea: 3 }, ...]
     */
    marcarLineas(lineas) {
        RD.vaciar(this.marcas);

        const porLinea = new Map();

        for (const x of lineas) {
            if (!x.linea) {
                continue;
            }
            if (!porLinea.has(x.linea)) {
                porLinea.set(x.linea, []);
            }
            porLinea.get(x.linea).push(x.robot);
        }

        for (const [linea, robots] of porLinea) {
            const clases = robots.map(r => (r === 'r2' ? 'r2' : 'r1'));
            const marca = RD.crear('div', { class: 'marca-linea ' + clases.join(' ') });
            marca.style.top = this.topDe(linea) + 'px';

            if (lineas.length > 1) {
                marca.appendChild(RD.crear('span', { class: 'quien' }, robots.join(' · ')));
            }

            this.marcas.appendChild(marca);
        }

        const primera = Math.min(...Array.from(porLinea.keys()));

        if (Number.isFinite(primera)) {
            this.mostrarLinea(primera);
        }
    }

    marcarError(linea) {
        RD.vaciar(this.marcas);

        if (!linea) {
            return;
        }

        const marca = RD.crear('div', { class: 'marca-linea error' });
        marca.style.top = this.topDe(linea) + 'px';
        this.marcas.appendChild(marca);
        this.mostrarLinea(linea);
        this.lineaError = linea;
    }

    marcarParada(linea) {
        const marca = RD.crear('div', { class: 'marca-linea parada' });
        marca.style.top = this.topDe(linea) + 'px';
        this.marcas.appendChild(marca);
    }

    limpiarError() {
        if (this.lineaError) {
            this.lineaError = 0;
            RD.vaciar(this.marcas);
        }
    }

    limpiarMarcas() {
        this.lineaError = 0;
        RD.vaciar(this.marcas);
    }

    /*
     * Hace scroll para que la línea se vea
     */
    mostrarLinea(linea) {
        const top = this.topDe(linea);
        const ta = this.ta;
        const alto = ta.clientHeight;

        if (top < ta.scrollTop + 4) {
            ta.scrollTop = Math.max(0, top - this.altoLinea);
        } else if (top + this.altoLinea > ta.scrollTop + alto - 30) {
            ta.scrollTop = top - alto + this.altoLinea * 3;
        }

        this.sincronizarScroll();
    }

    enfocar() {
        this.ta.focus();
    }
};
