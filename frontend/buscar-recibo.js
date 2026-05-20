const token = localStorage.getItem('token');


const btnBuscar = document.getElementById('btnBuscar');
const resultados = document.getElementById('resultados');

btnBuscar.addEventListener('click', buscarTomas);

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

    resultados.innerHTML = tomas.map(toma => `
        <div class="resultado-card">
            <h3>${toma.nombre_dueno}</h3>
            <p><strong>Contrato:</strong> ${toma.numero_contrato || ''}</p>
            <p><strong>Predial:</strong> ${toma.numero_predial || ''}</p>
            <p><strong>Domicilio:</strong> ${toma.domicilio || ''}</p>
            <p><strong>Colonia:</strong> ${toma.colonia || ''}</p>
            <p><strong>Último pago:</strong> ${toma.ultimo_pago || 'Sin pagos registrados'}</p>

            <div class="recibo-box">
                <h4>Generar recibo</h4>

                <label>Monto a pagar</label>
                <input type="number" id="monto-${toma.id}" placeholder="Ejemplo: 350">

                <label>Periodo inicio</label>
                <input type="date" id="periodo_inicio-${toma.id}">

                <label>Periodo fin</label>
                <input type="date" id="periodo_fin-${toma.id}">

                <label>Fecha de pago</label>
                <input type="date" id="fecha_pago-${toma.id}">

                <button onclick="generarRecibo(${toma.id})">Generar Recibo</button>

                <div id="mensaje-recibo-${toma.id}" class="mensaje"></div>
            </div>
        </div>
    `).join('');

    tomas.forEach(toma => {
        document.getElementById(`fecha_pago-${toma.id}`).valueAsDate = new Date();

        const hoy = new Date();
        const inicio = new Date(hoy.getFullYear(), 0, 1);
        const fin = new Date(hoy.getFullYear(), 11, 31);

        document.getElementById(`periodo_inicio-${toma.id}`).value = inicio.toISOString().split('T')[0];
        document.getElementById(`periodo_fin-${toma.id}`).value = fin.toISOString().split('T')[0];
    });
}

async function generarRecibo(tomaId) {
    const monto = document.getElementById(`monto-${tomaId}`).value;
    const periodo_inicio = document.getElementById(`periodo_inicio-${tomaId}`).value;
    const periodo_fin = document.getElementById(`periodo_fin-${tomaId}`).value;
    const fecha_pago = document.getElementById(`fecha_pago-${tomaId}`).value;

    const mensaje = document.getElementById(`mensaje-recibo-${tomaId}`);

    if (!monto || !periodo_inicio || !periodo_fin || !fecha_pago) {
        mensaje.textContent = 'Completa monto, periodo y fecha.';
        mensaje.className = 'mensaje error';
        return;
    }

    const respuesta = await fetch(`${API_URL}/recibos`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            toma_id: tomaId,
            monto,
            periodo_inicio,
            periodo_fin,
            fecha_pago
        })
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        mensaje.textContent = data.mensaje || 'Error al generar recibo';
        mensaje.className = 'mensaje error';
        return;
    }

    mensaje.innerHTML = `
    Recibo generado correctamente.<br>
    <strong>Folio:</strong> ${data.recibo.folio}<br>
    <strong>Total:</strong> $${data.recibo.monto}<br>
    <strong>Cajero:</strong> ${data.recibo.cajero}<br><br>

    <button onclick="generarPDF('${data.recibo.folio}')">
        Ver / Imprimir Recibo PDF
    </button>
`;
    mensaje.className = 'mensaje exito';
}

async function generarPDF(folio) {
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