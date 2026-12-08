// --- MÓDULO 4: ACCIÓN DIARIA, RACHAS Y RESPALDO UNIVERSAL ---
let estadoHabitos = JSON.parse(localStorage.getItem('brujula_habitos')) || {
    fechaUltimoDia: new Date().toDateString(),
    racha: 0,
    diaLibreActivo: false,
    lista: [
        { id: 1, texto: 'Levantarme temprano y hacer ejercicio físico', completado: false },
        { id: 2, texto: 'Lectura espiritual y oración diaria', completado: false },
        { id: 3, texto: 'Avanzar en mis estudios / habilidades clave', completado: false }
    ]
};

// Verificar si cambió el día para reiniciar los checks automáticamente
function verificarNuevoDia() {
    const hoy = new Date().toDateString();
    if (estadoHabitos.fechaUltimoDia !== hoy) {
        const todosHechos = estadoHabitos.lista.length > 0 && estadoHabitos.lista.every(h => h.completado);
        if (todosHechos || estadoHabitos.diaLibreActivo) {
            estadoHabitos.racha += 1;
        } else {
            estadoHabitos.racha = 0; // Se reinicia si ayer no se completó
        }
        estadoHabitos.fechaUltimoDia = hoy;
        estadoHabitos.diaLibreActivo = false;
        estadoHabitos.lista.forEach(h => h.completado = false);
        guardarYRenderizarHabitos();
    }
}

const formHabito = document.getElementById('habito-form');
const listaHabitosEl = document.getElementById('habitos-lista');
const contadorRachaEl = document.getElementById('racha-contador');
const bannerDescansoEl = document.getElementById('descanso-banner');

// Agregar nuevo hábito personalizado
formHabito.addEventListener('submit', function(e) {
    e.preventDefault();
    const input = document.getElementById('habito-texto');
    const texto = input.value.trim();
    if (!texto) return;

    estadoHabitos.lista.push({
        id: Date.now(),
        texto: texto,
        completado: false
    });

    input.value = '';
    guardarYRenderizarHabitos();
});

// Marcar o desmarcar un hábito
function toggleHabito(id) {
    const habito = estadoHabitos.lista.find(h => h.id === id);
    if (habito) {
        habito.completado = !habito.completado;
        guardarYRenderizarHabitos();
    }
}

// Eliminar un hábito
function eliminarHabito(id) {
    estadoHabitos.lista = estadoHabitos.lista.filter(h => h.id !== id);
    guardarYRenderizarHabitos();
}

// Activar/Desactivar Día Libre de Pantallas (Descanso estratégico)
function toggleDiaLibre() {
    estadoHabitos.diaLibreActivo = !estadoHabitos.diaLibreActivo;
    guardarYRenderizarHabitos();
}

function guardarYRenderizarHabitos() {
    localStorage.setItem('brujula_habitos', JSON.stringify(estadoHabitos));
    contadorRachaEl.textContent = `🔥 Racha: ${estadoHabitos.racha} días`;

    if (estadoHabitos.diaLibreActivo) {
        bannerDescansoEl.classList.remove('hidden');
        listaHabitosEl.classList.add('hidden');
    } else {
        bannerDescansoEl.classList.add('hidden');
        listaHabitosEl.classList.remove('hidden');
    }

    listaHabitosEl.innerHTML = '';
    estadoHabitos.lista.forEach(h => {
        const div = document.createElement('div');
        div.className = `habit-item ${h.completado ? 'done' : ''}`;
        div.innerHTML = `
            <label class="habit-label">
                <input type="checkbox" ${h.completado ? 'checked' : ''} onchange="toggleHabito(${h.id})">
                <span>${h.texto}</span>
            </label>
            <button type="button" class="btn-del-sm" onclick="eliminarHabito(${h.id})">&times;</button>
        `;
        listaHabitosEl.appendChild(div);
    });
}

// --- EXPORTAR E IMPORTAR TODA LA BRÚJULA (RESPALDO UNIVERSAL) ---
function exportarBrujula() {
    const respaldoCompleto = {
        version: '1.0',
        fechaExportacion: new Date().toISOString(),
        perfil: JSON.parse(localStorage.getItem('brujula_perfil')) || {},
        metas: JSON.parse(localStorage.getItem('brujula_metas')) || {},
        pareja: JSON.parse(localStorage.getItem('brujula_pareja')) || [],
        habitos: estadoHabitos
    };

    const blob = new Blob([JSON.stringify(respaldoCompleto, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `mi-brujula-vida-${new Date().toISOString().slice(0,10)}.json`;
    enlace.click();
    URL.revokeObjectURL(url);
}

function importarBrujula(evento) {
    const archivo = evento.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = function(e) {
        try {
            const datos = JSON.parse(e.target.result);
            if (datos.perfil) localStorage.setItem('brujula_perfil', JSON.stringify(datos.perfil));
            if (datos.metas) localStorage.setItem('brujula_metas', JSON.stringify(datos.metas));
            if (datos.pareja) localStorage.setItem('brujula_pareja', JSON.stringify(datos.pareja));
            if (datos.habitos) localStorage.setItem('brujula_habitos', JSON.stringify(datos.habitos));
            
            alert('¡Brújula cargada con éxito! La página se actualizará.');
            location.reload();
        } catch (error) {
            alert('El archivo seleccionado no es un respaldo válido de Brújula.');
        }
    };
    lector.readAsText(archivo);
}

// Ejecutar al iniciar
verificarNuevoDia();
guardarYRenderizarHabitos();
