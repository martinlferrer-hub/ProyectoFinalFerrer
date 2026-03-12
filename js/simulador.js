const AppState = {
    vistaActual: "dashboard",
    periodoActual: { mes: "Enero", anio: "2025" },
    presupuestos: {},
    categorias: [],
    gastos: []
}

/* STORAGE */

function cargarDesdeStorage() {
    AppState.categorias = JSON.parse(localStorage.getItem("categorias")) || [];
    AppState.gastos = JSON.parse(localStorage.getItem("gastos")) || [];
    AppState.presupuestos = JSON.parse(localStorage.getItem("presupuestos")) || {};
}

function guardarTodo() {
    localStorage.setItem("categorias", JSON.stringify(AppState.categorias));
    localStorage.setItem("gastos", JSON.stringify(AppState.gastos));
    localStorage.setItem("presupuestos", JSON.stringify(AppState.presupuestos));
}

/* CATEGORIAS */

async function cargarCategoriasIniciales() {
    if (AppState.categorias.length > 0) return;
    const res = await fetch("data/categorias.json");
    const data = await res.json();
    AppState.categorias = data;
    guardarTodo();
}

function agregarCategoria(nombre) {
    const nueva = { id: crypto.randomUUID(), nombre };
    AppState.categorias.push(nueva);
    guardarTodo();
}

function eliminarCategoria(id) {
    AppState.categorias = AppState.categorias.filter(c => c.id !== id);
    guardarTodo();
}

/* PRESUPUESTO */

function clavePeriodo() {
    return `${AppState.periodoActual.mes}-${AppState.periodoActual.anio}`;
}

function guardarPresupuesto(monto) {
    AppState.presupuestos[clavePeriodo()] = Number(monto);
    guardarTodo();
}

function obtenerPresupuestoActual() {
    return AppState.presupuestos[clavePeriodo()] || 0;
}

function calcularRestante() {
    return obtenerPresupuestoActual() - calcularTotalPeriodo();
}

/* GASTOS */

function agregarGasto(nombre, categoria, monto) {
    const nuevo = {
        id: crypto.randomUUID(),
        nombre,
        categoria,
        monto,
        mes: AppState.periodoActual.mes,
        anio: AppState.periodoActual.anio
    };
    AppState.gastos.push(nuevo);
    guardarTodo();
}

function eliminarGasto(id) {
    AppState.gastos = AppState.gastos.filter(g => g.id !== id);
    guardarTodo();
}

function gastosDelPeriodo() {
    return AppState.gastos.filter(g =>
        g.mes === AppState.periodoActual.mes &&
        g.anio === AppState.periodoActual.anio
    );
}

function calcularTotalPeriodo() {
    return gastosDelPeriodo().reduce((acc, g) => acc + g.monto, 0);
}

/* EXPORTAR EXCEL */

function exportarExcel() {
    const gastos = gastosDelPeriodo();
    let csv = "Concepto,Categoria,Monto\n";
    gastos.forEach(g => {
        csv += `${g.nombre},${g.categoria},${g.monto}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Resumen_${clavePeriodo()}.csv`;
    a.click();

    /* LIMPIAR PARA NUEVO MES */

    AppState.gastos = [];
    AppState.presupuestos = {};
    guardarTodo();
}