const token = localStorage.getItem('token');


const resultado = document.getElementById('resultado');

document
    .getElementById('btnBuscar')
    .addEventListener('click', buscarRecibo);


async function buscarRecibo() {

    const folio = document
        .getElementById('folio')
        .value
        .trim();

    if (!folio) {

        resultado.innerHTML = `
            <p class="mensaje error">
                Escribe un folio.
            </p>
        `;

        return;
    }

    const respuesta = await fetch(
        `${API_URL}/recibos/${folio}`,
        {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );

    const data = await respuesta.json();

    if (!respuesta.ok) {

        resultado.innerHTML = `
            <p class="mensaje error">
                ${data.mensaje || 'Error al buscar'}
            </p>
        `;

        return;
    }

    resultado.innerHTML = `
        <div class="resultado-card">

            <h2>Recibo Encontrado</h2>

            <p>
                <strong>Folio:</strong>
                ${data.folio}
            </p>

            <p>
                <strong>Contribuyente:</strong>
                ${data.nombre_dueno}
            </p>

            <p>
                <strong>Contrato:</strong>
                ${data.numero_contrato}
            </p>

            <p>
                <strong>Domicilio:</strong>
                ${data.domicilio}
            </p>

            <p>
                <strong>Monto:</strong>
                $${Number(data.monto).toFixed(2)}
            </p>

            <p>
                <strong>Fecha:</strong>
                ${data.fecha_pago}
            </p>

            <p>
                <strong>Estado:</strong>
                ${data.cancelado === 1
                    ? 'Cancelado'
                    : 'Activo'}
            </p>

            ${
                data.cancelado === 0
                ? `
                    <label>Motivo de cancelación</label>

                    <textarea id="motivo"></textarea>

                    <button onclick="cancelarRecibo('${data.folio}')">
                        Cancelar Recibo
                    </button>
                `
                : `
                    <p class="mensaje error">
                        Este recibo ya está cancelado.
                    </p>
                `
            }

            <div
                id="mensajeCancelacion"
                class="mensaje"
            ></div>

        </div>
    `;
}


async function cancelarRecibo(folio) {

    const motivo = document
        .getElementById('motivo')
        .value;

    const mensaje = document
        .getElementById('mensajeCancelacion');

    const respuesta = await fetch(
        `${API_URL}/recibos/cancelar/${folio}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ motivo })
        }
    );

    const data = await respuesta.json();

    if (!respuesta.ok) {

        mensaje.textContent =
            data.mensaje || 'Error';

        mensaje.className =
            'mensaje error';

        return;
    }

    mensaje.innerHTML = `
        Recibo cancelado correctamente.
        <br>
        <strong>Folio:</strong> ${data.folio}
    `;

    mensaje.className = 'mensaje exito';
}