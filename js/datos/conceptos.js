/* ============================================================
 * ROBODEJ · BIBLIOTECA DE CONCEPTOS
 *
 * 21 fichas. Se desbloquean al ganar niveles, al resolver
 * errores y con logros (buenas prácticas).
 * ============================================================
 */

window.RD = window.RD || {};

RD.CATEGORIAS = [
    { id: 'fundamentos', nombre: 'Fundamentos', color: '#f2a93b' },
    { id: 'control', nombre: 'Control de flujo', color: '#4aa8b8' },
    { id: 'funciones', nombre: 'Funciones', color: '#7a5bc9' },
    { id: 'estructura', nombre: 'Estructura', color: '#c0392b' },
    { id: 'concurrencia', nombre: 'Concurrencia', color: '#e0782b' },
    { id: 'depuracion', nombre: 'Depuración', color: '#5a9a3c' },
    { id: 'practicas', nombre: 'Buenas prácticas', color: '#6d655c' }
];

RD.CONCEPTOS = [
    /* ---------------- Fundamentos ---------------- */
    {
        id: 'secuencia', nombre: 'Secuencia', categoria: 'fundamentos',
        que: 'Un programa es una lista de instrucciones que se ejecutan una por una, de arriba hacia abajo. El orden importa: no es lo mismo girar y avanzar que avanzar y girar.',
        robodej: RD.texto(
            'AVANZA 2',
            'GIRA DERECHA',
            'AVANZA 1'
        ),
        python: RD.texto(
            'avanza(2)',
            'gira("derecha")',
            'avanza(1)'
        ),
        cpp: RD.texto(
            'avanza(2);',
            'gira(DERECHA);',
            'avanza(1);'
        ),
        practica: 'Antes de escribir, di en voz alta los pasos en orden. Si no puedes explicarlo, todavía no está claro.',
        error: 'Poner las instrucciones en otro orden: el robot hace exactamente lo que dice, no lo que querías.',
        relacionados: ['parametros', 'paso-a-paso']
    },
    {
        id: 'parametros', nombre: 'Parámetros', categoria: 'fundamentos',
        que: 'Un parámetro es un dato que le pasas a una instrucción para cambiar lo que hace. AVANZA 3 y AVANZA 1 son la misma instrucción con distinto parámetro.',
        robodej: RD.texto(
            'AVANZA 3',
            'GIRA IZQUIERDA'
        ),
        python: RD.texto(
            'avanza(3)',
            'gira("izquierda")'
        ),
        cpp: RD.texto(
            'avanza(3);',
            'gira(IZQUIERDA);'
        ),
        practica: 'Usa parámetros en vez de repetir: AVANZA 3 es más claro que tres AVANZA 1.',
        error: 'Olvidar el parámetro (AVANZA solo) o usar uno inválido (AVANZA 2.5).',
        relacionados: ['secuencia', 'definir-llamar']
    },
    {
        id: 'operadores', nombre: 'Operadores', categoria: 'fundamentos',
        que: 'Los operadores relacionales comparan dos valores y responden verdadero o falso: <, >, <=, >=, == (igual) y != (distinto).',
        robodej: RD.texto(
            'SI BATERIA < 3',
            '  GIRA DERECHA',
            'FIN_SI'
        ),
        python: RD.texto(
            'if bateria() < 3:',
            '    gira("derecha")'
        ),
        cpp: RD.texto(
            'if (bateria() < 3) {',
            '    gira(DERECHA);',
            '}'
        ),
        practica: 'Lee la comparación en voz alta: "si la batería es menor que 3". Si suena raro, revisa el operador.',
        error: 'Usar "=" para comparar. En la mayoría de lenguajes "=" guarda un valor y "==" compara.',
        relacionados: ['condicionales', 'bucle-condicion']
    },
    {
        id: 'declarar', nombre: 'Declarar antes de usar', categoria: 'fundamentos',
        que: 'Todo lo que usas (robots, variables, funciones) debe existir antes. Declarar es avisar: "esto existe y se llama así".',
        robodej: RD.texto(
            'ROBOT r1',
            'ROBOT r2',
            'INICIO',
            '  PARA r2 AVANZA 1',
            'FIN'
        ),
        python: RD.texto(
            'r1 = Robot("r1")',
            'r2 = Robot("r2")',
            'r2.avanza(1)'
        ),
        cpp: RD.texto(
            'Robot r1("r1");',
            'Robot r2("r2");',
            'r2.avanza(1);'
        ),
        practica: 'Declara todo al principio, en un solo lugar: así sabes de un vistazo qué existe.',
        error: 'Usar un nombre que nunca declaraste (PARA r3 ...) o activar algo sin prepararlo (SENSOR_FRENTE sin ACTIVA_SENSOR).',
        relacionados: ['alcance', 'nombres-claros']
    },

    /* ---------------- Control de flujo ---------------- */
    {
        id: 'condicionales', nombre: 'Condicionales', categoria: 'control',
        que: 'SI / SINO elige un camino según una condición. Si se cumple, hace un bloque; si no, hace el otro.',
        robodej: RD.texto(
            'SI SENSOR_FRENTE OBSTACULO',
            '  SALTA',
            'SINO',
            '  AVANZA 1',
            'FIN_SI'
        ),
        python: RD.texto(
            'if sensor_frente() == OBSTACULO:',
            '    salta()',
            'else:',
            '    avanza(1)'
        ),
        cpp: RD.texto(
            'if (sensor_frente() == OBSTACULO) {',
            '    salta();',
            '} else {',
            '    avanza(1);',
            '}'
        ),
        practica: 'Piensa en los dos caminos: ¿qué pasa si se cumple y qué pasa si no? Prueba los dos casos.',
        error: 'Poner dos SINO en un mismo SI, o un SINO fuera de un SI.',
        relacionados: ['operadores', 'anidamiento']
    },
    {
        id: 'bucle-contador', nombre: 'Bucle con contador', categoria: 'control',
        que: 'REPITE n hace lo de adentro exactamente n veces. Se usa cuando sabes de antemano cuántas repeticiones hacen falta.',
        robodej: RD.texto(
            'REPITE 4',
            '  AVANZA 2',
            '  ENCIENDE',
            'FIN_REPITE'
        ),
        python: RD.texto(
            'for _ in range(4):',
            '    avanza(2)',
            '    enciende()'
        ),
        cpp: RD.texto(
            'for (int i = 0; i < 4; i++) {',
            '    avanza(2);',
            '    enciende();',
            '}'
        ),
        practica: 'Si copias y pegas las mismas líneas, probablemente necesitas un bucle.',
        error: 'Equivocarse por uno: repetir 3 veces cuando eran 4 (o al revés). Cuenta con calma.',
        relacionados: ['anidamiento', 'dry']
    },
    {
        id: 'bucle-condicion', nombre: 'Bucle con condición', categoria: 'control',
        que: 'MIENTRAS repite mientras la condición se cumpla. Se usa cuando NO sabes cuántas veces hará falta.',
        robodej: RD.texto(
            'MIENTRAS SENSOR_FRENTE DESPEJADO',
            '  AVANZA 1',
            'FIN_MIENTRAS'
        ),
        python: RD.texto(
            'while sensor_frente() == DESPEJADO:',
            '    avanza(1)'
        ),
        cpp: RD.texto(
            'while (sensor_frente() == DESPEJADO) {',
            '    avanza(1);',
            '}'
        ),
        practica: 'Antes de escribir un MIENTRAS, pregúntate: ¿qué hace que en algún momento deje de cumplirse?',
        error: 'Un bucle infinito: nada de adentro cambia la condición.',
        relacionados: ['condicion-salida', 'bucle-contador']
    },
    {
        id: 'condicion-salida', nombre: 'Condición de salida', categoria: 'control',
        que: 'Todo bucle necesita una forma de terminar. Dentro del bucle algo debe cambiar para que la condición se vuelva falsa.',
        robodej: RD.texto(
            'MIENTRAS BATERIA > 2',
            '  AVANZA 1    # gasta batería: algún día será <= 2',
            'FIN_MIENTRAS'
        ),
        python: RD.texto(
            'while bateria() > 2:',
            '    avanza(1)   # la batería baja'
        ),
        cpp: RD.texto(
            'while (bateria() > 2) {',
            '    avanza(1);  // la batería baja',
            '}'
        ),
        practica: 'Señala con el dedo la línea del bucle que hace que termine. Si no la encuentras, hay un problema.',
        error: 'MIENTRAS BATERIA > 0 con solo GIRA adentro: girar no gasta batería y el bucle nunca acaba.',
        relacionados: ['bucle-condicion', 'casos-borde']
    },

    /* ---------------- Funciones ---------------- */
    {
        id: 'definir-llamar', nombre: 'Definir vs. llamar', categoria: 'funciones',
        que: 'FUNCION define un grupo de pasos con nombre, pero no lo ejecuta. EJECUTA lo llama: recién ahí el robot hace esos pasos.',
        robodej: RD.texto(
            'FUNCION escalon',
            '  SALTA',
            '  AVANZA 1',
            'FIN_FUNCION',
            'EJECUTA escalon'
        ),
        python: RD.texto(
            'def escalon():',
            '    salta()',
            '    avanza(1)',
            '',
            'escalon()'
        ),
        cpp: RD.texto(
            'void escalon() {',
            '    salta();',
            '    avanza(1);',
            '}',
            '',
            'escalon();'
        ),
        practica: 'Define las funciones al principio y llámalas después: el programa se lee como una historia.',
        error: 'Definir la función y olvidarse de llamarla, o llamarla con otro nombre.',
        relacionados: ['reutilizar', 'nombres-claros']
    },
    {
        id: 'reutilizar', nombre: 'Reutilizar código', categoria: 'funciones',
        que: 'Reutilizar es usar lo que ya existe en vez de volver a escribirlo: llamar una función varias veces o copiar lo que hace otro robot con SIGUE.',
        robodej: RD.texto(
            'EJECUTA escalon',
            'GIRA DERECHA',
            'EJECUTA escalon',
            '',
            'PARA r2 SIGUE r1'
        ),
        python: RD.texto(
            'escalon()',
            'gira("derecha")',
            'escalon()'
        ),
        cpp: RD.texto(
            'escalon();',
            'gira(DERECHA);',
            'escalon();'
        ),
        practica: 'Si una corrección tienes que hacerla en varios lugares, es señal de que falta reutilizar.',
        error: 'Copiar y pegar bloques enteros: si hay un error, queda copiado en todos lados.',
        relacionados: ['dry', 'definir-llamar']
    },

    /* ---------------- Estructura ---------------- */
    {
        id: 'anidamiento', nombre: 'Anidamiento (pila)', categoria: 'estructura',
        que: 'Poner un bloque dentro de otro. El de adentro siempre se cierra primero: el último que abres es el primero que cierras (LIFO, como una pila).',
        robodej: RD.texto(
            'REPITE 4',
            '  REPITE 2',
            '    AVANZA 1',
            '  FIN_REPITE',
            '  GIRA DERECHA',
            'FIN_REPITE'
        ),
        python: RD.texto(
            'for _ in range(4):',
            '    for _ in range(2):',
            '        avanza(1)',
            '    gira("derecha")'
        ),
        cpp: RD.texto(
            'for (int i = 0; i < 4; i++) {',
            '    for (int j = 0; j < 2; j++) {',
            '        avanza(1);',
            '    }',
            '    gira(DERECHA);',
            '}'
        ),
        practica: 'Indenta cada nivel. Si pasas de 3 niveles, piensa en sacar una parte a una FUNCION.',
        error: 'Cerrar en desorden: FIN_SI cuando todavía está abierto un REPITE.',
        relacionados: ['indentar', 'bucle-contador']
    },
    {
        id: 'alcance', nombre: 'Alcance', categoria: 'estructura',
        que: 'El alcance dice dónde existe algo. En RoboDEJ las funciones se definen en el nivel principal y se pueden usar desde cualquier parte.',
        robodej: RD.texto(
            'FUNCION giro',
            '  GIRA DERECHA',
            'FIN_FUNCION',
            'REPITE 2',
            '  EJECUTA giro',
            'FIN_REPITE'
        ),
        python: RD.texto(
            'def giro():',
            '    gira("derecha")',
            '',
            'for _ in range(2):',
            '    giro()'
        ),
        cpp: RD.texto(
            'void giro() { gira(DERECHA); }',
            '',
            'for (int i = 0; i < 2; i++) {',
            '    giro();',
            '}'
        ),
        practica: 'Define cada cosa en el lugar más simple donde todos la puedan ver.',
        error: 'Definir una FUNCION dentro de un REPITE o un SI.',
        relacionados: ['definir-llamar', 'declarar']
    },

    /* ---------------- Concurrencia ---------------- */
    {
        id: 'sincronizacion', nombre: 'Sincronización', categoria: 'concurrencia',
        que: 'Cuando varios procesos trabajan a la vez y comparten algo (una casilla), deben coordinarse. AVISA y ESPERA AVISO funcionan como un semáforo: signal() y wait().',
        robodej: RD.texto(
            'PARA r2 ESPERA AVISO',
            'PARA r1 AVANZA 3',
            'PARA r1 AVISA r2',
            'PARA r2 AVANZA 4'
        ),
        python: RD.texto(
            '# r1                    # r2',
            'avanza(3)                 aviso.acquire()  # espera',
            'aviso.release()  # avisa  avanza(4)'
        ),
        cpp: RD.texto(
            '// r1                    // r2',
            'avanza(3);                sem_wait(&aviso);',
            'sem_post(&aviso);         avanza(4);'
        ),
        practica: 'Identifica el recurso compartido (la casilla del cruce) y decide quién pasa primero.',
        error: 'Bloqueo mutuo (deadlock): todos esperan un aviso que nunca llega.',
        relacionados: ['declarar', 'casos-borde']
    },

    /* ---------------- Depuración ---------------- */
    {
        id: 'leer-error', nombre: 'Leer el error', categoria: 'depuracion',
        que: 'Un mensaje de error dice qué pasó, dónde (la línea) y muchas veces qué se esperaba. Leerlo con calma es la mitad de la solución.',
        robodej: RD.texto(
            '# Error en la línea 4:',
            '# se esperaba FIN_REPITE'
        ),
        python: RD.texto(
            'IndentationError: expected an',
            'indented block (línea 4)'
        ),
        cpp: RD.texto(
            'error: expected \'}\' at end',
            'of input (línea 4)'
        ),
        practica: 'Ve primero a la línea que dice el error, y mira también la de arriba: a veces el problema empieza antes.',
        error: 'Cambiar cosas al azar sin leer el mensaje.',
        relacionados: ['paso-a-paso', 'casos-borde']
    },
    {
        id: 'paso-a-paso', nombre: 'Paso a paso', categoria: 'depuracion',
        que: 'Ejecutar de a una instrucción permite ver qué hace cada línea. Los puntos de parada (clic en el número de línea) pausan justo ahí.',
        robodej: RD.texto(
            '# Botón "Paso a paso"',
            '# o clic en el número de línea',
            '# para poner un punto rojo'
        ),
        python: RD.texto(
            'breakpoint()   # pausa aquí',
            '# o el depurador de VS Code'
        ),
        cpp: RD.texto(
            '// gdb: break 12',
            '// o el depurador de VS Code'
        ),
        practica: 'Antes de ejecutar un paso, predice qué va a pasar. Si pasa otra cosa, ahí está el error.',
        error: 'Ejecutar todo de una vez una y otra vez esperando que funcione.',
        relacionados: ['leer-error', 'secuencia']
    },
    {
        id: 'casos-borde', nombre: 'Probar casos borde', categoria: 'depuracion',
        que: 'Un programa general funciona en todos los casos, no solo en el que probaste: el más corto, el más largo, el que no tiene obstáculos...',
        robodej: RD.texto(
            '# Mapa sorpresa: ejecuta varias veces',
            '# para probar pasillos de 3, 4, 5 y 6'
        ),
        python: RD.texto(
            'assert camino(3) == ...',
            'assert camino(6) == ...'
        ),
        cpp: RD.texto(
            'assert(camino(3) == ...);',
            'assert(camino(6) == ...);'
        ),
        practica: 'Prueba el caso más pequeño, el más grande y uno raro.',
        error: 'Escribir los pasos "de memoria" para un solo mapa.',
        relacionados: ['condicion-salida', 'condicionales']
    },

    /* ---------------- Buenas prácticas ---------------- */
    {
        id: 'nombres-claros', nombre: 'Nombres claros', categoria: 'practicas',
        que: 'Un buen nombre dice qué hace la cosa. "escalon" o "subir_torre" se entienden; "f" o "x1" no.',
        robodej: RD.texto(
            'FUNCION subir_torre',
            '  ...',
            'FIN_FUNCION'
        ),
        python: RD.texto(
            'def subir_torre():',
            '    ...'
        ),
        cpp: RD.texto(
            'void subirTorre() {',
            '    ...',
            '}'
        ),
        practica: 'Si necesitas un comentario para explicar qué hace una función, quizás le falta un mejor nombre.',
        error: 'Nombres de una letra o nombres que mienten (una función "girar" que avanza).',
        relacionados: ['definir-llamar', 'una-tarea']
    },
    {
        id: 'indentar', nombre: 'Indentar', categoria: 'practicas',
        que: 'La sangría (espacios al inicio) muestra qué está dentro de qué. En RoboDEJ es opcional, pero en Python es obligatoria.',
        robodej: RD.texto(
            'REPITE 2',
            '  SI BATERIA > 1',
            '    AVANZA 1',
            '  FIN_SI',
            'FIN_REPITE'
        ),
        python: RD.texto(
            'for _ in range(2):',
            '    if bateria() > 1:',
            '        avanza(1)'
        ),
        cpp: RD.texto(
            'for (int i = 0; i < 2; i++) {',
            '    if (bateria() > 1) {',
            '        avanza(1);',
            '    }',
            '}'
        ),
        practica: 'Usa siempre la misma cantidad de espacios por nivel (en RoboDEJ, 2).',
        error: 'Todo pegado a la izquierda: no se ve dónde empieza ni dónde termina cada bloque.',
        relacionados: ['anidamiento']
    },
    {
        id: 'dry', nombre: 'No repetirse (DRY)', categoria: 'practicas',
        que: 'DRY = "Don\'t Repeat Yourself". Si algo se repite, se escribe una vez y se reutiliza. Si hay que cambiarlo, se cambia en un solo lugar.',
        robodej: RD.texto(
            'FUNCION sube',
            '  SALTA',
            '  SALTA',
            '  ENCIENDE',
            'FIN_FUNCION',
            'EJECUTA sube',
            '...',
            'EJECUTA sube'
        ),
        python: RD.texto(
            'def sube():',
            '    salta(); salta(); enciende()',
            '',
            'sube()',
            '...',
            'sube()'
        ),
        cpp: RD.texto(
            'void sube() {',
            '    salta(); salta(); enciende();',
            '}',
            'sube();',
            '...',
            'sube();'
        ),
        practica: 'La regla de tres: si escribes lo mismo tres veces, conviértelo en bucle o función.',
        error: 'Copiar y pegar: luego corriges un lugar y te olvidas de los demás.',
        relacionados: ['reutilizar', 'bucle-contador']
    },
    {
        id: 'una-tarea', nombre: 'Una tarea por función', categoria: 'practicas',
        que: 'Cada función debería hacer una sola cosa y hacerla bien. Así es fácil de entender, probar y reutilizar.',
        robodej: RD.texto(
            'FUNCION subir',
            '  ...',
            'FIN_FUNCION',
            'FUNCION encender_fila',
            '  ...',
            'FIN_FUNCION'
        ),
        python: RD.texto(
            'def subir(): ...',
            'def encender_fila(): ...'
        ),
        cpp: RD.texto(
            'void subir() { ... }',
            'void encenderFila() { ... }'
        ),
        practica: 'Si al nombrar la función usas "y" (subir_y_encender_y_girar), divídela.',
        error: 'Una función gigante que hace todo el nivel.',
        relacionados: ['nombres-claros', 'definir-llamar']
    },
    {
        id: 'menos-pasos', nombre: 'Menos pasos', categoria: 'practicas',
        que: 'Un buen programa no solo funciona: también gasta pocos recursos (batería, tiempo, líneas). Planear antes de escribir ahorra pasos.',
        robodej: RD.texto(
            '# Camino corto: 6 pasos',
            'GIRA DERECHA',
            'AVANZA 3',
            'GIRA IZQUIERDA',
            'AVANZA 3'
        ),
        python: RD.texto(
            '# Elegir el camino más corto',
            '# (Dijkstra, BFS...)'
        ),
        cpp: RD.texto(
            '// Elegir el camino más corto',
            '// (Dijkstra, BFS...)'
        ),
        practica: 'Primero haz que funcione; después busca cómo hacerlo con menos.',
        error: 'Dar vueltas de más "por si acaso".',
        relacionados: ['casos-borde', 'dry']
    }
];

RD.concepto = function (id) {
    return RD.CONCEPTOS.find(c => c.id === id) || null;
};

RD.categoria = function (id) {
    return RD.CATEGORIAS.find(c => c.id === id) || RD.CATEGORIAS[0];
};
