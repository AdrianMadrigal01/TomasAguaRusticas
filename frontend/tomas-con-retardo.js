const token = localStorage.getItem('token');


cargarTomas();

async function cargarTomas() {
    const resultado = document.getElementById('resultado');

    const respuesta = await fetch(`${API_URL}/tomas/con-retardo`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        resultado.innerHTML = `<p class="mensaje error">${data.mensaje || 'Error al cargar tomas'}</p>`;
        return;
    }

    resultado.innerHTML = `
        <div class="reporte-card">
            <h2>Total: ${data.total}</h2>
            <p><strong>Fecha límite:</strong> ${data.fecha_limite}</p>

            <div class="tabla-contenedor">
                <table>
                    <thead>
                        <tr>
                            <th>Dueño</th>
                            <th>Contrato</th>
                            <th>Predial</th>
                            <th>Domicilio</th>
                            <th>Colonia</th>
                            <th>Último Pago</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.tomas.map(t => `
                            <tr>
                                <td>${t.nombre_dueno}</td>
                                <td>${t.numero_contrato || ''}</td>
                                <td>${t.numero_predial || ''}</td>
                                <td>${t.domicilio || ''}</td>
                                <td>${t.colonia || ''}</td>
                                <td>${t.ultimo_pago || 'Sin pago registrado'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}