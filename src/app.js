
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const weatherRoutes = require('./routes/weatherRoutes');
const rateLimiter = require('./middleware/rateLimiter');

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

app.use(cors({
  origin: '*', // Ganti dengan domain yang diizinkan jika perlu
  methods: ['GET'],
}));

app.use(express.json());

// Pasang Rate Limiter secara global
// Harus sebelum definisi route
app.use(rateLimiter);

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Weather API is running'
  });
});

app.get('/health', async (req, res) => {
  try {
    // Uji koneksi aktif ke Redis Server
    const redisPing = await redisClient.ping();
    const isRedisHealthy = redisPing === 'PONG';

    if (!isRedisHealthy) {
      return res.status(503).json({
        status: "ERROR",
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        dependencies: {
          redis: "disconnected"
        }
      });
    }

    res.status(200).json({
      status: "OK",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      dependencies: {
        redis: "connected"
      }
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      dependencies: {
        redis: "disconnected",
        error: error.message
      }
    });
  }
});

app.use('/weather', weatherRoutes);

module.exports = app;
