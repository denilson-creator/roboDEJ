# RoboDEJ · Guía de la versión académica (pasos 1–6)

## 1. Qué se conserva

Se conservan las pantallas originales del juego, los 16 niveles, el simulador isométrico, el editor, la guía, la biblioteca, el intérprete y las pruebas del ZIP de la etapa 1. No se ha sustituido el lenguaje ni inventado una gramática nueva.

## 2. Acceso al compilador

En el menú principal hay un botón **Compilador** que abre directamente **Laboratorio del compilador**. Ya no se exige terminar los niveles para observar las etapas académicas. Desde el laboratorio también se puede abrir **50 ejercicios**. Las opciones de juego se mantienen.

## 3. Análisis mostrado en la página

- **Léxico:** tabla de tokens, lexema, línea y número del token.
- **Sintáctico:** recorrido del autómata, estado anterior, token, siguiente estado y operaciones de pila (push, pop, cambio de bloque).
- **Semántico:** tabla de identificadores ROBOT/FUNCION del AST, línea de declaración y lista de errores semánticos. Si el parser falla, se indica que no corresponde ejecutar la etapa semántica.
- **Resultado:** aceptado o rechazado, con categoría y explicación.

El compilador sigue el orden **tokenizador → autómata con pila/AST → semántico**. En un fallo léxico o sintáctico no se genera AST completo; por tanto, no debe afirmarse que el error semántico también fue evaluado.

## 4. Banco de 50 ejercicios

En la sección **50 ejercicios** se puede seleccionar cualquiera de los 50 casos, filtrar por etapa, editar el código, ejecutar el compilador, restaurar el código original y consultar una sugerencia de cambio. Al analizar, la página compara **categoría + código interno** con el resultado verificado de la muestra original. Si el usuario modifica el código, es normal que no coincida.

Distribución: 10 aceptados, 10 con error léxico, 15 sintácticos/de pila y 15 semánticos. Los casos de pila se cuentan dentro de los sintácticos porque forman parte de la validación estructural, aunque el motor usa internamente la etapa `pila`.

Los programas se compilan, no necesariamente se ejecutan contra un mapa. Un código compilado correctamente podría tener errores de ejecución en un escenario concreto (choques, batería, sensor no activado).

Los 50 casos se almacenan en `js/datos/ejercicios.js` y se validan con `node pruebas/pruebas_50.js`. El registro CSV generado está en `documentacion/RESULTADOS_50_EJERCICIOS.csv`.

## 5. Lista actual de comprobaciones semánticas del JavaScript

Las reglas implementadas realmente en `js/compilador/semantico.js` son:

| Código real del motor | Regla comprobada |
|---|---|
| `robot-duplicado` | No declarar el mismo robot dos veces. |
| `robot-no-existe-nivel` | Si se compila para un nivel, el robot declarado debe estar disponible en ese mapa. |
| `funcion-duplicada` | No declarar la misma función dos veces. |
| `nombre-repetido` | Funciones y robots no pueden compartir un identificador. |
| `robot-no-declarado` | Robots usados en PARA, SIGUE, AVISA y DISTANCIA deben estar declarados. |
| `funcion-no-existe` | Toda función llamada con EJECUTA debe existir. |
| `numero-no-entero` | Los pasos de AVANZA y RETROCEDE y las repeticiones de REPITE deben ser enteros. |
| `sigue-mismo` | No se permite PARA r1 SIGUE r1. |
| `avisa-mismo` | No se permite que un robot se avise a sí mismo. |

**Nota importante para la exposición:** los códigos SEM-01…SEM-10 de la tabla antigua eran una nomenclatura académica propuesta; no son las claves reales del motor JavaScript. Además, los errores de robots no declarados comparten una clave interna según el contexto de aparición.

El semántico actual **no** prohíbe `AVANZA 0`, `REPITE 0`, valores de comparación de batería mayores a 100, ni de forma general la recursión durante compilación. No es correcto presentarlos como validaciones implementadas. La recursión excesiva se comprueba durante la ejecución.

## 6. Ejecución y pruebas

Abre `index.html` desde la carpeta descomprimida en Chrome/Edge/Firefox, o inicia un servidor estático local:

```bash
python -m http.server 8000
```

Y abre `http://localhost:8000`. Para pruebas automáticas con Node.js:

```bash
node pruebas/pruebas_motor.js
node pruebas/pruebas_datos.js
node pruebas/pruebas_50.js
```

La salida completa de los 50 ejercicios se encuentra en el CSV.

## 7. Pasos pendientes (NO realizados)

**Paso 7:** informe definitivo del trabajo con IA, capturas y evidencia de pruebas web de usuarios. Se deja preparada la guía `PROMPT_PARA_IA.md` como material base.

**Paso 8:** publicación en GitHub Pages y prueba en otro dispositivo. El paquete es un sitio estático, pero este ZIP no implica que ya exista una URL pública.


## Solución a pantalla vacía en «50 ejercicios»

La versión corregida informa en pantalla cuando falta algún archivo de datos o de JavaScript.
Para usarla, **borra o cambia de nombre la carpeta de la versión anterior** y extrae de nuevo
el ZIP completo. En VS Code abre la carpeta `robodej`, ejecuta Live Server sobre
`index.html` y entra al menú **50 ejercicios**. Usa `Ctrl+F5` para evitar archivos antiguos en caché.
Abre la consola (F12 > Console) si aparece un aviso técnico.
