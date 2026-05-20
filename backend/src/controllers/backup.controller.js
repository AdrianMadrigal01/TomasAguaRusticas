const fs = require('fs');
const path = require('path');

const generarBackup = (req, res) => {
    const dbPath = path.join(__dirname, '../../../database/servicios_publicos.db');

    if (!fs.existsSync(dbPath)) {
        return res.status(404).json({
            mensaje: 'Base de datos no encontrada'
        });
    }

    const fecha = new Date()
        .toISOString()
        .replace(/T/, '_')
        .replace(/:/g, '-')
        .split('.')[0];

    const nombreBackup = `backup_servicios_publicos_${fecha}.db`;

    res.download(dbPath, nombreBackup);
};

module.exports = {
    generarBackup
};