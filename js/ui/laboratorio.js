/* ============================================================
 * ROBODEJ · LABORATORIO ACADÉMICO DE 50 EJERCICIOS
 * Los ejercicios son editables. El corrector usa RD.compilar,
 * exactamente el mismo motor que el juego y el compilador.
 * ============================================================ */
window.RD = window.RD || {};

RD.Pantallas.laboratorio = function (pantalla) {
    const C = RD.crear;
    if (!Array.isArray(RD.EJERCICIOS) || RD.EJERCICIOS.length !== 50) {
        throw new Error('No están disponibles los 50 ejercicios. Comprueba el archivo js/datos/ejercicios.js (debe contener exactamente 50 casos).');
    }
    if (typeof RD.compilar !== 'function' || typeof RD.Editor !== 'function') {
        throw new Error('Falta el compilador o el editor. Comprueba que se copiaron las carpetas js/compilador y js/ui completas.');
    }
    let filtro = 'todos';
    let actual = RD.EJERCICIOS[0];
    let ultimoResultado = null;

    const left = C('section', { class: 'lab-lista tarjeta' });
    const center = C('section', { class: 'lab-centro' });
    const right = C('section', { class: 'lab-resultado' });
    const selector = C('div', { class: 'lab-selectores' });
    const listado = C('div', { class: 'lab-items' });
    const heading = C('h3', {}, 'Ejercicio E01');
    const description = C('p', { class: 'suave' });
    const expected = C('p', { class: 'lab-esperado' });
    const status = C('p', { class: 'lab-estado', role: 'status' });
    const output = C('div', { class: 'resultado-compilador' });
    const editorZone = C('div', { class: 'lab-editor' });
    const editor = new RD.Editor(editorZone, { titulo: 'Programa RoboDEJ (editable)', alEjecutar: () => analizar() });

    const classes = { valido: 'Correcto', lexico: 'Léxico', sintactico: 'Sintáctico / pila', semantico: 'Semántico' };
    const stage = resultado => resultado.ok ? 'valido' : (resultado.etapa === 'pila' ? 'sintactico' : resultado.etapa);

    function renderFilters() {
        RD.vaciar(selector);
        for (const f of ['todos','valido','lexico','sintactico','semantico']) {
            const count = f === 'todos' ? RD.EJERCICIOS.length : RD.EJERCICIOS.filter(e=>e.categoria===f).length;
            selector.appendChild(RD.boton((f==='todos'?'Todos':classes[f])+' ('+count+')', ()=>{
                filtro=f; renderFilters(); renderList();
            }, 'chico'+(f===filtro?' principal':'')));
        }
    }
    function renderList() {
        RD.vaciar(listado);
        for (const e of RD.EJERCICIOS.filter(x=>filtro==='todos'||x.categoria===filtro)) {
            const b = RD.boton(e.id+' · '+e.titulo,()=>load(e), 'lab-item'+(e.id===actual.id?' lab-seleccionado':''));
            b.title = 'Resultado esperado: '+classes[e.categoria];
            listado.appendChild(b);
        }
    }
    function load(e) {
        actual=e;
        editor.valor=e.codigo;
        heading.textContent=e.id+' · '+e.titulo;
        description.textContent='Concepto: '+e.concepto+'. Modifica o corrige el programa y vuelve a analizarlo.';
        expected.textContent='Resultado esperado del caso original: '+classes[e.categoria]+(e.esperadoCodigo?' · '+e.esperadoCodigo:'');
        status.textContent='Código original cargado. Pulsa «Analizar» o Ctrl+Enter.';
        RD.vaciar(output);
        editor.limpiarMarcas();
        renderList();
    }
    function analizar() {
        try {
            ultimoResultado = RD.compilar(editor.valor, null);
            const tipo = stage(ultimoResultado);
            const codigo = ultimoResultado.ok ? null : ultimoResultado.errorCrudo.codigo;
            const esperado = actual.esperadoCodigo || null;
            const exacto = tipo === actual.categoria && codigo === esperado;
            status.textContent = 'Resultado obtenido: '+(classes[tipo]||tipo) +
                (codigo ? ' · '+codigo : '') + '. ' +
                (exacto ? 'Coincide con el caso original.' :
                    'Diferente del caso original (puede deberse a tu modificación).');
            RD.Pantallas.mostrarCompilacion(output, ultimoResultado, editor);
        } catch (error) {
            status.textContent='No se pudo analizar el ejercicio: '+error.message;
        }
    }
    const controls = C('div', { class:'lab-acciones' }, [
        RD.boton('Analizar ▶', analizar, 'principal'),
        RD.boton('Restaurar original', ()=>load(actual), 'chico'),
        RD.boton('Sugerir cambio', ()=>{RD.aviso(actual.modificacion,5000);}, 'chico'),
        RD.boton('Siguiente', ()=>{
            const i=RD.EJERCICIOS.indexOf(actual);
            load(RD.EJERCICIOS[(i+1)%RD.EJERCICIOS.length]);
        }, 'chico')
    ]);
    RD.agregar(left,[C('h3', {}, 'Banco de 50 ejercicios'),
        C('p',{class:'suave'},'Elige, borra, cambia o desordena instrucciones. Comprueba la categoría y código del error.'),
        selector,listado]);
    RD.agregar(center,[heading,description,expected,editorZone,controls,status]);
    RD.agregar(right,[C('h3',{},'Resultado de las tres etapas'),output]);
    RD.agregar(pantalla, [
        RD.barra('50 ejercicios de Compiladores', [
            RD.boton('◀ Menú',()=>RD.App.ir('menu'),'chico'),
            RD.boton('Compilador',()=>RD.App.ir('compilador'),'chico')
        ]),
        C('div',{class:'contenido laboratorio'},[left,center,right])
    ]);
    renderFilters();
    load(RD.EJERCICIOS[0]);
    analizar();
};
