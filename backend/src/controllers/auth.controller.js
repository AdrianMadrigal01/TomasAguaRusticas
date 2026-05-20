const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const login = (req, res) => {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
        return res.status(400).json({
            mensaje: 'Todos los campos son obligatorios'
        });
    }

    db.get(
        `SELECT * FROM usuarios WHERE usuario = ?`,
        [usuario],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error del servidor'
                });
            }

            if (!user) {
                return res.status(401).json({
                    mensaje: 'Usuario incorrecto'
                });
            }

            const passwordValida = await bcrypt.compare(password, user.password);

            if (!passwordValida) {
                return res.status(401).json({
                    mensaje: 'Contraseña incorrecta'
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    usuario: user.usuario,
                    nombre: user.nombre_completo
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: '8h'
                }
            );

            res.json({
                mensaje: 'Login correcto',
                token,
                usuario: {
                    id: user.id,
                    usuario: user.usuario,
                    nombre: user.nombre_completo
                }
            });
        }
    );
};

module.exports = {
    login
};