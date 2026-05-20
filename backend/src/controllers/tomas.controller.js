const db = require('../config/db');


// AGREGAR TOMA

const agregarToma = (req, res) => {

    const {
        nombre_dueno,
        numero_contrato,
        numero_predial,
        domicilio,
        colonia,
        tipo_contrato,
        observaciones,
        fecha_registro
    } = req.body;

    if (
        !nombre_dueno ||
        !numero_contrato ||
        !domicilio
    ) {
        return res.status(400).json({
            mensaje: 'Faltan campos obligatorios'
        });
    }

    db.run(
        `
        INSERT INTO tomas (
            nombre_dueno,
            numero_contrato,
            numero_predial,
            domicilio,
            colonia,
            tipo_contrato,
            observaciones,
            fecha_registro
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
            nombre_dueno,
            numero_contrato,
            numero_predial,
            domicilio,
            colonia,
            tipo_contrato,
            observaciones,
            fecha_registro
        ],
        function(err) {

            if (err) {

                return res.status(500).json({
                    mensaje: 'Error al guardar toma',
                    error: err.message
                });
            }

            res.json({
                mensaje: 'Toma agregada correctamente',
                id: this.lastID
            });
        }
    );
};


// BUSCAR TOMAS

const buscarTomas = (req, res) => {

    const { busqueda } = req.query;

    db.all(
        `
        SELECT * FROM tomas
        WHERE
            nombre_dueno LIKE ?
            OR domicilio LIKE ?
            OR numero_contrato LIKE ?
        `,
        [
            `%${busqueda}%`,
            `%${busqueda}%`,
            `%${busqueda}%`
        ],
        (err, rows) => {

            if (err) {

                return res.status(500).json({
                    mensaje: 'Error al buscar'
                });
            }

            res.json(rows);
        }
    );
};

const tomasAlCorriente = (req, res) => {
    const fechaLimite = new Date();
    fechaLimite.setFullYear(fechaLimite.getFullYear() - 1);

    const limite = fechaLimite.toISOString().split('T')[0];

    db.all(
        `
        SELECT *
        FROM tomas
        WHERE ultimo_pago IS NOT NULL
        AND ultimo_pago >= ?
        ORDER BY ultimo_pago DESC
        `,
        [limite],
        (err, rows) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al obtener tomas al corriente',
                    error: err.message
                });
            }

            res.json({
                fecha_limite: limite,
                total: rows.length,
                tomas: rows
            });
        }
    );
};

const tomasConRetardo = (req, res) => {
    const fechaLimite = new Date();
    fechaLimite.setFullYear(fechaLimite.getFullYear() - 1);

    const limite = fechaLimite.toISOString().split('T')[0];

    db.all(
        `
        SELECT *
        FROM tomas
        WHERE ultimo_pago IS NULL
        OR ultimo_pago < ?
        ORDER BY ultimo_pago ASC
        `,
        [limite],
        (err, rows) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al obtener tomas con retardo',
                    error: err.message
                });
            }

            res.json({
                fecha_limite: limite,
                total: rows.length,
                tomas: rows
            });
        }
    );
};

const obtenerTomaPorId = (req, res) => {
    const { id } = req.params;

    db.get(
        `SELECT * FROM tomas WHERE id = ?`,
        [id],
        (err, toma) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al obtener toma',
                    error: err.message
                });
            }

            if (!toma) {
                return res.status(404).json({
                    mensaje: 'Toma no encontrada'
                });
            }

            res.json(toma);
        }
    );
};

const actualizarToma = (req, res) => {
    const { id } = req.params;

    const {
        nombre_dueno,
        numero_contrato,
        numero_predial,
        domicilio,
        colonia,
        tipo_contrato,
        observaciones,
        fecha_registro
    } = req.body;

    if (!nombre_dueno || !numero_contrato || !domicilio) {
        return res.status(400).json({
            mensaje: 'Nombre, contrato y domicilio son obligatorios'
        });
    }

    db.run(
        `
        UPDATE tomas
        SET
            nombre_dueno = ?,
            numero_contrato = ?,
            numero_predial = ?,
            domicilio = ?,
            colonia = ?,
            tipo_contrato = ?,
            observaciones = ?,
            fecha_registro = ?
        WHERE id = ?
        `,
        [
            nombre_dueno,
            numero_contrato,
            numero_predial,
            domicilio,
            colonia,
            tipo_contrato,
            observaciones,
            fecha_registro,
            id
        ],
        function(err) {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al actualizar toma',
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    mensaje: 'Toma no encontrada'
                });
            }

            res.json({
                mensaje: 'Toma actualizada correctamente'
            });
        }
    );
};

module.exports = {
    agregarToma,
    buscarTomas,
    tomasAlCorriente,
    tomasConRetardo,
    obtenerTomaPorId,
    actualizarToma
};