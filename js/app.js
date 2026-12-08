// --- ESTRUCTURA OFICIAL DE ÁREAS (Reutilizable para cualquier usuario) ---
const ESTRUCTURA_AREAS = [
    { id: 'espiritual', nombre: 'Espiritual', subareas: ['Proceso de Conversión', 'Ser un Discípulo'] },
    { id: 'familiar', nombre: 'Familiar', subareas: ['Esposo / Novio', 'Padre', 'Hijo'] },
    { id: 'intelectual', nombre: 'Intelectual', subareas: ['Educación Formal', 'Autoeducación'] },
    { id: 'laboral', nombre: 'Laboral', subareas: ['Empleado', 'Emprendimiento / Portafolio'] },
    { id: 'fisico', nombre: 'Físico', subareas: ['Ejercicios y Rutina', 'Hobbies'] }
];

// --- VARIABLES DE ESTADO ---
let anioInicio = 2026;
let anioSeleccionado = 2026;
let datosBrujula = JSON.parse(localStorage.getItem('brujula_metas')) || {};
let subareaActivaModal = null;

// --- ELEMENTOS DEL DOM ---
const perfilForm = document.getElementById('perfil-form');
const inputNombre = document.getElementById('nombre');
const inputCarrera = document.getElementById('carrera');
const inputPais = document.getElementById('pais');
const inputAnio = document.getElementById('anio-inicio');
const inputVision = document.getElementById('vision');

const yearTabsContainer = document.getElementById('year-tabs');
const areasContainer = document.getElementById('areas-container');

// Elementos del Modal
const planModal = document.getElementById('plan-modal');
const modalTitulo = document.getElementById('modal-titulo');
const planForm = document.getElementById('plan-form');

// --- 1. GESTIÓN DEL PERFIL ---
function cargarPerfil() {
    const datosGuardados = localStorage.getItem('brujula_perfil');
    if (datosGuardados) {
        const perfil = JSON.parse(datosGuardados);
        inputNombre.value = perfil.nombre || '';
        inputCarrera.value = perfil.carrera || '';
        inputPais.value = perfil.pais || '';
        inputAnio.value = perfil.anioInicio || 2026;
        inputVision.value = perfil.vision || '';
        anioInicio = parseInt(perfil.anioInicio) || 2026;
        anioSeleccionado = anioInicio;
    }
}

perfilForm.addEventListener('submit', function(e) {
    e.preventDefault();
    anioInicio = parseInt(inputAnio.value) || 2026;
    anioSeleccionado = anioInicio;

    const nuevoPerfil = {
        nombre: inputNombre.value.trim(),
        carrera: inputCarrera.value.trim(),
        pais: inputPais.value.trim(),
        anioInicio: anioInicio,
        vision: inputVision.value.trim()
    };

    localStorage.setItem('brujula_perfil', JSON.stringify(nuevoPerfil));
    renderizarPestanasAnios();
    renderizarAreas();
    alert('¡Perfil y Visión guardados! Tus 5 años se han actualizado.');
});

// --- 2. PESTAÑAS DE LOS 5 AÑOS ---
function renderizarPestanasAnios() {
    yearTabsContainer.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const anio = anioInicio + i;
        const btn = document.createElement('button');
        btn.className = `year-tab ${anio === anioSeleccionado ? 'active' : ''}`;
        btn.textContent = `Año ${i + 1} (${anio})`;
        btn.onclick = () => {
            anioSeleccionado = anio;
            renderizarPestanasAnios();
            renderizarAreas();
        };
        yearTabsContainer.appendChild(btn);
    }
}

// --- 3. DIBUJAR LAS 5 ÁREAS Y SUB-ÁREAS ---
function renderizarAreas() {
    areasContainer.innerHTML = '';

    ESTRUCTURA_AREAS.forEach(area => {
        const areaDiv = document.createElement('div');
        areaDiv.className = 'area-box';
        areaDiv.innerHTML = `<div class="area-title">${area.nombre}</div>`;

        area.subareas.forEach(sub => {
            // Clave única para guardar cada celda (ej: "2026_espiritual_Proceso de Conversión")
            const clave = `${anioSeleccionado}_${area.id}_${sub}`;
            const registro = datosBrujula[clave] || { meta: '', plan: null };
            const tienePlan = registro.plan && registro.plan.que;

            const subDiv = document.createElement('div');
            subDiv.className = 'subarea-item';
            subDiv.innerHTML = `
                <div class="subarea-header">
                    <span class="subarea-name">${sub}</span>
                    <button type="button" class="btn-plan ${tienePlan ? 'has-plan' : ''}" data-clave="${clave}" data-titulo="${sub} (${anioSeleccionado})">
                        ${tienePlan ? '✅ Ver / Editar Plan (7 Preguntas)' : '📋 Haz tu Plan Aquí'}
                    </button>
                </div>
                <textarea rows="2" placeholder="Escribe tu meta de ${sub} para ${anioSeleccionado}..." data-clave="${clave}">${registro.meta}</textarea>
            `;

            // Guardado automático mientras el usuario escribe su meta anual
            const textarea = subDiv.querySelector('textarea');
            textarea.addEventListener('input', (e) => {
                if (!datosBrujula[clave]) datosBrujula[clave] = { meta: '', plan: null };
                datosBrujula[clave].meta = e.target.value;
                localStorage.setItem('brujula_metas', JSON.stringify(datosBrujula));
            });

            // Evento para abrir el modal de las 7 preguntas
            const btnPlan = subDiv.querySelector('.btn-plan');
            btnPlan.addEventListener('click', () => abrirModalPlan(clave, `${area.nombre} - ${sub} (${anioSeleccionado})`));

            areaDiv.appendChild(subDiv);
        });

        areasContainer.appendChild(areaDiv);
    });
}

// --- 4. LÓGICA DEL MODAL (LAS 7 PREGUNTAS) ---
function abrirModalPlan(clave, titulo) {
    subareaActivaModal = clave;
    modalTitulo.textContent = `Plan de Acción: ${titulo}`;
    
    const planGuardado = (datosBrujula[clave] && datosBrujula[clave].plan) || {};
    document.getElementById('plan-que').value = planGuardado.que || '';
    document.getElementById('plan-porque').value = planGuardado.porque || '';
    document.getElementById('plan-como').value = planGuardado.como || '';
    document.getElementById('plan-cuando').value = planGuardado.cuando || '';
    document.getElementById('plan-donde').value = planGuardado.donde || '';
    document.getElementById('plan-conquien').value = planGuardado.conquien || '';
    document.getElementById('plan-cuanto').value = planGuardado.cuanto || '';

    planModal.classList.remove('hidden');
}

function cerrarModal() {
    planModal.classList.add('hidden');
    subareaActivaModal = null;
}

document.getElementById('cerrar-modal').onclick = cerrarModal;
document.getElementById('cancelar-modal').onclick = cerrarModal;

planForm.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!subareaActivaModal) return;

    if (!datosBrujula[subareaActivaModal]) {
        datosBrujula[subareaActivaModal] = { meta: '', plan: {} };
    }

    datosBrujula[subareaActivaModal].plan = {
        que: document.getElementById('plan-que').value.trim(),
        porque: document.getElementById('plan-porque').value.trim(),
        como: document.getElementById('plan-como').value.trim(),
        cuando: document.getElementById('plan-cuando').value.trim(),
        donde: document.getElementById('plan-donde').value.trim(),
        conquien: document.getElementById('plan-conquien').value.trim(),
        cuanto: document.getElementById('plan-cuanto').value.trim()
    };

    localStorage.setItem('brujula_metas', JSON.stringify(datosBrujula));
    cerrarModal();
    renderizarAreas(); // Actualiza el botón a verde con ✅
});

// --- INICIALIZACIÓN ---
cargarPerfil();
renderizarPestanasAnios();
renderizarAreas();
