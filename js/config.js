/* ============================================================
 * ROBODEJ · CONFIGURACIÓN
 *
 * Aquí se cambian los créditos y otros datos generales.
 * ============================================================
 */

window.RD = window.RD || {};

RD.CONFIG = {
    nombre: 'RoboDEJ',
    lema: 'programa al robot · aprende a programar',
    version: '1.0 · etapa 1',

    creditos: {
        autor: 'Junior Emerson Rojas Apaza (JU.EM)',
        lugar: 'Escuela Profesional de Ingeniería de Sistemas · Universidad Nacional del Altiplano, Puno',
        herramientas: [
            'rough.js (licencia MIT) para el estilo garabato',
            'Fuentes Caveat, Patrick Hand y Cutive Mono (SIL Open Font License)'
        ]
    },

    /*
     * Huella del código secreto del modo "Por dentro del compilador".
     * No se guarda el código en texto: solo su huella.
     */
    huellaSecreta: 755508386,

    /*
     * El código se muestra al terminar el juego. Va guardado como
     * números (desplazados) para que no se lea a simple vista.
     */
    premio: [87, 80, 83, 72, 52, 83, 80, 77, 86]
};

RD.codigoPremio = function () {
    return RD.CONFIG.premio.map(n => String.fromCharCode(n - 7)).join('');
};

/*
 * Huella simple de un texto (djb2). No es criptografía real:
 * solo evita que el código aparezca escrito en los archivos.
 */
RD.huella = function (texto) {
    let h = 5381;
    const t = texto.trim().toUpperCase();
    for (let i = 0; i < t.length; i++) {
        h = ((h << 5) + h + t.charCodeAt(i)) >>> 0;
    }
    return h;
};

/*
 * Ayudas para escribir código de ejemplo línea por línea:
 *
 *   RD.lineas('ROBOT r1', 'INICIO', 'FIN')  →  "ROBOT r1\nINICIO\nFIN\n"
 *   RD.texto('AVANZA 1', 'ENCIENDE')        →  "AVANZA 1\nENCIENDE"
 */
RD.lineas = function (...lineas) {
    return lineas.join('\n') + '\n';
};

RD.texto = function (...lineas) {
    return lineas.join('\n');
};
