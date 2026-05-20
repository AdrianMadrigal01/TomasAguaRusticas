const express = require('express');
const router = express.Router();

const verificarToken = require('../middlewares/auth.middleware');

const {
    generarRecibo,
    consultarReciboPorFolio,
    cancelarRecibo,
    buscarRecibos
} = require('../controllers/recibos.controller');

router.post(
    '/',
    verificarToken,
    generarRecibo
);

router.get(
    '/buscar/listado',
    verificarToken,
    buscarRecibos
);

router.get(
    '/:folio',
    verificarToken,
    consultarReciboPorFolio
);

router.put(
    '/cancelar/:folio',
    verificarToken,
    cancelarRecibo
);

module.exports = router;