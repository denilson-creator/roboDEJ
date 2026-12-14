const fs=require('fs');const path=require('path');const {cargar}=require('./cargar.js');
const RD=cargar(['js/config.js','js/compilador/tokens.js','js/compilador/tokenizador.js','js/compilador/automata.js','js/compilador/semantico.js','js/compilador/errores.js','js/compilador/compilador.js','js/datos/ejercicios.js']);
const csv=['ID,Categoría,Título,Código detectado,Línea,Resultado'];
const escape=x=>'"'+String(x??'').replaceAll('"','""')+'"';
for (const e of RD.EJERCICIOS){
 const r=RD.compilar(e.codigo);
 const cat=r.ok?'valido':r.etapa==='pila'?'sintactico':r.etapa;
 csv.push([e.id,cat,e.titulo,r.errorCrudo?.codigo||'',r.errorCrudo?.linea||'',r.ok?'Aceptado':'Rechazado'].map(escape).join(','));
}
const f=path.join(__dirname,'../documentacion/RESULTADOS_50_EJERCICIOS.csv');
fs.writeFileSync(f,csv.join('\n')+'\n');
console.log('Resultados exportados:',f);
