const express = require('express');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Poliklinik, Doktor } = require('../../models');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/poliklinikler (arama + sayfalama)
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const offset = (page - 1) * limit;
    const search = (req.query.search || '').trim();

    const where = search ? { ad: { [Op.like]: `%${search}%` } } : {};

    const { count, rows } = await Poliklinik.findAndCountAll({
      where,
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
    return res.status(500).json({ mesaj: 'Poliklinikler getirilemedi' });
  }
});

// GET /api/poliklinikler/:id
router.get('/:id', async (req, res) => {
  try {
    const poliklinik = await Poliklinik.findByPk(req.params.id, {
      include: [{ model: Doktor, as: 'doktorlar' }],
    });
    if (!poliklinik) {
      return res.status(404).json({ mesaj: 'Poliklinik bulunamadi' });
    }
    return res.status(200).json(poliklinik);
  } catch (err) {
    return res.status(500).json({ mesaj: 'Poliklinik getirilemedi' });
  }
});

// POST /api/poliklinikler (sadece admin)
router.post(
  '/',
  verifyToken,
  requireRole('admin'),
  [
    body('ad').trim().notEmpty().withMessage('Poliklinik adi zorunludur'),
    body('aciklama').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ hatalar: errors.array() });
    }
    try {
      const yeni = await Poliklinik.create({
        ad: req.body.ad,
        aciklama: req.body.aciklama || null,
      });
      return res.status(201).json(yeni);
    } catch (err) {
      return res.status(500).json({ mesaj: 'Poliklinik eklenemedi' });
    }
  }
);

// DELETE /api/poliklinikler/:id (sadece admin)
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const poliklinik = await Poliklinik.findByPk(req.params.id);
    if (!poliklinik) {
      return res.status(404).json({ mesaj: 'Poliklinik bulunamadi' });
    }
    await poliklinik.destroy();
    return res.status(204).send();
  } catch (err) {
    return res.status(400).json({ mesaj: 'Bu poliklinige bagli doktorlar oldugu icin silinemez' });
  }
});

module.exports = router;
