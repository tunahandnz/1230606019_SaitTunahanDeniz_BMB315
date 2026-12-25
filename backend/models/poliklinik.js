'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Poliklinik extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
      static associate(models) {
    Poliklinik.hasMany(models.Doktor, { foreignKey: 'poliklinikId', as: 'doktorlar' });
  }

  }
  Poliklinik.init({
    ad: DataTypes.STRING,
    aciklama: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Poliklinik',
  });
  return Poliklinik;
};