# RoboDEJ

*programa al robot · aprende a programar*

Juego web estilo Lightbot en 2.5D (isométrico) con dibujos tipo garabato.
El jugador escribe programas en el lenguaje **RoboDEJ** para mover uno o dos
robots, encender placas y resolver 16 niveles. Cada error enseña un concepto
de programación y cada nivel ganado desbloquea una ficha en la Biblioteca.

Creado por **Junior Emerson Rojas Apaza (JU.EM)** — Escuela Profesional de
Ingeniería de Sistemas, Universidad Nacional del Altiplano, Puno.

---

## Cómo abrirlo

No necesita instalar nada ni servidor:

1. Descomprime la carpeta.
2. Haz doble clic en `index.html` (Firefox o Chromium/Chrome).

Si prefieres servirlo (por ejemplo para probar en el celular de la misma red):

```bash
cd robodej
python -m http.server 8000
# abre http://localhost:8000
```

El progreso se guarda en el navegador (localStorage). Desde el menú se puede
**Exportar progreso** a un `.json` e importarlo en otra computadora.

---

## Qué trae la etapa 1

| Parte | Contenido |
|---|---|
| Niveles | 16 niveles en 5 mundos: Primeros pasos, Repetir, Decidir, Funciones, Dos robots |
| Lenguaje | ROBOT, INICIO, FIN, AVANZA, RETROCEDE, GIRA, SALTA, ENCIENDE, APAGA, DETENTE, ACTIVA_SENSOR, SENSOR_FRENTE, BATERIA, DISTANCIA, REPITE, SI/SINO, MIENTRAS, FUNCION, EJECUTA, PARA, SIGUE, AVISA, ESPERA AVISO, comentarios `#` |
| Compilador | Tokenizador → autómata con pila (tabla de transiciones) → AST → análisis semántico |
| Intérprete | Un hilo por robot, turnos simultáneos, choques, batería, semáforos, seguidor (SIGUE), detección de bloqueo mutuo y de bucles infinitos |
| Errores que enseñan | Qué pasó, fragmento del código, 2 pistas de a poco, solución opcional y el concepto detrás |
| Biblioteca | 21 conceptos con ejemplo en RoboDEJ, Python y C++, buena práctica y error común |
| Guía | Una carta por instrucción con mini mapa "antes / después" |
| Depuración | Paso a paso, puntos de parada (clic en el número de línea), bitácora y velocidad |
| Traductor | Muestra el programa del jugador en Python y en C++ |
| Modo libre | Caja de arena con los dos robots, y "Por dentro del compilador" (se abre con el código secreto que se gana al terminar el nivel 16) |
| Estrellas | ★ completar · ★ menos de 3 intentos fallidos · ★ usar las líneas del reto o menos |

---

## Estructura

```
robodej/
├── index.html              una sola página con todas las pantallas
├── css/estilos.css         estilo garabato (papel, tinta, bordes a mano)
├── fuentes/                Caveat, Patrick Hand, Cutive Mono (OFL)
├── lib/rough.js            rough.js (MIT) para dibujar a mano
├── js/
│   ├── config.js           nombre, créditos, código secreto (como huella)
│   ├── compilador/
│   │   ├── tokens.js       tabla léxica y códigos de token
│   │   ├── tokenizador.js  getToken()
│   │   ├── automata.js     autómata con pila + constructor del AST
│   │   ├── semantico.js    robots declarados, funciones, enteros...
│   │   ├── errores.js      catálogo de errores que enseñan
│   │   ├── compilador.js   une las etapas
│   │   └── traductor.js    AST → Python y C++
│   ├── motor/
│   │   ├── mundo.js        mapa, alturas, objetos, sensor, batería
│   │   └── interprete.js   ejecución por turnos con generadores
│   ├── datos/
│   │   ├── niveles.js      los 16 niveles y la caja de arena
│   │   ├── conceptos.js    las 21 fichas de la Biblioteca
│   │   └── guia.js         cartas de la guía de instrucciones
│   ├── grafico/
│   │   ├── dibujo.js       robot, bloques, placas, rocas (SVG con rough.js)
│   │   ├── sprites.js      convierte los SVG en imágenes y las guarda
│   │   └── escena.js       canvas isométrico y animaciones
│   ├── ui/                 editor, paleta, ventanas, juego, pantallas...
│   └── app.js              navegación (#menu, #nivel-5, #biblioteca...)
└── pruebas/                pruebas con Node (sin navegador)
```

Todos los archivos son scripts clásicos que cuelgan de un único objeto global
`RD`, por eso funciona con doble clic (sin módulos ni servidor).

---

## Pruebas

Con Node.js 18 o más nuevo:

```bash
cd robodej
node pruebas/pruebas_motor.js   # los 16 niveles se ganan con su solución, errores, paradas...
node pruebas/pruebas_datos.js   # conceptos, guía y traductor
```

En EndeavourOS: `sudo pacman -S nodejs` si todavía no está instalado.

---

## Cómo agregar o cambiar un nivel

Cada nivel es un objeto en `js/datos/niveles.js`:

```js
{
    numero: 17, mundo: 5,
    nombre: 'Mi nivel',
    mision: 'Texto corto de la misión.',
    mapa: {
        alturas: [
            [1, 1, 2],
            [0, 1, 2]
        ],
        objetos: [objetivo(2, 1)],
        robots: [robot('r1', 0, 0, 'E')]
    },
    bateria: { inicial: 10, AVANZA: 1, SALTA: 1, ENCIENDE: 0 },
    codigoInicial: UN_ROBOT,
    solucion: lineas(
        'ROBOT r1',
        'INICIO',
        '  ...',
        'FIN'
    ),
    optimo: 4,
    desbloquea: ['secuencia'],
    aprendiste: 'Qué idea de programación practica este nivel.',
    guia: { mision: '...', idea: '...', codigo: '...', pista: '...' }
}
```

- `alturas`: 0 = vacío, 1 = suelo, 2 o más = escalones.
- `variantes: [mapa1, mapa2, ...]` en lugar de `mapa` crea un **mapa sorpresa**.
- `optimo` debe ser igual a las líneas de la `solucion` (las pruebas lo revisan).

Después de cambiar niveles, corre `node pruebas/pruebas_motor.js`.

---

## Próximas etapas

1. **Editor de mapas** — diseñar niveles y compartirlos como archivo.
2. **Carrera de robots** — dos programas en el mismo mapa.
3. **Por dentro del compilador** completo — el autómata animado paso a paso.

---

## Licencias de terceros

- rough.js — MIT (ver `lib/rough-LICENCIA.txt`)
- Caveat, Patrick Hand y Cutive Mono — SIL Open Font License

---

## Extensión académica · Etapa 2 (pasos 1–6)

El menú incluye **Compilador** (abierto sin contraseña ni niveles desbloqueados) y **50 ejercicios**.
El compilador muestra léxico, sintáctico con pila, **tabla de símbolos semántica** y resultado.
El laboratorio tiene filtros por categoría, editor modificable, restauración, sugerencia de cambio y comparación automática con el resultado esperado del caso original.

La distribución de 50 pruebas contrastadas con el motor es: 10 válidas, 10 léxicas, 15 sintácticas/de pila y 15 semánticas.

```bash
node pruebas/pruebas_motor.js
node pruebas/pruebas_datos.js
node pruebas/pruebas_50.js
```

Lee `documentacion/GUIA_DE_LA_VERSION_ACADEMICA.md` para saber qué hace cada etapa y `documentacion/CATALOGO_ERRORES_ACTUAL.md` para los errores reales del JavaScript. `documentacion/RESULTADOS_50_EJERCICIOS.csv` recoge los resultados contrastados con el compilador. `documentacion/PROMPT_PARA_IA.md` contiene las instrucciones base para explicar el proyecto a una IA y preparar el informe posterior. **No se ha conectado una IA en vivo ni se ha publicado en GitHub Pages**; eso se abordará después.
