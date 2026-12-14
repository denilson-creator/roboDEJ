const fs=require('fs');const path=require('path');const {cargar}=require('./cargar.js');
const RD=cargar(['js/config.js','js/compilador/tokens.js','js/compilador/tokenizador.js','js/compilador/automata.js','js/compilador/semantico.js','js/compilador/errores.js','js/compilador/compilador.js','js/datos/ejercicios.js']);
const cases=RD.EJERCICIOS.filter(e=>e.esperadoCodigo);
const groups={lexico:[],sintactico:[],semantico:[]};
for(const e of cases){
 const r=RD.compilar(e.codigo);const key=e.categoria;
 groups[key].push({id:e.id,codigo:r.errorCrudo.codigo,titulo:e.titulo,linea:r.errorCrudo.linea,explicacion:r.error.que});
}
let md='# RoboDEJ · Catálogo actualizado conforme al JavaScript\n\n';
md+='Esta lista se genera ejecutando los 50 casos de prueba con el código real del compilador. Los códigos son **claves internas JavaScript**, diferentes de los identificadores académicos SEM-01...SEM-10 de la primera etapa.\n\n';
for(const [category,list] of Object.entries(groups)){
 md+='## '+({lexico:'Errores léxicos',sintactico:'Errores sintácticos y de pila',semantico:'Errores semánticos'}[category])+'\n\n';
 md+='| Ejercicio | Código interno | Ejemplo de situación | Línea detectada |\n|---|---|---|---:|\n';
 for(const e of list) md+=`| ${e.id} | \`${e.codigo}\` | ${e.titulo} | ${e.linea} |\n`;
 md+='\n';
}
md+='**Alcance:** Esta tabla muestra los códigos activados por el banco de 50 ejercicios. El catálogo de mensajes completo se encuentra en `js/compilador/errores.js`; hay otros diagnósticos posibles no activados por este banco. Los errores de ejecución del simulador se verifican aparte en `pruebas/pruebas_motor.js`.\n';
fs.writeFileSync(path.join(__dirname,'../documentacion/CATALOGO_ERRORES_ACTUAL.md'),md);
