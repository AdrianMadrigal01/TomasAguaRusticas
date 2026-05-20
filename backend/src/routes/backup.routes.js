const express = require('express');
const router = express.Router();

const verificarToken = require('../middlewares/auth.middleware');

const {
    generarBackup
} = require('../controllers/backup.controller');

router.get(
    '/',
    verificarToken,
    generarBackup
);

module.exports = router;