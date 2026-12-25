const express = require('express');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Randevu, Doktor, Poliklinik, Hasta } = require('../../models');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// Tum randevu uclari giris gerektirir
router.use(verifyToken);

// GET /api/randevular (arama + durum filtresi + sayfalama)
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const offset = (page - 1) * limit;
    const durum = (req.query.durum || '').trim();
    const search = (req.query.search || '').trim();

    const where = {};
    // Hasta sadece kendi randevularini gorur, admin hepsini gorur
    if (req.user.rol !== 'admin') {
      where.hastaId = req.user.id;
    }
    if (durum) {
      where.durum = durum;
    }
    if (search) {
      where.notlar = { [Op.like]: `%${search}%` };
    }

    const { count, rows } = await Randevu.findAndCountAll({
      where,
      include: [
        { model: Hasta, as: 'hasta', attributes: ['id', 'ad', 'soyad', 'email'] },
        {
          model: Doktor,
          as: 'doktor',
          attributes: ['id', 'ad', 'soyad', 'uzmanlik'],
          include: [{ model: Poliklinik, as: 'poliklinik', attributes: ['id', 'ad'] }],
        },
      ],
      limit,
      offset,
      order: [['tarih', 'DESC']],
    });

    return res.status(200).json({
      veri: rows,
      toplam: count,
      sayfa: page,
      toplamSayfa: Math.ceil(count / limit),
    });
  } catch (err) {
    return res.status(500).json({ mesaj: 'Randevular getirilemedi' });
  }
});

// GET /api/randevular/:id
router.get('/:id', async (req, res) => {
  try {
    const randevu = await Randevu.findByPk(req.params.id, {
      include: [
        { model: Hasta, as: 'hasta', attributes: ['id', 'ad', 'soyad', 'email'] },
        {
          model: Doktor,
          as: 'doktor',
          attributes: ['id', 'ad', 'soyad', 'uzmanlik'],
          include: [{ model: Poliklinik, as: 'poliklinik', attributes: ['id', 'ad'] }],
        },
      ],
    });
    if (!randevu) {
      return res.status(404).json({ mesaj: 'Randevu bulunamadi' });
    }
    if (req.user.rol !== 'admin' && randevu.hastaId !== req.user.id) {
      return res.status(403).json({ mesaj: 'Bu randevuyu goruntuleme yetkiniz yok' });
    }
    return res.status(200).json(randevu);
  } catch (err) {
    return res.status(500).json({ mesaj: 'Randevu getirilemedi' });
  }
});

// POST /api/randevular
router.post(
  '/',
  [
    body('doktorId').isInt().withMessage('Gecerli bir doktorId girin'),
    body('tarih').isISO8601().withMessage('Gecerli bir tarih formati girin'),
    body('notlar').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ hatalar: errors.array() });
    }
    try {
      const doktor = await Doktor.findByPk(req.body.doktorId);
      if (!doktor) {
        return res.status(404).json({ mesaj: 'Secilen doktor bulunamadi' });
      }
      const yeni = await Randevu.create({
        hastaId: req.user.id,
        doktorId: req.body.doktorId,
        tarih: req.body.tarih,
        durum: 'bekliyor',
        notlar: req.body.notlar || null,
      });
      return res.status(201).json(yeni);
    } catch (err) {
      return res.status(500).json({ mesaj: 'Randevu olusturulamadi' });
    }
  }
);

// PUT /api/randevular/:id
router.put(
  '/:id',
  [
    body('tarih').optional().isISO8601().withMessage('Gecerli bir tarih girin'),
    body('durum').optional().isIn(['bekliyor', 'onaylandi', 'iptal']).withMessage('Gecersiz durum'),
    body('notlar').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ hatalar: errors.array() });
    }
    try {
      const randevu = await Randevu.findByPk(req.params.id);
      if (!randevu) {
        return res.status(404).json({ mesaj: 'Randevu bulunamadi' });
      }
      if (req.user.rol !== 'admin' && randevu.hastaId !== req.user.id) {
        return res.status(403).json({ mesaj: 'Bu randevuyu guncelleme yetkiniz yok' });
      }
      await randevu.update({
        tarih: req.body.tarih ?? randevu.tarih,
        durum: req.body.durum ?? randevu.durum,
        notlar: req.body.notlar ?? randevu.notlar,
      });
      return res.status(200).json(randevu);
    } catch (err) {
      return res.status(500).json({ mesaj: 'Randevu guncellenemedi' });
    }
  }
);

// DELETE /api/randevular/:id
router.delete('/:id', async (req, res) => {
  try {
    const randevu = await Randevu.findByPk(req.params.id);
    if (!randevu) {
      return res.status(404).json({ mesaj: 'Randevu bulunamadi' });
    }
    if (req.user.rol !== 'admin' && randevu.hastaId !== req.user.id) {
      return res.status(403).json({ mesaj: 'Bu randevuyu silme yetkiniz yok' });
    }
    await randevu.destroy();
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ mesaj: 'Randevu silinemedi' });
  }
});

module.exports = router;
