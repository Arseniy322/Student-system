const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Токен не предоставлен или неверный формат',
      timestamp: new Date().toISOString()
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      status: 'error',
      message: err.name === 'TokenExpiredError' ? 'Срок действия токена истек' : 'Недействительный токен',
      timestamp: new Date().toISOString()
    });
  }
};