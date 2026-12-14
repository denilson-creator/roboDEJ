/* ============================================================
 * ROBODEJ · DIBUJOS ESTILO GARABATO
 *
 * Todo se dibuja con rough.js en vista isométrica 2.5D.
 * Las funciones devuelven texto SVG; sprites.js lo convierte en
 * imágenes que la escena reutiliza.
 *
 * Proyección (una casilla mide 1 x 1, la altura se mide en z):
 *
 *   pantallaX = cx + (x - y) * TW * k
 *   pantallaY = cy + (x + y) * TH * k - z * TZ * k
 * ============================================================
 */

window.RD = window.RD || {};

RD.Dibujo = (function () {
    const gen = rough.generator();

    const TW = 92;
    const TH = 46;
    const TZ = 92;
    const HB = 0.42; // alto de un nivel de bloque

    const INK = '#2b2622';
    const PAPEL = '#fbf7ee';

    const COLORES = {
        r1: { base: '#f2a93b', claro: '#f7c873', oscuro: '#d9822b' },
        r2: { base: '#4aa8b8', claro: '#86cbd6', oscuro: '#2f7f8d' }
    };
    const GRIS = { base: '#8d8a86', claro: '#b9b6b1', oscuro: '#5f5c58' };
    const PASTO = { base: '#7cbf55', claro: '#a6d97c', oscuro: '#5a9a3c', borde: '#3f7a2a' };
    const TIERRA = { base: '#b07a45', claro: '#c99662', oscuro: '#8a5a2f' };

    let semilla = 1;
    const s = () => semilla++;

    /*
     * Semilla fija a partir de un texto: el mismo dibujo sale
     * igual cada vez que se genera.
     */
    function sembrar(texto) {
        let h = 7;
        for (let i = 0; i < texto.length; i++) {
            h = (h * 31 + texto.charCodeAt(i)) % 100000;
        }
        semilla = h + 1;
    }

    function azar(n) {
        const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
    }

    /* ========================================================
     * PRIMITIVAS
     * ========================================================
     */
    function P(o, x, y, z) {
        const k = o.k || 1;
        return [o.cx + (x - y) * TW * k, o.cy + (x + y) * TH * k - z * TZ * k];
    }

    function dib(d) {
        return gen
            .toPaths(d)
            .map(
                p =>
                    '<path d="' +
                    p.d +
                    '" stroke="' +
                    p.stroke +
                    '" stroke-width="' +
                    p.strokeWidth +
                    '" fill="' +
                    (p.fill || 'none') +
                    '" stroke-linecap="round" stroke-linejoin="round"/>'
            )
            .join('');
    }

    function poli(o, pts3, opt = {}) {
        const pts = pts3.map(([x, y, z]) => P(o, x, y, z));
        let fondo = '';

        // Fondo sólido bajo el rayado, para que no se vea lo de atrás
        if (opt.fill && opt.fillStyle && opt.fillStyle !== 'solid') {
            fondo =
                '<polygon points="' +
                pts.map(p => p.join(',')).join(' ') +
                '" fill="' +
                (opt.fondo || PAPEL) +
                '" stroke="none"/>';
        }

        return (
            fondo +
            dib(
                gen.polygon(pts, {
                    seed: s(),
                    roughness: 1.3,
                    bowing: 1.4,
                    stroke: INK,
                    strokeWidth: 1.8,
                    fillWeight: 1.6,
                    hachureGap: 7,
                    ...opt
                })
            )
        );
    }

    function linea(o, a, b, opt = {}) {
        const [x1, y1] = P(o, ...a);
        const [x2, y2] = P(o, ...b);
        return dib(gen.line(x1, y1, x2, y2, { seed: s(), roughness: 1.2, stroke: INK, strokeWidth: 1.8, ...opt }));
    }

    function circ(o, c, diam, opt = {}) {
        const [x, y] = P(o, ...c);
        return dib(
            gen.circle(x, y, diam * (o.k || 1), { seed: s(), roughness: 1.1, stroke: INK, strokeWidth: 1.6, ...opt })
        );
    }

    /*
     * Caja: solo las tres caras visibles (arriba, +x, +y)
     */
    function caja(o, x0, x1, y0, y1, z0, z1, col, extra = {}) {
        return (
            poli(
                o,
                [
                    [x1, y0, z0],
                    [x1, y1, z0],
                    [x1, y1, z1],
                    [x1, y0, z1]
                ],
                { fill: col.base, fillStyle: 'hachure', hachureAngle: 60, ...extra }
            ) +
            poli(
                o,
                [
                    [x0, y1, z0],
                    [x1, y1, z0],
                    [x1, y1, z1],
                    [x0, y1, z1]
                ],
                { fill: col.oscuro, fillStyle: 'cross-hatch', hachureGap: 6, ...extra }
            ) +
            poli(
                o,
                [
                    [x0, y0, z1],
                    [x1, y0, z1],
                    [x1, y1, z1],
                    [x0, y1, z1]
                ],
                { fill: col.claro, fillStyle: 'hachure', hachureAngle: -30, hachureGap: 7, ...extra }
            )
        );
    }

    function enCara(cara, b, u, v) {
        const [x0, x1, y0, y1, z0, z1] = b;
        const z = z0 + v * (z1 - z0);
        if (cara === '+x') {
            return [x1, y0 + u * (y1 - y0), z];
        }
        return [x0 + (1 - u) * (x1 - x0), y1, z];
    }

    function circuloCara(o, cara, b, u, v, r, opt = {}) {
        const pts = [];
        const asp = ((b[5] - b[4]) * TZ) / (TW * 0.5);
        for (let i = 0; i < 18; i++) {
            const t = (i / 18) * Math.PI * 2;
            pts.push(enCara(cara, b, u + r * Math.cos(t), v + (r / asp) * Math.sin(t)));
        }
        return poli(o, pts, { strokeWidth: 1.6, roughness: 0.9, ...opt });
    }

    function trazoCara(o, cara, b, pares, opt = {}) {
        return pares.map(([a, c]) => linea(o, enCara(cara, b, ...a), enCara(cara, b, ...c), opt)).join('');
    }

    /* ========================================================
     * ROBOT
     *
     * color: 'r1' | 'r2'
     * dir:   'N' | 'E' | 'S' | 'O'
     * est:   normal | sensor | bateria | choque | detenido
     * opts:  paso (abertura de piernas), dz (rebote), aire,
     *        brazos: 'arriba'
     * ========================================================
     */
    function robot(o, color, dir, est = 'normal', opts = {}) {
        const col = COLORES[color] || COLORES.r1;
        let out = '';
        const dz = opts.dz !== undefined ? opts.dz : 0;
        const frente = { E: '+x', S: '+y' }[dir];
        const espalda = { O: '+x', N: '+y' }[dir];
        const ejeLados = dir === 'E' || dir === 'O' ? 'y' : 'x';
        const [fx, fy] = { E: [1, 0], S: [0, 1], O: [-1, 0], N: [0, -1] }[dir];

        const cuerpo = [0.33, 0.67, 0.33, 0.67, 0.27 + dz, 0.52 + dz];
        const cabeza = [0.25, 0.75, 0.25, 0.75, 0.57 + dz, 0.98 + dz];

        // Sombra suave
        const sombra = [];
        for (let i = 0; i < 16; i++) {
            const t = (i / 16) * Math.PI * 2;
            sombra.push([0.5 + 0.26 * Math.cos(t), 0.5 + 0.26 * Math.sin(t), 0.005]);
        }
        out += poli(o, sombra, {
            fill: '#d8d0c0',
            fillStyle: 'hachure',
            hachureGap: 5,
            stroke: 'none',
            strokeWidth: 0
        });

        // Piernas de palito con pie redondo
        const pierna = (lado, paso) => {
            const off = lado === 'lejos' ? -0.1 : 0.1;
            const cadera = ejeLados === 'y' ? [0.5, 0.5 + off, 0.27 + dz] : [0.5 + off, 0.5, 0.27 + dz];
            const alza = paso > 0 ? 0.06 : 0;
            const zPie = 0.04 + alza + (opts.aire ? dz : 0);
            const pie = [cadera[0] + fx * (0.06 + paso), cadera[1] + fy * (0.06 + paso), zPie];
            let g = linea(o, cadera, [cadera[0] + fx * paso * 0.5, cadera[1] + fy * paso * 0.5, zPie], {
                strokeWidth: 3
            });
            const pts = [];
            for (let i = 0; i < 16; i++) {
                const t = (i / 16) * Math.PI * 2;
                const l = 0.11 * Math.cos(t);
                const w = 0.065 * Math.sin(t);
                pts.push([pie[0] + fx * l - fy * w, pie[1] + fy * l + fx * w, pie[2]]);
            }
            g += poli(o, pts, { fill: col.claro, fillStyle: 'solid', strokeWidth: 1.8, roughness: 0.9 });
            return g;
        };
        const paso = opts.paso || 0;
        out += pierna('lejos', paso) + pierna('cerca', -paso);

        // Brazos
        const brazo = lado => {
            const a = lado === 'lejos' ? 0.33 : 0.67;
            const b = lado === 'lejos' ? 0.16 : 0.84;
            const hombro = ejeLados === 'y' ? [0.5, a, 0.48 + dz] : [a, 0.5, 0.48 + dz];
            const zm = opts.brazos === 'arriba' ? 1.02 + dz : 0.36 + dz;
            const bb = opts.brazos === 'arriba' ? (lado === 'lejos' ? 0.0 : 1.0) : b;
            const mano = ejeLados === 'y' ? [0.5, bb, zm] : [bb, 0.5, zm];
            return (
                linea(o, hombro, mano, { strokeWidth: 3 }) + circ(o, mano, 14, { fill: col.claro, fillStyle: 'solid' })
            );
        };
        out += brazo('lejos');

        // Cuerpo
        out += caja(o, ...cuerpo, col);
        if (frente) {
            out += circuloCara(o, frente, cuerpo, 0.5, 0.55, 0.15, {
                fill: est === 'bateria' ? '#e05a47' : '#fff6d6',
                fillStyle: 'solid'
            });
        }
        if (espalda) {
            out += poli(
                o,
                [
                    enCara(espalda, cuerpo, 0.25, 0.25),
                    enCara(espalda, cuerpo, 0.75, 0.25),
                    enCara(espalda, cuerpo, 0.75, 0.8),
                    enCara(espalda, cuerpo, 0.25, 0.8)
                ],
                { fill: '#fff6d6', fillStyle: 'solid', strokeWidth: 1.5 }
            );
            out += trazoCara(
                o,
                espalda,
                cuerpo,
                [
                    [
                        [0.38, 0.52],
                        [0.62, 0.52]
                    ],
                    [
                        [0.5, 0.4],
                        [0.5, 0.64]
                    ]
                ],
                { strokeWidth: 1.4 }
            );
        }

        // Cuello y cabeza
        out += caja(o, 0.44, 0.56, 0.44, 0.56, 0.52 + dz, 0.57 + dz, GRIS);
        out += caja(o, ...cabeza, col);

        if (frente) {
            out += poli(
                o,
                [
                    enCara(frente, cabeza, 0.14, 0.2),
                    enCara(frente, cabeza, 0.86, 0.2),
                    enCara(frente, cabeza, 0.86, 0.84),
                    enCara(frente, cabeza, 0.14, 0.84)
                ],
                { fill: '#2f2b28', fillStyle: 'solid', strokeWidth: 1.6, roughness: 1.0 }
            );
            const ojo = '#fdf3c4';

            if (est === 'choque') {
                out += trazoCara(
                    o,
                    frente,
                    cabeza,
                    [
                        [
                            [0.26, 0.42],
                            [0.4, 0.66]
                        ],
                        [
                            [0.4, 0.42],
                            [0.26, 0.66]
                        ],
                        [
                            [0.6, 0.42],
                            [0.74, 0.66]
                        ],
                        [
                            [0.74, 0.42],
                            [0.6, 0.66]
                        ]
                    ],
                    { stroke: ojo, strokeWidth: 2.2 }
                );
            } else if (est === 'bateria' || est === 'detenido') {
                out += trazoCara(
                    o,
                    frente,
                    cabeza,
                    [
                        [
                            [0.25, 0.52],
                            [0.41, 0.52]
                        ],
                        [
                            [0.59, 0.52],
                            [0.75, 0.52]
                        ]
                    ],
                    { stroke: ojo, strokeWidth: 2.4 }
                );
            } else {
                const r = est === 'sensor' ? 0.12 : 0.1;
                out += circuloCara(o, frente, cabeza, 0.33, 0.55, r, { fill: ojo, fillStyle: 'solid', stroke: ojo });
                out += circuloCara(o, frente, cabeza, 0.67, 0.55, r, { fill: ojo, fillStyle: 'solid', stroke: ojo });
            }

            if (est === 'normal' || est === 'sensor') {
                out += trazoCara(
                    o,
                    frente,
                    cabeza,
                    [
                        [
                            [0.4, 0.34],
                            [0.5, 0.3]
                        ],
                        [
                            [0.5, 0.3],
                            [0.6, 0.34]
                        ]
                    ],
                    { stroke: ojo, strokeWidth: 1.6 }
                );
            } else if (est === 'choque') {
                out += trazoCara(
                    o,
                    frente,
                    cabeza,
                    [
                        [
                            [0.38, 0.3],
                            [0.62, 0.3]
                        ]
                    ],
                    { stroke: ojo, strokeWidth: 1.6 }
                );
            }
        } else {
            out += trazoCara(
                o,
                espalda,
                cabeza,
                [
                    [
                        [0.25, 0.35],
                        [0.75, 0.35]
                    ],
                    [
                        [0.25, 0.5],
                        [0.75, 0.5]
                    ],
                    [
                        [0.25, 0.65],
                        [0.75, 0.65]
                    ]
                ],
                { strokeWidth: 1.4 }
            );
        }

        // Antena
        out += linea(o, [0.5, 0.5, 0.98 + dz], [0.5, 0.5, 1.22 + dz], { strokeWidth: 2 });
        const colorAntena = est === 'bateria' ? '#e05a47' : est === 'sensor' ? '#ffe066' : col.claro;
        out += circ(o, [0.5, 0.5, 1.22 + dz], 17, { fill: colorAntena, fillStyle: 'solid' });

        out += brazo('cerca');
        return out;
    }

    /* ========================================================
     * BLOQUE DE PASTO CON TIERRA
     *
     * La cara de arriba queda en z = 0; el bloque baja niveles*HB.
     * ========================================================
     */
    function bloque(o, niveles = 1, clave = 0, opc = {}) {
        const z0 = -niveles * HB;
        const z1 = 0;
        const op = { roughness: 1.3, bowing: 1.3, stroke: INK, strokeWidth: 1.8, fillWeight: 1.5 };
        let g = '';

        g += poli(
            o,
            [
                [1, 0, z0],
                [1, 1, z0],
                [1, 1, z1],
                [1, 0, z1]
            ],
            { ...op, fill: TIERRA.base, fillStyle: 'hachure', hachureAngle: 70, hachureGap: 6 }
        );
        g += poli(
            o,
            [
                [0, 1, z0],
                [1, 1, z0],
                [1, 1, z1],
                [0, 1, z1]
            ],
            { ...op, fill: TIERRA.oscuro, fillStyle: 'cross-hatch', hachureGap: 7 }
        );

        for (let k = 1; k < niveles; k++) {
            const z = -k * HB;
            g += linea(o, [1, 0, z], [1, 1, z], { strokeWidth: 1.3, roughness: 1.5 });
            g += linea(o, [0, 1, z], [1, 1, z], { strokeWidth: 1.3, roughness: 1.5 });
        }

        // Piedritas
        for (let k = 0; k < 2 * niveles; k++) {
            const u = 0.15 + azar(clave * 13 + k) * 0.7;
            const v = z0 + 0.06 + azar(clave * 7 + k * 3) * (niveles * HB - 0.2);
            const punto = k % 2 ? [1, u, v] : [u, 1, v];
            g += circ(o, punto, 5 + azar(k + clave) * 4, {
                strokeWidth: 1.2,
                fill: TIERRA.claro,
                fillStyle: 'solid',
                roughness: 0.8
            });
        }

        // Franja de pasto que cuelga por los lados
        const caraX = (t, dz) => [1, t, dz];
        const caraY = (t, dz) => [1 - t, 1, dz];
        const franja = (cara, desfase) => {
            const pts = [];
            const n = 9;
            for (let i = 0; i <= n; i++) {
                pts.push(cara(i / n, 0));
            }
            for (let i = n; i >= 0; i--) {
                const h = (i % 2 ? 0.16 : 0.07) + azar(clave * 31 + i + desfase) * 0.05;
                pts.push(cara(i / n, -h));
            }
            return poli(o, pts, {
                ...op,
                strokeWidth: 1.5,
                fill: PASTO.oscuro,
                fillStyle: 'hachure',
                hachureAngle: 80,
                hachureGap: 4
            });
        };
        g += franja(caraX, 0) + franja(caraY, 50);

        // Pasto de arriba
        g += poli(
            o,
            [
                [0, 0, 0],
                [1, 0, 0],
                [1, 1, 0],
                [0, 1, 0]
            ],
            { ...op, fill: PASTO.base, fillStyle: 'hachure', hachureAngle: -35, hachureGap: 5 }
        );

        if (!opc.sinMatas) {
            for (let k = 0; k < 4; k++) {
                const x = 0.15 + azar(clave * 5 + k * 11) * 0.7;
                const y = 0.15 + azar(clave * 9 + k * 17) * 0.7;
                const [cx, cy] = P(o, x, y, 0);
                g +=
                    '<path d="M' +
                    (cx - 5) +
                    ' ' +
                    cy +
                    ' l2 -8 M' +
                    cx +
                    ' ' +
                    cy +
                    ' l0 -10 M' +
                    (cx + 5) +
                    ' ' +
                    cy +
                    ' l-2 -8" stroke="' +
                    PASTO.borde +
                    '" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
            }
        }

        if (opc.flores) {
            for (let k = 0; k < 3; k++) {
                const x = 0.2 + azar(clave * 3 + k * 23) * 0.6;
                const y = 0.2 + azar(clave * 19 + k * 29) * 0.6;
                const [cx, cy] = P(o, x, y, 0);
                const colFlor = ['#f6d743', '#f28fb0', '#ffffff'][k % 3];
                for (let p = 0; p < 5; p++) {
                    const a = (p / 5) * Math.PI * 2;
                    g += dib(
                        gen.circle(cx + Math.cos(a) * 4, cy - 6 + Math.sin(a) * 2.5, 5, {
                            seed: s(),
                            roughness: 0.5,
                            stroke: INK,
                            strokeWidth: 0.9,
                            fill: colFlor,
                            fillStyle: 'solid'
                        })
                    );
                }
                g += dib(
                    gen.circle(cx, cy - 6, 3.5, {
                        seed: s(),
                        roughness: 0.3,
                        stroke: INK,
                        strokeWidth: 0.8,
                        fill: '#e98a2b',
                        fillStyle: 'solid'
                    })
                );
            }
        }

        return g;
    }

    /* ========================================================
     * OBJETOS SOBRE EL PASTO
     * ========================================================
     */

    /*
     * Placa objetivo. meta: 'encendido' | 'apagado'
     * El anillo exterior dice cómo debe quedar: verde = encendida,
     * gris con línea = apagada.
     */
    function objetivo(o, encendido, meta = 'encendido') {
        let g = '';
        const anillo = [];
        for (let i = 0; i < 22; i++) {
            const t = (i / 22) * Math.PI * 2;
            anillo.push([0.5 + 0.4 * Math.cos(t), 0.5 + 0.4 * Math.sin(t), 0.01]);
        }
        g += poli(o, anillo, {
            roughness: 1.2,
            stroke: meta === 'encendido' ? PASTO.borde : '#6d655c',
            strokeWidth: 2.2,
            strokeLineDash: meta === 'encendido' ? undefined : [6, 6]
        });

        const pts = [];
        for (let i = 0; i < 20; i++) {
            const t = (i / 20) * Math.PI * 2;
            pts.push([0.5 + 0.3 * Math.cos(t), 0.5 + 0.3 * Math.sin(t), 0.02]);
        }
        g += poli(o, pts, {
            roughness: 1,
            stroke: INK,
            strokeWidth: 2,
            fill: encendido ? '#ffe066' : '#cfcac2',
            fillStyle: encendido ? 'solid' : 'hachure',
            hachureGap: 5
        });

        const pts2 = [];
        for (let i = 0; i < 16; i++) {
            const t = (i / 16) * Math.PI * 2;
            pts2.push([0.5 + 0.16 * Math.cos(t), 0.5 + 0.16 * Math.sin(t), 0.03]);
        }
        g += poli(o, pts2, {
            roughness: 0.9,
            stroke: INK,
            strokeWidth: 1.6,
            fill: encendido ? '#fff6c2' : '#b3ada4',
            fillStyle: 'solid'
        });

        if (encendido) {
            const [cx, cy] = P(o, 0.5, 0.5, 0.03);
            const k = o.k || 1;
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                const r1 = 46 * k;
                const r2 = 62 * k;
                g += dib(
                    gen.line(
                        cx + Math.cos(a) * r1,
                        cy + Math.sin(a) * r1 * 0.5 - 10 * k,
                        cx + Math.cos(a) * r2,
                        cy + Math.sin(a) * r2 * 0.5 - 16 * k,
                        { seed: s(), roughness: 1.2, stroke: '#e0b422', strokeWidth: 2.4 }
                    )
                );
            }
        }
        return g;
    }

    function roca(o) {
        const [cx, cy] = P(o, 0.5, 0.5, 0);
        const k = o.k || 1;
        const sil = [
            [-58, 4],
            [-50, -30],
            [-22, -62],
            [14, -70],
            [46, -50],
            [60, -14],
            [48, 14],
            [4, 24],
            [-34, 18]
        ].map(([x, y]) => [cx + x * k, cy + y * k]);
        let g = '<polygon points="' + sil.map(p => p.join(',')).join(' ') + '" fill="' + PAPEL + '"/>';
        g += dib(
            gen.polygon(sil, {
                seed: s(),
                roughness: 1.5,
                stroke: INK,
                strokeWidth: 2.2,
                fill: '#9b968e',
                fillStyle: 'hachure',
                hachureGap: 5 * k,
                hachureAngle: 40
            })
        );
        const luz = [
            [-22, -58],
            [12, -66],
            [38, -48],
            [6, -36],
            [-26, -40]
        ].map(([x, y]) => [cx + x * k, cy + y * k]);
        g += dib(
            gen.polygon(luz, {
                seed: s(),
                roughness: 1.2,
                stroke: INK,
                strokeWidth: 1.4,
                fill: '#c9c4bb',
                fillStyle: 'solid'
            })
        );
        g += dib(
            gen.linearPath(
                [
                    [cx - 10 * k, cy - 20 * k],
                    [cx - 2 * k, cy - 6 * k],
                    [cx - 12 * k, cy + 8 * k]
                ],
                { seed: s(), roughness: 1, stroke: INK, strokeWidth: 1.4 }
            )
        );
        g += dib(
            gen.linearPath(
                [
                    [cx + 30 * k, cy - 26 * k],
                    [cx + 38 * k, cy - 12 * k]
                ],
                { seed: s(), roughness: 1, stroke: INK, strokeWidth: 1.4 }
            )
        );
        return g;
    }

    function cargador(o) {
        let g = caja(o, 0.38, 0.62, 0.38, 0.62, 0, 0.08, GRIS, { hachureGap: 8 });
        g += caja(
            o,
            0.44,
            0.56,
            0.44,
            0.56,
            0.08,
            0.7,
            { base: '#6dbb5a', claro: '#9fd98c', oscuro: '#4a8f3b' },
            { hachureGap: 6 }
        );
        const [cx, cy] = P(o, 0.5, 0.5, 0.95);
        const k = o.k || 1;
        const rayo = [
            [-2, -22],
            [14, -22],
            [4, -4],
            [16, -4],
            [-8, 22],
            [-2, 4],
            [-14, 4]
        ].map(([x, y]) => [cx + x * k, cy + y * k]);
        g += dib(
            gen.polygon(rayo, {
                seed: s(),
                roughness: 0.9,
                stroke: INK,
                strokeWidth: 1.8,
                fill: '#ffe066',
                fillStyle: 'solid'
            })
        );
        return g;
    }

    /* ========================================================
     * SVG COMPLETO (para tarjetas y guías)
     * ========================================================
     */
    function envolver(contenido, ancho, alto, extra = '') {
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
            ancho +
            ' ' +
            alto +
            '" ' +
            extra +
            '>' +
            contenido +
            '</svg>'
        );
    }

    /*
     * Mapa en miniatura (para la guía del nivel y el selector)
     */
    function miniMapa(mapa, ancho, alto, opciones = {}) {
        const celdas = [];
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        mapa.alturas.forEach((filaAlt, y) =>
            filaAlt.forEach((h, x) => {
                if (!h) {
                    return;
                }
                celdas.push({ x, y, h });
                const top = (h - 1) * HB;
                const xs = [(x - y - 1) * TW, (x - y + 1) * TW];
                const ys = [(x + y) * TH - top * TZ - 1.4 * TZ, (x + y + 2) * TH + HB * TZ];
                minX = Math.min(minX, xs[0]);
                maxX = Math.max(maxX, xs[1]);
                minY = Math.min(minY, ys[0]);
                maxY = Math.max(maxY, ys[1]);
            })
        );

        const k = Math.min(ancho / (maxX - minX + 20), alto / (maxY - minY + 20));
        const cx = ancho / 2 - ((minX + maxX) / 2) * k;
        const cy = alto / 2 - ((minY + maxY) / 2) * k;

        celdas.sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);
        let g = '';

        for (const c of celdas) {
            const o = {
                cx: cx + (c.x - c.y) * TW * k,
                cy: cy + (c.x + c.y) * TH * k - (c.h - 1) * HB * TZ * k,
                k: k
            };

            g += bloque(o, c.h, c.x * 7 + c.y * 3, { sinMatas: k < 0.5 });

            for (const obj of mapa.objetos || []) {
                if (obj.x !== c.x || obj.y !== c.y) {
                    continue;
                }

                if (obj.tipo === 'objetivo') {
                    const encendido = (obj.inicial || 'apagado') === 'encendido';
                    g += objetivo(o, encendido, obj.final || 'encendido');
                }

                if (obj.tipo === 'roca') {
                    g += roca(o);
                }

                if (obj.tipo === 'cargador') {
                    g += cargador(o);
                }
            }
            for (const r of mapa.robots || []) {
                if (r.x === c.x && r.y === c.y && !opciones.sinRobots) {
                    g += robot(o, r.nombre, r.mira || 'E');
                }
            }

            /*
             * Fantasmas: el robot "después" de la instrucción,
             * dibujado transparente (se usa en la guía)
             */
            for (const r of opciones.fantasmas || []) {
                if (r.x === c.x && r.y === c.y) {
                    const oz = { ...o, cy: o.cy - (r.dz || 0) * TZ * k };
                    g += '<g opacity="0.38">' + robot(oz, r.nombre, r.mira || 'E', r.pose || 'normal') + '</g>';
                }
            }
        }

        return envolver(g, ancho, alto, 'width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
    }

    return {
        TW,
        TH,
        TZ,
        HB,
        INK,
        PAPEL,
        COLORES,
        PASTO,
        TIERRA,
        gen,
        sembrar,
        P,
        dib,
        poli,
        linea,
        circ,
        caja,
        robot,
        bloque,
        objetivo,
        roca,
        cargador,
        envolver,
        miniMapa
    };
})();
