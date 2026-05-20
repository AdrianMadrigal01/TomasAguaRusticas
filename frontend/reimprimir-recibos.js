const token = localStorage.getItem('token');

const resultados = document.getElementById('resultados');

document.getElementById('btnBuscar').addEventListener('click', buscarRecibos);

async function buscarRecibos() {
    const busqueda = document.getElementById('busqueda').value.trim();
    const fecha = document.getElementById('fecha').value;

    const params = new URLSearchParams();

    if (busqueda) {
        params.append('busqueda', busqueda);
    }

    if (fecha) {
        params.append('fecha', fecha);
    }

    const respuesta = await fetch(`${API_URL}/recibos/buscar/listado?${params.toString()}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        resultados.innerHTML = `<p class="mensaje error">${data.mensaje || 'Error al buscar recibos'}</p>`;
        return;
    }

    if (data.length === 0) {
        resultados.innerHTML = '<p class="mensaje error">No se encontraron recibos.</p>';
        return;
    }

    resultados.innerHTML = `
        <div class="reporte-card">
            <h2>Recibos encontrados: ${data.length}</h2>

            <div class="tabla-contenedor">
                <table>
                    <thead>
                        <tr>
                            <th>Folio</th>
                            <th>Fecha</th>
                            <th>Contribuyente</th>
                            <th>Contrato</th>
                            <th>Domicilio</th>
                            <th>Monto</th>
                            <th>Estado</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map(r => `
                            <tr>
                                <td>${r.folio}</td>
                                <td>${r.fecha_pago}</td>
                                <td>${r.nombre_dueno}</td>
                                <td>${r.numero_contrato}</td>
                                <td>${r.domicilio}</td>
                                <td>$${Number(r.monto).toFixed(2)}</td>
                                <td>${r.cancelado === 1 ? 'Cancelado' : 'Activo'}</td>
                                <td>
                                    <button onclick="reimprimirPDF('${r.folio}')">
                                        Reimprimir
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

async function reimprimirPDF(folio) {
    const respuesta = await fetch(`${API_URL}/pdf/recibo/${folio}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        alert(data.mensaje || 'Error al generar PDF');
        return;
    }

    window.open(`http://192.168.10.8:3002${data.url}`, '_blank');
}