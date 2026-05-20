require('dotenv').config();

const app = require('./app');
const initDB = require('./models/initDB');

const PORT = process.env.PORT || 3002;

initDB();

app.listen(PORT, () => {
    console.log(`Servidor funcionando en puerto ${PORT}`);
});