// --- MÓDULO DE PLANIFICACIÓN E HISTORIAL DE PAREJA / FAMILIA ---
let metasPareja = JSON.parse(localStorage.getItem('brujula_pareja')) || [];

const formPareja = document.getElementById('pareja-form');
const listaPendientes = document.getElementById('pareja-pendientes');
const listaHistorial = document.getElementById('pareja-historial');
const cajaRecuerdo = document.getElementById('recuerdo-destacado');

// 1. Guardar una nueva meta compartida
formPareja.addEventListener('submit', function(e) {
    e.preventDefault();

    const titulo = document.getElementById('pareja-titulo').value.trim();
    const categoria = document.getElementById('pareja-categoria').value;
    const fechaObjetivo = document.getElementById('pareja-fecha').value;

    if (!titulo) return;

    const nuevaMeta = {
        id: Date.now(), // Identificador único basado en el tiempo
        titulo: titulo,
        categoria: categoria,
        fechaObjetivo: fechaObjetivo || 'Sin fecha límite',
        completada: false,
        fechaCumplida: null,
        reflexion: ''
    };

    metasPareja.unshift(nuevaMeta); // Agrega al inicio de la lista
    guardarYRenderizarPareja();
    formPareja.reset();
});

// 2. Marcar como cumplida y guardar reflexión en el Historial
function completarMetaPareja(id) {
    const meta = metasPareja.find(m => m.id === id);
    if (!meta) return;

    const nota = prompt(`¡Felicidades por lograr "${meta.titulo}"!\nEscribe un breve recuerdo o aprendizaje de este logro:`);
    if (nota === null) return; // Si el usuario cancela, no hace nada

    const hoy = new Date().toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' });
    
    meta.completada = true;
    meta.fechaCumplida = hoy;
    meta.reflexion = nota.trim() || 'Meta cumplida juntos con gratitud.';

    guardarYRenderizarPareja();
}

// 3. Eliminar una meta si fue creada por error
function eliminarMetaPareja(id) {
    if (!confirm('¿Seguro que deseas eliminar este registro?')) return;
    metasPareja = metasPareja.filter(m => m.id !== id);
    guardarYRenderizarPareja();
}

// 4. Botón "Recordar un Logro Pasado"
function mostrarRecuerdoAleatorio() {
    const cumplidas = metasPareja.filter(m => m.completada);
    if (cumplidas.length === 0) {
        cajaRecuerdo.innerHTML = '<em>Aún no tienes metas cumplidas en el historial. ¡Completa tu primera meta juntos!</em>';
        cajaRecuerdo.classList.remove('hidden');
        return;
    }

    const elegida = cumplidas[Math.floor(Math.random() * cumplidas.length)];
    cajaRecuerdo.innerHTML = `
        <strong>✨ Cápsula del Tiempo (${elegida.fechaCumplida}):</strong><br>
        Lograron: <b>${elegida.titulo}</b> (${elegida.categoria})<br>
        <em>"${elegida.reflexion}"</em>
    `;
    cajaRecuerdo.classList.remove('hidden');
}

// 5. Dibujar listas en pantalla
function guardarYRenderizarPareja() {
    localStorage.setItem('brujula_pareja', JSON.stringify(metasPareja));
    
    listaPendientes.innerHTML = '';
    listaHistorial.innerHTML = '';

    const pendientes = metasPareja.filter(m => !m.completada);
    const cumplidas = metasPareja.filter(m => m.completada);

    if (pendientes.length === 0) {
        listaPendientes.innerHTML = '<p class="subtitle">No hay planes pendientes. ¡Agrega una meta juntos arriba!</p>';
    }

    pendientes.forEach(meta => {
        const div = document.createElement('div');
        div.className = 'couple-item';
        div.innerHTML = `
            <div>
                <span class="badge">${meta.categoria}</span>
                <strong>${meta.titulo}</strong>
                <div class="meta-date">Meta para: ${meta.fechaObjetivo}</div>
            </div>
            <div class="couple-actions">
                <button type="button" class="btn-success-sm" onclick="completarMetaPareja(${meta.id})">✓ Logrado</button>
                <button type="button" class="btn-del-sm" onclick="eliminarMetaPareja(${meta.id})">&times;</button>
            </div>
        `;
        listaPendientes.appendChild(div);
    });

    if (cumplidas.length === 0) {
        listaHistorial.innerHTML = '<p class="subtitle">Aquí aparecerá su historial de metas cumplidas con fecha y recuerdos.</p>';
    }

    cumplidas.forEach(meta => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div class="history-header">
                <span class="badge-gold">🏆 ${meta.categoria}</span>
                <span class="history-date">Cumplido el ${meta.fechaCumplida}</span>
            </div>
            <h4>${meta.titulo}</h4>
            <p class="history-note">"${meta.reflexion}"</p>
        `;
        listaHistorial.appendChild(div);
    });
}

// Iniciar al cargar la página
guardarYRenderizarPareja();
