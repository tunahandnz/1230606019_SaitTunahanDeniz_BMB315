'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Doktor extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
      static associate(models) {
    Doktor.belongsTo(models.Poliklinik, { foreignKey: 'poliklinikId', as: 'poliklinik' });
    Doktor.hasMany(models.Randevu, { foreignKey: 'doktorId', as: 'randevular' });
  }

  }
  Doktor.init({
    ad: DataTypes.STRING,
    soyad: DataTypes.STRING,
    uzmanlik: DataTypes.STRING,
    poliklinikId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Doktor',
  });
  return Doktor;
};