/* 50 casos RoboDEJ, resultados verificados con el compilador. */
window.RD=window.RD||{};
RD.EJERCICIOS=[
  {
    "id": "E01",
    "categoria": "valido",
    "titulo": "Movimiento básico",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 2\nFIN\n",
    "modificacion": "Cambia el número 2 por una palabra.",
    "concepto": "Parámetros numéricos",
    "esperadoCodigo": null
  },
  {
    "id": "E02",
    "categoria": "valido",
    "titulo": "Giro y movimiento",
    "codigo": "ROBOT r1\nINICIO\n  GIRA DERECHA\n  AVANZA 1\nFIN\n",
    "modificacion": "Quita DERECHA.",
    "concepto": "Direcciones",
    "esperadoCodigo": null
  },
  {
    "id": "E03",
    "categoria": "valido",
    "titulo": "Retorno sencillo",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 2\n  RETROCEDE 1\nFIN\n",
    "modificacion": "Quita el número de RETROCEDE.",
    "concepto": "Instrucciones",
    "esperadoCodigo": null
  },
  {
    "id": "E04",
    "categoria": "valido",
    "titulo": "Activar sensor",
    "codigo": "ROBOT r1\nINICIO\n  ACTIVA_SENSOR FRENTE\n  DETENTE\nFIN\n",
    "modificacion": "Quita FRENTE.",
    "concepto": "Sensor",
    "esperadoCodigo": null
  },
  {
    "id": "E05",
    "categoria": "valido",
    "titulo": "Secuencia con luces",
    "codigo": "ROBOT r1\nINICIO\n  ENCIENDE\n  APAGA\nFIN\n",
    "modificacion": "Escribe ENCIENDE; para provocar un símbolo incorrecto.",
    "concepto": "Luces",
    "esperadoCodigo": null
  },
  {
    "id": "E06",
    "categoria": "valido",
    "titulo": "Repetición",
    "codigo": "ROBOT r1\nINICIO\n  REPITE 3\n    AVANZA 1\n  FIN_REPITE\nFIN\n",
    "modificacion": "Borra FIN_REPITE.",
    "concepto": "Pila",
    "esperadoCodigo": null
  },
  {
    "id": "E07",
    "categoria": "valido",
    "titulo": "Condición con batería",
    "codigo": "ROBOT r1\nINICIO\n  SI BATERIA > 30\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Sustituye > por =.",
    "concepto": "Operadores",
    "esperadoCodigo": null
  },
  {
    "id": "E08",
    "categoria": "valido",
    "titulo": "Alternativa SI / SINO",
    "codigo": "ROBOT r1\nINICIO\n  SI SENSOR_FRENTE DESPEJADO\n    AVANZA 1\n  SINO\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Repite SINO.",
    "concepto": "Condicional",
    "esperadoCodigo": null
  },
  {
    "id": "E09",
    "categoria": "valido",
    "titulo": "Función declarada",
    "codigo": "ROBOT r1\nINICIO\n  FUNCION paso\n    AVANZA 1\n  FIN_FUNCION\n  EJECUTA paso\nFIN\n",
    "modificacion": "Sustituye paso de EJECUTA por limpiar.",
    "concepto": "Funciones",
    "esperadoCodigo": null
  },
  {
    "id": "E10",
    "categoria": "valido",
    "titulo": "Dos robots",
    "codigo": "ROBOT r1\nROBOT r2\nINICIO\n  PARA r2 SIGUE r1\nFIN\n",
    "modificacion": "Cambia r1 por r5 en SIGUE.",
    "concepto": "Múltiples robots",
    "esperadoCodigo": null
  },
  {
    "id": "E11",
    "categoria": "lexico",
    "titulo": "Punto y coma",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 1;\nFIN\n",
    "modificacion": "Quita el punto y coma.",
    "concepto": "Separadores",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E12",
    "categoria": "lexico",
    "titulo": "Llaves en el cuerpo",
    "codigo": "ROBOT r1\nINICIO\n  {\n  AVANZA 1\nFIN\n",
    "modificacion": "Quita la llave.",
    "concepto": "Símbolos",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E13",
    "categoria": "lexico",
    "titulo": "Signo de asignación",
    "codigo": "ROBOT r1\nINICIO\n  SI BATERIA = 20\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Cambia = por ==.",
    "concepto": "Operadores",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E14",
    "categoria": "lexico",
    "titulo": "Arroba",
    "codigo": "ROBOT r1\nINICIO\n  @AVANZA 1\nFIN\n",
    "modificacion": "Elimina @.",
    "concepto": "Carácter desconocido",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E15",
    "categoria": "lexico",
    "titulo": "Signo de suma",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 1+2\nFIN\n",
    "modificacion": "Quita +2.",
    "concepto": "Expresiones",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E16",
    "categoria": "lexico",
    "titulo": "Dos puntos",
    "codigo": "ROBOT r1\nINICIO\n  GIRA: DERECHA\nFIN\n",
    "modificacion": "Elimina los dos puntos.",
    "concepto": "Caracteres",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E17",
    "categoria": "lexico",
    "titulo": "Paréntesis",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA(2)\nFIN\n",
    "modificacion": "Quita los paréntesis.",
    "concepto": "Sintaxis de comandos",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E18",
    "categoria": "lexico",
    "titulo": "Número con dos puntos",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 1.2.3\nFIN\n",
    "modificacion": "Deja un número entero, como 2.",
    "concepto": "Números mal formados",
    "esperadoCodigo": "lex-numero"
  },
  {
    "id": "E19",
    "categoria": "lexico",
    "titulo": "Signo de interrogación",
    "codigo": "ROBOT r1\nINICIO\n  DETENTE?\nFIN\n",
    "modificacion": "Quita el signo de interrogación.",
    "concepto": "Caracteres desconocidos",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E20",
    "categoria": "lexico",
    "titulo": "Barra vertical",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 1 | DETENTE\nFIN\n",
    "modificacion": "Divide en líneas distintas y elimina |.",
    "concepto": "Separadores",
    "esperadoCodigo": "lex-caracter"
  },
  {
    "id": "E21",
    "categoria": "sintactico",
    "titulo": "Programa sin declaración",
    "codigo": "INICIO\n  AVANZA 1\nFIN\n",
    "modificacion": "Agrega ROBOT r1 al inicio.",
    "concepto": "Cabecera",
    "esperadoCodigo": "sin-robot"
  },
  {
    "id": "E22",
    "categoria": "sintactico",
    "titulo": "Robot sin nombre",
    "codigo": "ROBOT\nINICIO\n  DETENTE\nFIN\n",
    "modificacion": "Escribe ROBOT r1.",
    "concepto": "Identificadores",
    "esperadoCodigo": "falta-nombre-robot"
  },
  {
    "id": "E23",
    "categoria": "sintactico",
    "titulo": "Falta INICIO",
    "codigo": "ROBOT r1\n  AVANZA 1\nFIN\n",
    "modificacion": "Agrega INICIO.",
    "concepto": "Estructura",
    "esperadoCodigo": "falta-inicio"
  },
  {
    "id": "E24",
    "categoria": "sintactico",
    "titulo": "Falta FIN",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 1\n",
    "modificacion": "Agrega FIN.",
    "concepto": "Cierre",
    "esperadoCodigo": "falta-fin"
  },
  {
    "id": "E25",
    "categoria": "sintactico",
    "titulo": "AVANZA sin cantidad",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA\nFIN\n",
    "modificacion": "Agrega 2 después de AVANZA.",
    "concepto": "Parámetros",
    "esperadoCodigo": "falta-numero"
  },
  {
    "id": "E26",
    "categoria": "sintactico",
    "titulo": "RETROCEDE sin cantidad",
    "codigo": "ROBOT r1\nINICIO\n  RETROCEDE\nFIN\n",
    "modificacion": "Agrega 1.",
    "concepto": "Parámetros",
    "esperadoCodigo": "falta-numero"
  },
  {
    "id": "E27",
    "categoria": "sintactico",
    "titulo": "GIRA sin dirección",
    "codigo": "ROBOT r1\nINICIO\n  GIRA\nFIN\n",
    "modificacion": "Agrega DERECHA.",
    "concepto": "Dirección",
    "esperadoCodigo": "falta-direccion"
  },
  {
    "id": "E28",
    "categoria": "sintactico",
    "titulo": "Dirección equivocada",
    "codigo": "ROBOT r1\nINICIO\n  GIRA ARRIBA\nFIN\n",
    "modificacion": "Cambia ARRIBA por IZQUIERDA.",
    "concepto": "Direcciones",
    "esperadoCodigo": "falta-direccion"
  },
  {
    "id": "E29",
    "categoria": "sintactico",
    "titulo": "Dos instrucciones en una línea",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 1 GIRA DERECHA\nFIN\n",
    "modificacion": "Coloca GIRA en otra línea.",
    "concepto": "Salto de línea",
    "esperadoCodigo": "una-por-linea"
  },
  {
    "id": "E30",
    "categoria": "sintactico",
    "titulo": "SINO huérfano",
    "codigo": "ROBOT r1\nINICIO\n  SINO\n    DETENTE\nFIN\n",
    "modificacion": "Abre un SI antes de SINO.",
    "concepto": "Pila",
    "esperadoCodigo": "sino-fuera"
  },
  {
    "id": "E31",
    "categoria": "sintactico",
    "titulo": "SINO duplicado",
    "codigo": "ROBOT r1\nINICIO\n  SI BATERIA > 10\n    AVANZA 1\n  SINO\n    DETENTE\n  SINO\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Borra el segundo SINO.",
    "concepto": "Pila",
    "esperadoCodigo": "sino-duplicado"
  },
  {
    "id": "E32",
    "categoria": "sintactico",
    "titulo": "Cierre cruzado",
    "codigo": "ROBOT r1\nINICIO\n  SI BATERIA > 20\n    REPITE 2\n      AVANZA 1\n  FIN_SI\n    FIN_REPITE\nFIN\n",
    "modificacion": "Cierra primero REPITE.",
    "concepto": "Anidamiento",
    "esperadoCodigo": "cierre-cruzado"
  },
  {
    "id": "E33",
    "categoria": "sintactico",
    "titulo": "REPITE sin cantidad",
    "codigo": "ROBOT r1\nINICIO\n  REPITE\n    AVANZA 1\n  FIN_REPITE\nFIN\n",
    "modificacion": "Agrega una cantidad a REPITE.",
    "concepto": "Ciclo",
    "esperadoCodigo": "falta-veces"
  },
  {
    "id": "E34",
    "categoria": "sintactico",
    "titulo": "Condición sin comparador",
    "codigo": "ROBOT r1\nINICIO\n  SI BATERIA 30\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Agrega > antes del número.",
    "concepto": "Comparación",
    "esperadoCodigo": "falta-operador"
  },
  {
    "id": "E35",
    "categoria": "sintactico",
    "titulo": "FIN_REPITE huérfano",
    "codigo": "ROBOT r1\nINICIO\n  FIN_REPITE\nFIN\n",
    "modificacion": "Borra FIN_REPITE o abre REPITE.",
    "concepto": "Pila",
    "esperadoCodigo": "cierre-sin-abrir"
  },
  {
    "id": "E36",
    "categoria": "semantico",
    "titulo": "Robot duplicado",
    "codigo": "ROBOT r1\nROBOT r1\nINICIO\n  DETENTE\nFIN\n",
    "modificacion": "Cambia la segunda declaración por ROBOT r2.",
    "concepto": "Duplicados",
    "esperadoCodigo": "robot-duplicado"
  },
  {
    "id": "E37",
    "categoria": "semantico",
    "titulo": "Función duplicada",
    "codigo": "ROBOT r1\nINICIO\n  FUNCION paso\n    AVANZA 1\n  FIN_FUNCION\n  FUNCION paso\n    DETENTE\n  FIN_FUNCION\nFIN\n",
    "modificacion": "Cambia el nombre de una de las funciones.",
    "concepto": "Duplicados",
    "esperadoCodigo": "funcion-duplicada"
  },
  {
    "id": "E38",
    "categoria": "semantico",
    "titulo": "Nombre usado por robot y función",
    "codigo": "ROBOT r1\nINICIO\n  FUNCION r1\n    DETENTE\n  FIN_FUNCION\nFIN\n",
    "modificacion": "Renombra la función como parar.",
    "concepto": "Espacios de nombres",
    "esperadoCodigo": "nombre-repetido"
  },
  {
    "id": "E39",
    "categoria": "semantico",
    "titulo": "Robot inexistente en PARA",
    "codigo": "ROBOT r1\nINICIO\n  PARA r5 DETENTE\nFIN\n",
    "modificacion": "Cambia r5 por r1.",
    "concepto": "Declaración previa",
    "esperadoCodigo": "robot-no-declarado"
  },
  {
    "id": "E40",
    "categoria": "semantico",
    "titulo": "Robot seguido inexistente",
    "codigo": "ROBOT r1\nROBOT r2\nINICIO\n  PARA r2 SIGUE r5\nFIN\n",
    "modificacion": "Cambia r5 por r1.",
    "concepto": "SIGUE",
    "esperadoCodigo": "robot-no-declarado"
  },
  {
    "id": "E41",
    "categoria": "semantico",
    "titulo": "Robot ejecutor inexistente",
    "codigo": "ROBOT r1\nINICIO\n  PARA r5 SIGUE r1\nFIN\n",
    "modificacion": "Cambia r5 por r1 o declara r5.",
    "concepto": "SIGUE",
    "esperadoCodigo": "robot-no-declarado"
  },
  {
    "id": "E42",
    "categoria": "semantico",
    "titulo": "Robot se sigue a sí mismo",
    "codigo": "ROBOT r1\nINICIO\n  PARA r1 SIGUE r1\nFIN\n",
    "modificacion": "Declara r2 y cambia el líder a r2.",
    "concepto": "Relaciones",
    "esperadoCodigo": "sigue-mismo"
  },
  {
    "id": "E43",
    "categoria": "semantico",
    "titulo": "Primer robot de DISTANCIA desconocido",
    "codigo": "ROBOT r1\nINICIO\n  SI DISTANCIA r5 r1 <= 3\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Cambia r5 por r1 o declara r5.",
    "concepto": "Condiciones",
    "esperadoCodigo": "robot-no-declarado"
  },
  {
    "id": "E44",
    "categoria": "semantico",
    "titulo": "Segundo robot de DISTANCIA desconocido",
    "codigo": "ROBOT r1\nINICIO\n  SI DISTANCIA r1 r5 <= 3\n    DETENTE\n  FIN_SI\nFIN\n",
    "modificacion": "Declara r5 o usa otro robot existente.",
    "concepto": "Condiciones",
    "esperadoCodigo": "robot-no-declarado"
  },
  {
    "id": "E45",
    "categoria": "semantico",
    "titulo": "Función inexistente en EJECUTA",
    "codigo": "ROBOT r1\nINICIO\n  EJECUTA limpiar\nFIN\n",
    "modificacion": "Declara FUNCION limpiar ... FIN_FUNCION.",
    "concepto": "Funciones",
    "esperadoCodigo": "funcion-no-existe"
  },
  {
    "id": "E46",
    "categoria": "semantico",
    "titulo": "Robot inexistente en PARA EJECUTA",
    "codigo": "ROBOT r1\nINICIO\n  FUNCION avanzar\n    AVANZA 1\n  FIN_FUNCION\n  PARA r5 EJECUTA avanzar\nFIN\n",
    "modificacion": "Cambia r5 por r1.",
    "concepto": "Robot y función",
    "esperadoCodigo": "robot-no-declarado"
  },
  {
    "id": "E47",
    "categoria": "semantico",
    "titulo": "Función inexistente en PARA EJECUTA",
    "codigo": "ROBOT r1\nINICIO\n  PARA r1 EJECUTA limpiar\nFIN\n",
    "modificacion": "Declara FUNCION limpiar.",
    "concepto": "Robot y función",
    "esperadoCodigo": "funcion-no-existe"
  },
  {
    "id": "E48",
    "categoria": "semantico",
    "titulo": "AVANZA no entero",
    "codigo": "ROBOT r1\nINICIO\n  AVANZA 2.5\nFIN\n",
    "modificacion": "Sustituye 2.5 por 2.",
    "concepto": "Tipo numérico",
    "esperadoCodigo": "numero-no-entero"
  },
  {
    "id": "E49",
    "categoria": "semantico",
    "titulo": "REPITE no entero",
    "codigo": "ROBOT r1\nINICIO\n  REPITE 2.5\n    AVANZA 1\n  FIN_REPITE\nFIN\n",
    "modificacion": "Sustituye 2.5 por 2.",
    "concepto": "Tipo numérico",
    "esperadoCodigo": "numero-no-entero"
  },
  {
    "id": "E50",
    "categoria": "semantico",
    "titulo": "AVISA al mismo robot",
    "codigo": "ROBOT r1\nINICIO\n  PARA r1 AVISA r1\nFIN\n",
    "modificacion": "Declara r2 y avisa a r2.",
    "concepto": "Relaciones",
    "esperadoCodigo": "avisa-mismo"
  }
];
