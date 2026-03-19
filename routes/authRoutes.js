const express = require('express');
const { login, logout, verifyToken } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

// /auth/login - только POST
router
  .route('/login')
  .all(methodNotAllowed(['POST']))
  .post(login);

// /auth/logout - только POST
router
  .route('/logout')
  .all(methodNotAllowed(['POST']))
  .post(logout);

// /auth/verify - только GET
router
  .route('/verify')
  .all(methodNotAllowed(['GET']))
  .get(authMiddleware, verifyToken);

module.exports = router;