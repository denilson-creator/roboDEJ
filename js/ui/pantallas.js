/* ============================================================
 * ROBODEJ · PANTALLAS
 *
 * Perfiles, menú, selector de niveles, guía de instrucciones,
 * Biblioteca de conceptos, modo libre, "por dentro del
 * compilador" y créditos.
 *
 * Cada función recibe su <main> vacío y lo llena.
 * ============================================================
 */

window.RD = window.RD || {};

RD.Pantallas = {
    /* ========================================================
     * PERFILES
     * ========================================================
     */
    perfiles(pantalla) {
        const C = RD.crear;
        const G = RD.Guardado;

        const lista = C('div', { class: 'lista-perfiles' });

        for (const p of G.perfiles()) {
            const estrellas = Object.values(p.niveles).reduce((s, n) => s + (n.estrellas || 0), 0);

            lista.appendChild(
                C('div', { class: 'perfil-item' }, [
                    RD.boton(
                        [p.nombre, C('small', {}, ' ★ ' + estrellas)],
                        () => {
                            G.elegir(p.id);
                            this.aplicarOpciones();
                            RD.App.ir('menu');
                        },
                        'amarillo'
                    ),
                    C(
                        'button',
                        {
                            type: 'button',
                            class: 'enlace borrar',
                            'aria-label': 'Borrar a ' + p.nombre,
                            title: 'Borrar perfil',
                            onclick: () =>
                                RD.Ventanas.confirmar(
                                    '¿Borrar a ' + p.nombre + '?',
                                    'Se perderá todo su progreso. No se puede deshacer.',
                                    'Sí, borrar',
                                    () => {
                                        G.borrarPerfil(p.id);
                                        RD.App.mostrar('perfiles');
                                    }
                                )
                        },
                        '✕'
                    )
                ])
            );
        }

        const campo = C('input', {
            class: 'campo',
            type: 'text',
            maxlength: '24',
            placeholder: 'Escribe tu nombre',
            'aria-label': 'Nombre del jugador'
        });

        const crear = () => {
            if (!campo.value.trim()) {
                campo.focus();
                RD.aviso('Escribe un nombre primero');
                return;
            }
            G.nuevoPerfil(campo.value);
            this.aplicarOpciones();
            RD.App.ir('menu');
        };

        campo.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                crear();
            }
        });

        const hay = G.perfiles().length > 0;

        const enlace = (texto, alClic) => {
            return C('button', { type: 'button', class: 'enlace', onclick: alClic }, texto);
        };

        const avisoSinGuardar = C(
            'p',
            { class: 'suave' },
            'Este navegador no deja guardar datos: el progreso se perderá al cerrar la página. ' +
                'Usa "Exportar progreso" en el menú para no perderlo.'
        );

        const tarjeta = C('div', { class: 'tarjeta' }, [
            C('h1', {}, RD.CONFIG.nombre),
            C('p', { class: 'suave' }, RD.CONFIG.lema),
            hay ? C('h2', { class: 'subtitulo' }, '¿Quién va a jugar?') : null,
            hay ? lista : null,
            C('h2', { class: 'subtitulo' }, hay ? 'O crea un jugador nuevo' : 'Crea tu jugador'),
            C('div', { class: 'nuevo-perfil' }, [campo, RD.boton('Crear', crear, 'principal')]),
            C('p', { class: 'importar' }, [
                enlace('Importar archivo (.json)', () => this.importarArchivo()),
                ' · ',
                enlace('Importar pegando el texto', () => this.ventanaImportarTexto())
            ]),
            G.persistente ? null : avisoSinGuardar
        ]);

        pantalla.classList.add('perfiles');
        RD.decorarCielo(pantalla);
        pantalla.appendChild(tarjeta);

        setTimeout(() => campo.focus({ preventScroll: true }), 50);
    },

    /*
     * Sonido y velocidad guardados en el perfil
     */
    aplicarOpciones() {
        const sonido = RD.Guardado.opcion('sonido');
        RD.Sonido.activo = sonido !== false;
    },

    /* ========================================================
     * MENÚ PRINCIPAL
     * ========================================================
     */
    menu(pantalla) {
        const C = RD.crear;
        const G = RD.Guardado;
        const perfil = G.perfil();
        const actual = G.nivelActual();
        const total = RD.NIVELES.length * 3;

        const isla = {
            alturas: [
                [1, 1, 2, 3],
                [1, 1, 1, 2],
                [0, 1, 1, 1],
                [0, 0, 1, 1]
            ],
            objetos: [
                { tipo: 'objetivo', x: 3, y: 0, inicial: 'encendido', final: 'encendido' },
                { tipo: 'roca', x: 0, y: 1 },
                { tipo: 'cargador', x: 2, y: 3 },
                { tipo: 'objetivo', x: 3, y: 2 }
            ],
            robots: [
                { nombre: 'r1', x: 1, y: 0, mira: 'S' },
                { nombre: 'r2', x: 2, y: 2, mira: 'S' }
            ]
        };

        if (!this.svgIsla) {
            this.svgIsla = RD.Dibujo.miniMapa(isla, 560, 420);
        }

        const B = (titulo, detalle, fn, clase = '') =>
            RD.boton([titulo, detalle ? C('small', {}, detalle) : null], fn, clase);
        const ganados = G.nivelesGanados();
        const completo = ganados >= RD.NIVELES.length;

        const primero = completo
            ? B('¡Completado!', 'elige un nivel para mejorar', () => RD.App.ir('niveles'), 'principal')
            : B(ganados ? 'Continuar' : 'Jugar', 'nivel ' + actual, () => RD.App.ir('nivel', actual), 'principal');

        const botones = C('nav', { class: 'menu-botones', 'aria-label': 'Menú' }, [
            primero,
            B('Niveles', ganados + ' de ' + RD.NIVELES.length, () => RD.App.ir('niveles'), 'amarillo'),
            B('Guía', 'todas las instrucciones', () => RD.App.ir('guia')),
            B(
                'Biblioteca',
                perfil.conceptos.length + ' de ' + RD.CONCEPTOS.length + ' conceptos',
                () => RD.App.ir('biblioteca'),
                'morado'
            ),
            B('Modo libre', 'caja de arena', () => RD.App.ir('libre')),
            B('Compilador', 'léxico · sintáctico · semántico', () => RD.App.ir('compilador'), 'amarillo'),
            B('50 ejercicios', 'laboratorio académico', () => RD.App.ir('laboratorio'), 'morado'),
            B('Créditos', null, () => RD.App.ir('creditos'))
        ]);

        const sonido = RD.boton(
            RD.Sonido.activo ? '🔊' : '🔇',
            () => {
                RD.Sonido.alternar();
                G.opcion('sonido', RD.Sonido.activo);
                sonido.textContent = RD.Sonido.activo ? '🔊' : '🔇';
            },
            'chico icono',
            { 'aria-label': 'Sonido' }
        );

        const pie = C('footer', { class: 'menu-pie' }, [
            C('span', { class: 'menu-progreso' }, '★ ' + G.totalEstrellas() + ' de ' + total + ' · ' + perfil.nombre),
            C('span', { class: 'chips' }, [
                RD.boton(
                    'Cambiar jugador',
                    () => {
                        G.salir();
                        RD.App.ir('perfiles');
                    },
                    'chico'
                ),
                RD.boton(
                    'Exportar progreso',
                    () => this.ventanaExportar(),
                    'chico'
                ),
                sonido
            ])
        ]);

        pantalla.classList.add('menu');
        RD.decorarCielo(pantalla);

        RD.agregar(pantalla, [
            C('header', { class: 'menu-titulo' }, [C('h1', {}, RD.CONFIG.nombre), C('p', {}, RD.CONFIG.lema)]),
            C('div', { class: 'menu-cuerpo' }, [RD.svg(this.svgIsla, 'menu-isla'), botones]),
            pie
        ]);
    },

    /*
     * Importar un progreso desde un archivo .json
     */
    async importarArchivo() {
        const texto = await RD.elegirArchivo('.json');

        if (!texto) {
            return;
        }

        this.terminarImportacion(texto);
    },

    /*
     * Importar pegando el texto (sirve donde no se pueden
     * descargar ni subir archivos)
     */
    ventanaImportarTexto() {
        const C = RD.crear;

        const caja = C('textarea', {
            class: 'campo texto-exportar',
            rows: '8',
            placeholder: 'Pega aquí el texto que copiaste con "Exportar progreso"',
            'aria-label': 'Texto del progreso'
        });

        RD.Ventanas.mensaje(
            'Importar progreso',
            ['Pega el texto de tu progreso:', caja],
            [
                RD.boton(
                    'Importar',
                    () => {
                        RD.Ventanas.cerrarTodas();
                        this.terminarImportacion(caja.value);
                    },
                    'principal'
                ),
                RD.boton('Cancelar', () => RD.Ventanas.cerrarTodas())
            ]
        );
    },

    terminarImportacion(texto) {
        const p = RD.Guardado.importar(texto);

        if (!p) {
            RD.aviso('Ese texto no es un progreso de RoboDEJ');
            return;
        }

        this.aplicarOpciones();
        RD.aviso('Progreso de ' + p.nombre + ' importado');
        RD.App.ir('menu');
    },

    /*
     * Exportar progreso: archivo .json o texto para copiar
     * (algunas páginas no dejan descargar archivos)
     */
    ventanaExportar() {
        const C = RD.crear;
        const G = RD.Guardado;
        const perfil = G.perfil();
        const json = G.exportar();
        const nombreArchivo = 'robodej-' + perfil.nombre.replace(/[^\wáéíóúñ]+/gi, '_') + '.json';

        const caja = C('textarea', {
            class: 'campo texto-exportar',
            readonly: true,
            rows: '8',
            'aria-label': 'Progreso en texto'
        });
        caja.value = json;

        RD.Ventanas.mensaje(
            'Exportar progreso',
            [
                'Guarda tu progreso para llevarlo a otra computadora. Luego usa "Importar" en la pantalla de jugadores.',
                caja
            ],
            [
                RD.boton(
                    'Descargar archivo',
                    () => RD.descargar(nombreArchivo, json),
                    'principal'
                ),
                RD.boton('Copiar texto', async () => {
                    try {
                        await navigator.clipboard.writeText(json);
                        RD.aviso('Copiado. Pégalo en un archivo .json');
                    } catch (e) {
                        caja.select();
                        RD.aviso('Selecciona el texto y cópialo con Ctrl + C');
                    }
                }),
                RD.boton('Cerrar', () => RD.Ventanas.pila[RD.Ventanas.pila.length - 1].cerrar())
            ]
        );
    },

    /* ========================================================
     * SELECTOR DE NIVELES
     * ========================================================
     */
    niveles(pantalla) {
        const C = RD.crear;
        const G = RD.Guardado;
        const actual = G.nivelActual();

        const mundos = C('div', { class: 'mundos' });

        for (const mundo of RD.MUNDOS) {
            const columna = C('section', { class: 'mundo', vars: { '--color-mundo': mundo.color } }, [
                C('h2', {}, C('span', {}, mundo.numero + ' · ' + mundo.nombre))
            ]);

            for (const nivel of RD.NIVELES.filter(n => n.mundo === mundo.numero)) {
                const abierto = G.abierto(nivel.numero);
                const datos = G.perfil().niveles[String(nivel.numero)];
                const esActual = nivel.numero === actual && !G.ganado(nivel.numero);
                let clase = 'nodo-nivel';

                if (!abierto) {
                    clase += ' bloqueado';
                } else if (esActual) {
                    clase += ' actual';
                }

                columna.appendChild(
                    C(
                        'button',
                        {
                            type: 'button',
                            class: clase,
                            'aria-label':
                                'Nivel ' + nivel.numero + ': ' + nivel.nombre + (abierto ? '' : ' (bloqueado)'),
                            onclick: () => {
                                if (!abierto) {
                                    RD.aviso('Gana el nivel ' + (nivel.numero - 1) + ' para abrir este');
                                    return;
                                }
                                RD.App.ir('nivel', nivel.numero);
                            }
                        },
                        [
                            esActual ? C('span', { class: 'aqui' }, '¡Aquí!') : null,
                            C('span', { class: 'circulo' }, C('b', {}, abierto ? String(nivel.numero) : '🔒')),
                            C('span', { class: 'nombre' }, nivel.nombre),
                            RD.estrellas(datos ? datos.estrellas : 0)
                        ]
                    )
                );
            }

            mundos.appendChild(columna);
        }

        pantalla.classList.add('niveles');

        RD.agregar(pantalla, [
            RD.barra(
                'Niveles',
                [RD.boton('◀ Menú', () => RD.App.ir('menu'), 'chico')],
                [C('span', { class: 'menu-progreso' }, '★ ' + G.totalEstrellas() + ' de ' + RD.NIVELES.length * 3)]
            ),
            mundos
        ]);
    },

    /* ========================================================
     * GUÍA DE INSTRUCCIONES
     * ========================================================
     */
    guia(pantalla) {
        RD.agregar(pantalla, [
            RD.barra(
                'Guía de instrucciones',
                [RD.boton('◀ Volver', () => RD.App.volver(), 'chico')],
                [RD.boton('Biblioteca', () => RD.App.ir('biblioteca'), 'chico morado')]
            ),
            RD.crear('div', { class: 'contenido' }, this.contenidoGuia())
        ]);
    },

    /*
     * Ventana con la guía (desde la pantalla de juego)
     */
    ventanaGuia() {
        RD.Ventanas.abrir({
            etiqueta: 'Guía de instrucciones',
            ancha: true,
            cabecera: RD.Ventanas.cabecera('intro', 'Guía de instrucciones'),
            cuerpo: this.contenidoGuia(),
            acciones: [
                RD.boton('Volver al nivel', () => RD.Ventanas.pila[RD.Ventanas.pila.length - 1].cerrar(), 'principal')
            ]
        });
    },

    contenidoGuia() {
        const C = RD.crear;
        const partes = [];
        const pendientes = [];

        partes.push(
            C(
                'p',
                { class: 'intro-guia' },
                'Todas las instrucciones están disponibles desde el principio. En cada dibujo, el robot sólido es el "antes" y el transparente es el "después".'
            )
        );

        for (const seccion of RD.SECCIONES_GUIA) {
            const cartas = RD.GUIA.filter(g => g.seccion === seccion.id);

            if (!cartas.length) {
                continue;
            }

            partes.push(C('h2', { class: 'seccion-guia' }, seccion.nombre));

            const rejilla = C('div', { class: 'rejilla-guia' });

            for (const carta of cartas) {
                const dibujo = carta.mapa ? C('div', { class: 'dibujo' }) : null;

                if (dibujo) {
                    pendientes.push({ carta: carta, dibujo: dibujo });
                }

                rejilla.appendChild(
                    C('article', { class: 'carta-guia tarjeta' }, [
                        C('header', {}, C('h3', {}, carta.titulo)),
                        dibujo,
                        C('p', {}, carta.que),
                        carta.ejemplo ? C('div', { class: 'bloque-codigo' }, carta.ejemplo) : null,
                        carta.costo ? C('p', { class: 'costo' }, '🔋 Batería: ' + carta.costo) : null,
                        carta.ojo ? C('p', { class: 'ojo' }, '👀 ' + carta.ojo) : null
                    ])
                );
            }

            partes.push(rejilla);
        }

        this.dibujarDeAPoco(pendientes);
        return partes;
    },

    /*
     * Los dibujos de la guía se generan de a uno para no
     * congelar la pantalla. Quedan guardados para la próxima vez.
     */
    dibujarDeAPoco(pendientes) {
        if (!this.cacheGuia) {
            this.cacheGuia = new Map();
        }

        const siguiente = () => {
            const p = pendientes.shift();

            if (!p) {
                return;
            }

            let svg = this.cacheGuia.get(p.carta);

            if (!svg) {
                svg = RD.Dibujo.miniMapa(p.carta.mapa, 320, 170, { fantasmas: p.carta.fantasmas });
                this.cacheGuia.set(p.carta, svg);
            }

            p.dibujo.innerHTML = svg;
            setTimeout(siguiente, 0);
        };

        setTimeout(siguiente, 0);
    },

    /* ========================================================
     * BIBLIOTECA DE CONCEPTOS
     * ========================================================
     */
    biblioteca(pantalla, idInicial) {
        const C = RD.crear;
        const G = RD.Guardado;
        const perfil = G.perfil();
        const total = RD.CONCEPTOS.length;
        const tengo = perfil.conceptos.length;

        const detalle = C('article', { class: 'detalle-concepto tarjeta', 'aria-live': 'polite' });
        const fichas = new Map();

        const mostrar = id => {
            const c = RD.concepto(id);

            if (!c || !G.tieneConcepto(id)) {
                return;
            }

            for (const [otro, ficha] of fichas) {
                ficha.classList.toggle('activa', otro === id);
            }

            const ficha = fichas.get(id);
            if (ficha) {
                ficha.classList.remove('nuevo');
            }

            G.marcarVisto(id);
            this.detalleConcepto(detalle, c, mostrar);
        };

        const columnas = C('div', { class: 'categorias' });

        for (const cat of RD.CATEGORIAS) {
            const conceptos = RD.CONCEPTOS.filter(c => c.categoria === cat.id);
            const rejilla = C('div', { class: 'fichas-concepto' });

            for (const c of conceptos) {
                const abierto = G.tieneConcepto(c.id);
                const nuevo = perfil.nuevos.includes(c.id);

                const ficha = C(
                    'button',
                    {
                        type: 'button',
                        class: 'ficha-concepto' + (abierto ? '' : ' bloqueada') + (nuevo ? ' nuevo' : ''),
                        title: abierto ? c.nombre : this.comoDesbloquear(c.id),
                        onclick: () => {
                            if (abierto) {
                                mostrar(c.id);
                            } else {
                                RD.aviso(this.comoDesbloquear(c.id));
                            }
                        }
                    },
                    C('span', {}, abierto ? c.nombre : '🔒 ???')
                );

                fichas.set(c.id, ficha);
                rejilla.appendChild(ficha);
            }

            columnas.appendChild(
                C('section', { class: 'categoria', vars: { '--color-cat': cat.color } }, [
                    C('h3', {}, cat.nombre),
                    rejilla
                ])
            );
        }

        const barraProgreso = C('span', { class: 'progreso-barra', 'aria-hidden': 'true' }, C('i'));
        barraProgreso.firstChild.style.width = Math.round((tengo / total) * 100) + '%';

        RD.agregar(pantalla, [
            RD.barra(
                'Biblioteca de conceptos',
                [RD.boton('◀ Volver', () => RD.App.volver(), 'chico')],
                [C('span', { class: 'menu-progreso' }, tengo + ' de ' + total), barraProgreso]
            ),
            C('div', { class: 'contenido' }, [C('div', { class: 'biblioteca' }, [columnas, detalle])])
        ]);

        const primero = idInicial && G.tieneConcepto(idInicial) ? idInicial : perfil.nuevos[0] || perfil.conceptos[0];

        if (primero) {
            mostrar(primero);
        } else {
            RD.agregar(detalle, [
                C('h2', {}, 'Tu Biblioteca está vacía'),
                C(
                    'p',
                    {},
                    'Cada nivel que ganas, cada error que encuentras y cada buena práctica que usas desbloquea un concepto de programación. ¡Ve a jugar el nivel 1!'
                )
            ]);
        }
    },

    detalleConcepto(caja, c, mostrar) {
        const C = RD.crear;
        const cat = RD.categoria(c.categoria);

        RD.vaciar(caja);
        caja.style.setProperty('--color-cat', cat.color);

        const relacionados = c.relacionados
            .map(id => RD.concepto(id))
            .filter(Boolean)
            .map(r => {
                const abierto = RD.Guardado.tieneConcepto(r.id);
                return C(
                    'button',
                    {
                        type: 'button',
                        class: 'chip',
                        disabled: !abierto,
                        onclick: () => mostrar(r.id)
                    },
                    abierto ? r.nombre : '🔒 ???'
                );
            });

        RD.agregar(caja, [
            C('header', { class: 'ventana-cabecera intro', vars: { '--color-mundo': cat.color } }, [
                C('h2', {}, c.nombre),
                C('span', { class: 'chip' }, cat.nombre)
            ]),
            C('div', { class: 'ventana-cuerpo' }, [
                C('p', {}, c.que),
                C('div', { class: 'tres-codigos' }, [
                    C('div', {}, [C('h4', {}, 'RoboDEJ'), C('div', { class: 'bloque-codigo' }, c.robodej)]),
                    C('div', {}, [C('h4', {}, 'Python'), C('div', { class: 'bloque-codigo' }, c.python)]),
                    C('div', {}, [C('h4', {}, 'C++'), C('div', { class: 'bloque-codigo' }, c.cpp)])
                ]),
                C('div', { class: 'caja-practica' }, [C('h4', {}, '✓ Buena práctica'), C('p', {}, c.practica)]),
                C('div', { class: 'caja-error' }, [C('h4', {}, '✗ Error común'), C('p', {}, c.error)]),
                relacionados.length
                    ? C('div', {}, [
                          C('h4', { class: 'titulo' }, 'Relacionados'),
                          C('div', { class: 'chips' }, relacionados)
                      ])
                    : null
            ])
        ]);
    },

    /*
     * Texto que explica cómo se gana un concepto bloqueado
     */
    comoDesbloquear(id) {
        const nivel = RD.NIVELES.find(n => n.desbloquea.includes(id));

        if (nivel) {
            return 'Se desbloquea al ganar el nivel ' + nivel.numero + ' (o al encontrar un error relacionado).';
        }

        if (id === 'nombres-claros') {
            return 'Se desbloquea al ganar un nivel con una FUNCION de nombre claro.';
        }

        if (id === 'una-tarea') {
            return 'Se desbloquea al ganar un nivel usando dos o más funciones.';
        }

        return 'Sigue jugando para desbloquearlo.';
    },

    /* ========================================================
     * MODO LIBRE
     * ========================================================
     */
    libre(pantalla) {
        const C = RD.crear;
        const G = RD.Guardado;
        const perfil = G.perfil();

        const modo = (titulo, texto, estado, acciones) =>
            C('article', { class: 'modo tarjeta' }, [
                C('h3', {}, titulo),
                C('p', {}, texto),
                estado ? C('p', { class: 'estado' }, estado) : null,
                acciones
            ]);

        // En la versión académica el compilador está abierto a todos.
        const porDentro = RD.boton('Entrar', () => RD.App.ir('compilador'), 'principal');

        RD.agregar(pantalla, [
            RD.barra('Modo libre', [RD.boton('◀ Menú', () => RD.App.ir('menu'), 'chico')]),
            C('div', { class: 'contenido' }, [
                C('div', { class: 'modos' }, [
                    modo(
                        'Caja de arena',
                        'Un mapa grande con los dos robots, rocas, placas, escalones y un cargador. Sin misión ni estrellas: prueba lo que quieras.',
                        'Disponible',
                        RD.boton('Entrar', () => RD.App.ir('arena'), 'principal')
                    ),
                    modo(
                        'Por dentro del compilador',
                        'Mira cómo RoboDEJ lee tu programa: los tokens, el autómata paso a paso y la pila que cierra los bloques.',
                        'Disponible para las pruebas académicas',
                        porDentro
                    ),
                    modo(
                        'Editor de mapas',
                        'Diseña tus propios niveles: alturas, placas, rocas y robots. Compártelos como archivo.',
                        'Llega en la próxima etapa',
                        RD.boton('Pronto', null, 'chico', { disabled: true })
                    ),
                    modo(
                        'Carrera de robots',
                        'Dos programas, un mapa: ¿cuál llega primero con menos batería?',
                        'Llega en una etapa futura',
                        RD.boton('Pronto', null, 'chico', { disabled: true })
                    )
                ])
            ])
        ]);
    },

    /* ========================================================
     * POR DENTRO DEL COMPILADOR
     * ========================================================
     */
    compilador(pantalla) {
        const C = RD.crear;

        const izquierda = C('section', { class: 'columna-compilador' });
        const resultado = C('section', { class: 'resultado-compilador' });

        const editor = new RD.Editor(izquierda, {
            titulo: 'Programa a analizar',
            alEjecutar: () => analizar()
        });

        editor.valor = 'ROBOT r1\nINICIO\n  REPITE 2\n    AVANZA 1\n  FIN_REPITE\n  ENCIENDE\nFIN\n';

        const analizar = () => {
            const r = RD.compilar(editor.valor, null);
            this.mostrarCompilacion(resultado, r, editor);
        };

        izquierda.appendChild(RD.boton('Analizar ▶', analizar, 'principal'));

        RD.agregar(pantalla, [
            RD.barra('Laboratorio del compilador', [RD.boton('◀ Menú', () => RD.App.ir('menu'), 'chico'), RD.boton('50 ejercicios', () => RD.App.ir('laboratorio'), 'chico amarillo')]),
            C('div', { class: 'contenido compilador' }, [izquierda, resultado])
        ]);

        analizar();
    },

    mostrarCompilacion(caja, r, editor) {
        const C = RD.crear;
        RD.vaciar(caja);

        /*
         * 1. Tokens
         */
        const filasTokens = r.tokens
            .filter(t => t.token !== RD.T.NL)
            .map(t =>
                C('tr', {}, [
                    C('td', {}, String(t.linea)),
                    C('td', {}, C('code', {}, t.lexema === null ? '' : String(t.lexema))),
                    C('td', {}, RD.nombreToken(t.token)),
                    C('td', {}, String(t.token))
                ])
            );

        caja.appendChild(
            C('div', { class: 'tarjeta panel-compilador' }, [
                C('h3', {}, '1 · Análisis léxico: tokens'),
                C(
                    'p',
                    { class: 'suave' },
                    'El tokenizador corta el texto en piezas con significado. Cada pieza es un token con un número.'
                ),
                C(
                    'div',
                    { class: 'tabla-scroll' },
                    C('table', { class: 'tabla-bateria' }, [
                        C(
                            'tr',
                            {},
                            ['Línea', 'Lexema', 'Token', 'Nº'].map(t => C('th', {}, t))
                        ),
                        filasTokens
                    ])
                )
            ])
        );

        /*
         * 2. Autómata con pila
         */
        const filasTraza = r.traza.map(p =>
            C('tr', {}, [
                C('td', {}, String(p.paso)),
                C('td', {}, 'q' + p.estadoActual),
                C(
                    'td',
                    {},
                    C(
                        'code',
                        {},
                        p.lexema === '\n' || p.lexema === '\\n' ? '⏎' : String(p.lexema === null ? '' : p.lexema)
                    )
                ),
                C(
                    'td',
                    {},
                    p.estadoSiguiente === null || p.estadoSiguiente === undefined ? '✗' : 'q' + p.estadoSiguiente
                ),
                C('td', {}, p.accion || ''),
                C('td', {}, C('code', {}, p.pila || ''))
            ])
        );

        caja.appendChild(
            C('div', { class: 'tarjeta panel-compilador' }, [
                C('h3', {}, '2 · Análisis sintáctico: autómata con pila'),
                C(
                    'p',
                    { class: 'suave' },
                    'El autómata cambia de estado con cada token. La pila guarda los bloques abiertos (INICIO, REPITE, SI...): el último que se abre es el primero que se cierra.'
                ),
                C(
                    'div',
                    { class: 'tabla-scroll' },
                    C('table', { class: 'tabla-bateria' }, [
                        C(
                            'tr',
                            {},
                            ['Paso', 'Estado', 'Token', '→ Estado', 'Acción', 'Pila'].map(t => C('th', {}, t))
                        ),
                        filasTraza
                    ])
                )
            ])
        );

        /*
         * 3. Análisis semántico: tabla de símbolos y errores detectados.
         * La gramática se valida antes; si falla, no hay AST.
         */
        if (r.ast) {
            const robots = r.ast.robots.map(x => C('tr', {}, [
                C('td', {}, x.nombre), C('td', {}, 'ROBOT'), C('td', {}, String(x.linea))
            ]));
            const funcs = Object.values(r.ast.funciones).map(x => C('tr', {}, [
                C('td', {}, x.nombre), C('td', {}, 'FUNCION'), C('td', {}, String(x.linea))
            ]));
            const errs = r.erroresSemanticos || [];
            const summary = C('p', { class: 'suave' }, errs.length
                ? errs.length + ' validación(es) semántica(s) incumplida(s).'
                : 'No se encontraron errores semánticos.');
            caja.appendChild(C('div', { class: 'tarjeta panel-compilador' }, [
                C('h3', {}, '3 · Análisis semántico: tabla de símbolos'),
                C('p', { class: 'suave' }, 'Robots y funciones registrados durante el análisis. Se verifican nombres duplicados, referencias y tipos numéricos.'),
                C('div', { class: 'tabla-scroll' }, C('table', { class: 'tabla-bateria' }, [
                    C('tr', {}, ['Identificador', 'Tipo', 'Línea'].map(t => C('th', {}, t))),
                    robots, funcs
                ])),
                summary,
                errs.length ? C('div', { class: 'tabla-scroll' }, C('table', { class: 'tabla-bateria' }, [
                    C('tr', {}, ['Línea', 'Código real', 'Detalle'].map(t => C('th', {}, t))),
                    errs.map(e => C('tr', {}, [C('td', {}, String(e.linea)), C('td', {}, e.codigo),
                        C('td', {}, RD.describirError(e).que)]))
                ])) : null
            ]));
        } else {
            caja.appendChild(C('div', { class: 'tarjeta panel-compilador' }, [
                C('h3', {}, '3 · Análisis semántico'),
                C('p', {}, 'No se evalúa: primero se debe corregir el error léxico o sintáctico.')
            ]));
        }

        /*
         * 4. Resultado
         */
        if (r.ok) {
            editor.limpiarMarcas();

            const resumen = {
                robots: r.ast.robots.map(x => x.nombre),
                funciones: Object.keys(r.ast.funciones),
                instrucciones: r.ast.cuerpo.length
            };

            caja.appendChild(
                C('div', { class: 'tarjeta panel-compilador' }, [
                    C('h3', {}, '4 · Resultado: programa válido ✓'),
                    C('p', {}, 'Con el árbol de sintaxis (AST) el intérprete sabe qué hacer. Resumen:'),
                    C('div', { class: 'bloque-codigo' }, JSON.stringify(resumen, null, 2))
                ])
            );
        } else {
            editor.marcarError(r.error.linea);

            caja.appendChild(
                C('div', { class: 'tarjeta panel-compilador' }, [
                    C('h3', {}, '4 · Resultado: ' + r.error.tipoTexto + ' ✗'),
                    C('p', {}, C('b', {}, r.error.titulo)),
                    C('p', {}, r.error.que)
                ])
            );
        }
    },

    /* ========================================================
     * CRÉDITOS
     * ========================================================
     */
    creditos(pantalla) {
        const C = RD.crear;
        const cr = RD.CONFIG.creditos;

        RD.decorarCielo(pantalla);

        if (!this.svgCreditos) {
            this.svgCreditos = RD.Dibujo.miniMapa(
                {
                    alturas: [[1, 1]],
                    objetos: [],
                    robots: [
                        { nombre: 'r1', x: 0, y: 0, mira: 'S' },
                        { nombre: 'r2', x: 1, y: 0, mira: 'S' }
                    ]
                },
                300,
                190
            );
        }

        RD.agregar(pantalla, [
            RD.barra('Créditos', [RD.boton('◀ Menú', () => RD.App.ir('menu'), 'chico')]),
            C(
                'div',
                { class: 'contenido' },
                C('article', { class: 'creditos tarjeta' }, [
                    RD.svg(this.svgCreditos, 'dibujo-creditos'),
                    C('h2', {}, RD.CONFIG.nombre),
                    C('p', { class: 'suave' }, RD.CONFIG.lema),
                    C('p', {}, ['Creado por ', C('b', {}, cr.autor)]),
                    C('p', {}, cr.lugar),
                    C('h3', { class: 'titulo' }, 'Hecho con'),
                    C(
                        'ul',
                        {},
                        cr.herramientas.map(h => C('li', {}, h))
                    ),
                    C('p', { class: 'suave' }, 'Versión ' + RD.CONFIG.version)
                ])
            )
        ]);
    }
};
