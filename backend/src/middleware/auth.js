const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mesaj: 'Yetkilendirme tokeni bulunamadi' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, rol }
    return next();
  } catch (err) {
    return res.status(401).json({ mesaj: 'Gecersiz veya suresi dolmus token' });
  }
};

const requireRole = (...roller) => (req, res, next) => {
  if (!req.user || !roller.includes(req.user.rol)) {
    return res.status(403).json({ mesaj: 'Bu islem icin yetkiniz yok' });
  }
  return next();
};

module.exports = { verifyToken, requireRole };
