require('dotenv').config();
const app = require('./app');
const { sequelize } = require('../models');

const PORT = process.env.PORT || 5000;

sequelize
  .authenticate()
  .then(() => {
    console.log('MySQL baglantisi basarili');
    app.listen(PORT, () => {
      console.log(`Sunucu http://localhost:${PORT} adresinde calisiyor`);
    });
  })
  .catch((err) => {
    console.error('Veritabani baglanti hatasi:', err.message);
  });
