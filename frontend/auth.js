(() => {
    const tokenGuardado = localStorage.getItem('token');
    const usuarioGuardado = localStorage.getItem('usuario');

    if (!tokenGuardado || !usuarioGuardado) {
        window.location.href = 'index.html';
    }
})();