const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { Hasta } = require('../../models');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('ad').trim().notEmpty().withMessage('Ad zorunludur'),
    body('soyad').trim().notEmpty().withMessage('Soyad zorunludur'),
    body('email').isEmail().normalizeEmail().withMessage('Gecerli bir e-posta girin'),
    body('sifre').isLength({ min: 6 }).withMessage('Sifre en az 6 karakter olmalidir'),
    body('telefon').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ hatalar: errors.array() });
    }

    try {
      const { ad, soyad, email, sifre, telefon } = req.body;
      const mevcut = await Hasta.findOne({ where: { email } });
      if (mevcut) {
        return res.status(400).json({ mesaj: 'Bu e-posta zaten kayitli' });
      }

      const hashliSifre = await bcrypt.hash(sifre, 10);
      const hasta = await Hasta.create({
        ad,
        soyad,
        email,
        sifre: hashliSifre,
        telefon: telefon || null,
        rol: 'hasta',
      });

      return res.status(201).json({
        id: hasta.id,
        ad: hasta.ad,
        soyad: hasta.soyad,
        email: hasta.email,
        rol: hasta.rol,
      });
    } catch (err) {
      return res.status(500).json({ mesaj: 'Kayit sirasinda sunucu hatasi olustu' });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Gecerli bir e-posta girin'),
    body('sifre').notEmpty().withMessage('Sifre zorunludur'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ hatalar: errors.array() });
    }

    try {
      const { email, sifre } = req.body;
      const hasta = await Hasta.findOne({ where: { email } });
      if (!hasta) {
        return res.status(401).json({ mesaj: 'E-posta veya sifre hatali' });
      }

      const sifreDogruMu = await bcrypt.compare(sifre, hasta.sifre);
      if (!sifreDogruMu) {
        return res.status(401).json({ mesaj: 'E-posta veya sifre hatali' });
      }

      const token = jwt.sign(
        { id: hasta.id, email: hasta.email, rol: hasta.rol },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
      );

      return res.status(200).json({
        token,
        kullanici: {
          id: hasta.id,
          ad: hasta.ad,
          soyad: hasta.soyad,
          email: hasta.email,
          rol: hasta.rol,
        },
      });
    } catch (err) {
      return res.status(500).json({ mesaj: 'Giris sirasinda sunucu hatasi olustu' });
    }
  }
);

module.exports = router;
