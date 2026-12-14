// Carga los scripts del juego en Node (sin navegador) para probarlos.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function cargar(archivos) {
    const ctx = { console, Math, Date, JSON, Map, Set, Array, Object, Number, String, Symbol, Error };
    ctx.window = ctx;
    vm.createContext(ctx);

    for (const archivo of archivos) {
        const ruta = path.join(__dirname, '..', archivo);
        vm.runInContext(fs.readFileSync(ruta, 'utf8'), ctx, { filename: archivo });
    }

    return ctx.RD;
}

module.exports = { cargar };
