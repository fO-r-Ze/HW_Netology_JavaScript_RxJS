# AHJ — RxJS Polling

Виджет периодического опроса сервера о новых непрочитанных сообщениях на RxJS.
Клиент собирается через Webpack и публикуется на GitHub Pages, сервер размещён на Render.

[![Deploy client to GitHub Pages](https://github.com/fO-r-Ze/HW_Netology_JavaScript_RxJS/actions/workflows/deploy.yml/badge.svg)](https://github.com/fO-r-Ze/HW_Netology_JavaScript_RxJS/actions/workflows/deploy.yml)

- **GitHub Pages:** https://fO-r-Ze.github.io/HW_Netology_JavaScript_RxJS/
- **API (Render):** https://hw-netology-javascript-rxjs.onrender.com/messages/unread

## Возможности

- Опрос сервера каждые 5 секунд с **немедленным первым запросом** (`timer(0, 5000)`).
- Использование `exhaustMap` вместо `switchMap` — защищает от обрыва долгих запросов, если сервер отвечает дольше 5 секунд (актуально для «холодного старта» на бесплатном Render).
- Новые сообщения добавляются сверху, дубликаты фильтруются по `id`.
- `subject` обрезается до 15 символов, дата — в формате `ЧЧ:ММ ДД.ММ.ГГГГ`.
- Ошибки сервера трактуются как «нет новых сообщений» (`catchError → of([])`).
- Клик по строке — модалка с отправителем, датой и полным текстом.
- Кнопка «Ответить» раскрывает поле ввода и «Отправить» → модалка «Функционал не реализован».
- Модалки закрываются по `×`, оверлею и `Esc`.

## Запуск локально

Сервер (терминал 1):

```bash
cd server
npm install
npm start          # http://localhost:3000
```

Клиент (терминал 2):

```bash
cd client
npm install
npm start          # http://localhost:8080
```

В `client/src/js/app.js` для локальной разработки укажите:

```js
const API_URL = 'http://localhost:3000/messages/unread';
```

## Деплой

**Сервер → Render:** Web Service, Root Directory `server`, Build `npm install`, Start `npm start`.
Переменная окружения: `FRONTEND_URL = https://fO-r-Ze.github.io`

**Клиент → GitHub Pages:** пуш в `main` → Actions собирает `client/` и публикует `dist/`.
В `API_URL` должен быть адрес Render со схемой `https://`.

## Структура

```
├── server/          # Express + Faker, endpoint GET /messages/unread
├── client/          # Webpack + RxJS
│   ├── src/js/app.js
│   ├── src/css/style.css
│   └── index.html
└── .github/workflows/deploy.yml
```

## Заметки

- Render Free «засыпает» после 15 минут простоя — первый запрос может занять до 60 секунд.
- Отправка ответов не реализована по условию задания.