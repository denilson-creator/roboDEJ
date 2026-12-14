# RoboDEJ · Catálogo actualizado conforme al JavaScript

Esta lista se genera ejecutando los 50 casos de prueba con el código real del compilador. Los códigos son **claves internas JavaScript**, diferentes de los identificadores académicos SEM-01...SEM-10 de la primera etapa.

## Errores léxicos

| Ejercicio | Código interno | Ejemplo de situación | Línea detectada |
|---|---|---|---:|
| E11 | `lex-caracter` | Punto y coma | 3 |
| E12 | `lex-caracter` | Llaves en el cuerpo | 3 |
| E13 | `lex-caracter` | Signo de asignación | 3 |
| E14 | `lex-caracter` | Arroba | 3 |
| E15 | `lex-caracter` | Signo de suma | 3 |
| E16 | `lex-caracter` | Dos puntos | 3 |
| E17 | `lex-caracter` | Paréntesis | 3 |
| E18 | `lex-numero` | Número con dos puntos | 3 |
| E19 | `lex-caracter` | Signo de interrogación | 3 |
| E20 | `lex-caracter` | Barra vertical | 3 |

## Errores sintácticos y de pila

| Ejercicio | Código interno | Ejemplo de situación | Línea detectada |
|---|---|---|---:|
| E21 | `sin-robot` | Programa sin declaración | 1 |
| E22 | `falta-nombre-robot` | Robot sin nombre | 1 |
| E23 | `falta-inicio` | Falta INICIO | 2 |
| E24 | `falta-fin` | Falta FIN | 4 |
| E25 | `falta-numero` | AVANZA sin cantidad | 3 |
| E26 | `falta-numero` | RETROCEDE sin cantidad | 3 |
| E27 | `falta-direccion` | GIRA sin dirección | 3 |
| E28 | `falta-direccion` | Dirección equivocada | 3 |
| E29 | `una-por-linea` | Dos instrucciones en una línea | 3 |
| E30 | `sino-fuera` | SINO huérfano | 3 |
| E31 | `sino-duplicado` | SINO duplicado | 7 |
| E32 | `cierre-cruzado` | Cierre cruzado | 6 |
| E33 | `falta-veces` | REPITE sin cantidad | 3 |
| E34 | `falta-operador` | Condición sin comparador | 3 |
| E35 | `cierre-sin-abrir` | FIN_REPITE huérfano | 3 |

## Errores semánticos

| Ejercicio | Código interno | Ejemplo de situación | Línea detectada |
|---|---|---|---:|
| E36 | `robot-duplicado` | Robot duplicado | 2 |
| E37 | `funcion-duplicada` | Función duplicada | 6 |
| E38 | `nombre-repetido` | Nombre usado por robot y función | 3 |
| E39 | `robot-no-declarado` | Robot inexistente en PARA | 3 |
| E40 | `robot-no-declarado` | Robot seguido inexistente | 4 |
| E41 | `robot-no-declarado` | Robot ejecutor inexistente | 3 |
| E42 | `sigue-mismo` | Robot se sigue a sí mismo | 3 |
| E43 | `robot-no-declarado` | Primer robot de DISTANCIA desconocido | 3 |
| E44 | `robot-no-declarado` | Segundo robot de DISTANCIA desconocido | 3 |
| E45 | `funcion-no-existe` | Función inexistente en EJECUTA | 3 |
| E46 | `robot-no-declarado` | Robot inexistente en PARA EJECUTA | 6 |
| E47 | `funcion-no-existe` | Función inexistente en PARA EJECUTA | 3 |
| E48 | `numero-no-entero` | AVANZA no entero | 3 |
| E49 | `numero-no-entero` | REPITE no entero | 3 |
| E50 | `avisa-mismo` | AVISA al mismo robot | 3 |

**Alcance:** Esta tabla muestra los códigos activados por el banco de 50 ejercicios. El catálogo de mensajes completo se encuentra en `js/compilador/errores.js`; hay otros diagnósticos posibles no activados por este banco. Los errores de ejecución del simulador se verifican aparte en `pruebas/pruebas_motor.js`.
