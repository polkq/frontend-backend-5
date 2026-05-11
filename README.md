# КР 5 — Фронтенд и бэкенд разработка

## Общая информация

В этой контрольной работе собраны практики **25, 26, 27 и 28**.  
Ниже фиксируется, что именно было сделано по каждой практике, какие инструменты использовались и как проверялась работоспособность.

---

## Практика 25. Инструменты сборки: Webpack и Vite

### Цель практики
Освоить современные инструменты сборки фронтенд-приложений и применить базовые техники оптимизации бандла:
- маршрутизация;
- lazy loading;
- анализ итогового бандла;
- проверка production-сборки.

### Что сделано
По требованиям практики 25 реализован рабочий React-проект на `Vite`:

1. **Создано приложение с маршрутизацией**  
   Реализованы маршруты:
   - `/` — главная страница;
   - `/about` — страница «О нас».

2. **Добавлен lazy loading маршрута**  
   Страница `/about` подключается через `React.lazy` и `Suspense`, что выносит модуль в отдельный чанк.

3. **Добавлен анализ бандла**  
   В `vite.config.js` подключён `rollup-plugin-visualizer`.  
   После сборки формируется отчёт: `dist/bundle-report.html`.

4. **Настроено разделение чанков**  
   В конфиге Vite добавлен `manualChunks` для vendor-зависимостей (`react`, `react-dom`, `react-router-dom`).

5. **Сделан запуск через один Docker + Docker Compose**  
   Проект собирается в Docker (multi-stage), а в runtime отдается через `nginx` в одном контейнере.

### Структура файлов практики 25
- `src/App.jsx` — маршруты и `lazy`-компонент;
- `src/pages/HomePage.jsx` — главная страница;
- `src/pages/AboutPage.jsx` — лениво загружаемая страница;
- `src/widgets/HeavyStats.jsx` — модуль для демонстрации отдельного чанка;
- `vite.config.js` — плагины и настройки сборки;
- `Dockerfile`, `docker-compose.yml`, `nginx.conf` — контейнеризация и запуск.

### Как запустить в одном контейнере
1. Сборка и запуск:
   - `docker compose up --build`
2. Открыть в браузере:
   - `http://localhost:8080`

### Как проверить критерии практики
1. **Маршруты**: перейти на `/` и `/about`.  
2. **Lazy loading**: открыть DevTools -> Network и убедиться, что чанк страницы `/about` загружается при переходе.  
3. **Анализ бандла**: после `npm run build` открыть `dist/bundle-report.html`.  
4. **Production-сборка**: команда `npm run build` выполняется без ошибок.

### Скриншоты по практике 25
**Отчёт анализатора бандла (`rollup-plugin-visualizer`)**

![Отчёт анализатора бандла](./photos/25/bundle_report.png)

**Главная страница сайта (`/`)**

![Главная страница](./photos/25/main_screen.png)

**Страница "О нас" (`/about`)**

![Страница О нас](./photos/25/about_us.png)

### Итог по практике 25
Практика реализована в коде и контейнеризирована: маршруты, lazy loading, анализ бандла и production-сборка настроены.  
Запуск проекта организован через один `docker-compose` сервис.

---

## Практика 26
### Цель практики
Реализовать GraphQL API для каталога книг на Apollo Server с типами `Book` и `Author`, включая связи между ними, запросы и мутации.

### Что сделано
1. **Поднят GraphQL-сервер на Apollo Server**  
   Добавлен сервер `server/graphql-server.js`, запуск через `npm run graphql:start`.

2. **Определена схема GraphQL**  
   Реализованы типы:
   - `Author` (поля: `id`, `name`, `books`);
   - `Book` (поля: `id`, `title`, `year`, `author`).

3. **Реализованы Query-поля по заданию**
   - `books` — получить все книги;
   - `book(id: ID!)` — получить книгу по `id`;
   - `authors` — получить всех авторов.

4. **Реализованы Mutation-поля по заданию**
   - `createAuthor(name: String!)`;
   - `createBook(title: String!, year: Int, authorId: ID!)`.

5. **Добавлены вложенные резолверы**
   - `Book.author` — возвращает автора книги;
   - `Author.books` — возвращает все книги автора.

6. **Интеграция в Docker Compose**
   - добавлен `Dockerfile.graphql`;
   - в `docker-compose.yml` добавлен сервис `graphql` на порту `4000`.

### Как запустить практики 25 + 26 одной командой
- `docker compose up --build`

После запуска:
- фронтенд (практика 25): `http://localhost:8080`
- Apollo Sandbox (практика 26): `http://localhost:4000`

### Минимальные запросы для проверки (Apollo Sandbox)
```graphql
query GetAllBooks {
  books {
    id
    title
    year
    author {
      id
      name
    }
  }
}
```

```graphql
query GetBookById {
  book(id: "1") {
    id
    title
    author {
      name
    }
  }
}
```

```graphql
query GetAllAuthors {
  authors {
    id
    name
    books {
      title
    }
  }
}
```

### Мутации для проверки
```graphql
mutation CreateAuthor {
  createAuthor(name: "Александр Пушкин") {
    id
    name
  }
}
```

```graphql
mutation CreateBook {
  createBook(title: "Капитанская дочка", year: 1836, authorId: "3") {
    id
    title
    author {
      name
    }
  }
}
```

### Что приложить в отчёт по практике 26
- скриншот запроса `books`;
- скриншот запроса `book(id: ...)`;
- скриншот запроса `authors`;
- при необходимости скриншоты выполнения мутаций.

### Скриншоты по практике 26
**Query: получение всех книг (`books`)**

![Query books](./photos/26/books.png)

**Query: получение книги по id (`book`)**

![Query book by id](./photos/26/book_id.png)

**Query: получение всех авторов (`authors`)**

![Query authors](./photos/26/authors.png)

**Mutation: создание автора (`createAuthor`)**

![Mutation createAuthor](./photos/26/mutation_author.png)

**Mutation: создание книги (`createBook`)**

![Mutation createBook](./photos/26/mutation_book.png)

## Практика 27
### Цель практики
Реализовать систему асинхронной обработки задач с использованием RabbitMQ: Producer API, Consumer-воркеры, retry с экспоненциальной задержкой и Dead Letter Queue.

### Что сделано
1. **RabbitMQ добавлен в Docker Compose**
   - сервис `rabbitmq` (`rabbitmq:3-management`);
   - порты: `5672` (AMQP) и `15672` (web UI).

2. **Реализован Producer (Express API)**
   - файл: `server/mq/producer-api.js`;
   - маршрут: `POST /tasks`;
   - принимает задачу вида `{ "type": "...", "payload": {...} }`;
   - публикует сообщение в RabbitMQ c `persistent: true`.

3. **Реализован Consumer-воркер**
   - файл: `server/mq/worker.js`;
   - читает сообщения из `tasks_queue`;
   - имитирует обработку через задержку и логирование.

4. **Добавлен Retry Logic**
   - минимум 3 попытки (`MAX_RETRIES = 3`);
   - экспоненциальная задержка (`1s`, `2s`, `4s`) + случайный джиттер;
   - счётчик попыток хранится в заголовке `x-retry-count`.

5. **Настроен Dead Letter Queue (DLQ)**
   - DLX: `tasks_dlx_exchange`;
   - DLQ: `tasks_dead_letter_queue`;
   - при исчерпании попыток сообщение `nack` без requeue и попадает в DLQ.

6. **Запуск нескольких воркеров**
   - сервис `worker` масштабируется через Compose;
   - для требования практики запускаются минимум 2 воркера одновременно.

### Основные файлы практики 27
- `server/mq/config.js` — константы очередей, retry и подключения;
- `server/mq/rabbit.js` — подключение к RabbitMQ и объявление topology;
- `server/mq/producer-api.js` — API-производитель задач;
- `server/mq/worker.js` — обработчик задач с retry и DLQ;
- `Dockerfile.mq` — контейнер для producer/worker;
- `docker-compose.yml` — оркестрация RabbitMQ, producer и worker.

### Как запускать (вместе с практиками 25 и 26)
1. Поднять все сервисы:
   - `docker compose up --build -d`
2. Запустить два воркера:
   - `docker compose up -d --scale worker=2`

Сервисы после запуска:
- фронтенд (практика 25): `http://localhost:8080`
- GraphQL (практика 26): `http://localhost:4000`
- Producer API (практика 27): `http://localhost:3001`
- RabbitMQ UI: `http://localhost:15672` (`guest/guest`)

### Пример отправки задач в очередь
```bash
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -d "{\"type\":\"email\",\"payload\":{\"to\":\"user@example.com\",\"subject\":\"Welcome\"}}"
```

### Что проверяется по практике 27
- задачи принимаются через `POST /tasks` и попадают в очередь;
- сообщения распределяются между двумя воркерами;
- при ошибках происходят повторные попытки с backoff;
- после исчерпания retry задача уходит в DLQ.

## Практика 28
### Выбранный вариант
**Вариант 1: Лендинг (PWA + SEO)**.

### Цель практики
Собрать итоговый проект КР5 в формате адаптивного лендинга с поддержкой PWA, SEO-оптимизацией и backend API с авторизацией `JWT + RBAC`.

### Что реализовано
1. **Адаптивный лендинг (mobile-first)**
   - новая страница `src/pages/LandingPage.jsx`;
   - блоки Hero, преимущества и форма заявки;
   - адаптивная сетка и стили в `src/styles.css`.

2. **PWA через Service Worker**
   - подключён `vite-plugin-pwa` в `vite.config.js`;
   - автоматическая регистрация Service Worker в `src/main.jsx`;
   - добавлен манифест и иконка `public/favicon.svg`.

3. **SEO-оптимизация**
   - в `index.html` добавлены: `title`, `meta description`, `canonical`, Open Graph-теги;
   - настроен `robots` для индексации.

4. **Backend API (Express + NoSQL)**
   - новый сервис `server/landing-api.js`;
   - хранилище `nedb-promises` (NoSQL) с файлами в `./data`;
   - endpoint формы `POST /leads` для сохранения заявок.

5. **JWT + RBAC**
   - `POST /auth/register`, `POST /auth/login`, `GET /auth/me`;
   - роли: `user` и `admin`;
   - защищённый админ-маршрут: `GET /admin/leads` (только `admin`).

6. **Запуск всего стека одной командой**
   - обновлён `docker-compose.yml`;
   - добавлен сервис `api` (порт `3002`);
   - приложение запускается одной командой `docker compose up --build -d`.

### Проверка практики 28
1. Открыть лендинг: `http://localhost:8080`
2. Проверить API:
   - `http://localhost:3002/health`
3. Проверить регистрацию/логин:
   - `POST /auth/register`
   - `POST /auth/login`
4. Проверить RBAC:
   - `GET /admin/leads` без admin-токена возвращает `403`
5. Проверить PWA/SEO:
   - в DevTools виден Service Worker и manifest;
   - в Lighthouse метрики можно снять на странице лендинга.

### Новые файлы для практики 28
- `server/landing-api.js`
- `src/pages/LandingPage.jsx`
- `public/favicon.svg`
- `.env.example`
- `data/.gitkeep`

### Скриншоты по практике 28
**Внешний вид лендинга**

![Главная страница лендинга](./photos/28/main_page.png)

---

## Вывод по КР5
КР5 реализована в одном проекте с запуском через `docker-compose`, включая:
- фронтенд (Vite + React, маршрутизация, lazy loading, PWA, SEO);
- GraphQL API (Apollo Server);
- RabbitMQ-пайплайн с Producer/Worker, retry и DLQ;
- backend API с JWT + RBAC и NoSQL-хранилищем.
