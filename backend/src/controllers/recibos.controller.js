const db = require('../config/db');

const generarFolio = (id) => {
    return `AG-${new Date().getFullYear()}-${String(id).padStart(5, '0')}`;
};

const generarRecibo = (req, res) => {
    const {
        toma_id,
        monto,
        periodo_inicio,
        periodo_fin,
        fecha_pago
    } = req.body;

    const cajero = req.usuario.nombre;

    if (!toma_id || !monto || !periodo_inicio || !periodo_fin || !fecha_pago) {
        return res.status(400).json({
            mensaje: 'Faltan campos obligatorios'
        });
    }

    db.run(
        `
        INSERT INTO recibos (
            toma_id,
            monto,
            periodo_inicio,
            periodo_fin,
            fecha_pago,
            cajero
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
            toma_id,
            monto,
            periodo_inicio,
            periodo_fin,
            fecha_pago,
            cajero
        ],
        function (err) {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al generar recibo',
                    error: err.message
                });
            }

            const reciboId = this.lastID;
            const folio = generarFolio(reciboId);

            db.run(
                `UPDATE recibos SET folio = ? WHERE id = ?`,
                [folio, reciboId],
                (errUpdate) => {
                    if (errUpdate) {
                        return res.status(500).json({
                            mensaje: 'Error al asignar folio',
                            error: errUpdate.message
                        });
                    }

                    db.run(
                        `UPDATE tomas SET ultimo_pago = ? WHERE id = ?`,
                        [fecha_pago, toma_id],
                        (errToma) => {
                            if (errToma) {
                                return res.status(500).json({
                                    mensaje: 'Recibo generado, pero no se actualizó último pago',
                                    error: errToma.message
                                });
                            }

                            res.json({
                                mensaje: 'Recibo generado correctamente',
                                recibo: {
                                    id: reciboId,
                                    folio,
                                    toma_id,
                                    monto,
                                    periodo_inicio,
                                    periodo_fin,
                                    fecha_pago,
                                    metodo_pago: 'Efectivo',
                                    cajero
                                }
                            });
                        }
                    );
                }
            );
        }
    );
};

const consultarReciboPorFolio = (req, res) => {
    const { folio } = req.params;

    db.get(
        `
        SELECT
            recibos.*,
            tomas.nombre_dueno,
            tomas.numero_contrato,
            tomas.numero_predial,
            tomas.domicilio,
            tomas.colonia,
            tomas.tipo_contrato
        FROM recibos
        INNER JOIN tomas ON recibos.toma_id = tomas.id
        WHERE recibos.folio = ?
        `,
        [folio],
        (err, recibo) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al consultar recibo',
                    error: err.message
                });
            }

            if (!recibo) {
                return res.status(404).json({
                    mensaje: 'Recibo no encontrado'
                });
            }

            res.json(recibo);
        }
    );
};

const cancelarRecibo = (req, res) => {
    const { folio } = req.params;
    const { motivo } = req.body;

    db.get(
        `SELECT * FROM recibos WHERE folio = ?`,
        [folio],
        (err, recibo) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al buscar recibo',
                    error: err.message
                });
            }

            if (!recibo) {
                return res.status(404).json({
                    mensaje: 'Recibo no encontrado'
                });
            }

            if (recibo.cancelado === 1) {
                return res.status(400).json({
                    mensaje: 'Este recibo ya estaba cancelado'
                });
            }

            db.run(
                `
                UPDATE recibos
                SET cancelado = 1
                WHERE folio = ?
                `,
                [folio],
                function(errCancelacion) {
                    if (errCancelacion) {
                        return res.status(500).json({
                            mensaje: 'Error al cancelar recibo',
                            error: errCancelacion.message
                        });
                    }

                    db.get(
                        `
                        SELECT fecha_pago
                        FROM recibos
                        WHERE toma_id = ?
                        AND cancelado = 0
                        ORDER BY fecha_pago DESC, id DESC
                        LIMIT 1
                        `,
                        [recibo.toma_id],
                        (errUltimo, ultimoReciboValido) => {
                            if (errUltimo) {
                                return res.status(500).json({
                                    mensaje: 'Recibo cancelado, pero no se pudo recalcular último pago',
                                    error: errUltimo.message
                                });
                            }

                            const nuevoUltimoPago = ultimoReciboValido
                                ? ultimoReciboValido.fecha_pago
                                : null;

                            db.run(
                                `UPDATE tomas SET ultimo_pago = ? WHERE id = ?`,
                                [nuevoUltimoPago, recibo.toma_id],
                                (errActualizarToma) => {
                                    if (errActualizarToma) {
                                        return res.status(500).json({
                                            mensaje: 'Recibo cancelado, pero no se pudo actualizar la toma',
                                            error: errActualizarToma.message
                                        });
                                    }

                                    res.json({
                                        mensaje: 'Recibo cancelado correctamente',
                                        folio,
                                        motivo: motivo || 'Sin motivo especificado',
                                        ultimo_pago_actualizado: nuevoUltimoPago
                                    });
                                }
                            );
                        }
                    );
                }
            );
        }
    );
};

const buscarRecibos = (req, res) => {
    const { busqueda, fecha } = req.query;

    let sql = `
        SELECT
            recibos.*,
            tomas.nombre_dueno,
            tomas.numero_contrato,
            tomas.domicilio
        FROM recibos
        INNER JOIN tomas ON recibos.toma_id = tomas.id
        WHERE 1 = 1
    `;

    const params = [];

    if (busqueda) {
        sql += `
            AND (
                recibos.folio LIKE ?
                OR tomas.nombre_dueno LIKE ?
                OR tomas.numero_contrato LIKE ?
                OR tomas.domicilio LIKE ?
            )
        `;

        params.push(
            `%${busqueda}%`,
            `%${busqueda}%`,
            `%${busqueda}%`,
            `%${busqueda}%`
        );
    }

    if (fecha) {
        sql += ` AND recibos.fecha_pago = ?`;
        params.push(fecha);
    }

    sql += ` ORDER BY recibos.id DESC`;

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({
                mensaje: 'Error al buscar recibos',
                error: err.message
            });
        }

        res.json(rows);
    });
};

module.exports = {
    generarRecibo,
    consultarReciboPorFolio,
    cancelarRecibo,
    buscarRecibos
};