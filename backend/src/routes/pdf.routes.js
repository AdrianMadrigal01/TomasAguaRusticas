const express = require('express');

const router = express.Router();

const verificarToken = require('../middlewares/auth.middleware');

const {
    generarPDFRecibo,
    generarPDFCorteCaja,
    generarPDFReporteMensual
} = require('../controllers/pdf.controller');

router.get(
    '/recibo/:folio',
    verificarToken,
    generarPDFRecibo
);

router.get(
    '/corte-caja',
    verificarToken,
    generarPDFCorteCaja
);

router.get(
    '/reporte-mensual',
    verificarToken,
    generarPDFReporteMensual
);

module.exports = router;