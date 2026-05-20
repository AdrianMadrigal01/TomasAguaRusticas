const loginForm = document.getElementById('loginForm');
const mensaje = document.getElementById('mensaje');

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usuario = document.getElementById('usuario').value;
    const password = document.getElementById('password').value;

    try {
        const respuesta = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.textContent = data.mensaje || 'Error al iniciar sesión';
            mensaje.className = 'mensaje error';
            return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        window.location.href = 'dashboard.html';

    } catch (error) {
        mensaje.textContent = 'No se pudo conectar con la API';
        mensaje.className = 'mensaje error';
    }
});