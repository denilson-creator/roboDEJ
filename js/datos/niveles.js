/* ============================================================
 * ROBODEJ · NIVELES
 *
 * Cada nivel:
 *   mapa | variantes  : alturas (0 = vacío), objetos, robots
 *                       (variantes = mapa sorpresa: se elige uno
 *                        al azar en cada ejecución)
 *   bateria           : batería inicial y costo de cada acción
 *   solucion          : programa de referencia (se usa en las pruebas)
 *   optimo            : líneas de la solución (reto de 3 estrellas)
 *   desbloquea        : conceptos de la Biblioteca
 *   guia              : las 3 viñetas de la guía del nivel
 * ============================================================
 */

window.RD = window.RD || {};

(function () {

    const lineas = RD.lineas;
    const texto = RD.texto;

    const UN_ROBOT = lineas(
        'ROBOT r1',
        'INICIO',
        '  ',
        'FIN'
    );
    const DOS_ROBOTS = lineas(
        'ROBOT r1',
        'ROBOT r2',
        'INICIO',
        '  ',
        'FIN'
    );

    /*
     * Fila de casillas con las alturas dadas
     */
    const fila = (...alturas) => [alturas];

    const objetivo = (x, y, final = 'encendido', inicial = 'apagado') => ({ tipo: 'objetivo', x, y, final, inicial });
    const roca = (x, y) => ({ tipo: 'roca', x, y });
    const cargador = (x, y) => ({ tipo: 'cargador', x, y });
    const robot = (nombre, x, y, mira, extra = {}) => ({ nombre, x, y, mira, ...extra });

    RD.MUNDOS = [
        { numero: 1, nombre: 'Primeros pasos', color: '#f2a93b' },
        { numero: 2, nombre: 'Repetir', color: '#4aa8b8' },
        { numero: 3, nombre: 'Decidir', color: '#7cbf55' },
        { numero: 4, nombre: 'Funciones', color: '#7a5bc9' },
        { numero: 5, nombre: 'Dos robots', color: '#c0392b' }
    ];

    RD.NIVELES = [

        /* ===================== MUNDO 1 ===================== */
        {
            numero: 1, mundo: 1,
            nombre: 'Primer paso',
            mision: 'Lleva al robot hasta la placa y enciéndela.',
            mapa: {
                alturas: fila(1, 1, 1, 1),
                objetos: [objetivo(3, 0)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 10, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  AVANZA 3',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 2,
            desbloquea: ['secuencia'],
            aprendiste: 'Un programa es una secuencia: el robot hace las instrucciones una por una, de arriba hacia abajo.',
            guia: {
                mision: 'Lleva al robot hasta la placa del fondo y enciéndela.',
                idea: 'Las instrucciones se escriben una debajo de otra. El robot las hace en ese orden.',
                codigo: texto(
                    'AVANZA ?',
                    'ENCIENDE'
                ),
                pista: 'Cuenta las casillas entre el robot y la placa. Ese número va en lugar del "?".'
            }
        },

        {
            numero: 2, mundo: 1,
            nombre: 'La curva',
            mision: 'El camino dobla. Gira en la esquina y enciende la placa.',
            mapa: {
                alturas: [
                    [1, 1, 1],
                    [0, 0, 1],
                    [0, 0, 1]
                ],
                objetos: [objetivo(2, 2)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 10, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  AVANZA 2',
                '  GIRA DERECHA',
                '  AVANZA 2',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 4,
            desbloquea: ['parametros'],
            aprendiste: 'Los parámetros cambian lo que hace una instrucción: AVANZA 2 no es lo mismo que AVANZA 1, ni DERECHA que IZQUIERDA.',
            guia: {
                mision: 'Sigue el camino que dobla en la esquina y enciende la placa.',
                idea: 'GIRA cambia hacia dónde mira el robot sin moverlo de su casilla.',
                codigo: texto(
                    'AVANZA 2',
                    'GIRA ?',
                    'AVANZA 2',
                    'ENCIENDE'
                ),
                pista: 'Párate como el robot, mirando hacia donde mira él. ¿El camino dobla a tu derecha o a tu izquierda?'
            }
        },

        {
            numero: 3, mundo: 1,
            nombre: 'Escalones',
            mision: 'Sube los escalones con SALTA y enciende la placa de arriba.',
            mapa: {
                alturas: fila(1, 2, 3, 3),
                objetos: [objetivo(3, 0)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 10, AVANZA: 1, SALTA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  SALTA',
                '  SALTA',
                '  AVANZA 1',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 4,
            desbloquea: ['paso-a-paso'],
            aprendiste: 'Ejecutar paso a paso te deja ver qué hace cada instrucción. Es la forma más simple de encontrar errores.',
            guia: {
                mision: 'Sube hasta lo más alto y enciende la placa.',
                idea: 'AVANZA camina en el mismo nivel. Para subir un escalón se usa SALTA (solo un nivel a la vez).',
                codigo: texto(
                    'SALTA',
                    '...',
                    'ENCIENDE'
                ),
                pista: '¿Cuántos escalones hay? Después de subir, ¿hay que caminar en el mismo nivel? Prueba con el botón Paso a paso.'
            }
        },

        {
            numero: 4, mundo: 1,
            nombre: 'Luces',
            mision: 'Deja encendidas las placas que lo piden y apaga la que está prendida de más.',
            mapa: {
                alturas: fila(1, 1, 1, 1, 1),
                objetos: [
                    objetivo(1, 0, 'encendido'),
                    objetivo(2, 0, 'apagado', 'encendido'),
                    objetivo(4, 0, 'encendido')
                ],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 10, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  AVANZA 1',
                '  ENCIENDE',
                '  AVANZA 1',
                '  APAGA',
                '  AVANZA 2',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 6,
            desbloquea: ['leer-error'],
            aprendiste: 'Los mensajes de error no son un castigo: te dicen qué pasó y dónde. Leerlos con calma es la mitad de la solución.',
            guia: {
                mision: 'Mira el mapa: las placas con marco verde deben quedar encendidas; la de marco gris, apagada.',
                idea: 'ENCIENDE prende la placa donde está el robot. APAGA hace lo contrario.',
                codigo: texto(
                    'AVANZA 1',
                    'ENCIENDE',
                    'AVANZA 1',
                    '?'
                ),
                pista: 'Si te sale un error, lee el "Qué pasó": te dice en qué casilla estaba el robot.'
            }
        },

        /* ===================== MUNDO 2 ===================== */
        {
            numero: 5, mundo: 2,
            nombre: 'Luces en fila',
            mision: 'Enciende las 4 placas. Fíjate que el patrón se repite.',
            mapa: {
                alturas: fila(1, 1, 1, 1, 1, 1, 1, 1, 1),
                objetos: [objetivo(2, 0), objetivo(4, 0), objetivo(6, 0), objetivo(8, 0)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  REPITE 4',
                '    AVANZA 2',
                '    ENCIENDE',
                '  FIN_REPITE',
                'FIN'
            ),
            optimo: 4,
            desbloquea: ['bucle-contador'],
            aprendiste: 'REPITE es un bucle con contador: hace lo de adentro un número fijo de veces. Es el "for" de Python y C++.',
            guia: {
                mision: 'Enciende las 4 placas del pasillo.',
                idea: 'Si escribes lo mismo muchas veces, REPITE lo hace por ti.',
                codigo: texto(
                    'REPITE ?',
                    '  AVANZA 2',
                    '  ENCIENDE',
                    'FIN_REPITE'
                ),
                pista: '¿Cuántas placas hay? Esa es la cantidad de veces que se repite el par "avanzar y encender".'
            }
        },

        {
            numero: 6, mundo: 2,
            nombre: 'Doble cuadrado',
            mision: 'Enciende las 8 placas del borde dando una vuelta completa.',
            mapa: {
                alturas: [
                    [1, 1, 1],
                    [1, 0, 1],
                    [1, 1, 1]
                ],
                objetos: [
                    objetivo(0, 0), objetivo(1, 0), objetivo(2, 0), objetivo(2, 1),
                    objetivo(2, 2), objetivo(1, 2), objetivo(0, 2), objetivo(0, 1)
                ],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  REPITE 4',
                '    REPITE 2',
                '      AVANZA 1',
                '      ENCIENDE',
                '    FIN_REPITE',
                '    GIRA DERECHA',
                '  FIN_REPITE',
                'FIN'
            ),
            optimo: 7,
            desbloquea: ['anidamiento', 'indentar'],
            aprendiste: 'Un bucle puede ir dentro de otro (anidamiento). La sangría muestra qué está adentro de qué.',
            guia: {
                mision: 'Da la vuelta al cuadrado encendiendo todas las placas.',
                idea: 'Cada lado del cuadrado es igual: avanzar y encender dos veces, y girar. Y hay 4 lados.',
                codigo: texto(
                    'REPITE 4',
                    '  REPITE ?',
                    '    ...',
                    '  FIN_REPITE',
                    '  GIRA DERECHA',
                    'FIN_REPITE'
                ),
                pista: 'Primero escribe un solo lado. Cuando funcione, mételo dentro de un REPITE 4.'
            }
        },

        {
            numero: 7, mundo: 2,
            nombre: 'Batería justa',
            mision: 'La batería alcanza solo para el camino más corto. Cuidado con las rocas.',
            mapa: {
                alturas: [
                    [1, 1, 1, 1],
                    [1, 1, 1, 1],
                    [1, 1, 1, 1],
                    [1, 1, 1, 1]
                ],
                objetos: [roca(3, 1), roca(1, 2), objetivo(3, 3)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 7, AVANZA: 1, GIRA: 0, ENCIENDE: 1 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  GIRA DERECHA',
                '  AVANZA 3',
                '  GIRA IZQUIERDA',
                '  AVANZA 3',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 5,
            desbloquea: ['menos-pasos'],
            aprendiste: 'Un buen programa no solo funciona: también gasta pocos recursos. Planear antes de escribir ahorra pasos.',
            guia: {
                mision: 'Llega a la placa de la esquina sin quedarte sin batería.',
                idea: 'Cada AVANZA gasta 1 de batería y ENCIENDE gasta 1. Tienes 7. ¿Cuántos pasos mide el camino más corto?',
                codigo: texto(
                    'GIRA ?',
                    'AVANZA ?',
                    '...'
                ),
                pista: 'Dibuja el camino en tu cabeza antes de escribir. Si vas primero hacia la derecha, ¿hay una roca en el camino?'
            }
        },

        /* ===================== MUNDO 3 ===================== */
        {
            numero: 8, mundo: 3,
            nombre: '¿Salto o camino?',
            mision: 'Los escalones cambian cada vez que ejecutas. Haz que el robot decida solo.',
            variantes: [
                { alturas: fila(1, 1, 2, 2, 3, 3), objetos: [objetivo(5, 0)], robots: [robot('r1', 0, 0, 'E')] },
                { alturas: fila(1, 2, 2, 3, 3, 4), objetos: [objetivo(5, 0)], robots: [robot('r1', 0, 0, 'E')] },
                { alturas: fila(1, 1, 1, 2, 3, 3), objetos: [objetivo(5, 0)], robots: [robot('r1', 0, 0, 'E')] },
                { alturas: fila(1, 2, 3, 3, 3, 4), objetos: [objetivo(5, 0)], robots: [robot('r1', 0, 0, 'E')] },
                { alturas: fila(1, 1, 2, 3, 3, 3), objetos: [objetivo(5, 0)], robots: [robot('r1', 0, 0, 'E')] }
            ],
            bateria: { inicial: 20, AVANZA: 1, SALTA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  ACTIVA_SENSOR FRENTE',
                '  REPITE 5',
                '    SI SENSOR_FRENTE OBSTACULO',
                '      SALTA',
                '    SINO',
                '      AVANZA 1',
                '    FIN_SI',
                '  FIN_REPITE',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 9,
            desbloquea: ['condicionales'],
            aprendiste: 'SI / SINO deja que el programa elija un camino según lo que pasa. Es el "if / else" de Python y C++.',
            guia: {
                mision: 'Llega a la placa aunque los escalones cambien de lugar en cada intento.',
                idea: 'Antes de cada paso, el robot mira adelante: si hay un escalón (obstáculo), salta; si no, avanza.',
                codigo: texto(
                    'ACTIVA_SENSOR FRENTE',
                    'REPITE 5',
                    '  SI SENSOR_FRENTE OBSTACULO',
                    '    ?',
                    '  SINO',
                    '    ?',
                    '  FIN_SI',
                    'FIN_REPITE'
                ),
                pista: 'Ejecuta varias veces: si funciona solo a veces, todavía estás escribiendo los pasos de memoria.'
            }
        },

        {
            numero: 9, mundo: 3,
            nombre: 'Largo sorpresa',
            mision: 'El pasillo cambia de largo cada vez. Camina hasta el final sin contar.',
            variantes: [3, 4, 5, 6].map(largo => ({
                alturas: [new Array(largo).fill(1)],
                objetos: [objetivo(largo - 1, 0)],
                robots: [robot('r1', 0, 0, 'E')]
            })),
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  ACTIVA_SENSOR FRENTE',
                '  MIENTRAS SENSOR_FRENTE DESPEJADO',
                '    AVANZA 1',
                '  FIN_MIENTRAS',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 5,
            desbloquea: ['bucle-condicion', 'condicion-salida'],
            aprendiste: 'MIENTRAS repite sin saber cuántas veces: se detiene cuando la condición deja de cumplirse. Es el "while".',
            guia: {
                mision: 'Llega al final del pasillo, mida lo que mida, y enciende la placa.',
                idea: 'Cuando no sabes cuántas veces repetir, pregunta: "¿mientras esté despejado, avanzo?".',
                codigo: texto(
                    'ACTIVA_SENSOR FRENTE',
                    'MIENTRAS SENSOR_FRENTE ?',
                    '  AVANZA 1',
                    'FIN_MIENTRAS'
                ),
                pista: '¿Qué cambia en cada vuelta para que el bucle termine? Si nada cambia, nunca termina.'
            }
        },

        {
            numero: 10, mundo: 3,
            nombre: 'Recarga',
            mision: 'A veces la batería empieza baja. Si te falta energía, pasa por el cargador.',
            variantes: [9, 5].map(b => ({
                alturas: [
                    [1, 1, 1, 1, 1, 1, 1],
                    [0, 0, 0, 1, 0, 0, 0]
                ],
                objetos: [cargador(3, 1), objetivo(6, 0)],
                robots: [robot('r1', 0, 0, 'E', { bateria: b })]
            })),
            bateria: { inicial: 9, max: 9, AVANZA: 1, RETROCEDE: 1, GIRA: 0, ENCIENDE: 1, cargador: 6 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  AVANZA 3',
                '  SI BATERIA < 5',
                '    GIRA DERECHA',
                '    AVANZA 1',
                '    RETROCEDE 1',
                '    GIRA IZQUIERDA',
                '  FIN_SI',
                '  AVANZA 3',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 9,
            desbloquea: ['operadores'],
            aprendiste: 'Los operadores (<, >, ==...) comparan valores. Así el programa toma decisiones con números.',
            guia: {
                mision: 'Llega a la placa. Si la batería no alcanza, desvíate al cargador (casilla con rayo).',
                idea: 'SI BATERIA < n pregunta cuánta energía queda. Úsalo justo al lado del cargador.',
                codigo: texto(
                    'AVANZA 3',
                    'SI BATERIA < ?',
                    '  ...ir y volver del cargador...',
                    'FIN_SI'
                ),
                pista: 'RETROCEDE vuelve una casilla sin girar. ¿Cuánta batería necesitas para el resto del camino?'
            }
        },

        /* ===================== MUNDO 4 ===================== */
        {
            numero: 11, mundo: 4,
            nombre: 'Mi primera función',
            mision: 'Hay tres escalones iguales. Escribe los pasos de un escalón una sola vez.',
            mapa: {
                alturas: [
                    [1, 2, 2, 0, 0],
                    [0, 0, 3, 0, 0],
                    [0, 0, 3, 4, 4]
                ],
                objetos: [objetivo(2, 0), objetivo(2, 2), objetivo(4, 2)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 20, AVANZA: 1, SALTA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  FUNCION escalon',
                '    SALTA',
                '    AVANZA 1',
                '    ENCIENDE',
                '  FIN_FUNCION',
                '  EJECUTA escalon',
                '  GIRA DERECHA',
                '  EJECUTA escalon',
                '  GIRA IZQUIERDA',
                '  EJECUTA escalon',
                'FIN'
            ),
            optimo: 10,
            desbloquea: ['definir-llamar'],
            aprendiste: 'Una función es un grupo de pasos con nombre. Se define una vez (FUNCION) y se usa muchas veces (EJECUTA).',
            guia: {
                mision: 'Sube los tres escalones encendiendo cada placa.',
                idea: 'Cada escalón es: saltar, avanzar y encender. Dale un nombre a esos pasos y llámalos cuando los necesites.',
                codigo: texto(
                    'FUNCION escalon',
                    '  SALTA',
                    '  ?',
                    '  ?',
                    'FIN_FUNCION',
                    'EJECUTA escalon'
                ),
                pista: 'Entre un escalón y otro el robot tiene que girar. ¿Hacia qué lado en cada caso?'
            }
        },

        {
            numero: 12, mundo: 4,
            nombre: 'Escalera doble',
            mision: 'Dos torres iguales separadas por un valle. Reutiliza tu función.',
            mapa: {
                alturas: fila(1, 2, 3, 2, 1, 1, 2, 3),
                objetos: [objetivo(2, 0), objetivo(7, 0)],
                robots: [robot('r1', 0, 0, 'E')]
            },
            bateria: { inicial: 20, AVANZA: 1, SALTA: 1, ENCIENDE: 0 },
            codigoInicial: UN_ROBOT,
            solucion: lineas(
                'ROBOT r1',
                'INICIO',
                '  FUNCION sube',
                '    SALTA',
                '    SALTA',
                '    ENCIENDE',
                '  FIN_FUNCION',
                '  EJECUTA sube',
                '  SALTA',
                '  SALTA',
                '  AVANZA 1',
                '  EJECUTA sube',
                'FIN'
            ),
            optimo: 10,
            desbloquea: ['dry', 'alcance'],
            aprendiste: 'DRY ("no te repitas"): si algo se repite, se escribe una vez y se reutiliza. Si hay que cambiarlo, se cambia en un solo lugar.',
            guia: {
                mision: 'Sube la primera torre, baja al valle y sube la segunda, encendiendo arriba.',
                idea: 'Subir una torre y encender es lo mismo las dos veces. SALTA también sirve para bajar un escalón.',
                codigo: texto(
                    'FUNCION sube',
                    '  ?',
                    'FIN_FUNCION',
                    'EJECUTA sube',
                    '...bajar...',
                    'EJECUTA sube'
                ),
                pista: 'Entre las torres hay una casilla plana: ahí se camina, no se salta.'
            }
        },

        /* ===================== MUNDO 5 ===================== */
        {
            numero: 13, mundo: 5,
            nombre: 'Dos robots',
            mision: 'Cada robot debe encender su propia placa. Se mueven al mismo tiempo.',
            mapa: {
                alturas: [
                    [1, 1, 1, 1],
                    [0, 0, 0, 0],
                    [1, 1, 1, 1]
                ],
                objetos: [objetivo(3, 0), objetivo(1, 2)],
                robots: [robot('r1', 0, 0, 'E'), robot('r2', 0, 2, 'E')]
            },
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: DOS_ROBOTS,
            solucion: lineas(
                'ROBOT r1',
                'ROBOT r2',
                'INICIO',
                '  PARA r1 AVANZA 3',
                '  PARA r1 ENCIENDE',
                '  PARA r2 AVANZA 1',
                '  PARA r2 ENCIENDE',
                'FIN'
            ),
            optimo: 4,
            desbloquea: ['declarar'],
            aprendiste: 'Cada robot ejecuta el programa a la vez. PARA r dice "esto es solo para r", como un SI que pregunta "¿quién soy?".',
            guia: {
                mision: 'r1 enciende su placa de arriba y r2 la suya de abajo.',
                idea: 'Una instrucción sin PARA la hacen los dos robots. Con PARA r1 solo la hace r1.',
                codigo: texto(
                    'PARA r1 AVANZA ?',
                    'PARA r1 ENCIENDE',
                    'PARA r2 ...'
                ),
                pista: 'Los dos robots avanzan al mismo tiempo. Las placas están a distinta distancia de cada uno.'
            }
        },

        {
            numero: 14, mundo: 5,
            nombre: 'Sígueme',
            mision: 'Solo r1 sabe dónde termina el camino. Haz que r2 copie lo que hace r1.',
            variantes: [3, 4, 5].map(largo => ({
                alturas: [
                    [...new Array(largo).fill(1), ...new Array(6 - largo).fill(0)],
                    [0, 0, 0, 0, 0, 0],
                    [1, 1, 1, 1, 1, 1]
                ],
                objetos: [objetivo(largo - 1, 0), objetivo(largo - 1, 2)],
                robots: [robot('r1', 0, 0, 'E'), robot('r2', 0, 2, 'E')]
            })),
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: DOS_ROBOTS,
            solucion: lineas(
                'ROBOT r1',
                'ROBOT r2',
                'INICIO',
                '  ACTIVA_SENSOR FRENTE',
                '  PARA r2 SIGUE r1',
                '  PARA r2 DETENTE',
                '  MIENTRAS SENSOR_FRENTE DESPEJADO',
                '    AVANZA 1',
                '  FIN_MIENTRAS',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 7,
            desbloquea: ['reutilizar'],
            aprendiste: 'SIGUE reutiliza lo que decide otro robot: r2 no necesita saber el camino, copia a r1 hasta que r1 termina.',
            guia: {
                mision: 'r2 debe encender la placa que queda justo debajo de la de r1.',
                idea: 'El camino de r2 es más largo y no sabe dónde parar. Pero r1 sí lo sabe: que r2 lo copie.',
                codigo: texto(
                    'PARA r2 SIGUE r1',
                    'PARA r2 DETENTE',
                    '...lo que hace r1...'
                ),
                pista: 'Cuando r1 termina, r2 vuelve a su programa en la línea después de SIGUE. ¿Qué debería hacer ahí?'
            }
        },

        {
            numero: 15, mundo: 5,
            nombre: 'El cruce',
            mision: 'Los caminos se cruzan en el centro. Si pasan a la vez, chocan.',
            mapa: {
                alturas: [
                    [0, 0, 1, 0, 0],
                    [0, 0, 1, 0, 0],
                    [1, 1, 1, 1, 1],
                    [0, 0, 1, 0, 0],
                    [0, 0, 1, 0, 0]
                ],
                objetos: [objetivo(4, 2), objetivo(2, 4)],
                robots: [robot('r1', 0, 2, 'E'), robot('r2', 2, 0, 'S')]
            },
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: DOS_ROBOTS,
            solucion: lineas(
                'ROBOT r1',
                'ROBOT r2',
                'INICIO',
                '  PARA r2 ESPERA AVISO',
                '  PARA r1 AVANZA 3',
                '  PARA r1 AVISA r2',
                '  PARA r1 AVANZA 1',
                '  PARA r1 ENCIENDE',
                '  PARA r2 AVANZA 4',
                '  PARA r2 ENCIENDE',
                'FIN'
            ),
            optimo: 7,
            desbloquea: ['sincronizacion'],
            aprendiste: 'Cuando varios procesos comparten algo, deben coordinarse. AVISA y ESPERA funcionan como los semáforos (signal y wait) de Sistemas Operativos.',
            guia: {
                mision: 'Cada robot debe llegar a su placa sin chocar en el centro.',
                idea: 'r2 puede esperar un aviso; r1 avisa cuando ya pasó el centro.',
                codigo: texto(
                    'PARA r2 ESPERA AVISO',
                    'PARA r1 AVANZA ?',
                    'PARA r1 AVISA r2',
                    '...'
                ),
                pista: 'Primero prueba sin AVISA: ¿en qué casilla chocan? Ese es el recurso compartido.'
            }
        },

        {
            numero: 16, mundo: 5,
            nombre: 'Reto final',
            mision: 'r1 aparece en un lugar distinto cada vez. Lleva a r2 hasta quedar a su lado y enciende.',
            variantes: [3, 4, 5, 6, 7].map(pos => ({
                alturas: fila(1, 1, 1, 1, 1, 1, 1, 1),
                objetos: [objetivo(pos - 1, 0)],
                robots: [robot('r1', pos, 0, 'O'), robot('r2', 0, 0, 'E')]
            })),
            bateria: { inicial: 20, AVANZA: 1, ENCIENDE: 0 },
            codigoInicial: DOS_ROBOTS,
            solucion: lineas(
                'ROBOT r1',
                'ROBOT r2',
                'INICIO',
                '  PARA r1 DETENTE',
                '  MIENTRAS DISTANCIA r1 r2 > 1',
                '    AVANZA 1',
                '  FIN_MIENTRAS',
                '  ENCIENDE',
                'FIN'
            ),
            optimo: 5,
            desbloquea: ['casos-borde'],
            aprendiste: 'Un programa general funciona en todos los casos, no solo en el que probaste. Por eso se prueba con casos distintos.',
            guia: {
                mision: 'r2 debe acercarse a r1 hasta quedar al lado y encender la placa.',
                idea: 'DISTANCIA r1 r2 cuenta las casillas entre los dos robots. Úsala como condición.',
                codigo: texto(
                    'PARA r1 DETENTE',
                    'MIENTRAS DISTANCIA r1 r2 > ?',
                    '  AVANZA 1',
                    'FIN_MIENTRAS'
                ),
                pista: 'Sin PARA r1 DETENTE, r1 también ejecutaría el MIENTRAS. ¿Qué pasaría entonces?'
            }
        }
    ];

    /*
     * Caja de arena (Modo libre): mapa abierto, sin misión.
     */
    RD.CAJA_ARENA = {
        numero: 0, mundo: 0,
        nombre: 'Caja de arena',
        mision: 'Mapa libre: prueba lo que quieras. No hay misión ni puntos.',
        libre: true,
        mapa: {
            alturas: [
                [1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 2, 2, 1, 1],
                [1, 1, 1, 2, 3, 2, 1],
                [1, 1, 1, 1, 2, 1, 1],
                [1, 1, 1, 1, 1, 1, 1],
                [1, 1, 1, 1, 1, 1, 1]
            ],
            objetos: [roca(5, 4), roca(1, 3), objetivo(4, 2), objetivo(6, 0), objetivo(0, 5), cargador(6, 5)],
            robots: [robot('r1', 0, 0, 'E'), robot('r2', 0, 2, 'E')]
        },
        bateria: { inicial: 30, AVANZA: 1, SALTA: 1, ENCIENDE: 0, cargador: 10 },
        codigoInicial: lineas(
            'ROBOT r1',
            'ROBOT r2',
            'INICIO',
            '  # Escribe aquí lo que quieras probar',
            '  PARA r1 AVANZA 2',
            '  PARA r2 GIRA DERECHA',
            'FIN'
        ),
        desbloquea: [],
        guia: null
    };

    /*
     * Devuelve el mapa a usar (elige una variante si hay sorpresa)
     */
    RD.elegirMapa = function (nivel, indice = null) {
        if (nivel.variantes) {
            const i = indice !== null ? indice : Math.floor(Math.random() * nivel.variantes.length);
            return { mapa: nivel.variantes[i], indice: i };
        }
        return { mapa: nivel.mapa, indice: 0 };
    };

    RD.robotsDeNivel = function (nivel) {
        const mapa = nivel.mapa || nivel.variantes[0];
        return mapa.robots.map(r => r.nombre);
    };
})();
