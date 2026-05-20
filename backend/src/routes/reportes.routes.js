const express = require('express');
const router = express.Router();

const verificarToken = require('../middlewares/auth.middleware');

const {
    corteCaja,
    reporteMensual
} = require('../controllers/reportes.controller');

router.get(
    '/corte-caja',
    verificarToken,
    corteCaja
);

router.get(
    '/mensual',
    verificarToken,
    reporteMensual
);

module.exports = router;