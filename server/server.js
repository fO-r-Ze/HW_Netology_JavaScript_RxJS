const express = require('express');
const cors = require('cors');
const { faker } = require('@faker-js/faker');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS работает с origin = scheme://host:port.
// Путь (/HW_Netology_JavaScript_RxJS/) в origin НЕ входит.
// Регистр хоста — всегда нижний, как его присылает браузер.
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'https://fo-r-ze.github.io',
  'http://localhost:8080',
  'http://localhost:3000',
]
  .filter(Boolean)
  .map((s) => s.trim().replace(/\/+$/, ''));

console.log('[CORS] Allowed origins:', allowedOrigins);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);           // curl, health-check
    const normalized = origin.replace(/\/+$/, '');

    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }

    // ВАЖНО: не Error — иначе preflight упадёт с 500 без CORS-заголовков
    console.warn(
      `[CORS] Rejected origin: "${origin}". Allowed: ${allowedOrigins.join(', ') || '(none)'}`,
    );
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept', 'X-Requested-With'],
};

app.options('*', cors(corsOptions));   // preflight на любой путь
app.use(cors(corsOptions));

app.get('/messages/unread', (req, res) => {
  const count = faker.number.int({ min: 1, max: 5 });
  const messages = Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    from: faker.internet.email({ provider: 'example.com' }),
    subject: faker.lorem.sentence({ min: 3, max: 10 }),
    body: faker.lorem.paragraph(),
    received:
      Math.floor(Date.now() / 1000) - faker.number.int({ min: 0, max: 86400 }),
  }));

  res.json({
    status: 'ok',
    timestamp: Math.floor(Date.now() / 1000),
    messages,
  });
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'polling-server' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});