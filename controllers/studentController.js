const pool = require('../config/db');
const {
  studentCreateSchema,
  studentUpdateSchema,
  studentPatchSchema
} = require('../utils/validation');

const getAllStudents = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, full_name, group_name, email, age, active, created_at FROM students ORDER BY id'
    );
    res.json({
      status: 'success',
      data: result.rows,
      count: result.rows.length,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

const getStudentById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'ID должен быть положительным целым числом',
        timestamp: new Date().toISOString()
      });
    }

    const result = await pool.query(
      'SELECT id, full_name, group_name, email, age, active, created_at FROM students WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Студент с ID ${id} не найден`,
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      status: 'success',
      data: result.rows[0],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const { error, value } = studentCreateSchema.validate(req.body);
    if (error) {
      return res.status(422).json({
        status: 'error',
        message: 'Ошибка валидации',
        errors: error.details.map(d => ({ field: d.path[0], message: d.message })),
        timestamp: new Date().toISOString()
      });
    }

    const { full_name, group_name, email, age, active = true } = value;

    // Проверка уникальности email
    const existing = await pool.query('SELECT id FROM students WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Студент с таким email уже существует',
        timestamp: new Date().toISOString()
      });
    }

    const result = await pool.query(
      `INSERT INTO students (full_name, group_name, email, age, active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, group_name, email, age, active, created_at`,
      [full_name, group_name, email, age, active]
    );

    res.status(201).json({
      status: 'success',
      message: 'Студент создан',
      data: result.rows[0],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'ID должен быть положительным целым числом',
        timestamp: new Date().toISOString()
      });
    }

    const { error, value } = studentUpdateSchema.validate(req.body);
    if (error) {
      return res.status(422).json({
        status: 'error',
        message: 'Ошибка валидации',
        errors: error.details.map(d => ({ field: d.path[0], message: d.message })),
        timestamp: new Date().toISOString()
      });
    }

    // Проверка существования
    const existingStudent = await pool.query('SELECT id FROM students WHERE id = $1', [id]);
    if (existingStudent.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Студент с ID ${id} не найден`,
        timestamp: new Date().toISOString()
      });
    }

    // Проверка уникальности email (если меняется)
    const { full_name, group_name, email, age, active } = value;
    const emailCheck = await pool.query(
      'SELECT id FROM students WHERE email = $1 AND id != $2',
      [email, id]
    );
    if (emailCheck.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Студент с таким email уже существует',
        timestamp: new Date().toISOString()
      });
    }

    const result = await pool.query(
      `UPDATE students
       SET full_name = $1, group_name = $2, email = $3, age = $4, active = $5
       WHERE id = $6
       RETURNING id, full_name, group_name, email, age, active, created_at`,
      [full_name, group_name, email, age, active, id]
    );

    res.json({
      status: 'success',
      message: 'Студент полностью обновлен',
      data: result.rows[0],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

const patchStudent = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'ID должен быть положительным целым числом',
        timestamp: new Date().toISOString()
      });
    }

    const { error, value } = studentPatchSchema.validate(req.body);
    if (error) {
      return res.status(422).json({
        status: 'error',
        message: 'Ошибка валидации',
        errors: error.details.map(d => ({ field: d.path[0], message: d.message })),
        timestamp: new Date().toISOString()
      });
    }

    const existing = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Студент с ID ${id} не найден`,
        timestamp: new Date().toISOString()
      });
    }

    if (value.email) {
      const emailCheck = await pool.query(
        'SELECT id FROM students WHERE email = $1 AND id != $2',
        [value.email, id]
      );
      if (emailCheck.rows.length > 0) {
        return res.status(409).json({
          status: 'error',
          message: 'Студент с таким email уже существует',
          timestamp: new Date().toISOString()
        });
      }
    }

    const student = existing.rows[0];
    const updated = {
      full_name: value.full_name ?? student.full_name,
      group_name: value.group_name ?? student.group_name,
      email: value.email ?? student.email,
      age: value.age ?? student.age,
      active: value.active ?? student.active
    };

    const result = await pool.query(
      `UPDATE students
       SET full_name = $1, group_name = $2, email = $3, age = $4, active = $5
       WHERE id = $6
       RETURNING id, full_name, group_name, email, age, active, created_at`,
      [updated.full_name, updated.group_name, updated.email, updated.age, updated.active, id]
    );

    res.json({
      status: 'success',
      message: 'Студент частично обновлен',
      data: result.rows[0],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'ID должен быть положительным целым числом',
        timestamp: new Date().toISOString()
      });
    }

    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Студент с ID ${id} не найден`,
        timestamp: new Date().toISOString()
      });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent
};