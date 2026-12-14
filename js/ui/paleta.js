/* ============================================================
 * ROBODEJ · PALETA DE BLOQUES
 *
 * Botones que escriben una instrucción en el editor. Ayudan al
 * principio; desde el mundo 3 la paleta empieza cerrada para
 * que el jugador escriba por su cuenta.
 *
 * "|" indica dónde queda el cursor después de insertar.
 * ============================================================
 */

window.RD = window.RD || {};

RD.GRUPOS_PALETA = [
    {
        nombre: 'Moverse',
        color: '#fbd9a6',
        bloques: [
            { texto: 'AVANZA 1', plantilla: 'AVANZA 1|' },
            { texto: 'RETROCEDE 1', plantilla: 'RETROCEDE 1|' },
            { texto: 'GIRA DERECHA', plantilla: 'GIRA DERECHA|' },
            { texto: 'GIRA IZQUIERDA', plantilla: 'GIRA IZQUIERDA|' },
            { texto: 'SALTA', plantilla: 'SALTA|' }
        ]
    },
    {
        nombre: 'Acciones',
        color: '#fff2a8',
        bloques: [
            { texto: 'ENCIENDE', plantilla: 'ENCIENDE|' },
            { texto: 'APAGA', plantilla: 'APAGA|' },
            { texto: 'DETENTE', plantilla: 'DETENTE|' },
            { texto: 'ACTIVA_SENSOR', plantilla: 'ACTIVA_SENSOR FRENTE|' }
        ]
    },
    {
        nombre: 'Bloques',
        color: '#bfe3ea',
        bloques: [
            { texto: 'REPITE', plantilla: 'REPITE 2\n  |\nFIN_REPITE' },
            { texto: 'SI', plantilla: 'SI SENSOR_FRENTE OBSTACULO\n  |\nFIN_SI' },
            { texto: 'SI · SINO', plantilla: 'SI SENSOR_FRENTE OBSTACULO\n  |\nSINO\n  \nFIN_SI' },
            { texto: 'MIENTRAS', plantilla: 'MIENTRAS SENSOR_FRENTE DESPEJADO\n  |\nFIN_MIENTRAS' },
            { texto: 'SI BATERIA', plantilla: 'SI BATERIA < 3\n  |\nFIN_SI' }
        ]
    },
    {
        nombre: 'Funciones',
        color: '#ddd2f3',
        bloques: [
            { texto: 'FUNCION', plantilla: 'FUNCION nombre\n  |\nFIN_FUNCION' },
            { texto: 'EJECUTA', plantilla: 'EJECUTA nombre|' }
        ]
    },
    {
        nombre: 'Robots',
        color: '#f6c9c0',
        bloques: [
            { texto: 'PARA r2', plantilla: 'PARA r2 |' },
            { texto: 'SIGUE r1', plantilla: 'PARA r2 SIGUE r1|' },
            { texto: 'AVISA r2', plantilla: 'PARA r1 AVISA r2|' },
            { texto: 'ESPERA AVISO', plantilla: 'PARA r2 ESPERA AVISO|' }
        ]
    }
];

RD.Paleta = class Paleta {
    /*
     * abierta: true en los mundos 1 y 2
     * dosRobots: muestra el grupo "Robots" solo si hace falta
     */
    constructor(contenedor, editor, opciones = {}) {
        this.editor = editor;

        const grupos = RD.crear('div', { class: 'paleta-grupos' });

        for (const g of RD.GRUPOS_PALETA) {
            if (g.nombre === 'Robots' && !opciones.dosRobots) {
                continue;
            }

            const fila = RD.crear('div', { class: 'paleta-grupo' }, [
                RD.crear('span', { class: 'etiqueta' }, g.nombre)
            ]);

            for (const b of g.bloques) {
                fila.appendChild(
                    RD.crear(
                        'button',
                        {
                            type: 'button',
                            class: 'bloque-paleta',
                            vars: { '--color-bloque': g.color },
                            title: 'Escribir ' + b.plantilla.replace('|', '').replace(/\n/g, ' / '),
                            onclick: () => {
                                RD.Sonido.clic();
                                this.editor.insertarBloque(b.plantilla);
                            }
                        },
                        b.texto
                    )
                );
            }

            grupos.appendChild(fila);
        }

        this.raiz = RD.crear('details', { class: 'paleta', open: !!opciones.abierta }, [
            RD.crear('summary', {}, 'Bloques para escribir'),
            grupos
        ]);

        contenedor.appendChild(this.raiz);
    }
};
