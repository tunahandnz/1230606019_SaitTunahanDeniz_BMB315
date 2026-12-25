const express = require('express');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Doktor, Poliklinik } = require('../../models');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/doktorlar (arama + poliklinik filtresi + sayfalama)
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const offset = (page - 1) * limit;
    const search = (req.query.search || '').trim();
    const poliklinikId = req.query.poliklinikId;

    const where = {};
    if (search) {
      where[Op.or] = [
        { ad: { [Op.like]: `%${search}%` } },
        { soyad: { [Op.like]: `%${search}%` } },
        { uzmanlik: { [Op.like]: `%${search}%` } },
      ];
    }
    if (poliklinikId) {
      where.poliklinikId = poliklinikId;
    }

    const { count, rows } = await Doktor.findAndCountAll({
      where,
      include: [{ model: Poliklinik, as: 'poliklinik', attributes: ['id', 'ad'] }],
      limit,
      offset,
      order: [['id', 'ASC']],
    });

    return res.status(200).json({
      veri: rows,
      toplam: count,
      sayfa: page,
      toplamSayfa: Math.ceil(count / limit),
    });
  } catch (err) {
    return res.status(500).json({ mesaj: 'Doktorlar getirilemedi' });
  }
});

// GET /api/doktorlar/:id
router.get('/:id', async (req, res) => {
  try {
    const doktor = await Doktor.findByPk(req.params.id, {
      include: [{ model: Poliklinik, as: 'poliklinik', attributes: ['id', 'ad'] }],
    });
    if (!doktor) {
      return res.status(404).json({ mesaj: 'Doktor bulunamadi' });
    }
    return res.status(200).json(doktor);
  } catch (err) {
    return res.status(500).json({ mesaj: 'Doktor getirilemedi' });
  }
});

// POST /api/doktorlar (sadece admin)
router.post(
  '/',
  verifyToken,
  requireRole('admin'),
  [
    body('ad').trim().notEmpty().withMessage('Ad zorunludur'),
    body('soyad').trim().notEmpty().withMessage('Soyad zorunludur'),
    body('uzmanlik').trim().notEmpty().withMessage('Uzmanlik zorunludur'),
    body('poliklinikId').isInt().withMessage('Gecerli bir poliklinikId girin'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ hatalar: errors.array() });
    }
    try {
      const poliklinik = await Poliklinik.findByPk(req.body.poliklinikId);
      if (!poliklinik) {
        return res.status(404).json({ mesaj: 'Belirtilen poliklinik bulunamadi' });
      }
      const yeni = await Doktor.create({
        ad: req.body.ad,
        soyad: req.body.soyad,
        uzmanlik: req.body.uzmanlik,
        poliklinikId: req.body.poliklinikId,
      });
      return res.status(201).json(yeni);
    } catch (err) {
      return res.status(500).json({ mesaj: 'Doktor eklenemedi' });
    }
  }
);

// DELETE /api/doktorlar/:id (sadece admin)
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const doktor = await Doktor.findByPk(req.params.id);
    if (!doktor) {
      return res.status(404).json({ mesaj: 'Doktor bulunamadi' });
    }
    await doktor.destroy();
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ mesaj: 'Doktor silinemedi' });
  }
});

module.exports = router;
