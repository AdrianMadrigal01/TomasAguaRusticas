const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth.routes');
const tomasRoutes = require('./routes/tomas.routes');
const recibosRoutes = require('./routes/recibos.routes');
const reportesRoutes = require('./routes/reportes.routes');
const pdfRoutes = require('./routes/pdf.routes');
const backupRoutes = require('./routes/backup.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, '../../frontend')
    )
);

app.use(
    '/pdfs',
    express.static(
        path.join(__dirname, '../../pdfs')
    )
);

app.use('/api/auth', authRoutes);
app.use('/api/tomas', tomasRoutes);
app.use('/api/recibos', recibosRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/backup', backupRoutes);

app.get('/', (req, res) => {
    res.json({
        mensaje: 'API Servicios Públicos funcionando'
    });
});

app.get('/*splat', (req, res) => {
    res.sendFile(
        path.join(__dirname, '../../frontend/index.html')
    );
});

module.exports = app;