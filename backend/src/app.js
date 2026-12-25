const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/auth');
const poliklinikRoutes = require('./routes/poliklinikler');
const doktorRoutes = require('./routes/doktorlar');
const randevuRoutes = require('./routes/randevular');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ durum: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/poliklinikler', poliklinikRoutes);
app.use('/api/doktorlar', doktorRoutes);
app.use('/api/randevular', randevuRoutes);

// 404 yakalayici
app.use((req, res) => {
  res.status(404).json({ mesaj: 'Istek yapilan adres bulunamadi' });
});

module.exports = app;
