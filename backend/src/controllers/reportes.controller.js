const db = require('../config/db');

const corteCaja = (req, res) => {
    const { fecha_inicio, fecha_fin } = req.query;

    if (!fecha_inicio || !fecha_fin) {
        return res.status(400).json({
            mensaje: 'Debes enviar fecha_inicio y fecha_fin'
        });
    }

    db.all(
        `
        SELECT
            recibos.folio,
            recibos.monto,
            recibos.fecha_pago,
            recibos.cajero,
            recibos.cancelado,
            tomas.nombre_dueno,
            tomas.numero_contrato,
            tomas.domicilio
        FROM recibos
        INNER JOIN tomas ON recibos.toma_id = tomas.id
        WHERE recibos.fecha_pago BETWEEN ? AND ?
        ORDER BY recibos.fecha_pago ASC, recibos.id ASC
        `,
        [fecha_inicio, fecha_fin],
        (err, recibos) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al generar corte de caja',
                    error: err.message
                });
            }

            const total_activo = recibos
                .filter(r => r.cancelado === 0)
                .reduce((suma, r) => suma + Number(r.monto), 0);

            const total_cancelado = recibos
                .filter(r => r.cancelado === 1)
                .reduce((suma, r) => suma + Number(r.monto), 0);

            res.json({
                fecha_inicio,
                fecha_fin,
                metodo_pago: 'Efectivo',
                total_recibos: recibos.length,
                recibos_activos: recibos.filter(r => r.cancelado === 0).length,
                recibos_cancelados: recibos.filter(r => r.cancelado === 1).length,
                total_activo,
                total_cancelado,
                recibos
            });
        }
    );
};

const reporteMensual = (req, res) => {
    const { anio, mes } = req.query;

    if (!anio || !mes) {
        return res.status(400).json({
            mensaje: 'Debes enviar anio y mes'
        });
    }

    const mesFormateado = String(mes).padStart(2, '0');
    const fechaInicio = `${anio}-${mesFormateado}-01`;
    const fechaFin = `${anio}-${mesFormateado}-31`;

    db.get(
        `
        SELECT COUNT(*) AS total_tomas_registradas
        FROM tomas
        WHERE fecha_registro BETWEEN ? AND ?
        `,
        [fechaInicio, fechaFin],
        (errTomas, tomasData) => {
            if (errTomas) {
                return res.status(500).json({
                    mensaje: 'Error al contar tomas registradas',
                    error: errTomas.message
                });
            }

            db.all(
                `
                SELECT
                    recibos.*,
                    tomas.nombre_dueno,
                    tomas.numero_contrato,
                    tomas.domicilio
                FROM recibos
                INNER JOIN tomas ON recibos.toma_id = tomas.id
                WHERE recibos.fecha_pago BETWEEN ? AND ?
                ORDER BY recibos.fecha_pago ASC, recibos.id ASC
                `,
                [fechaInicio, fechaFin],
                (errRecibos, recibos) => {
                    if (errRecibos) {
                        return res.status(500).json({
                            mensaje: 'Error al obtener recibos',
                            error: errRecibos.message
                        });
                    }

                    const recibosActivos = recibos.filter(r => r.cancelado === 0);
                    const recibosCancelados = recibos.filter(r => r.cancelado === 1);

                    const totalCobrado = recibosActivos.reduce(
                        (suma, r) => suma + Number(r.monto),
                        0
                    );

                    const totalCancelado = recibosCancelados.reduce(
                        (suma, r) => suma + Number(r.monto),
                        0
                    );

                    res.json({
                        anio,
                        mes: mesFormateado,
                        fecha_inicio: fechaInicio,
                        fecha_fin: fechaFin,
                        tomas_registradas: tomasData.total_tomas_registradas,
                        recibos_generados: recibos.length,
                        recibos_activos: recibosActivos.length,
                        recibos_cancelados: recibosCancelados.length,
                        total_cobrado: totalCobrado,
                        total_cancelado: totalCancelado,
                        metodo_pago: 'Efectivo',
                        recibos
                    });
                }
            );
        }
    );
};

module.exports = {
    corteCaja,
    reporteMensual
};