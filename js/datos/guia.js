/* ============================================================
 * ROBODEJ · GUÍA DE INSTRUCCIONES
 *
 * Una carta por instrucción (todas activas desde el inicio).
 * Cada carta trae un mini mapa: el robot sólido es "antes" y
 * el transparente es "después".
 * ============================================================
 */

window.RD = window.RD || {};

(function () {

    const lineas = RD.lineas;
    const texto = RD.texto;

    const fila = (...alturas) => [alturas];
    const robot = (nombre, x, y, mira) => ({ nombre, x, y, mira });
    const placa = (x, y, final = 'encendido', inicial = 'apagado') => ({ tipo: 'objetivo', x, y, final, inicial });
    const roca = (x, y) => ({ tipo: 'roca', x, y });
    const cargador = (x, y) => ({ tipo: 'cargador', x, y });

    RD.SECCIONES_GUIA = [
        { id: 'estructura', nombre: 'Cómo se escribe un programa' },
        { id: 'movimiento', nombre: 'Moverse' },
        { id: 'acciones', nombre: 'Acciones' },
        { id: 'sensores', nombre: 'Sensores y datos' },
        { id: 'control', nombre: 'Repetir y decidir' },
        { id: 'funciones', nombre: 'Funciones' },
        { id: 'robots', nombre: 'Varios robots' },
        { id: 'mapa', nombre: 'Cosas del mapa' },
        { id: 'juego', nombre: 'Botones del juego' }
    ];

    RD.GUIA = [

        /* ---------------- Estructura ---------------- */
        {
            seccion: 'estructura',
            titulo: 'ROBOT · INICIO · FIN',
            que: 'Todo programa empieza diciendo qué robots va a usar. Las instrucciones van entre INICIO y FIN.',
            ejemplo: texto(
                'ROBOT r1',
                'INICIO',
                '  AVANZA 1',
                'FIN'
            ),
            ojo: 'Una instrucción por línea y siempre en MAYÚSCULAS.',
            mapa: { alturas: fila(1, 1), objetos: [], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'estructura',
            titulo: '# Comentarios',
            que: 'Lo que escribes después de # es una nota para personas. El robot no la lee.',
            ejemplo: texto(
                'AVANZA 3   # hasta la placa',
                'ENCIENDE'
            ),
            ojo: 'Un buen comentario explica el "por qué", no repite lo que ya dice el código.'
        },

        /* ---------------- Movimiento ---------------- */
        {
            seccion: 'movimiento',
            titulo: 'AVANZA n',
            que: 'Camina n casillas hacia donde mira, siempre en el mismo nivel.',
            ejemplo: 'AVANZA 2',
            costo: '1 de batería por casilla',
            ojo: 'Si adelante hay un escalón, una roca o el vacío, choca.',
            mapa: { alturas: fila(1, 1, 1, 1), objetos: [], robots: [robot('r1', 0, 0, 'E')] },
            fantasmas: [robot('r1', 2, 0, 'E')]
        },
        {
            seccion: 'movimiento',
            titulo: 'RETROCEDE n',
            que: 'Camina n casillas hacia atrás sin darse la vuelta.',
            ejemplo: 'RETROCEDE 2',
            costo: 'igual que AVANZA',
            ojo: 'Sigue mirando hacia el mismo lado: no gira.',
            mapa: { alturas: fila(1, 1, 1, 1), objetos: [], robots: [robot('r1', 2, 0, 'E')] },
            fantasmas: [robot('r1', 0, 0, 'E')]
        },
        {
            seccion: 'movimiento',
            titulo: 'GIRA DERECHA / IZQUIERDA',
            que: 'Gira un cuarto de vuelta (90°) sin moverse de su casilla.',
            ejemplo: texto(
                'GIRA DERECHA',
                'GIRA IZQUIERDA'
            ),
            costo: 'no gasta batería',
            ojo: 'La derecha es la del robot, no la tuya. Imagina que miras hacia donde mira él.',
            mapa: {
                alturas: [
                    [1, 1],
                    [0, 1]
                ],
                objetos: [],
                robots: [robot('r1', 1, 0, 'S')]
            }
        },
        {
            seccion: 'movimiento',
            titulo: 'SALTA',
            que: 'Avanza una casilla subiendo o bajando un escalón.',
            ejemplo: 'SALTA',
            costo: '1 de batería',
            ojo: 'Solo sirve para un escalón de altura. En terreno plano usa AVANZA.',
            mapa: { alturas: fila(1, 2, 2), objetos: [], robots: [robot('r1', 0, 0, 'E')] },
            fantasmas: [robot('r1', 1, 0, 'E')]
        },

        /* ---------------- Acciones ---------------- */
        {
            seccion: 'acciones',
            titulo: 'ENCIENDE',
            que: 'Prende la placa donde está parado el robot.',
            ejemplo: texto(
                'AVANZA 1',
                'ENCIENDE'
            ),
            costo: 'según el nivel (casi siempre 0)',
            ojo: 'Si no hay placa en su casilla, es un error.',
            mapa: { alturas: fila(1, 1), objetos: [placa(1, 0, 'encendido', 'encendido')], robots: [robot('r1', 0, 0, 'E')] },
            fantasmas: [robot('r1', 1, 0, 'E')]
        },
        {
            seccion: 'acciones',
            titulo: 'APAGA',
            que: 'Apaga la placa donde está parado. Las placas con marco gris deben quedar apagadas.',
            ejemplo: 'APAGA',
            costo: 'igual que ENCIENDE',
            ojo: 'Mira el marco: verde = debe quedar encendida, gris = apagada.',
            mapa: { alturas: fila(1, 1), objetos: [placa(1, 0, 'apagado', 'encendido')], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'acciones',
            titulo: 'DETENTE',
            que: 'Termina el programa de ese robot en ese momento. Se queda dormido.',
            ejemplo: 'PARA r1 DETENTE',
            ojo: 'Lo que esté debajo ya no lo hará ese robot. Muy útil con varios robots.',
            mapa: { alturas: fila(1, 1), objetos: [], robots: [robot('r1', 0, 0, 'S')] }
        },

        /* ---------------- Sensores ---------------- */
        {
            seccion: 'sensores',
            titulo: 'ACTIVA_SENSOR FRENTE',
            que: 'Enciende el sensor de adelante. Hay que hacerlo una vez, antes de preguntar SENSOR_FRENTE.',
            ejemplo: 'ACTIVA_SENSOR FRENTE',
            costo: 'gasta un turno, no batería',
            ojo: 'Preguntar al sensor sin activarlo es un error.',
            mapa: { alturas: fila(1, 1, 1), objetos: [roca(2, 0)], robots: [robot('r1', 1, 0, 'E')] }
        },
        {
            seccion: 'sensores',
            titulo: 'SENSOR_FRENTE',
            que: 'Pregunta qué hay delante. OBSTACULO = roca, escalón, vacío u otro robot. DESPEJADO = se puede avanzar.',
            ejemplo: texto(
                'SI SENSOR_FRENTE OBSTACULO',
                '  SALTA',
                'FIN_SI'
            ),
            ojo: 'Es una condición: va después de SI o de MIENTRAS.',
            mapa: { alturas: fila(1, 1, 2), objetos: [], robots: [robot('r1', 1, 0, 'E')] }
        },
        {
            seccion: 'sensores',
            titulo: 'BATERIA',
            que: 'Es la batería que le queda al robot. Se compara con un número.',
            ejemplo: texto(
                'SI BATERIA < 3',
                '  GIRA DERECHA',
                'FIN_SI'
            ),
            ojo: 'Avanzar y saltar gastan. Girar no.',
            mapa: { alturas: fila(1, 1, 1), objetos: [cargador(2, 0)], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'sensores',
            titulo: 'DISTANCIA a b',
            que: 'Cuántas casillas hay entre dos robots, contando en línea recta por filas y columnas.',
            ejemplo: texto(
                'MIENTRAS DISTANCIA r1 r2 > 1',
                '  PARA r2 AVANZA 1',
                'FIN_MIENTRAS'
            ),
            ojo: 'Es |x1 − x2| + |y1 − y2| (distancia Manhattan).',
            mapa: { alturas: fila(1, 1, 1, 1), objetos: [], robots: [robot('r1', 3, 0, 'O'), robot('r2', 0, 0, 'E')] }
        },
        {
            seccion: 'sensores',
            titulo: 'Operadores',
            que: 'Comparan dos valores: <  menor,  >  mayor,  <=  menor o igual,  >=  mayor o igual,  ==  igual,  !=  distinto.',
            ejemplo: texto(
                'SI BATERIA >= 5',
                '  AVANZA 5',
                'FIN_SI'
            ),
            ojo: 'Para comparar se usan dos signos: "==", no "=".'
        },

        /* ---------------- Control ---------------- */
        {
            seccion: 'control',
            titulo: 'REPITE n',
            que: 'Hace lo de adentro n veces. Se cierra con FIN_REPITE.',
            ejemplo: texto(
                'REPITE 3',
                '  AVANZA 1',
                '  ENCIENDE',
                'FIN_REPITE'
            ),
            ojo: 'Si copias y pegas las mismas líneas, probablemente necesitas un REPITE.',
            mapa: { alturas: fila(1, 1, 1, 1), objetos: [placa(1, 0), placa(2, 0), placa(3, 0)], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'control',
            titulo: 'SI · SINO',
            que: 'Elige qué hacer según una condición. SINO es opcional. Se cierra con FIN_SI.',
            ejemplo: texto(
                'SI SENSOR_FRENTE OBSTACULO',
                '  SALTA',
                'SINO',
                '  AVANZA 1',
                'FIN_SI'
            ),
            ojo: 'Un solo SINO por cada SI.',
            mapa: { alturas: fila(1, 2, 2), objetos: [], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'control',
            titulo: 'MIENTRAS',
            que: 'Repite mientras la condición se cumpla. Sirve cuando no sabes cuántas veces hará falta.',
            ejemplo: texto(
                'MIENTRAS SENSOR_FRENTE DESPEJADO',
                '  AVANZA 1',
                'FIN_MIENTRAS'
            ),
            ojo: 'Algo de adentro debe cambiar la condición, o nunca termina.',
            mapa: { alturas: fila(1, 1, 1, 1), objetos: [roca(3, 0)], robots: [robot('r1', 0, 0, 'E')] },
            fantasmas: [robot('r1', 2, 0, 'E')]
        },

        /* ---------------- Funciones ---------------- */
        {
            seccion: 'funciones',
            titulo: 'FUNCION nombre',
            que: 'Guarda un grupo de pasos con un nombre. Definirla NO la ejecuta. Se cierra con FIN_FUNCION.',
            ejemplo: texto(
                'FUNCION escalon',
                '  SALTA',
                '  AVANZA 1',
                'FIN_FUNCION'
            ),
            ojo: 'Escríbelas justo después de INICIO, antes del resto. No pueden ir dentro de un REPITE, un SI ni otra FUNCION.'
        },
        {
            seccion: 'funciones',
            titulo: 'EJECUTA nombre',
            que: 'Llama a una función: el robot hace sus pasos y luego sigue con la línea de abajo.',
            ejemplo: texto(
                'EJECUTA escalon',
                'EJECUTA escalon'
            ),
            ojo: 'El nombre debe ser idéntico al de la FUNCION.',
            mapa: { alturas: fila(1, 2, 2, 3, 3), objetos: [], robots: [robot('r1', 0, 0, 'E')] },
            fantasmas: [robot('r1', 4, 0, 'E')]
        },

        /* ---------------- Varios robots ---------------- */
        {
            seccion: 'robots',
            titulo: 'Turnos a la vez',
            que: 'Con dos robots, los dos ejecutan el mismo programa al mismo tiempo: en cada turno cada uno hace una acción.',
            ejemplo: texto(
                'ROBOT r1',
                'ROBOT r2',
                'INICIO',
                '  AVANZA 1   # los dos avanzan',
                'FIN'
            ),
            ojo: 'Si dos robots quieren ir a la misma casilla, chocan.',
            mapa: { alturas: [[1, 1, 1], [1, 1, 1]], objetos: [], robots: [robot('r1', 0, 0, 'E'), robot('r2', 0, 1, 'E')] },
            fantasmas: [robot('r1', 1, 0, 'E'), robot('r2', 1, 1, 'E')]
        },
        {
            seccion: 'robots',
            titulo: 'PARA r instrucción',
            que: 'Esa línea la hace solo el robot r. Los demás la saltan.',
            ejemplo: texto(
                'PARA r2 AVANZA 2',
                'PARA r1 GIRA DERECHA'
            ),
            ojo: 'Funciona como un SI que pregunta "¿quién soy?".',
            mapa: { alturas: [[1, 1, 1], [1, 1, 1]], objetos: [], robots: [robot('r1', 0, 0, 'E'), robot('r2', 0, 1, 'E')] },
            fantasmas: [robot('r2', 2, 1, 'E')]
        },
        {
            seccion: 'robots',
            titulo: 'SIGUE r',
            que: 'El robot copia lo que hace r, turno a turno, hasta que r termine su programa.',
            ejemplo: 'PARA r2 SIGUE r1',
            ojo: 'Cuando el líder termina (o hace DETENTE), el seguidor continúa con su propio programa.',
            mapa: { alturas: [[1, 1, 1], [1, 1, 1]], objetos: [], robots: [robot('r1', 0, 0, 'E'), robot('r2', 0, 1, 'E')] }
        },
        {
            seccion: 'robots',
            titulo: 'AVISA r · ESPERA AVISO',
            que: 'ESPERA AVISO detiene al robot hasta que otro le haga AVISA. Así se ponen de acuerdo para no chocar.',
            ejemplo: texto(
                'PARA r2 ESPERA AVISO',
                'PARA r1 AVANZA 2',
                'PARA r1 AVISA r2'
            ),
            ojo: 'Si todos esperan y nadie avisa, se quedan bloqueados para siempre.',
            mapa: {
                alturas: [
                    [0, 1, 0],
                    [1, 1, 1],
                    [0, 1, 0]
                ],
                objetos: [],
                robots: [robot('r1', 0, 1, 'E'), robot('r2', 1, 0, 'S')]
            }
        },

        /* ---------------- Mapa ---------------- */
        {
            seccion: 'mapa',
            titulo: 'Placas',
            que: 'Marco verde: debe terminar encendida. Marco gris punteado: debe terminar apagada.',
            ojo: 'Ganas cuando todas las placas quedan como piden sus marcos.',
            mapa: { alturas: fila(1, 1), objetos: [placa(0, 0), placa(1, 0, 'apagado', 'encendido')], robots: [] }
        },
        {
            seccion: 'mapa',
            titulo: 'Rocas',
            que: 'No se pueden atravesar ni saltar. Hay que rodearlas.',
            ojo: 'El sensor las ve como OBSTACULO.',
            mapa: { alturas: fila(1, 1), objetos: [roca(1, 0)], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'mapa',
            titulo: 'Cargador',
            que: 'Al llegar a su casilla, el robot recarga batería (sin pasarse del máximo).',
            ojo: 'Cada nivel dice cuánto recarga en su tarjeta de inicio.',
            mapa: { alturas: fila(1, 1), objetos: [cargador(1, 0)], robots: [robot('r1', 0, 0, 'E')] }
        },
        {
            seccion: 'mapa',
            titulo: 'Escalones',
            que: 'Cada bloque tiene una altura. Entre dos alturas distintas se usa SALTA.',
            ojo: 'AVANZA contra un escalón es un choque.',
            mapa: { alturas: fila(1, 2, 3), objetos: [], robots: [robot('r1', 0, 0, 'E')] }
        },

        /* ---------------- Juego ---------------- */
        {
            seccion: 'juego',
            titulo: 'Ejecutar y Paso a paso',
            que: '▶ Ejecutar corre todo el programa. ⏭ Paso a paso avanza un turno cada vez que lo pulsas.',
            ejemplo: 'Ctrl + Enter = Ejecutar',
            ojo: 'Antes de cada paso, intenta adivinar qué va a pasar.'
        },
        {
            seccion: 'juego',
            titulo: 'Puntos de parada',
            que: 'Haz clic en el número de una línea: aparece un punto rojo. Al ejecutar, el programa se pausa justo antes de esa línea.',
            ejemplo: '● 4 |   ENCIENDE',
            ojo: 'Desde la pausa puedes seguir con Paso a paso o con Ejecutar.'
        },
        {
            seccion: 'juego',
            titulo: 'Estrellas',
            que: '★ completar el nivel · ★ menos de 3 intentos fallidos · ★ usar las líneas del reto o menos.',
            ojo: 'Las líneas ROBOT, INICIO, FIN, vacías y comentarios no cuentan.'
        }
    ];
})();
