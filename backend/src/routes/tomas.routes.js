const express = require('express');

const router = express.Router();

const verificarToken = require('../middlewares/auth.middleware');

const {
    agregarToma,
    buscarTomas,
    tomasAlCorriente,
    tomasConRetardo,
    obtenerTomaPorId,
    actualizarToma
} = require('../controllers/tomas.controller');

router.post(
    '/',
    verificarToken,
    agregarToma
);

router.get(
    '/buscar',
    verificarToken,
    buscarTomas
);

router.get(
    '/al-corriente',
    verificarToken,
    tomasAlCorriente
);

router.get(
    '/con-retardo',
    verificarToken,
    tomasConRetardo
);

router.get(
    '/:id',
    verificarToken,
    obtenerTomaPorId
);

router.put(
    '/:id',
    verificarToken,
    actualizarToma
);

module.exports = router;