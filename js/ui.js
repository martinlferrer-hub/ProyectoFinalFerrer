document.addEventListener("DOMContentLoaded", initApp);

async function initApp() {
    cargarDesdeStorage();
    await cargarCategoriasIniciales();
    renderVista();
}

function cambiarVista(vista) {
    AppState.vistaActual = vista;
    renderVista();
}

/* RENDER */

function renderVista() {
    const app = document.getElementById("app");
    if (AppState.vistaActual === "dashboard") {
        renderDashboard(app);
    }
    if (AppState.vistaActual === "conceptos") {
        renderConceptos(app);
    }
    if (AppState.vistaActual === "resumen") {
        renderResumen(app);
    }
}

/* INICIO */

function renderDashboard(app) {
    app.innerHTML = `
    <div class="card">
        <h2>Periodo</h2>
        <select id="mes">
            ${["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
            .map(m => `<option ${m === AppState.periodoActual.mes ? "selected" : ""}>${m}</option>`)
            .join("")}
        </select>

        <input id="anio" type="number" value="${AppState.periodoActual.anio}">
        <button onclick="guardarPeriodo()">Guardar</button>
        <h3>Presupuesto</h3>
        <input id="presupuestoInput" type="number" value="${obtenerPresupuestoActual()}">
        <button onclick="handleGuardarPresupuesto()">Guardar presupuesto</button>
    </div>

    <div class="card">
        <h3>Agregar gasto</h3>
        <input id="nombreGasto" placeholder="Concepto">
        <select id="categoriaSelect">
            ${AppState.categorias.map(c => `<option>${c.nombre}</option>`).join("")}
        </select>
        <input id="montoGasto" type="number" placeholder="Monto">
        <button onclick="handleAgregarGasto()">Agregar</button>
    </div>

    <div class="card">
        <h3>Resumen</h3>
        <p>Presupuesto: $${obtenerPresupuestoActual()}</p>
        <p>Gastado: $${calcularTotalPeriodo()}</p>
        <p>Restante: $${calcularRestante()}</p>
        <button onclick="verResumen()">Preparar Exportación</button>
    </div>

    <div id="listaGastos"></div>
        `;
            renderListaGastos();
        }

/* LISTA */

function renderListaGastos() {
    const lista = document.getElementById("listaGastos");
    lista.innerHTML = gastosDelPeriodo().map(g => `

        <div class="gasto-item">
            <span>${g.nombre} - ${g.categoria} - $${g.monto}</span>
            <button class="btn-danger" onclick="eliminarGasto('${g.id}');renderVista()">X</button>
        </div>
`).join("");
}

/* RESUMEN PRE EXPORT */

function verResumen() {
    AppState.vistaActual = "resumen";
    renderVista();
}

function renderResumen(app) {
    const gastos = gastosDelPeriodo();
    app.innerHTML = `
    <div class="card">
        <h2>Resumen de gastos</h2>
        <table class="tabla-resumen">
        <tr>
        <th>Concepto</th>
        <th>Categoria</th>
        <th>Monto</th>
        </tr>

        ${gastos.map(g => `
        <tr>
        <td>${g.nombre}</td>
        <td>${g.categoria}</td>
        <td>$${g.monto}</td>
        </tr>

        `).join("")}
        </table>
        <h3>Total: $${calcularTotalPeriodo()}</h3>
        <button onclick="exportarExcel();volverInicio()">Confirmar exportación</button>
        <button onclick="cambiarVista('dashboard')">Volver</button>
    </div>
`;
}

/* ACCIONES */

function volverInicio() {
    AppState.vistaActual = "dashboard";
    renderVista();
}

function guardarPeriodo() {
    AppState.periodoActual.mes = document.getElementById("mes").value;
    AppState.periodoActual.anio = document.getElementById("anio").value;
    renderVista();
}

function handleGuardarPresupuesto() {
    guardarPresupuesto(document.getElementById("presupuestoInput").value);
    renderVista();
}

function handleAgregarGasto() {
    const nombre = document.getElementById("nombreGasto").value;
    const categoria = document.getElementById("categoriaSelect").value;
    const monto = Number(document.getElementById("montoGasto").value);
    agregarGasto(nombre, categoria, monto);
    renderVista();
}

/* CONCEPTOS */

function renderConceptos(app) {
    app.innerHTML = `
    <div class="card">
        <h2>Conceptos</h2>
        <input id="nuevaCategoria" placeholder="Nuevo concepto">
        <button onclick="handleAgregarCategoria()">Agregar</button>

        ${AppState.categorias.map(c => `
        <div class="gasto-item">
        <span>${c.nombre}</span>
        <button class="btn-danger" onclick="handleEliminarCategoria('${c.id}')">X</button>
        </div>
        `).join("")}
    </div>
`;
}

function handleAgregarCategoria() {
    const nombre = document.getElementById("nuevaCategoria").value;
    agregarCategoria(nombre);
    renderVista();
}

function handleEliminarCategoria(id) {
    eliminarCategoria(id);
    renderVista();
}