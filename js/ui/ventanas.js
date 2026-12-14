/* ============================================================
 * ROBODEJ · VENTANAS
 *
 * Tarjetas flotantes: inicio de nivel, error que enseña,
 * victoria, guía del nivel, traductor y mensajes.
 * ============================================================
 */

window.RD = window.RD || {};

RD.Ventanas = {
    pila: [],

    /* ========================================================
     * VENTANA GENÉRICA
     *
     * opciones:
     *   cabecera  : elemento (opcional)
     *   cuerpo    : lista de elementos
     *   acciones  : lista de botones
     *   ancha     : true para el traductor
     *   etiqueta  : nombre para lectores de pantalla
     *   alCerrar  : fn()
     * ========================================================
     */
    abrir(opciones) {
        const C = RD.crear;

        const ventana = C(
            'section',
            {
                class: 'ventana tarjeta' + (opciones.ancha ? ' ancha' : ''),
                role: 'dialog',
                'aria-modal': 'true',
                'aria-label': opciones.etiqueta || 'Ventana'
            },
            [
                opciones.cabecera || null,
                C('div', { class: 'ventana-cuerpo' }, opciones.cuerpo || []),
                opciones.acciones && opciones.acciones.length
                    ? C('div', { class: 'acciones-ventana' }, opciones.acciones)
                    : null
            ]
        );

        const velo = C('div', { class: 'velo' }, ventana);
        const entrada = { velo: velo, alCerrar: opciones.alCerrar, cerrada: false };

        /*
         * Botón ✕ en la cabecera (útil en ventanas largas)
         */
        if (opciones.cabecera) {
            opciones.cabecera.appendChild(
                C(
                    'button',
                    {
                        type: 'button',
                        class: 'cerrar-ventana',
                        'aria-label': 'Cerrar',
                        title: 'Cerrar (Esc)',
                        onclick: () => entrada.cerrar()
                    },
                    '✕'
                )
            );
        }

        entrada.cerrar = () => {
            if (entrada.cerrada) {
                return;
            }
            entrada.cerrada = true;
            velo.remove();
            this.pila = this.pila.filter(x => x !== entrada);

            if (entrada.alCerrar) {
                entrada.alCerrar();
            }
        };

        velo.addEventListener('mousedown', e => {
            if (e.target === velo && !opciones.sinCerrarFuera) {
                entrada.cerrar();
            }
        });

        document.body.appendChild(velo);
        this.pila.push(entrada);

        const primero = ventana.querySelector('.acciones-ventana .principal') || ventana.querySelector('button');

        if (primero) {
            primero.focus({ preventScroll: true });
        }

        return entrada;
    },

    cerrarTodas() {
        for (const v of this.pila.slice()) {
            v.cerrar();
        }
    },

    cabecera(clase, titulo, extra = null, vars = null) {
        return RD.crear('header', { class: 'ventana-cabecera ' + clase, vars: vars }, [
            RD.crear('h2', {}, titulo),
            extra
        ]);
    },

    /* ========================================================
     * TARJETA DE INICIO DE NIVEL
     * ========================================================
     */
    intro(nivel, mapa, alGuia) {
        const C = RD.crear;
        const mundo = RD.MUNDOS.find(m => m.numero === nivel.mundo);
        const b = new RD.Mundo(mapa, nivel.bateria).bateria;
        const cuerpo = [];

        cuerpo.push(C('p', {}, nivel.mision));
        cuerpo.push(RD.svg(RD.Dibujo.miniMapa(mapa, 560, 190), 'mini-mapa'));

        if (nivel.variantes) {
            cuerpo.push(
                C(
                    'p',
                    { class: 'sello' },
                    'Mapa sorpresa: cambia cada vez que ejecutas. Tu programa debe funcionar en todos.'
                )
            );
        }

        /*
         * Batería: inicial y costo de cada acción
         */
        const tabla = C('table', { class: 'tabla-bateria' });
        const fila = (a, v) => C('tr', {}, [C('th', {}, a), C('td', {}, v)]);
        const iniciales = (nivel.variantes || [nivel.mapa]).flatMap(m =>
            m.robots.map(r => (r.bateria !== undefined ? r.bateria : b.inicial))
        );
        const minimo = Math.min(...iniciales);
        const maximo = Math.max(...iniciales);
        const costo = n => (n === 0 ? 'gratis' : '−' + n);

        tabla.appendChild(
            fila(
                'Batería al empezar',
                minimo === maximo ? String(minimo) : 'entre ' + minimo + ' y ' + maximo + ' (sorpresa)'
            )
        );
        tabla.appendChild(fila('AVANZA / RETROCEDE', costo(b.AVANZA) + ' por casilla'));
        tabla.appendChild(fila('SALTA', costo(b.SALTA)));
        tabla.appendChild(fila('GIRA', costo(b.GIRA)));
        tabla.appendChild(fila('ENCIENDE / APAGA', costo(b.ENCIENDE)));

        const hayCargador = (nivel.variantes || [nivel.mapa]).some(m =>
            (m.objetos || []).some(o => o.tipo === 'cargador')
        );

        if (hayCargador) {
            tabla.appendChild(fila('Cargador', '+' + b.cargador + ' (máximo ' + b.max + ')'));
        }

        cuerpo.push(tabla);

        return this.abrir({
            etiqueta: 'Nivel ' + nivel.numero,
            cabecera: this.cabecera(
                'intro',
                'Nivel ' + nivel.numero + ' · ' + nivel.nombre,
                C('span', { class: 'chip' }, 'Mundo ' + nivel.mundo + ': ' + mundo.nombre),
                { '--color-mundo': mundo.color }
            ),
            cuerpo: cuerpo,
            acciones: [
                RD.boton('¡A programar!', () => this.pila[this.pila.length - 1].cerrar(), 'principal'),
                alGuia
                    ? RD.boton(
                          'Ver guía del nivel',
                          () => {
                              this.pila[this.pila.length - 1].cerrar();
                              alGuia();
                          },
                          'amarillo'
                      )
                    : null
            ]
        });
    },

    /* ========================================================
     * GUÍA DEL NIVEL (3 viñetas)
     * ========================================================
     */
    guiaNivel(nivel, mapa) {
        const C = RD.crear;
        const g = nivel.guia;

        const pista = C('p', { hidden: true }, g.pista);
        const botonPista = RD.boton(
            'Ver pista',
            () => {
                pista.hidden = false;
                botonPista.remove();
            },
            'chico amarillo'
        );

        const vinetas = C('div', { class: 'vinetas' }, [
            C('article', { class: 'vineta' }, [
                C('h3', {}, '1 · La misión'),
                RD.svg(RD.Dibujo.miniMapa(mapa, 320, 170), 'mini-mapa'),
                C('p', {}, g.mision)
            ]),
            C('article', { class: 'vineta' }, [
                C('h3', {}, '2 · La idea'),
                C('p', {}, g.idea),
                C('div', { class: 'bloque-codigo' }, g.codigo)
            ]),
            C('article', { class: 'vineta' }, [
                C('h3', {}, '3 · ¿Atascado?'),
                C('p', { class: 'suave' }, 'Intenta primero sin ayuda. Si no sale, aquí hay una pista.'),
                botonPista,
                pista
            ])
        ]);

        return this.abrir({
            etiqueta: 'Guía del nivel',
            ancha: true,
            cabecera: this.cabecera('intro', 'Guía · ' + nivel.nombre, null, {
                '--color-mundo': RD.MUNDOS.find(m => m.numero === nivel.mundo).color
            }),
            cuerpo: [vinetas],
            acciones: [RD.boton('Entendido', () => this.pila[this.pila.length - 1].cerrar(), 'principal')]
        });
    },

    /* ========================================================
     * ERROR QUE ENSEÑA
     *
     * datos:
     *   error        : tarjeta de RD.describirError
     *   codigo       : el programa del jugador
     *   conceptoNuevo: true si se desbloqueó en la Biblioteca
     *   alBiblioteca : fn(idConcepto)
     * ========================================================
     */
    error(datos) {
        const C = RD.crear;
        const e = datos.error;
        const cuerpo = [];

        let donde = e.tipoTexto;

        if (e.linea) {
            donde += ' · línea ' + e.linea;
        }

        cuerpo.push(C('h3', {}, '¿Qué pasó?'));
        cuerpo.push(C('p', {}, e.que));

        /*
         * Fragmento del código con la línea marcada
         */
        if (e.linea && datos.codigo) {
            cuerpo.push(this.fragmento(datos.codigo, e.linea));
        }

        /*
         * Pistas de a poco y, al final, la solución
         */
        const zonaPistas = C('div', { class: 'pistas' });
        let mostradas = 0;

        const siguiente = RD.boton(
            'Ver pista 1',
            () => {
                if (mostradas < e.pistas.length) {
                    zonaPistas.appendChild(C('p', {}, '💡 ' + e.pistas[mostradas]));
                    mostradas++;
                    siguiente.textContent =
                        mostradas < e.pistas.length ? 'Ver pista ' + (mostradas + 1) : 'Ver la solución';

                    if (mostradas === e.pistas.length && !e.solucion) {
                        siguiente.remove();
                    }
                    return;
                }

                zonaPistas.appendChild(C('div', { class: 'bloque-codigo' }, e.solucion));
                siguiente.remove();
            },
            'chico amarillo'
        );

        cuerpo.push(C('div', {}, [C('h3', {}, 'Pistas'), zonaPistas, siguiente]));

        /*
         * Concepto de programación detrás del error
         */
        const concepto = RD.concepto(e.concepto);

        if (concepto) {
            cuerpo.push(
                C('div', { class: 'concepto-caja' }, [
                    C('h3', {}, 'Concepto: ' + concepto.nombre),
                    C('p', {}, concepto.que),
                    datos.conceptoNuevo ? C('p', { class: 'sello' }, '¡Nuevo en tu Biblioteca!') : null,
                    datos.alBiblioteca
                        ? C(
                              'p',
                              {},
                              RD.crear(
                                  'button',
                                  {
                                      type: 'button',
                                      class: 'enlace',
                                      onclick: () => {
                                          this.cerrarTodas();
                                          datos.alBiblioteca(concepto.id);
                                      }
                                  },
                                  'Abrir en la Biblioteca →'
                              )
                          )
                        : null
                ])
            );
        }

        return this.abrir({
            etiqueta: e.titulo,
            cabecera: this.cabecera('error', e.titulo, C('span', { class: 'chip' }, donde)),
            cuerpo: cuerpo,
            acciones: [RD.boton('Corregir el código', () => this.pila[this.pila.length - 1].cerrar(), 'principal')],
            alCerrar: datos.alCerrar
        });
    },

    /*
     * Muestra unas líneas alrededor de la del error
     */
    fragmento(codigo, linea) {
        const lineas = codigo.split('\n');
        const desde = Math.max(1, linea - 2);
        const hasta = Math.min(lineas.length, linea + 1);
        const caja = RD.crear('div', { class: 'bloque-codigo' });
        const ancho = String(hasta).length;

        for (let i = desde; i <= hasta; i++) {
            const texto = String(i).padStart(ancho, ' ') + ' │ ' + lineas[i - 1];

            if (i === linea) {
                caja.appendChild(RD.crear('span', { class: 'marcada' }, texto));
            } else {
                caja.appendChild(document.createTextNode(texto));
            }

            if (i < hasta) {
                caja.appendChild(document.createTextNode('\n'));
            }
        }

        return caja;
    },

    /* ========================================================
     * VICTORIA
     *
     * datos:
     *   nivel, estrellas, criterios [{ ok, texto }], usadas,
     *   lineas, nuevos [ids], logros [textos],
     *   alSiguiente, alRepetir, alTraducir, alBiblioteca
     * ========================================================
     */
    victoria(datos) {
        const C = RD.crear;
        const nivel = datos.nivel;
        const cuerpo = [];

        cuerpo.push(
            C(
                'ul',
                { class: 'criterios' },
                datos.criterios.map(c => C('li', { class: c.ok ? 'ok' : 'no' }, (c.ok ? '★ ' : '☆ ') + c.texto))
            )
        );

        if (datos.usadas.length) {
            cuerpo.push(
                C('div', {}, [
                    C('h3', {}, 'Lo que usaste'),
                    C(
                        'div',
                        { class: 'chips' },
                        datos.usadas.map(u => C('span', { class: 'chip' }, u))
                    )
                ])
            );
        }

        cuerpo.push(C('div', { class: 'concepto-caja' }, [C('h3', {}, 'Aprendiste'), C('p', {}, nivel.aprendiste)]));

        if (datos.lineas > nivel.optimo) {
            cuerpo.push(
                C(
                    'p',
                    {},
                    '🎯 Reto: ¿puedes resolverlo con ' + nivel.optimo + ' líneas o menos? Usaste ' + datos.lineas + '.'
                )
            );
        } else {
            cuerpo.push(
                C(
                    'p',
                    {},
                    '🎯 ¡Reto cumplido! ' +
                        datos.lineas +
                        (datos.lineas === 1 ? ' línea' : ' líneas') +
                        ' (el reto era ' +
                        nivel.optimo +
                        ').'
                )
            );
        }

        if (datos.nuevos.length) {
            cuerpo.push(
                C('div', {}, [
                    C('h3', {}, 'Nuevo en tu Biblioteca'),
                    C(
                        'div',
                        { class: 'chips' },
                        datos.nuevos.map(id => {
                            const c = RD.concepto(id);
                            return C(
                                'button',
                                {
                                    type: 'button',
                                    class: 'chip',
                                    onclick: () => {
                                        this.cerrarTodas();
                                        datos.alBiblioteca(id);
                                    }
                                },
                                '📘 ' + c.nombre
                            );
                        })
                    )
                ])
            );
        }

        for (const logro of datos.logros) {
            cuerpo.push(C('p', { class: 'sello' }, '🏅 ' + logro));
        }

        const acciones = [];

        if (datos.alSiguiente) {
            acciones.push(
                RD.boton(
                    'Siguiente nivel ▶',
                    () => {
                        this.cerrarTodas();
                        datos.alSiguiente();
                    },
                    'principal'
                )
            );
        }

        acciones.push(RD.boton('Ver en Python y C++', () => datos.alTraducir(), 'morado'));
        acciones.push(
            RD.boton('Mejorar mi código', () => {
                this.cerrarTodas();
                datos.alRepetir();
            })
        );

        return this.abrir({
            etiqueta: 'Nivel superado',
            cabecera: this.cabecera(
                'victoria',
                '¡Nivel superado!',
                RD.estrellas(datos.estrellas, 3, 'estrellas estrellas-grandes')
            ),
            cuerpo: cuerpo,
            acciones: acciones
        });
    },

    /* ========================================================
     * TRADUCTOR (RoboDEJ · Python · C++)
     * ========================================================
     */
    traductor(codigo, ast) {
        const C = RD.crear;
        const t = RD.traducir(ast);

        const columna = (titulo, texto) =>
            C('div', {}, [C('h3', {}, titulo), C('div', { class: 'bloque-codigo' }, texto)]);

        return this.abrir({
            etiqueta: 'Tu código en otros lenguajes',
            ancha: true,
            cabecera: this.cabecera('intro', 'Tu código en otros lenguajes'),
            cuerpo: [
                C(
                    'p',
                    {},
                    'La idea es la misma; solo cambia cómo se escribe. Fíjate en los bloques: en Python los marca la sangría y en C++ las llaves { }.'
                ),
                C('div', { class: 'traduccion' }, [
                    columna('RoboDEJ', codigo.trimEnd()),
                    columna('Python', t.python),
                    columna('C++', t.cpp)
                ]),
                C(
                    'p',
                    { class: 'suave' },
                    '"robodej" y "robodej.h" son bibliotecas imaginarias: el código muestra la idea, no se puede ejecutar tal cual.'
                )
            ],
            acciones: [RD.boton('Cerrar', () => this.pila[this.pila.length - 1].cerrar(), 'principal')]
        });
    },

    /* ========================================================
     * MENSAJE SIMPLE
     * ========================================================
     */
    mensaje(titulo, textos, botones = null, clase = 'intro') {
        const C = RD.crear;
        const lista = Array.isArray(textos) ? textos : [textos];

        return this.abrir({
            etiqueta: titulo,
            cabecera: this.cabecera(clase, titulo),
            cuerpo: lista.map(t => (t instanceof Node ? t : C('p', {}, t))),
            acciones: botones || [RD.boton('Entendido', () => this.pila[this.pila.length - 1].cerrar(), 'principal')]
        });
    },

    confirmar(titulo, texto, textoSi, alSi) {
        return this.mensaje(titulo, texto, [
            RD.boton(
                textoSi,
                () => {
                    this.pila[this.pila.length - 1].cerrar();
                    alSi();
                },
                'principal'
            ),
            RD.boton('Cancelar', () => this.pila[this.pila.length - 1].cerrar())
        ]);
    },

    /* ========================================================
     * PREMIO: código secreto al terminar el juego
     * ========================================================
     */
    premio(alCerrar) {
        const C = RD.crear;

        return this.abrir({
            etiqueta: 'Código secreto',
            cabecera: this.cabecera('victoria', '¡Terminaste RoboDEJ!'),
            cuerpo: [
                C('p', {}, 'Superaste los 16 niveles. Te ganaste un código secreto:'),
                C('div', { class: 'codigo-premio' }, RD.codigoPremio()),
                C(
                    'p',
                    {},
                    'Escríbelo en Modo libre → "Por dentro del compilador" para ver cómo RoboDEJ lee tu programa: tokens, autómata y pila.'
                ),
                C(
                    'p',
                    { class: 'suave' },
                    'Pista para recordarlo: la pila que cierra tus bloques es LIFO, el último que entra es el primero que sale.'
                )
            ],
            acciones: [RD.boton('¡Genial!', () => this.pila[this.pila.length - 1].cerrar(), 'principal')],
            alCerrar: alCerrar
        });
    }
};

/*
 * Escape cierra la ventana de arriba
 */
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && RD.Ventanas.pila.length) {
        RD.Ventanas.pila[RD.Ventanas.pila.length - 1].cerrar();
    }
});
