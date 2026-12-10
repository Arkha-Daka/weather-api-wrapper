
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100, // Maksimal 100 request per IP
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    res.status(429).json({
      error: true,
      message: 'Terlalu banyak permintaan dari IP ini. Silakan coba lagi setelah 15 menit.'
    });
  }
});

module.exports = limiter;
