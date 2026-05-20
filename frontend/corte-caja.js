const token = localStorage.getItem('token');


const fechaInicio = document.getElementById('fecha_inicio');
const fechaFin = document.getElementById('fecha_fin');
const resultadoCorte = document.getElementById('resultadoCorte');

const hoy = new Date();
const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

fechaInicio.value = inicioMes.toISOString().split('T')[0];
fechaFin.value = hoy.toISOString().split('T')[0];

document.getElementById('btnCorte').addEventListener('click', generarCorte);

async function generarCorte() {
    const inicio = fechaInicio.value;
    const fin = fechaFin.value;

    if (!inicio || !fin) {
        resultadoCorte.innerHTML = '<p class="mensaje error">Selecciona ambas fechas.</p>';
        return;
    }

    const respuesta = await fetch(`${API_URL}/reportes/corte-caja?fecha_inicio=${inicio}&fecha_fin=${fin}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        resultadoCorte.innerHTML = `<p class="mensaje error">${data.mensaje || 'Error al generar corte'}</p>`;
        return;
    }

    resultadoCorte.innerHTML = `
        <div class="reporte-card">
            <h2>Corte de Caja</h2>
            <button onclick="generarPDFCorte('${data.fecha_inicio}', '${data.fecha_fin}')">
    Ver / Imprimir Corte PDF
</button>
            <p><strong>Periodo:</strong> ${data.fecha_inicio} a ${data.fecha_fin}</p>
            <p><strong>Método de pago:</strong> ${data.metodo_pago}</p>

            <div class="resumen-grid">
                <div><strong>Total recibos</strong><span>${data.total_recibos}</span></div>
                <div><strong>Activos</strong><span>${data.recibos_activos}</span></div>
                <div><strong>Cancelados</strong><span>${data.recibos_cancelados}</span></div>
                <div><strong>Total activo</strong><span>$${Number(data.total_activo).toFixed(2)}</span></div>
                <div><strong>Total cancelado</strong><span>$${Number(data.total_cancelado).toFixed(2)}</span></div>
            </div>

            <h3>Recibos</h3>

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

async function generarPDFCorte(fechaInicio, fechaFin) {
    const respuesta = await fetch(`${API_URL}/pdf/corte-caja?fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        alert(data.mensaje || 'Error al generar PDF de corte');
        return;
    }

    window.open(`http://192.168.10.8:3002${data.url}`, '_blank');
}