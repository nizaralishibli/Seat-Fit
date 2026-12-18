'use strict';

const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function mulai() {
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`SeatFit berjalan di http://localhost:${PORT}`);
  });
}

mulai().catch((err) => {
  console.error('Gagal memulai server:', err);
  process.exit(1);
});
