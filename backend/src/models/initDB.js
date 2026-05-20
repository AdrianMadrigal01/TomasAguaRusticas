const bcrypt = require('bcryptjs');
const db = require('../config/db');

function initDB() {

    db.serialize(() => {

        // TABLA USUARIOS
        db.run(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario TEXT UNIQUE,
                password TEXT,
                nombre_completo TEXT
            )
        `);

        // TABLA TOMAS
        db.run(`
            CREATE TABLE IF NOT EXISTS tomas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre_dueno TEXT NOT NULL,
                numero_contrato TEXT UNIQUE,
                numero_predial TEXT,
                domicilio TEXT,
                colonia TEXT,
                tipo_contrato TEXT,
                observaciones TEXT,
                fecha_registro TEXT,
                ultimo_pago TEXT
            )
        `);

        // TABLA RECIBOS
        db.run(`
            CREATE TABLE IF NOT EXISTS recibos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                folio TEXT UNIQUE,
                toma_id INTEGER,
                monto REAL,
                periodo_inicio TEXT,
                periodo_fin TEXT,
                fecha_pago TEXT,
                cajero TEXT,
                cancelado INTEGER DEFAULT 0,

                FOREIGN KEY (toma_id) REFERENCES tomas(id)
            )
        `);

        // CREAR USUARIOS INICIALES

        const password1 = bcrypt.hashSync('admin123', 10);
        const password2 = bcrypt.hashSync('cajero123', 10);

        db.run(`
    INSERT OR IGNORE INTO usuarios
    (usuario, password, nombre_completo)
    VALUES
    ('admin', '${password1}', 'Administrador General')
`);

        db.run(`
    INSERT OR IGNORE INTO usuarios
    (usuario, password, nombre_completo)
    VALUES
    ('cajero', '${password2}', 'Cajero Principal')
`);

        console.log('Tablas creadas correctamente');
    });
}

module.exports = initDB;