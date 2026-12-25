'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Randevu extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
      static associate(models) {
    Randevu.belongsTo(models.Hasta, { foreignKey: 'hastaId', as: 'hasta' });
    Randevu.belongsTo(models.Doktor, { foreignKey: 'doktorId', as: 'doktor' });
  }

  }
  Randevu.init({
    hastaId: DataTypes.INTEGER,
    doktorId: DataTypes.INTEGER,
    tarih: DataTypes.DATE,
    durum: DataTypes.STRING,
    notlar: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Randevu',
  });
  return Randevu;
};