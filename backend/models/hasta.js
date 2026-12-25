'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Hasta extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
      static associate(models) {
    Hasta.hasMany(models.Randevu, { foreignKey: 'hastaId', as: 'randevular' });
  }

  }
  Hasta.init({
    ad: DataTypes.STRING,
    soyad: DataTypes.STRING,
    email: DataTypes.STRING,
    sifre: DataTypes.STRING,
    telefon: DataTypes.STRING,
    rol: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Hasta',
    tableName: 'Hasta',
  });

  return Hasta;
};