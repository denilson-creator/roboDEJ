/* Validación real de los 50 ejercicios mediante el mismo compilador de la web. */
const { cargar } = require('./cargar.js');
const RD = cargar([
 'js/config.js', 'js/compilador/tokens.js', 'js/compilador/tokenizador.js',
 'js/compilador/automata.js', 'js/compilador/semantico.js', 'js/compilador/errores.js',
 'js/compilador/compilador.js', 'js/datos/ejercicios.js'
]);
let errores=0;
const counts={valido:0,lexico:0,sintactico:0,semantico:0};
if(RD.EJERCICIOS.length!==50){console.error('Se esperaban 50 ejercicios');errores++;}
for(const e of RD.EJERCICIOS){
  const r=RD.compilar(e.codigo);
  const categoria=r.ok?'valido':r.etapa==='pila'?'sintactico':r.etapa;
  const codigo=r.ok?null:r.errorCrudo.codigo;
  if(categoria!==e.categoria || codigo!==e.esperadoCodigo){
    console.error('FALLO',e.id,'esperado',e.categoria,e.esperadoCodigo,'obtenido',categoria,codigo);
    errores++;
  }
  else console.log('OK',e.id,categoria,codigo||'sin-error');
  counts[categoria]=(counts[categoria]||0)+1;
}
const wanted={valido:10,lexico:10,sintactico:15,semantico:15};
for (const [k,n] of Object.entries(wanted)) if(counts[k]!==n){console.error('Cantidad errónea',k,counts[k]);errores++;}
console.log('\nResumen:',counts,'Fallos:',errores);
process.exit(errores?1:0);
