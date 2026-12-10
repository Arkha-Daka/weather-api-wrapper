// File: index.js
const app = require('./src/app');
const config = require('./src/config/config');

if (!process.env.VERCEL) {
  app.listen(config.PORT, () => {
    console.log(
      `[SERVER] Server berjalan di http://localhost:${config.PORT}`
    );
  });
}

module.exports = app;