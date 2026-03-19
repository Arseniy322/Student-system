# Student API

REST API для управления студентами с JWT-авторизацией.

## Стек технологий
- Node.js + Express
- PostgreSQL 17
- JSON Web Tokens (JWT)
- Joi (валидация)
- bcryptjs (хеширование паролей)

## Как запустить
1. Установить PostgreSQL и создать базу данных `student_auth_db`.
2. Выполнить SQL-скрипт из `sql/init.sql` для создания таблиц.
3. Скопировать `.env.example` в `.env` и указать свои параметры БД.
4. `npm install`
5. `npm run dev`

## Маршруты API

### Авторизация
| Метод | Путь | Описание |
|-------|------|----------|
| POST | /auth/login | Вход, получение JWT |
| POST | /auth/logout | Выход (формально) |
| GET | /auth/verify | Проверка токена |

### Студенты (все требуют Bearer-токен)
| Метод | Путь | Описание |
|-------|------|----------|
| GET | /students | Список всех студентов |
| GET | /students/:id | Получить одного студента |
| POST | /students | Создать нового студента |
| PUT | /students/:id | Полностью обновить |
| PATCH | /students/:id | Частично обновить |
| DELETE | /students/:id | Удалить студента |

## Примеры запросов

### POST /auth/login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"student","password":"student123"}'