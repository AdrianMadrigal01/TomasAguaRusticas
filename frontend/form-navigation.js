document.addEventListener('DOMContentLoaded', () => {
    const formularios = document.querySelectorAll('form, .form-card, .recibo-box');

    formularios.forEach((form) => {
        const campos = Array.from(
            form.querySelectorAll('input, select, textarea, button')
        ).filter(campo => !campo.disabled && campo.offsetParent !== null);

        campos.forEach((campo, index) => {
            campo.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter') return;

                e.preventDefault();

                const siguiente = campos[index + 1];

                if (siguiente) {
                    siguiente.focus();
                    return;
                }

                const botonPrincipal = form.querySelector(
                    'button[type="submit"], button[id^="btn"], button:not([type])'
                );

                if (botonPrincipal) {
                    botonPrincipal.click();
                }
            });
        });
    });
});