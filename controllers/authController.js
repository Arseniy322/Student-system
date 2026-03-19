const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { loginSchema } = require('../utils/validation');
require('dotenv').config();

const login = async (req, res, next) => {
  try {
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(422).json({
        status: 'error',
        message: 'Ошибка валидации',
        errors: error.details.map(d => ({ field: d.path[0], message: d.message })),
        timestamp: new Date().toISOString()
      });
    }

    const { username, password } = req.body;

    const result = await pool.query('SELECT id, username, password_hash FROM users WHERE username = $1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Неверное имя пользователя или пароль',
        timestamp: new Date().toISOString()
      });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({
        status: 'error',
        message: 'Неверное имя пользователя или пароль',
        timestamp: new Date().toISOString()
      });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      status: 'success',
      message: 'Вход выполнен успешно',
      data: { token, user: { id: user.id, username: user.username } },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  res.json({
    status: 'success',
    message: 'Выход выполнен. Токен должен быть удалён клиентом.',
    timestamp: new Date().toISOString()
  });
};

const verifyToken = (req, res) => {
  res.json({
    status: 'success',
    message: 'Токен действителен',
    data: { user: req.user },
    timestamp: new Date().toISOString()
  });
};

module.exports = { login, logout, verifyToken };