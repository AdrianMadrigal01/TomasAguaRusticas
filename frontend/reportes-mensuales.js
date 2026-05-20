const token = localStorage.getItem('token');

const hoy = new Date();

document.getElementById('anio').value = hoy.getFullYear();
document.getElementById('mes').value = hoy.getMonth() + 1;

document.getElementById('btnReporte').addEventListener('click', generarReporte);

async function generarReporte() {
    const anio = document.getElementById('anio').value;
    const mes = document.getElementById('mes').value;
    const resultado = document.getElementById('resultadoReporte');

    const respuesta = await fetch(`${API_URL}/reportes/mensual?anio=${anio}&mes=${mes}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        resultado.innerHTML = `<p class="mensaje error">${data.mensaje || 'Error al generar reporte'}</p>`;
        return;
    }

    resultado.innerHTML = `
        <div class="reporte-card">
            <h2>Reporte Mensual ${data.mes}/${data.anio}</h2>
            <button onclick="generarPDFReporteMensual('${data.anio}', '${data.mes}')">
    Ver / Imprimir Reporte PDF
</button>
            <p><strong>Periodo:</strong> ${data.fecha_inicio} a ${data.fecha_fin}</p>
            <p><strong>Método de pago:</strong> ${data.metodo_pago}</p>

            <div class="resumen-grid">
                <div><strong>Tomas registradas</strong><span>${data.tomas_registradas}</span></div>
                <div><strong>Recibos generados</strong><span>${data.recibos_generados}</span></div>
                <div><strong>Recibos activos</strong><span>${data.recibos_activos}</span></div>
                <div><strong>Recibos cancelados</strong><span>${data.recibos_cancelados}</span></div>
                <div><strong>Total cobrado</strong><span>$${Number(data.total_cobrado).toFixed(2)}</span></div>
                <div><strong>Total cancelado</strong><span>$${Number(data.total_cancelado).toFixed(2)}</span></div>
            </div>

            <h3>Recibos del mes</h3>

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
                            <th>Cajero</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.recibos.map(r => `
                            <tr>
                                <td>${r.folio}</td>
                                <td>${r.fecha_pago}</td>
                                <td>${r.nombre_dueno}</td>
                                <td>${r.numero_contrato}</td>
                                <td>${r.domicilio}</td>
                                <td>$${Number(r.monto).toFixed(2)}</td>
                                <td>${r.cancelado === 1 ? 'Cancelado' : 'Activo'}</td>
                                <td>${r.cajero}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

async function generarPDFReporteMensual(anio, mes) {
    const respuesta = await fetch(`${API_URL}/pdf/reporte-mensual?anio=${anio}&mes=${mes}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        alert(data.mensaje || 'Error al generar PDF de reporte mensual');
        return;
    }

    window.open(`http://192.168.10.8:3002${data.url}`, '_blank');
}