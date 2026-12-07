const express = require('express');
const cors = require('cors');
const { faker } = require('@faker-js/faker');

const app = express();
const PORT = process.env.PORT || 3000;

// Разрешаем запросы с клиента (GitHub Pages, localhost)
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:8080',
  'http://localhost:3000',
  'https://fO-r-Ze.github.io/HW_Netology_JavaScript_RxJS'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.get('/messages/unread', (req, res) => {
  const count = faker.number.int({ min: 1, max: 5 });
  const messages = Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    from: faker.internet.email({ provider: 'example.com' }),
    subject: faker.lorem.sentence({ min: 3, max: 10 }),
    body: faker.lorem.paragraph(),
    received: Math.floor(Date.now() / 1000) - faker.number.int({ min: 0, max: 86400 }),
  }));

  res.json({
    status: 'ok',
    timestamp: Math.floor(Date.now() / 1000),
    messages,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});