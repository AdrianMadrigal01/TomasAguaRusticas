const token = localStorage.getItem('token');


document.getElementById('fecha_registro').valueAsDate = new Date();

const formToma = document.getElementById('formToma');
const mensaje = document.getElementById('mensaje');

formToma.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        nombre_dueno: document.getElementById('nombre_dueno').value,
        numero_contrato: document.getElementById('numero_contrato').value,
        numero_predial: document.getElementById('numero_predial').value,
        domicilio: document.getElementById('domicilio').value,
        colonia: document.getElementById('colonia').value,
        tipo_contrato: document.getElementById('tipo_contrato').value,
        fecha_registro: document.getElementById('fecha_registro').value,
        observaciones: document.getElementById('observaciones').value
    };

    const respuesta = await fetch(`${API_URL}/tomas`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(datos)
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
        mensaje.textContent = data.mensaje || 'Error al guardar';
        mensaje.className = 'mensaje error';
        return;
    }

    mensaje.textContent = 'Toma guardada correctamente';
    mensaje.className = 'mensaje exito';
    formToma.reset();
    document.getElementById('fecha_registro').valueAsDate = new Date();
});