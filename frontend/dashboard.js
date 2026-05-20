const usuarioDashboard = JSON.parse(localStorage.getItem('usuario'));

document.getElementById('nombreUsuario').textContent = usuarioDashboard.nombre;

document.getElementById('cerrarSesion').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = 'index.html';
});

async function generarBackup() {
    const token = localStorage.getItem('token');

    const respuesta = await fetch(`${API_URL}/backup`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!respuesta.ok) {
        alert('Error al generar backup');
        return;
    }

    const blob = await respuesta.blob();

    const url = window.URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    const fecha = new Date()
        .toISOString()
        .replace(/T/, '_')
        .replace(/:/g, '-')
        .split('.')[0];

    enlace.href = url;
    enlace.download = `backup_servicios_publicos_${fecha}.db`;

    document.body.appendChild(enlace);
    enlace.click();

    enlace.remove();
    window.URL.revokeObjectURL(url);
}