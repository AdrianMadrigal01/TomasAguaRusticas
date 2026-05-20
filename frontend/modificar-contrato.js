const token = localStorage.getItem('token');


const resultados = document.getElementById('resultados');

document.getElementById('btnBuscar').addEventListener('click', buscarTomas);

async function buscarTomas() {
    const busqueda = document.getElementById('busqueda').value.trim();

    if (!busqueda) {
        resultados.innerHTML = '<p class="mensaje error">Escribe algo para buscar.</p>';
        return;
    }

    const respuesta = await fetch(`${API_URL}/tomas/buscar?busqueda=${encodeURIComponent(busqueda)}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const tomas = await respuesta.json();

    if (!respuesta.ok) {
        resultados.innerHTML = `<p class="mensaje error">${tomas.mensaje || 'Error al buscar'}</p>`;
        return;
    }

    if (tomas.length === 0) {
        resultados.innerHTML = '<p class="mensaje error">No se encontraron tomas.</p>';
        return;
    }

    resultados.innerHTML = tomas.map(t => `
        <div class="resultado-card">
            <h3>${t.nombre_dueno}</h3>
            <p><strong>Contrato:</strong> ${t.numero_contrato}</p>
            <p><strong>Domicilio:</strong> ${t.domicilio}</p>
            <button onclick="mostrarFormulario(${t.id})">Modificar</button>
            <div id="form-${t.id}"></div>
        </div>
    `).join('');
}

async function mostrarFormulario(id) {
    const respuesta = await fetch(`${API_URL}/tomas/${id}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const t = await respuesta.json();

    const contenedor = document.getElementById(`form-${id}`);

    contenedor.innerHTML = `
        <div class="recibo-box">
            <label>Nombre del dueño</label>
            <input type="text" id="nombre_dueno-${id}" value="${t.nombre_dueno || ''}">

            <label>Número de contrato</label>
            <input type="text" id="numero_contrato-${id}" value="${t.numero_contrato || ''}">

            <label>Número predial</label>
            <input type="text" id="numero_predial-${id}" value="${t.numero_predial || ''}">

            <label>Domicilio</label>
            <input type="text" id="domicilio-${id}" value="${t.domicilio || ''}">

            <label>Colonia</label>
            <input type="text" id="colonia-${id}" value="${t.colonia || ''}">

            <label>Tipo de contrato</label>
            <select id="tipo_contrato-${id}">
                <option value="Rustica" ${t.tipo_contrato === 'Rustica' ? 'selected' : ''}>Rústica</option>
            </select>

            <label>Fecha de registro</label>
            <input type="date" id="fecha_registro-${id}" value="${t.fecha_registro || ''}">

            <label>Observaciones</label>
            <textarea id="observaciones-${id}">${t.observaciones || ''}</textarea>

            <button onclick="guardarCambios(${id})">Guardar Cambios</button>

            <div id="mensaje-${id}" class="mensaje"></div>
        </div>
    `;
}

async function guardarCambios(id) {
    const datos = {
        nombre_dueno: document.getElementById(`nombre_dueno-${id}`).value,
        numero_contrato: document.getElementById(`numero_contrato-${id}`).value,
        numero_predial: document.getElementById(`numero_predial-${id}`).value,
        domicilio: document.getElementById(`domicilio-${id}`).value,
        colonia: document.getElementById(`colonia-${id}`).value,
        tipo_contrato: document.getElementById(`tipo_contrato-${id}`).value,
        fecha_registro: document.getElementById(`fecha_registro-${id}`).value,
        observaciones: document.getElementById(`observaciones-${id}`).value
    };

    const respuesta = await fetch(`${API_URL}/tomas/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });

    const data = await respuesta.json();
    const mensaje = document.getElementById(`mensaje-${id}`);

    if (!respuesta.ok) {
        mensaje.textContent = data.mensaje || 'Error al actualizar';
        mensaje.className = 'mensaje error';
        return;
    }

    mensaje.textContent = 'Contrato actualizado correctamente';
    mensaje.className = 'mensaje exito';
}