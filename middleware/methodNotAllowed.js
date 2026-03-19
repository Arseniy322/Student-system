// middleware/methodNotAllowed.js

/**
 * Middleware для проверки разрешённых методов
 * @param {string[]} allowedMethods - массив разрешённых HTTP методов (GET, POST, PUT, PATCH, DELETE)
 */
const methodNotAllowed = (allowedMethods) => {
  return (req, res, next) => {
    // Нормализуем метод к верхнему регистру
    const method = req.method.toUpperCase();
    
    // Приводим все разрешённые методы к верхнему регистру
    const allowed = allowedMethods.map(m => m.toUpperCase());
    
    // Если текущий метод не в списке разрешённых
    if (!allowed.includes(method)) {
      return res.status(405).json({
        status: 'error',
        message: `Метод ${method} не разрешен для маршрута ${req.path}`,
        allowedMethods: allowed,
        timestamp: new Date().toISOString()
      });
    }
    
    // Если метод разрешён, продолжаем
    next();
  };
};

module.exports = methodNotAllowed;