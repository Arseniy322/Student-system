require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Проверка подключения к БД перед запуском сервера
async function startServer() {
  try {
    const client = await pool.connect();
    console.log('✅ Подключение к базе данных подтверждено');
    client.release();

    app.use('/auth', authRoutes);
    app.use('/students', studentRoutes);

    app.get('/health', (req, res) => {
      res.json({
        status: 'OK',
        message: 'Сервер работает',
        database: 'connected',
        timestamp: new Date().toISOString()
      });
    });
// ... после всех маршрутов, но перед 404

// Обработка 405 для всех остальных случаев
app.use((req, res, next) => {
  // Пропускаем, если запрос уже обработан
  if (res.headersSent) return next();
  
  // Определяем возможные методы для данного пути
  // Это упрощённая версия - в реальном проекте нужно анализировать зарегистрированные маршруты
  const possibleMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  
  res.status(405).json({
    status: 'error',
    message: `Метод ${req.method} не разрешен для маршрута ${req.path}`,
    allowedMethods: possibleMethods,
    timestamp: new Date().toISOString()
  });
});
    // 404 для несуществующих маршрутов
    app.use((req, res) => {
      res.status(404).json({
        status: 'error',
        message: `Маршрут ${req.method} ${req.path} не найден`,
        timestamp: new Date().toISOString()
      });
    });

    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`\n🚀 Сервер запущен на http://localhost:${PORT}`);
      console.log(`📝 Health: http://localhost:${PORT}/health`);
      console.log(`🔐 Auth: http://localhost:${PORT}/auth/login`);
      console.log(`👥 Students: http://localhost:${PORT}/students\n`);
    });

  } catch (err) {
    console.error('❌ Ошибка при запуске:', err.message);
    process.exit(1);
  }
}

startServer();