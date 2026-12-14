/* ============================================================
 * ROBODEJ · UTILIDADES DE INTERFAZ
 *
 * Funciones pequeñas que usan todas las pantallas:
 * crear elementos, avisos flotantes, estrellas, nubes...
 * ============================================================
 */

window.RD = window.RD || {};

RD.$ = function (selector, raiz = document) {
    return raiz.querySelector(selector);
};

RD.$$ = function (selector, raiz = document) {
    return Array.from(raiz.querySelectorAll(selector));
};

/*
 * Crea un elemento:
 *   RD.crear('button', { class: 'boton', onclick: fn }, ['Texto'])
 *
 * Propiedades especiales:
 *   class   → className
 *   html    → innerHTML (solo con texto nuestro, nunca del jugador)
 *   texto   → textContent
 *   vars    → variables CSS { '--color': '#f00' }
 *   onXxx   → addEventListener('xxx', fn)
 */
RD.crear = function (etiqueta, props = {}, hijos = []) {
    const el = document.createElement(etiqueta);

    for (const [clave, valor] of Object.entries(props)) {
        if (valor === null || valor === undefined || valor === false) {
            continue;
        }

        if (clave === 'class') {
            el.className = valor;
        } else if (clave === 'html') {
            el.innerHTML = valor;
        } else if (clave === 'texto') {
            el.textContent = valor;
        } else if (clave === 'vars') {
            for (const [nombre, v] of Object.entries(valor)) {
                el.style.setProperty(nombre, v);
            }
        } else if (clave.startsWith('on') && typeof valor === 'function') {
            el.addEventListener(clave.slice(2).toLowerCase(), valor);
        } else if (valor === true) {
            el.setAttribute(clave, '');
        } else {
            el.setAttribute(clave, valor);
        }
    }

    RD.agregar(el, hijos);
    return el;
};

/*
 * Agrega hijos (texto, elementos o listas) a un elemento
 */
RD.agregar = function (el, hijos) {
    const lista = Array.isArray(hijos) ? hijos : [hijos];

    for (const hijo of lista) {
        if (hijo === null || hijo === undefined || hijo === false) {
            continue;
        }

        if (Array.isArray(hijo)) {
            RD.agregar(el, hijo);
        } else if (hijo instanceof Node) {
            el.appendChild(hijo);
        } else {
            el.appendChild(document.createTextNode(String(hijo)));
        }
    }

    return el;
};

RD.vaciar = function (el) {
    while (el.firstChild) {
        el.removeChild(el.firstChild);
    }
    return el;
};

RD.escapar = function (texto) {
    return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
};

RD.esperar = function (ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
};

/*
 * Botón con el estilo del juego
 */
RD.boton = function (texto, alClic, clases = '', extra = {}) {
    return RD.crear(
        'button',
        {
            type: 'button',
            class: ('boton ' + clases).trim(),
            onclick: alClic,
            ...extra
        },
        texto
    );
};

/* ============================================================
 * AVISO FLOTANTE (toast)
 * ============================================================
 */
RD.aviso = function (texto, ms = 2400) {
    const viejo = RD.$('.aviso-flotante');

    if (viejo) {
        viejo.remove();
    }

    const el = RD.crear('div', { class: 'aviso-flotante', role: 'status' }, texto);
    document.body.appendChild(el);

    setTimeout(() => {
        el.remove();
    }, ms);
};

/* ============================================================
 * ESTRELLAS
 * ============================================================
 */
RD.estrellas = function (n, total = 3, clase = 'estrellas') {
    const caja = RD.crear('span', { class: clase, 'aria-label': n + ' de ' + total + ' estrellas' });

    for (let i = 0; i < total; i++) {
        const llena = i < n;
        caja.appendChild(RD.crear('span', { class: llena ? 'llena' : 'vacia' }, llena ? '★' : '☆'));
    }

    return caja;
};

/* ============================================================
 * SVG desde texto (dibujos generados por nosotros)
 * ============================================================
 */
RD.svg = function (codigo, clase = '') {
    return RD.crear('div', { class: clase, html: codigo });
};

/* ============================================================
 * NUBES Y COLINA (decoración de las pantallas con cielo)
 * ============================================================
 */
RD.nubeSVG = function (semilla, ancho = 220) {
    const D = RD.Dibujo;
    const gen = D.gen;
    const alto = ancho * 0.45;
    const opt = { seed: semilla, roughness: 1.4, stroke: D.INK, strokeWidth: 2, fill: '#ffffff', fillStyle: 'solid' };
    let g = '';

    g += D.dib(gen.ellipse(ancho * 0.3, alto * 0.62, ancho * 0.42, alto * 0.62, opt));
    g += D.dib(gen.ellipse(ancho * 0.55, alto * 0.45, ancho * 0.48, alto * 0.78, { ...opt, seed: semilla + 1 }));
    g += D.dib(gen.ellipse(ancho * 0.76, alto * 0.64, ancho * 0.36, alto * 0.56, { ...opt, seed: semilla + 2 }));

    // Base plana que tapa las costuras de las elipses
    g +=
        '<rect x="' +
        ancho * 0.18 +
        '" y="' +
        alto * 0.62 +
        '" width="' +
        ancho * 0.66 +
        '" height="' +
        alto * 0.26 +
        '" fill="#fff"/>';
    g += D.dib(
        gen.line(ancho * 0.14, alto * 0.9, ancho * 0.9, alto * 0.9, {
            seed: semilla + 3,
            roughness: 1.2,
            stroke: D.INK,
            strokeWidth: 2
        })
    );

    return D.envolver(g, ancho, alto + 4, 'width="' + ancho + '" height="' + (alto + 4) + '"');
};

RD.colinaSVG = function () {
    const D = RD.Dibujo;
    const gen = D.gen;
    const ancho = 1600;
    const alto = 300;
    let g = '';

    const colina = (puntos, color, semilla) => {
        return D.dib(
            gen.curve(puntos, {
                seed: semilla,
                roughness: 1.1,
                stroke: D.INK,
                strokeWidth: 2.2,
                fill: color,
                fillStyle: 'hachure',
                hachureGap: 9,
                hachureAngle: -20,
                fillWeight: 1.4
            })
        );
    };

    g += colina(
        [
            [0, 170],
            [300, 110],
            [700, 160],
            [1100, 100],
            [1600, 150],
            [1600, 300],
            [0, 300],
            [0, 170]
        ],
        '#a6d97c',
        21
    );
    g += colina(
        [
            [0, 230],
            [400, 190],
            [800, 235],
            [1250, 185],
            [1600, 220],
            [1600, 300],
            [0, 300],
            [0, 230]
        ],
        '#7cbf55',
        22
    );

    return D.envolver(g, ancho, alto, 'class="colina" preserveAspectRatio="none" aria-hidden="true"');
};

/*
 * Pone nubes y colina en una pantalla con fondo de cielo
 */
RD.decorarCielo = function (pantalla, conColina = true, conNubes = true) {
    const posiciones = !conNubes
        ? []
        : [
              { left: '4%', top: '6%', ancho: 200, semilla: 3 },
              { left: '72%', top: '4%', ancho: 240, semilla: 9 },
              { left: '2%', top: '42%', ancho: 140, semilla: 15 }
          ];

    for (const p of posiciones) {
        const nube = RD.svg(RD.nubeSVG(p.semilla, p.ancho), 'nube');
        nube.style.left = p.left;
        nube.style.top = p.top;
        nube.setAttribute('aria-hidden', 'true');
        pantalla.appendChild(nube);
    }

    if (conColina) {
        pantalla.insertAdjacentHTML('beforeend', RD.colinaSVG());
    }
};

/*
 * Barra superior de las pantallas internas
 */
RD.barra = function (titulo, botonesIzquierda = [], botonesDerecha = []) {
    return RD.crear('header', { class: 'barra' }, [
        botonesIzquierda,
        RD.crear('h1', {}, titulo),
        RD.crear('div', { class: 'espacio' }),
        botonesDerecha
    ]);
};

/*
 * Descarga un texto como archivo
 */
RD.descargar = function (nombre, texto, tipo = 'application/json') {
    const blob = new Blob([texto], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = RD.crear('a', { href: url, download: nombre });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/*
 * Pide un archivo al jugador y devuelve su texto
 */
RD.elegirArchivo = function (aceptar = '.json') {
    return new Promise(resolve => {
        const input = RD.crear('input', { type: 'file', accept: aceptar });

        input.addEventListener('change', () => {
            const archivo = input.files[0];

            if (!archivo) {
                resolve(null);
                return;
            }

            const lector = new FileReader();
            lector.onload = () => resolve(String(lector.result));
            lector.onerror = () => resolve(null);
            lector.readAsText(archivo);
        });

        input.click();
    });
};
