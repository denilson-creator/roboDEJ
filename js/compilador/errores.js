/* ============================================================
 * ROBODEJ · CATÁLOGO DE ERRORES QUE ENSEÑAN
 *
 * Cada error se explica en tres partes:
 *   1. Qué pasó      (en palabras simples)
 *   2. Pistas        (de a poco: primero general, luego concreta)
 *   3. Concepto      (qué idea de programación hay detrás)
 *
 * La solución solo se muestra si el jugador la pide.
 * ============================================================
 */

window.RD = window.RD || {};

RD.TIPOS_ERROR = {
    lexico: 'Error léxico',
    sintactico: 'Error de sintaxis',
    pila: 'Error de bloques',
    semantico: 'Error de significado',
    ejecucion: 'Error al ejecutar'
};

/*
 * Cada entrada recibe el error (e) y devuelve los textos.
 * e.lexema, e.bloque, e.lineaBloque, e.cierre, etc. vienen del
 * analizador; los errores de ejecución traen sus propios datos.
 */
RD.CATALOGO_ERRORES = {

    /* ---------------- Léxicos ---------------- */

    'lex-caracter': e => {
        if (e.lexema === '=') {
            return {
                titulo: 'Ese "=" no existe en RoboDEJ',
                que: 'Escribiste un "=" solo. Para comparar se usan dos: "==".',
                pistas: [
                    'En programación "=" suele significar "guardar" y "==" significa "¿son iguales?".',
                    'Cambia "=" por "==" en la línea ' + e.linea + '.'
                ],
                solucion: 'Ejemplo correcto:  SI BATERIA == 5',
                concepto: 'operadores'
            };
        }
        return {
            titulo: 'Hay un símbolo que no conozco',
            que: 'El símbolo "' + e.lexema + '" no es parte de RoboDEJ.',
            pistas: [
                'RoboDEJ no usa llaves, paréntesis ni punto y coma: cada instrucción va en su propia línea.',
                'Borra "' + e.lexema + '" de la línea ' + e.linea + '. Si querías comentar algo, empieza la nota con #.'
            ],
            solucion: 'Quita el símbolo "' + e.lexema + '".',
            concepto: 'leer-error'
        };
    },

    'lex-numero': e => ({
        titulo: 'Ese número está mal escrito',
        que: 'Un número puede tener como máximo un punto decimal.',
        pistas: [
            'Revisa el número de la línea ' + e.linea + ': ¿tiene dos puntos?',
            'Para el robot, los pasos son enteros: 1, 2, 3...'
        ],
        solucion: 'Escribe un número entero, por ejemplo AVANZA 2.',
        concepto: 'parametros'
    }),

    /* ---------------- Sintácticos ---------------- */

    'programa-vacio': e => ({
        titulo: 'El programa está vacío',
        que: 'No hay nada que ejecutar todavía.',
        pistas: [
            'Todo programa empieza diciendo qué robot vas a usar.',
            'Empieza con ROBOT r1, luego INICIO, tus instrucciones y FIN.'
        ],
        solucion: 'ROBOT r1\nINICIO\n  AVANZA 1\nFIN',
        concepto: 'secuencia'
    }),

    'sin-robot': e => ({
        titulo: 'Falta declarar el robot',
        que: 'El programa debe comenzar con ROBOT y el nombre del robot.',
        pistas: [
            'Antes de dar órdenes hay que decir a quién se las das.',
            'La primera línea debería ser: ROBOT r1'
        ],
        solucion: 'Agrega "ROBOT r1" como primera línea.',
        concepto: 'declarar'
    }),

    'falta-nombre-robot': e => ({
        titulo: 'Falta el nombre del robot',
        que: 'Después de ROBOT va el nombre del robot.',
        pistas: [
            'Cada robot tiene un nombre: r1, r2...',
            'Escribe ROBOT r1 en la línea ' + e.linea + '.'
        ],
        solucion: 'ROBOT r1',
        concepto: 'declarar'
    }),

    'robot-una-linea': e => ({
        titulo: 'Una declaración por línea',
        que: 'La declaración "ROBOT nombre" debe ir sola en su línea.',
        pistas: [
            'Después del nombre del robot, pasa a la línea siguiente.',
            'Si tienes dos robots, escribe dos líneas: ROBOT r1 y ROBOT r2.'
        ],
        solucion: 'ROBOT r1\nROBOT r2',
        concepto: 'declarar'
    }),

    'falta-inicio': e => ({
        titulo: 'Falta INICIO',
        que: 'Después de declarar los robots debe aparecer INICIO.',
        pistas: [
            'INICIO marca dónde empiezan las órdenes.',
            'Agrega una línea con INICIO antes de la primera instrucción.'
        ],
        solucion: 'ROBOT r1\nINICIO\n  ...\nFIN',
        concepto: 'secuencia'
    }),

    'inicio-solo': e => ({
        titulo: 'INICIO va solo',
        que: 'INICIO debe ir solo en su línea.',
        pistas: [
            'Pasa a la siguiente línea después de INICIO.',
            'Escribe la primera instrucción en la línea de abajo.'
        ],
        solucion: 'INICIO\n  AVANZA 1',
        concepto: 'secuencia'
    }),

    'minusculas': e => ({
        titulo: 'Las instrucciones van en MAYÚSCULAS',
        que: 'Escribiste "' + e.lexema + '". RoboDEJ distingue mayúsculas de minúsculas.',
        pistas: [
            'Para el robot, "avanza" y "AVANZA" son palabras distintas.',
            'Escribe ' + (e.lexema || '').toUpperCase() + ' en la línea ' + e.linea + '.'
        ],
        solucion: 'Cambia "' + e.lexema + '" por "' + (e.lexema || '').toUpperCase() + '".',
        concepto: 'leer-error'
    }),

    'instruccion-esperada': e => ({
        titulo: 'No entiendo esa instrucción',
        que: 'En la línea ' + e.linea + ' esperaba una instrucción, el cierre de un bloque o FIN, pero encontré "' + (e.lexema === '\\n' ? 'fin de línea' : e.lexema) + '".',
        pistas: [
            'Revisa que la palabra esté bien escrita y en MAYÚSCULAS.',
            'Mira la Guía para ver todas las instrucciones que existen.'
        ],
        solucion: 'Instrucciones válidas: AVANZA n, GIRA DERECHA, SALTA, ENCIENDE, REPITE n...',
        concepto: 'leer-error'
    }),

    'falta-numero': e => ({
        titulo: 'Falta el número de pasos',
        que: 'AVANZA y RETROCEDE necesitan saber cuántas casillas moverse.',
        pistas: [
            '¿Cuántas casillas debe caminar el robot?',
            'Escribe un número después de la instrucción, por ejemplo AVANZA 2.'
        ],
        solucion: 'AVANZA 1',
        concepto: 'parametros'
    }),

    'una-por-linea': e => ({
        titulo: 'Una instrucción por línea',
        que: 'En la línea ' + e.linea + ' hay algo de más después de la instrucción: "' + e.lexema + '".',
        pistas: [
            'En RoboDEJ cada línea es una sola orden.',
            'Pasa "' + e.lexema + '" y lo que sigue a la línea de abajo.'
        ],
        solucion: 'Separa en dos líneas, por ejemplo:\nAVANZA 2\nGIRA DERECHA',
        concepto: 'secuencia'
    }),

    'falta-direccion': e => ({
        titulo: 'Falta hacia dónde girar',
        que: 'GIRA necesita una dirección.',
        pistas: [
            'El robot puede girar a dos lados.',
            'Escribe GIRA DERECHA o GIRA IZQUIERDA.'
        ],
        solucion: 'GIRA DERECHA',
        concepto: 'parametros'
    }),

    'falta-frente': e => ({
        titulo: 'Falta qué sensor activar',
        que: 'ACTIVA_SENSOR necesita decir qué sensor.',
        pistas: [
            'El robot tiene un sensor delantero.',
            'Escribe ACTIVA_SENSOR FRENTE.'
        ],
        solucion: 'ACTIVA_SENSOR FRENTE',
        concepto: 'parametros'
    }),

    'falta-nombre-ejecuta': e => ({
        titulo: 'Falta el nombre de la función',
        que: 'EJECUTA necesita el nombre de la función que quieres usar.',
        pistas: [
            '¿Qué función definiste con FUNCION?',
            'Escribe EJECUTA seguido del nombre, por ejemplo EJECUTA escalon.'
        ],
        solucion: 'EJECUTA nombre_de_tu_funcion',
        concepto: 'definir-llamar'
    }),

    'falta-robot-para': e => ({
        titulo: 'Falta el nombre del robot',
        que: 'PARA necesita saber a qué robot le das la orden.',
        pistas: [
            'PARA es como decir "esto es solo para...".',
            'Escribe PARA r1 o PARA r2 seguido de la instrucción.'
        ],
        solucion: 'PARA r2 AVANZA 1',
        concepto: 'declarar'
    }),

    'para-invalido': e => ({
        titulo: 'PARA solo acepta órdenes simples',
        que: 'Después de PARA robot va una instrucción simple, SIGUE, AVISA o ESPERA. Encontré "' + e.lexema + '".',
        pistas: [
            'PARA no puede llevar bloques como REPITE, SI o MIENTRAS.',
            'Pon el bloque normal y usa PARA en cada instrucción de adentro.'
        ],
        solucion: 'REPITE 2\n  PARA r1 AVANZA 1\nFIN_REPITE',
        concepto: 'anidamiento'
    }),

    'falta-robot': e => ({
        titulo: 'Falta el nombre de un robot',
        que: 'Esta instrucción necesita el nombre de otro robot.',
        pistas: [
            'SIGUE y AVISA hablan de dos robots.',
            'Ejemplo: PARA r2 SIGUE r1   o   PARA r1 AVISA r2'
        ],
        solucion: 'PARA r2 SIGUE r1',
        concepto: 'sincronizacion'
    }),

    'falta-veces': e => ({
        titulo: 'Falta cuántas veces repetir',
        que: 'REPITE necesita un número.',
        pistas: [
            '¿Cuántas veces quieres que se repita el bloque?',
            'Escribe REPITE seguido de un número, por ejemplo REPITE 3.'
        ],
        solucion: 'REPITE 3\n  AVANZA 1\nFIN_REPITE',
        concepto: 'bucle-contador'
    }),

    'falta-condicion': e => ({
        titulo: 'Falta la condición',
        que: 'SI y MIENTRAS necesitan una pregunta: SENSOR_FRENTE, BATERIA o DISTANCIA.',
        pistas: [
            '¿Qué quieres que el robot revise antes de decidir?',
            'Ejemplo: SI SENSOR_FRENTE OBSTACULO'
        ],
        solucion: 'MIENTRAS SENSOR_FRENTE DESPEJADO',
        concepto: 'condicionales'
    }),

    'sensor-valor': e => ({
        titulo: 'El sensor solo ve dos cosas',
        que: 'SENSOR_FRENTE se compara con OBSTACULO o DESPEJADO.',
        pistas: [
            'El sensor responde si adelante hay algo o no.',
            'Escribe SENSOR_FRENTE OBSTACULO o SENSOR_FRENTE DESPEJADO.'
        ],
        solucion: 'SI SENSOR_FRENTE OBSTACULO',
        concepto: 'condicionales'
    }),

    'falta-operador': e => ({
        titulo: 'Falta un operador de comparación',
        que: 'Después de BATERIA o DISTANCIA va un operador: <, >, <=, >=, == o !=.',
        pistas: [
            '¿Quieres saber si es menor, mayor o igual?',
            'Ejemplo: SI BATERIA < 3'
        ],
        solucion: 'SI BATERIA < 3',
        concepto: 'operadores'
    }),

    'falta-valor': e => ({
        titulo: 'Falta el número para comparar',
        que: 'Después del operador va un número.',
        pistas: [
            '¿Contra qué número comparas?',
            'Ejemplo: MIENTRAS BATERIA > 2'
        ],
        solucion: 'BATERIA > 2',
        concepto: 'operadores'
    }),

    'distancia-robots': e => ({
        titulo: 'DISTANCIA necesita dos robots',
        que: 'DISTANCIA mide entre dos robots: DISTANCIA r1 r2.',
        pistas: [
            'Escribe los nombres de los dos robots seguidos.',
            'Ejemplo: SI DISTANCIA r1 r2 <= 1'
        ],
        solucion: 'SI DISTANCIA r1 r2 <= 1',
        concepto: 'operadores'
    }),

    'falta-nombre-funcion': e => ({
        titulo: 'La función necesita un nombre',
        que: 'Después de FUNCION va el nombre que le quieras dar.',
        pistas: [
            'Un buen nombre dice qué hace: escalon, cuadrado, subir...',
            'Ejemplo: FUNCION escalon'
        ],
        solucion: 'FUNCION escalon\n  SALTA\n  AVANZA 1\nFIN_FUNCION',
        concepto: 'nombres-claros'
    }),

    'codigo-despues-fin': e => ({
        titulo: 'Hay código después de FIN',
        que: 'FIN cierra el programa; después no puede haber más instrucciones.',
        pistas: [
            'Mueve esas instrucciones antes de FIN.',
            'FIN debe ser la última línea.'
        ],
        solucion: 'Pon FIN al final de todo.',
        concepto: 'secuencia'
    }),

    'falta-aviso': e => ({
        titulo: 'Se escribe ESPERA AVISO',
        que: 'ESPERA siempre va acompañado de AVISO.',
        pistas: [
            'El robot espera hasta que otro le mande un aviso.',
            'Escribe PARA r2 ESPERA AVISO.'
        ],
        solucion: 'PARA r2 ESPERA AVISO',
        concepto: 'sincronizacion'
    }),

    'falta-fin': e => ({
        titulo: 'Falta FIN',
        que: 'El programa terminó sin la palabra FIN.',
        pistas: [
            'Todo programa que empieza con INICIO debe cerrarse.',
            'Agrega FIN en la última línea.'
        ],
        solucion: 'FIN',
        concepto: 'secuencia'
    }),

    /* ---------------- Bloques (pila) ---------------- */

    'cierre-cruzado': e => ({
        titulo: '¡Ups! Algo no cerró bien',
        que: 'Escribiste ' + e.lexema + ', pero el bloque abierto más reciente es un ' + e.bloque + ' (línea ' + e.lineaBloque + ').',
        pistas: [
            'Los bloques se cierran en orden inverso: el último que abriste es el primero que cierras.',
            'Antes de ' + e.lexema + ' tienes que escribir ' + e.cierre + '.'
        ],
        solucion: 'Agrega ' + e.cierre + ' antes de la línea ' + e.linea + '.',
        concepto: 'anidamiento'
    }),

    'sino-fuera': e => ({
        titulo: 'SINO fuera de un SI',
        que: 'SINO solo puede ir dentro de un SI, pero el bloque abierto es un ' + e.bloque + ' (línea ' + e.lineaBloque + ').',
        pistas: [
            'SINO es "si no se cumple", así que necesita un SI antes.',
            'Cierra primero el ' + e.bloque + ' con ' + e.cierre + ', o mueve el SINO adentro de un SI.'
        ],
        solucion: 'SI SENSOR_FRENTE OBSTACULO\n  GIRA IZQUIERDA\nSINO\n  AVANZA 1\nFIN_SI',
        concepto: 'condicionales'
    }),

    'sino-duplicado': e => ({
        titulo: 'Este SI ya tiene su SINO',
        que: 'El SI de la línea ' + e.lineaBloque + ' ya tiene un SINO. Solo puede tener uno.',
        pistas: [
            'Un SI tiene solo dos caminos: el que se cumple y el SINO.',
            'Si necesitas más caminos, pon otro SI dentro del SINO.'
        ],
        solucion: 'Borra el segundo SINO o anida un SI nuevo dentro del primero.',
        concepto: 'condicionales'
    }),

    'funcion-anidada': e => ({
        titulo: 'Las funciones se definen afuera',
        que: 'Escribiste FUNCION dentro de un bloque ' + e.bloque + ' (línea ' + e.lineaBloque + ').',
        pistas: [
            'Una función se define una vez, en el nivel principal, y se usa donde quieras con EJECUTA.',
            'Mueve la FUNCION fuera del ' + e.bloque + ' y usa EJECUTA adentro.'
        ],
        solucion: 'FUNCION giro\n  GIRA DERECHA\nFIN_FUNCION\nREPITE 2\n  EJECUTA giro\nFIN_REPITE',
        concepto: 'alcance'
    }),

    'bloque-sin-cerrar': e => ({
        titulo: 'Un bloque quedó abierto',
        que: 'El bloque ' + e.bloque + ' de la línea ' + e.lineaBloque + ' no tiene su cierre.',
        pistas: [
            'Cada bloque que abres necesita su palabra de cierre.',
            'Agrega ' + e.cierre + ' antes de FIN.'
        ],
        solucion: 'Agrega ' + e.cierre + ' después de las instrucciones del bloque.',
        concepto: 'anidamiento'
    }),

    'cierre-sin-abrir': e => ({
        titulo: 'Cierre sin bloque',
        que: 'Escribiste ' + e.lexema + ', pero no hay ningún bloque abierto que cerrar.',
        pistas: [
            '¿Falta el REPITE, SI, MIENTRAS o FUNCION que abre este bloque?',
            'O sobra este ' + e.lexema + ': bórralo.'
        ],
        solucion: 'Borra ' + e.lexema + ' o agrega el bloque que le corresponde.',
        concepto: 'anidamiento'
    }),

    /* ---------------- Semánticos ---------------- */

    'robot-duplicado': e => ({
        titulo: 'Robot declarado dos veces',
        que: 'El robot ' + e.robot + ' aparece dos veces en las declaraciones.',
        pistas: [
            'Cada robot se declara una sola vez.',
            'Borra la línea ' + e.linea + '.'
        ],
        solucion: 'Deja una sola línea ROBOT ' + e.robot + '.',
        concepto: 'declarar'
    }),

    'robot-no-existe-nivel': e => ({
        titulo: 'Ese robot no está en el mapa',
        que: 'Declaraste ' + e.robot + ', pero en este nivel solo está: ' + e.disponibles + '.',
        pistas: [
            'Mira el mapa: ¿cuántos robots hay?',
            'Usa los nombres que aparecen en las fichas de arriba.'
        ],
        solucion: 'ROBOT ' + e.disponibles.split(' y ')[0],
        concepto: 'declarar'
    }),

    'funcion-duplicada': e => ({
        titulo: 'Función repetida',
        que: 'Ya existe una función llamada ' + e.nombre + ' (línea ' + e.primera + ').',
        pistas: [
            'Dos funciones no pueden tener el mismo nombre: el robot no sabría cuál usar.',
            'Cambia el nombre de una de las dos.'
        ],
        solucion: 'Renombra la segunda función, por ejemplo ' + e.nombre + '2.',
        concepto: 'nombres-claros'
    }),

    'nombre-repetido': e => ({
        titulo: 'Nombre ya usado',
        que: 'La función ' + e.nombre + ' tiene el mismo nombre que un robot.',
        pistas: [
            'Los nombres deben distinguir bien cada cosa.',
            'Ponle a la función un nombre que diga lo que hace.'
        ],
        solucion: 'FUNCION subir',
        concepto: 'nombres-claros'
    }),

    'funcion-no-existe': e => ({
        titulo: 'Esa función no existe',
        que: 'Usaste EJECUTA ' + e.nombre + ', pero no hay ninguna FUNCION con ese nombre.'
            + (e.parecida ? ' ¿Quisiste decir ' + e.parecida + '?' : ''),
        pistas: [
            'Antes de usar una función hay que definirla con FUNCION ... FIN_FUNCION.',
            e.parecida ? 'Revisa cómo escribiste el nombre: existe "' + e.parecida + '".' : 'Define la función con FUNCION ' + e.nombre + '.'
        ],
        solucion: e.parecida ? 'EJECUTA ' + e.parecida : 'FUNCION ' + e.nombre + '\n  ...\nFIN_FUNCION',
        concepto: 'definir-llamar'
    }),

    'sigue-mismo': e => ({
        titulo: 'Un robot no puede seguirse a sí mismo',
        que: e.robot + ' no puede SEGUIR a ' + e.robot + '.',
        pistas: [
            'SIGUE copia lo que hace otro robot.',
            'Ejemplo: PARA r2 SIGUE r1'
        ],
        solucion: 'PARA r2 SIGUE r1',
        concepto: 'reutilizar'
    }),

    'avisa-mismo': e => ({
        titulo: 'Un robot no se avisa a sí mismo',
        que: e.robot + ' no puede AVISAR a ' + e.robot + '.',
        pistas: [
            'AVISA sirve para que un robot le dé permiso a otro.',
            'Ejemplo: PARA r1 AVISA r2'
        ],
        solucion: 'PARA r1 AVISA r2',
        concepto: 'sincronizacion'
    }),

    'robot-no-declarado': e => ({
        titulo: 'Robot no declarado',
        que: 'Usaste ' + e.robot + ', pero no aparece en las líneas ROBOT. Declarados: ' + e.declarados + '.',
        pistas: [
            'En programación, todo lo que usas debe declararse antes.',
            'Agrega ROBOT ' + e.robot + ' al principio, o usa un robot declarado.'
        ],
        solucion: 'ROBOT ' + e.robot,
        concepto: 'declarar'
    }),

    'numero-no-entero': e => ({
        titulo: 'El número debe ser entero',
        que: e.instruccion + ' ' + e.valor + ': el robot no puede dar medio paso.',
        pistas: [
            'En la cuadrícula se avanza de casilla en casilla.',
            'Usa un número entero: 1, 2, 3...'
        ],
        solucion: e.instruccion + ' ' + Math.round(e.valor),
        concepto: 'parametros'
    }),

    /* ---------------- Ejecución ---------------- */

    'choque-roca': e => ({
        titulo: '¡Choque con una roca!',
        que: e.robot + ' intentó avanzar hacia ' + e.casilla + ', pero hay una roca.',
        pistas: [
            'Mira antes de avanzar: ¿qué hay adelante?',
            'Puedes rodear la roca o usar ACTIVA_SENSOR FRENTE y SI SENSOR_FRENTE OBSTACULO.'
        ],
        solucion: 'ACTIVA_SENSOR FRENTE\nSI SENSOR_FRENTE OBSTACULO\n  GIRA IZQUIERDA\nSINO\n  AVANZA 1\nFIN_SI',
        concepto: 'condicionales'
    }),

    'choque-escalon': e => ({
        titulo: '¡Choque con un escalón!',
        que: e.robot + ' intentó caminar hacia ' + e.casilla + ', pero está a otra altura.',
        pistas: [
            'AVANZA solo camina en el mismo nivel.',
            'Para subir o bajar un escalón usa SALTA.'
        ],
        solucion: 'SALTA',
        concepto: 'secuencia'
    }),

    'choque-borde': e => ({
        titulo: '¡Cuidado con el borde!',
        que: e.robot + ' casi se cae del mapa al ir hacia ' + e.casilla + '.',
        pistas: [
            'Cuenta las casillas: ¿cuántas hay de verdad hasta el borde?',
            'Usa Paso a paso para ver dónde se pasa.'
        ],
        solucion: 'Reduce el número de pasos o gira antes.',
        concepto: 'paso-a-paso'
    }),

    'salto-sin-escalon': e => ({
        titulo: 'No hay escalón',
        que: e.robot + ' usó SALTA, pero la casilla de adelante está a la misma altura.',
        pistas: [
            'SALTA sirve para subir o bajar un escalón.',
            'En el mismo nivel se usa AVANZA 1.'
        ],
        solucion: 'AVANZA 1',
        concepto: 'secuencia'
    }),

    'salto-muy-alto': e => ({
        titulo: 'Escalón demasiado alto',
        que: e.robot + ' solo puede saltar 1 nivel, pero la diferencia es de ' + e.diferencia + '.',
        pistas: [
            'Busca otro camino con escalones de 1 nivel.',
            'Para subir 2 niveles hay que pasar antes por uno de altura intermedia.'
        ],
        solucion: 'Sube de 1 en 1.',
        concepto: 'secuencia'
    }),

    'choque-robots': e => ({
        titulo: '¡Choque entre robots!',
        que: e.robot + ' y ' + e.otro + ' quisieron usar la casilla ' + e.casilla + ' al mismo tiempo.',
        pistas: [
            'Los dos robots se mueven a la vez. ¿Cómo podría uno esperar al otro?',
            'Usa PARA r1 AVISA r2 y PARA r2 ESPERA AVISO para coordinarlos.'
        ],
        solucion: 'PARA r2 ESPERA AVISO\n...\nPARA r1 AVISA r2',
        concepto: 'sincronizacion'
    }),

    'bateria-agotada': e => ({
        titulo: 'Batería agotada',
        que: e.robot + ' se quedó sin batería en el paso ' + e.turno + '.',
        pistas: [
            '¿Hay un camino más corto? Cada acción gasta batería.',
            'Si hay un cargador, pasa por él antes de quedarte sin energía.'
        ],
        solucion: 'Busca la ruta con menos pasos o usa SI BATERIA < n para ir a cargar.',
        concepto: 'menos-pasos'
    }),

    'nada-que-encender': e => ({
        titulo: 'Aquí no hay nada que encender',
        que: e.robot + ' usó ENCIENDE en ' + e.casilla + ', pero ahí no hay ninguna placa.',
        pistas: [
            'ENCIENDE funciona solo encima de una placa objetivo.',
            '¿Llegaste a la casilla correcta? Usa Paso a paso para comprobarlo.'
        ],
        solucion: 'Camina hasta la placa antes de ENCIENDE.',
        concepto: 'paso-a-paso'
    }),

    'nada-que-apagar': e => ({
        titulo: 'Aquí no hay nada que apagar',
        que: e.robot + ' usó APAGA en ' + e.casilla + ', pero ahí no hay ninguna placa.',
        pistas: [
            'APAGA funciona solo encima de una placa objetivo.',
            'Revisa en qué casilla quedó el robot.'
        ],
        solucion: 'Camina hasta la placa antes de APAGA.',
        concepto: 'paso-a-paso'
    }),

    'sensor-apagado': e => ({
        titulo: 'El sensor está apagado',
        que: e.robot + ' preguntó por SENSOR_FRENTE sin activar el sensor.',
        pistas: [
            'Antes de usar algo hay que prepararlo (inicializarlo).',
            'Escribe ACTIVA_SENSOR FRENTE antes del SI o del MIENTRAS.'
        ],
        solucion: 'ACTIVA_SENSOR FRENTE',
        concepto: 'declarar'
    }),

    'bucle-infinito': e => ({
        titulo: 'Esto no termina nunca',
        que: 'El programa lleva ' + e.turnos + ' pasos y sigue andando. Parece un bucle infinito.',
        pistas: [
            '¿Qué cambia dentro del MIENTRAS para que en algún momento la condición deje de cumplirse?',
            'Revisa la condición de salida de tus bucles.'
        ],
        solucion: 'Asegúrate de que el robot se mueva hacia algo que haga falsa la condición.',
        concepto: 'condicion-salida'
    }),

    'bucle-sin-acciones': e => ({
        titulo: 'Bucle que no hace nada',
        que: e.robot + ' quedó dando vueltas en un bucle sin ninguna acción (línea ' + e.linea + ').',
        pistas: [
            'Un MIENTRAS sin movimientos nunca cambia nada, así que la condición nunca cambia.',
            '¿Las instrucciones de adentro son PARA otro robot?'
        ],
        solucion: 'Agrega una acción dentro del bucle que cambie la situación.',
        concepto: 'condicion-salida'
    }),

    'demasiada-recursion': e => ({
        titulo: 'Una función que se llama sin parar',
        que: 'La función ' + e.nombre + ' se llamó a sí misma demasiadas veces.',
        pistas: [
            'Si una función se ejecuta a sí misma, nunca termina.',
            'Quita el EJECUTA ' + e.nombre + ' de adentro de la función.'
        ],
        solucion: 'Usa REPITE fuera de la función para repetirla.',
        concepto: 'definir-llamar'
    }),

    'bloqueo-mutuo': e => ({
        titulo: 'Bloqueo mutuo (deadlock)',
        que: 'Todos los robots están esperando un aviso que nunca va a llegar.',
        pistas: [
            'Si r2 espera a r1, r1 tiene que AVISAR a r2 en algún momento.',
            'Revisa que cada ESPERA AVISO tenga su AVISA correspondiente.'
        ],
        solucion: 'PARA r1 AVISA r2',
        concepto: 'sincronizacion'
    }),

    'objetivo-incompleto': e => ({
        titulo: 'Casi... faltan placas',
        que: 'El programa terminó, pero ' + e.faltan + ' placa(s) no quedaron como pide el nivel.',
        pistas: [
            'Mira el mapa: ¿qué placas siguen apagadas (o encendidas)?',
            'Usa Paso a paso para ver dónde se desvía el robot.'
        ],
        solucion: 'Lleva al robot a cada placa y usa ENCIENDE o APAGA.',
        concepto: 'paso-a-paso'
    })
};


/*
 * Arma la tarjeta completa de un error.
 */
RD.describirError = function (e) {
    const fabrica = RD.CATALOGO_ERRORES[e.codigo];
    let datos;

    if (fabrica) {
        datos = fabrica(e);
    } else {
        datos = {
            titulo: 'Algo salió mal',
            que: 'Error ' + e.codigo + ' en la línea ' + e.linea + '.',
            pistas: ['Revisa la línea ' + e.linea + '.', 'Usa Paso a paso para ver qué pasa.'],
            solucion: '',
            concepto: 'leer-error'
        };
    }

    return {
        ...datos,
        codigo: e.codigo,
        tipo: e.tipo,
        tipoTexto: RD.TIPOS_ERROR[e.tipo] || 'Error',
        linea: e.linea,
        columna: e.columna
    };
};
