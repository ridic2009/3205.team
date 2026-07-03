# Сервис асинхронной проверки списка URL

Бэкенд: Node.js + TypeScript + Express, хранение in-memory.
Фронтенд: React + TypeScript + Vite, стейт — Zustand.

## Запуск

Docker:

```bash
docker compose up --build
```

Приложение на http://localhost:8080 (nginx отдаёт фронтенд и проксирует `/api` на бэкенд).

Без Docker:

```bash
cd backend && npm install && npm run dev 
cd frontend && npm install && npm run dev
```

## API

- `POST /api/jobs` — создать задание: `{ "urls": ["https://..."] }` → `{ "jobId": "..." }`
- `GET /api/jobs` — список заданий: id, дата, статус, число URL, статистика
- `GET /api/jobs/:id` — детали: статус каждого URL, HTTP-код, ошибка, время и длительность
- `DELETE /api/jobs/:id` — отменить задание

## Как работает проверка

Для каждого URL выполняется HEAD-запрос (таймаут 10 с), перед сохранением
результата — случайная задержка 0–10 с. На одно задание — не более 5
одновременных запросов (пул воркеров), задания обрабатываются параллельно.

При отмене не начатые URL помечаются `cancelled`, уже начатые дорабатывают,
задание остаётся `cancelled`. Если все URL завершились ошибкой, задание
получает статус `failed`, иначе `completed`.

На фронтенде активное задание опрашивается раз в 1.5 с до конечного статуса.
При смене активного задания опрос предыдущего останавливается, запоздавшие
ответы по старому jobId игнорируются.

## Структура

```
backend/src/
  index.ts          Express-приложение
  routes/jobs.ts    эндпоинты и валидация
  processor.ts      фоновая обработка заданий
  store.ts          in-memory хранилище
  const/            константы
  helpers/          функции-хелперы
frontend/src/
  api/jobs.ts       вызовы API
  store/jobsStore.ts  Zustand-стор и опрос
  components/       UI-компонентты
  helpers/          тоже самое что и в backend
```
