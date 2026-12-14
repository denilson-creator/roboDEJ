# Cómo proporcionar a una IA la especificación real de RoboDEJ

Este archivo es una **guía para dar contexto a una IA**, no un registro de entrenamiento, ajuste de pesos ni evidencia de que una IA esté integrada en la página web.

## Archivos que se deben proporcionar a la IA

1. `README.md`: descripción y alcance educativo.
2. `js/compilador/tokens.js`: vocabulario y operadores reales.
3. `js/compilador/tokenizador.js`: reglas léxicas.
4. `js/compilador/automata.js`: gramática, pila, restricciones sintácticas y AST.
5. `js/compilador/semantico.js`: comprobaciones de declaración y tipos numéricos realmente implementadas.
6. `js/compilador/errores.js`: mensajes didácticos de errores.
7. `js/datos/ejercicios.js`: 50 casos elaborados y contrastados con `RD.compilar`.

## Instrucción para la IA (copiar y utilizar)

> Estás trabajando con el lenguaje específico RoboDEJ, no con Python ni C++. Lee las reglas y los archivos adjuntos antes de responder. No inventes comandos, delimitadores, variables ni reglas que no aparezcan en el código. RoboDEJ termina cada sentencia con un salto de línea y utiliza ROBOT, INICIO, FIN y cierres FIN_SI / FIN_REPITE / FIN_MIENTRAS / FIN_FUNCION. Explica por separado qué detectaría el análisis léxico, el sintáctico (incluida la pila) y el semántico. Genera casos de prueba independientes con el programa completo, una modificación para provocar o corregir errores y el resultado esperado. Marca como pendiente de confirmar cualquier restricción que los archivos no implementen. El compilador `RD.compilar` es la referencia para validar el resultado; no basta con la predicción de la IA. No afirmes que una compilación válida equivale a una victoria en el simulador.

## Método de comprobación

- Pedir a la IA que resuma la gramática y validar cada afirmación contra los archivos anteriores.
- Pedir casos válidos y casos léxicos, sintácticos y semánticos.
- Ejecutarlos mediante `RD.compilar` y corregir los que tengan categoría o causa distinta de la esperada.
- Guardar en el informe final las instrucciones dadas a la IA, la tabla de ejercicios, los resultados reales y, cuando existan, capturas de pantalla de las pruebas en la web publicada.

## Lo que está pendiente

El informe académico definitivo del proceso de enseñanza a la IA (paso 7) debe prepararse con registros auténticos de las interacciones, no con una narración ficticia. No se ha integrado un chatbot ni una API de IA en el sitio; la versión hasta el paso 6 usa los ejercicios validados previamente.
