# RoboDEJ — contexto para Claude Code

Juego web educativo (estilo Lightbot, isométrico 2.5D, dibujos tipo garabato)
para aprender a programar con el lenguaje RoboDEJ. Autor: Junior Emerson Rojas
Apaza (JU.EM), Ingeniería de Sistemas, UNA Puno.

## Reglas del proyecto

- Explicaciones, comentarios y textos del juego en **español**.
- Código claro: **una instrucción por línea**, llaves siempre (también en `if`
  de una línea), nada minificado ni "corrido".
- No reescribir los comentarios que Junior haya escrito a mano.
- Sin módulos ES ni `fetch`: todos los archivos son `<script>` clásicos que
  cuelgan de `window.RD`. El juego debe seguir abriéndose con doble clic en
  `index.html`.
- El orden de los `<script>` en `index.html` importa (config → compilador →
  motor → datos → gráficos → interfaz → app).
- Formato: Prettier con `printWidth 120`, `tabWidth 4`, comillas simples, sin
  coma final. No formatear `js/datos/*.js` ni `js/compilador/tokens.js`
  (los mapas de alturas y la tabla de tokens están alineados a mano).
- Entorno de Junior: EndeavourOS (Arch, pacman), Hyprland, VS Code.

## Arquitectura

```
código → Tokenizador.getToken() → AnalizadorSintactico (tabla de transiciones
+ pila) → ConstructorAST → AnalizadorSemantico → Interprete (generadores,
un hilo por robot) → Escena (canvas isométrico) / UI
```

- `js/compilador/automata.js`: estados 0–23, estado 5 = inicio de sentencia,
  22 = final. La pila guarda PROGRAMA, REPITE, SI, MIENTRAS, FUNCION.
- `js/compilador/errores.js`: cada código de error → { titulo, que,
  pistas[2], solucion, concepto }. Todo error nuevo necesita su entrada.
- `js/motor/interprete.js`: `paso()` devuelve { estado: sigue | parada |
  victoria | terminado | error, acciones, lineas, log }.
  - Las instrucciones sin PARA las ejecutan todos los robots.
  - SIGUE copia al líder hasta que el hilo del líder termina (DETENTE o fin).
  - AVISA / ESPERA AVISO = semáforos; todos esperando = bloqueo mutuo.
- `js/ui/juego.js`: estados editando | corriendo | pausado | fin.
- `js/app.js`: rutas por hash (#menu, #niveles, #nivel-N, #arena, #guia,
  #biblioteca-id, #libre, #compilador, #creditos). El parámetro va después
  del primer guion (se usa guion y no "/" para que funcione también como
  página publicada en claude.ai).
- Guardado: `localStorage['robodej.v1']`, con try/catch (funciona sin él).

## Pruebas (siempre después de cambiar niveles, compilador o motor)

```bash
node pruebas/pruebas_motor.js
node pruebas/pruebas_datos.js
```

Cada nivel debe ganarse con su `solucion` en todas sus variantes y su
`optimo` debe ser igual a las líneas de la solución.

## Pendiente (próximas etapas)

1. Editor de mapas (exportar/importar niveles .json).
2. Carrera de robots.
3. "Por dentro del compilador" completo: autómata animado paso a paso
   (hoy muestra tablas de tokens y de transiciones).
