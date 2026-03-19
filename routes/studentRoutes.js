const express = require('express');
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent
} = require('../controllers/studentController');
const authMiddleware = require('../middleware/authMiddleware');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

// Все маршруты требуют авторизации
router.use(authMiddleware);

// Маршрут для /students (коллекция)
router
  .route('/')
  // Разрешённые методы: GET, POST
  .all(methodNotAllowed(['GET', 'POST']))
  .get(getAllStudents)
  .post(createStudent);

// Маршрут для /students/:id (конкретный студент)
router
  .route('/:id')
  // Разрешённые методы: GET, PUT, PATCH, DELETE
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']))
  .get(getStudentById)
  .put(updateStudent)
  .patch(patchStudent)
  .delete(deleteStudent);

module.exports = router;