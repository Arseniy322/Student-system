const errorHandler = (err, req, res, next) => {
  console.error('Ошибка:', err.stack);

  // Ошибка парсинга JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      status: 'error',
      message: 'Некорректный JSON в теле запроса',
      timestamp: new Date().toISOString()
    });
  }

  // Ошибки БД
  if (err.code) {
    let message = 'Ошибка базы данных';
    let status = 500;
    if (err.code === '23505') {
      message = 'Нарушение уникальности (дубликат записи)';
      status = 409;
    } else if (err.code === '23503') {
      message = 'Нарушение внешнего ключа';
      status = 400;
    }
    return res.status(status).json({
      status: 'error',
      message,
      detail: process.env.NODE_ENV === 'development' ? err.message : undefined,
      timestamp: new Date().toISOString()
    });
  }

  // По умолчанию 500
  res.status(500).json({
    status: 'error',
    message: 'Внутренняя ошибка сервера',
    detail: process.env.NODE_ENV === 'development' ? err.message : undefined,
    timestamp: new Date().toISOString()
  });
};

module.exports = errorHandler;