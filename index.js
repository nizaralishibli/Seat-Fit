'use strict';

const path = require('path');
const { Sequelize, DataTypes, Model } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'seatfit.sqlite'),
  logging: false,
});

/** Pengemudi: data ukuran tubuh. CRUD lengkap ada di model ini. */
class Pengemudi extends Model {}
Pengemudi.init(
  {
    nama: { type: DataTypes.STRING, allowNull: false },
    panjangTungkai: { type: DataTypes.FLOAT, allowNull: false }, // cm
    panjangLengan: { type: DataTypes.FLOAT, allowNull: false }, // cm
    tinggiDuduk: { type: DataTypes.FLOAT, allowNull: false }, // cm
  },
  { sequelize, modelName: 'Pengemudi', tableName: 'pengemudi' }
);

/** PengukuranPosisi: satu catatan evaluasi setelan duduk milik satu pengemudi. */
class PengukuranPosisi extends Model {}
PengukuranPosisi.init(
  {
    jenisKendaraan: { type: DataTypes.STRING, allowNull: false },
    jarakPedal: { type: DataTypes.FLOAT, allowNull: false },
    jarakSetir: { type: DataTypes.FLOAT, allowNull: false },
    recline: { type: DataTypes.FLOAT, allowNull: false },
    skor: { type: DataTypes.FLOAT, allowNull: false },
    kategori: { type: DataTypes.STRING, allowNull: false },
    hasil: { type: DataTypes.JSON, allowNull: false },
    penjelasan: { type: DataTypes.TEXT },
    sumberPenjelasan: { type: DataTypes.STRING },
  },
  { sequelize, modelName: 'PengukuranPosisi', tableName: 'pengukuran_posisi' }
);

// Relasi one-to-many: satu pengemudi punya banyak pengukuran.
Pengemudi.hasMany(PengukuranPosisi, { foreignKey: 'pengemudiId', as: 'pengukuran', onDelete: 'CASCADE', hooks: true });
PengukuranPosisi.belongsTo(Pengemudi, { foreignKey: 'pengemudiId', as: 'pengemudi' });

module.exports = { sequelize, Pengemudi, PengukuranPosisi };
