const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const db = require('../config/db');

const generarPDFRecibo = (req, res) => {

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
        INNER JOIN tomas
            ON recibos.toma_id = tomas.id
        WHERE recibos.folio = ?
        `,
        [folio],
        (err, recibo) => {

            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al obtener recibo',
                    error: err.message
                });
            }

            if (!recibo) {
                return res.status(404).json({
                    mensaje: 'Recibo no encontrado'
                });
            }

            const nombreArchivo = `RECIBO-${folio}.pdf`;

            const rutaPDF = path.join(
                __dirname,
                '../../../pdfs',
                nombreArchivo
            );

            const doc = new PDFDocument({
    size: 'LETTER',
    margin: 45
});

const stream = fs.createWriteStream(rutaPDF);
doc.pipe(stream);

const logoPath = path.join(
    __dirname,
    '../../../uploads/logo-ayuntamiento.jpg'
);

const dibujarRecibo = (tipoComprobante) => {
    if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 45, 35, {
            width: 115
        });
    }

    doc.fontSize(14).font('Helvetica-Bold')
        .text('H. AYUNTAMIENTO CONSTITUCIONAL DE COALCOMÁN', 170, 45, {
            align: 'center'
        });

    doc.fontSize(12).text('AGUA POTABLE', { align: 'center' });

    doc.fontSize(11).font('Helvetica')
        .text('Comprobante de recibo de pago', { align: 'center' });

    doc.fontSize(10).text(`Folio: ${recibo.folio}`, 420, 95);
    doc.text(`Fecha: ${recibo.fecha_pago}`, 420, 110);

    doc.rect(45, 150, 520, 105).stroke();

    doc.fontSize(10).font('Helvetica-Bold')
        .text('Tipo de comprobante:', 60, 165);

    doc.font('Helvetica').text(tipoComprobante, 170, 165);

    doc.font('Helvetica-Bold').text('Contribuyente:', 300, 165);
    doc.font('Helvetica').text(recibo.nombre_dueno, 395, 165);

    doc.font('Helvetica-Bold').text('Número de contrato:', 60, 190);
    doc.font('Helvetica').text(recibo.numero_contrato, 180, 190);

    doc.font('Helvetica-Bold').text('Periodo:', 300, 190);
    doc.font('Helvetica').text(`${recibo.periodo_inicio} a ${recibo.periodo_fin}`, 360, 190);

    doc.font('Helvetica-Bold').text('Método de pago:', 60, 215);
    doc.font('Helvetica').text('Efectivo', 165, 215);

    doc.font('Helvetica-Bold').text('Concepto:', 300, 215);
    doc.font('Helvetica').text('Toma de agua rústica', 365, 215);

    doc.font('Helvetica-Bold').text('Domicilio:', 60, 275);
    doc.font('Helvetica').text(`${recibo.domicilio} ${recibo.colonia || ''}`, 130, 275);

    doc.fontSize(12).font('Helvetica-Bold')
        .text('PERIODO DE PAGO: ANUAL', 0, 325, { align: 'center' });

    const tablaX = 150;
    const tablaY = 365;

    doc.rect(tablaX, tablaY, 310, 150).stroke();

    doc.moveTo(tablaX, tablaY + 25).lineTo(tablaX + 310, tablaY + 25).stroke();
    doc.moveTo(tablaX + 210, tablaY).lineTo(tablaX + 210, tablaY + 150).stroke();

    doc.fontSize(10).font('Helvetica-Bold')
        .text('Concepto', tablaX + 10, tablaY + 8)
        .text('Importe', tablaX + 225, tablaY + 8);

    doc.font('Helvetica')
        .text('Pago anual de toma rústica', tablaX + 10, tablaY + 40)
        .text(`$${Number(recibo.monto).toFixed(2)}`, tablaX + 225, tablaY + 40);

    doc.font('Helvetica-Bold')
        .text('Total', tablaX + 10, tablaY + 120)
        .text(`$${Number(recibo.monto).toFixed(2)}`, tablaX + 225, tablaY + 120);

    doc.fontSize(10).font('Helvetica')
        .text('Certificación y firma del cajero', 70, 560);

    doc.rect(250, 540, 120, 55).stroke();
    doc.fontSize(9).text('Firma', 300, 600);

    doc.rect(410, 540, 130, 55).stroke();
    doc.fontSize(9).text('Sello oficial', 455, 600);

    doc.fontSize(9).font('Helvetica-Bold').text('Cajero:', 70, 630);
    doc.font('Helvetica').text(recibo.cajero, 120, 630);

    doc.font('Helvetica-Bold').text('Nombre fiscal:', 70, 660);
    doc.font('Helvetica').text('MUNICIPIO DE COALCOMÁN DE VÁZQUEZ PALLARES MICHOACÁN', 150, 660);

    doc.font('Helvetica-Bold').text('R.F.C:', 70, 678);
    doc.font('Helvetica').text('MCM850101JW0', 110, 678);

    doc.font('Helvetica-Bold').text('Domicilio fiscal:', 70, 696);
    doc.font('Helvetica').text('PALACIO MUNICIPAL S/N COALCOMÁN DE VÁZQUEZ PALLARES, MICHOACÁN', 160, 696);

    doc.font('Helvetica-Bold').text('Observaciones:', 70, 725);
    doc.font('Helvetica').text(recibo.cancelado === 1 ? 'RECIBO CANCELADO' : 'N/A', 155, 725);
};

dibujarRecibo('TESORERIA');

doc.addPage();
dibujarRecibo('CONTRIBUYENTE');

doc.addPage();
dibujarRecibo('AGUA POTABLE');

doc.end();

            stream.on('finish', () => {

                res.json({
                    mensaje: 'PDF generado correctamente',
                    archivo: nombreArchivo,
                    url: `/pdfs/${nombreArchivo}`
                });

            });

        }
    );

};

const generarPDFCorteCaja = (req, res) => {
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
            tomas.numero_contrato
        FROM recibos
        INNER JOIN tomas ON recibos.toma_id = tomas.id
        WHERE recibos.fecha_pago BETWEEN ? AND ?
        ORDER BY recibos.id ASC
        `,
        [fecha_inicio, fecha_fin],
        (err, recibos) => {
            if (err) {
                return res.status(500).json({
                    mensaje: 'Error al generar corte',
                    error: err.message
                });
            }

            const totalActivo = recibos
                .filter(r => r.cancelado === 0)
                .reduce((suma, r) => suma + Number(r.monto), 0);

            const totalCancelado = recibos
                .filter(r => r.cancelado === 1)
                .reduce((suma, r) => suma + Number(r.monto), 0);

            const nombreArchivo = `CORTE-${fecha_inicio}-A-${fecha_fin}.pdf`;

            const rutaPDF = path.join(
                __dirname,
                '../../../pdfs',
                nombreArchivo
            );

            const doc = new PDFDocument({
    size: 'LETTER',
    margin: 40
});

const stream = fs.createWriteStream(rutaPDF);

doc.pipe(stream);

const logoPath = path.join(
    __dirname,
    '../../../uploads/logo-ayuntamiento.jpg'
);

if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 40, 25, {
        width: 105
    });
}

/*
=========================
ENCABEZADO
=========================
*/

doc
    .fontSize(15)
    .font('Helvetica-Bold')
    .text(
        'H. AYUNTAMIENTO CONSTITUCIONAL DE COALCOMÁN',
        160,
        40,
        {
            align: 'center'
        }
    );

doc
    .fontSize(12)
    .font('Helvetica')
    .text(
        'AGUA POTABLE',
        {
            align: 'center'
        }
    );

doc
    .fontSize(14)
    .font('Helvetica-Bold')
    .text(
        'CORTE DE CAJA',
        {
            align: 'center'
        }
    );

doc.moveDown();

doc
    .fontSize(10)
    .font('Helvetica')
    .text(
        `Periodo correspondiente: ${fecha_inicio} a ${fecha_fin}`,
        {
            align: 'center'
        }
    );

doc.moveDown(2);

/*
=========================
RESUMEN
=========================
*/

const totalRecibos = recibos.length;

const activos = recibos.filter(
    r => r.cancelado === 0
).length;

const cancelados = recibos.filter(
    r => r.cancelado === 1
).length;

doc
    .rect(40, 170, 530, 95)
    .stroke();

doc
    .fontSize(11)
    .font('Helvetica-Bold')
    .text(
        'RESUMEN GENERAL',
        55,
        182
    );

doc
    .font('Helvetica')
    .fontSize(10)
    .text(
        `Método de pago: Efectivo`,
        55,
        205
    );

doc.text(
    `Total de recibos: ${totalRecibos}`,
    55,
    222
);

doc.text(
    `Recibos activos: ${activos}`,
    250,
    205
);

doc.text(
    `Recibos cancelados: ${cancelados}`,
    250,
    222
);

doc
    .font('Helvetica-Bold')
    .text(
        `Total activo: $${totalActivo.toFixed(2)}`,
        430,
        205
    );

doc.text(
    `Total cancelado: $${totalCancelado.toFixed(2)}`,
    430,
    222
);

/*
=========================
TABLA
=========================
*/

doc
    .fontSize(12)
    .font('Helvetica-Bold')
    .text(
        'RECIBOS DEL CORTE',
        40,
        295
    );

const inicioTablaY = 325;

doc
    .rect(40, inicioTablaY, 530, 25)
    .fillAndStroke('#0f3d2e', '#0f3d2e');

doc
    .fillColor('white')
    .fontSize(9)
    .font('Helvetica-Bold')
    .text('Folio', 48, inicioTablaY + 8)
    .text('Fecha', 120, inicioTablaY + 8)
    .text('Contribuyente', 185, inicioTablaY + 8)
    .text('Monto', 390, inicioTablaY + 8)
    .text('Estado', 465, inicioTablaY + 8);

doc.fillColor('black');

let posicionY = inicioTablaY + 28;

recibos.forEach((r) => {

    doc
        .rect(40, posicionY - 3, 530, 24)
        .stroke('#d1d5db');

    doc
        .fontSize(8)
        .font('Helvetica')
        .text(r.folio, 48, posicionY + 5)
        .text(r.fecha_pago, 120, posicionY + 5)
        .text(r.nombre_dueno, 185, posicionY + 5)
        .text(`$${Number(r.monto).toFixed(2)}`, 390, posicionY + 5)
        .text(
            r.cancelado === 1
                ? 'Cancelado'
                : 'Activo',
            465,
            posicionY + 5
        );

    posicionY += 24;

    /*
    SALTO DE PÁGINA
    */

    if (posicionY > 690) {

        doc.addPage();

        posicionY = 70;

    }

});

/*
=========================
FIRMAS
=========================
*/

doc.moveDown(4);

doc
    .fontSize(10)
    .font('Helvetica')
    .text(
        'Firma del cajero',
        90,
        posicionY + 55
    );

doc
    .rect(65, posicionY, 160, 50)
    .stroke();

doc
    .fontSize(10)
    .text(
        'Sello oficial',
        395,
        posicionY + 55
    );

doc
    .rect(360, posicionY, 160, 50)
    .stroke();

/*
=========================
RFC
=========================
*/

doc
    .fontSize(9)
    .font('Helvetica-Bold')
    .text(
        'RFC:',
        40,
        posicionY + 90
    );

doc
    .font('Helvetica')
    .text(
        'MCM850101JW0',
        70,
        posicionY + 90
    );

doc
    .font('Helvetica-Bold')
    .text(
        'Municipio:',
        40,
        posicionY + 105
    );

doc
    .font('Helvetica')
    .text(
        'Coalcomán de Vázquez Pallares Michoacán',
        100,
        posicionY + 105
    );

doc.end();

            stream.on('finish', () => {
                res.json({
                    mensaje: 'PDF de corte generado correctamente',
                    archivo: nombreArchivo,
                    url: `/pdfs/${nombreArchivo}`
                });
            });
        }
    );
};

const generarPDFReporteMensual = (req, res) => {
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

                    const nombreArchivo = `REPORTE-MENSUAL-${anio}-${mesFormateado}.pdf`;

                    const rutaPDF = path.join(
                        __dirname,
                        '../../../pdfs',
                        nombreArchivo
                    );

                    const doc = new PDFDocument({
                        size: 'LETTER',
                        margin: 40
                    });

                    const stream = fs.createWriteStream(rutaPDF);
                    doc.pipe(stream);

                    const logoPath = path.join(
                        __dirname,
                        '../../../uploads/logo-ayuntamiento.jpg'
                    );

                    if (fs.existsSync(logoPath)) {
                        doc.image(logoPath, 40, 25, {
                            width: 105
                        });
                    }

                    doc
                        .fontSize(15)
                        .font('Helvetica-Bold')
                        .text(
                            'H. AYUNTAMIENTO CONSTITUCIONAL DE COALCOMÁN',
                            160,
                            40,
                            {
                                align: 'center'
                            }
                        );

                    doc
                        .fontSize(12)
                        .font('Helvetica')
                        .text(
                            'AGUA POTABLE',
                            {
                                align: 'center'
                            }
                        );

                    doc
                        .fontSize(14)
                        .font('Helvetica-Bold')
                        .text(
                            'REPORTE MENSUAL',
                            {
                                align: 'center'
                            }
                        );

                    doc.moveDown();

                    doc
                        .fontSize(10)
                        .font('Helvetica')
                        .text(
                            `Periodo correspondiente: ${fechaInicio} a ${fechaFin}`,
                            {
                                align: 'center'
                            }
                        );

                    doc.moveDown(2);

                    doc
                        .rect(40, 170, 530, 115)
                        .stroke();

                    doc
                        .fontSize(11)
                        .font('Helvetica-Bold')
                        .text(
                            'RESUMEN GENERAL',
                            55,
                            182
                        );

                    doc
                        .font('Helvetica')
                        .fontSize(10)
                        .text(
                            `Método de pago: Efectivo`,
                            55,
                            205
                        );

                    doc.text(
                        `Tomas registradas: ${tomasData.total_tomas_registradas}`,
                        55,
                        222
                    );

                    doc.text(
                        `Recibos generados: ${recibos.length}`,
                        55,
                        239
                    );

                    doc.text(
                        `Recibos activos: ${recibosActivos.length}`,
                        250,
                        205
                    );

                    doc.text(
                        `Recibos cancelados: ${recibosCancelados.length}`,
                        250,
                        222
                    );

                    doc
                        .font('Helvetica-Bold')
                        .text(
                            `Total cobrado: $${totalCobrado.toFixed(2)}`,
                            430,
                            205
                        );

                    doc.text(
                        `Total cancelado: $${totalCancelado.toFixed(2)}`,
                        430,
                        222
                    );

                    doc
                        .fontSize(12)
                        .font('Helvetica-Bold')
                        .text(
                            'RECIBOS DEL MES',
                            40,
                            315
                        );

                    const inicioTablaY = 345;

                    doc
                        .rect(40, inicioTablaY, 530, 25)
                        .fillAndStroke('#1e3a8a', '#1e3a8a');

                    doc
                        .fillColor('white')
                        .fontSize(9)
                        .font('Helvetica-Bold')
                        .text('Folio', 48, inicioTablaY + 8)
                        .text('Fecha', 120, inicioTablaY + 8)
                        .text('Contribuyente', 185, inicioTablaY + 8)
                        .text('Monto', 390, inicioTablaY + 8)
                        .text('Estado', 465, inicioTablaY + 8);

                    doc.fillColor('black');

                    let posicionY = inicioTablaY + 28;

                    recibos.forEach((r) => {
                        doc
                            .rect(40, posicionY - 3, 530, 24)
                            .stroke('#d1d5db');

                        doc
                            .fontSize(8)
                            .font('Helvetica')
                            .text(r.folio, 48, posicionY + 5)
                            .text(r.fecha_pago, 120, posicionY + 5)
                            .text(r.nombre_dueno, 185, posicionY + 5)
                            .text(`$${Number(r.monto).toFixed(2)}`, 390, posicionY + 5)
                            .text(
                                r.cancelado === 1
                                    ? 'Cancelado'
                                    : 'Activo',
                                465,
                                posicionY + 5
                            );

                        posicionY += 24;

                        if (posicionY > 690) {
                            doc.addPage();
                            posicionY = 70;
                        }
                    });

                    doc
                        .fontSize(10)
                        .font('Helvetica')
                        .text(
                            'Firma del responsable',
                            90,
                            posicionY + 55
                        );

                    doc
                        .rect(65, posicionY, 160, 50)
                        .stroke();

                    doc
                        .fontSize(10)
                        .text(
                            'Sello oficial',
                            395,
                            posicionY + 55
                        );

                    doc
                        .rect(360, posicionY, 160, 50)
                        .stroke();

                    doc
                        .fontSize(9)
                        .font('Helvetica-Bold')
                        .text(
                            'RFC:',
                            40,
                            posicionY + 90
                        );

                    doc
                        .font('Helvetica')
                        .text(
                            'MCM850101JW0',
                            70,
                            posicionY + 90
                        );

                    doc
                        .font('Helvetica-Bold')
                        .text(
                            'Municipio:',
                            40,
                            posicionY + 105
                        );

                    doc
                        .font('Helvetica')
                        .text(
                            'Coalcomán de Vázquez Pallares Michoacán',
                            100,
                            posicionY + 105
                        );

                    doc.end();

                    stream.on('finish', () => {
                        res.json({
                            mensaje: 'PDF de reporte mensual generado correctamente',
                            archivo: nombreArchivo,
                            url: `/pdfs/${nombreArchivo}`
                        });
                    });
                }
            );
        }
    );
};

module.exports = {
    generarPDFRecibo,
    generarPDFCorteCaja,
    generarPDFReporteMensual
};