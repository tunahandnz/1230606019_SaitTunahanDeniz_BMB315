'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Hasta', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      ad: {
        type: Sequelize.STRING
      },
      soyad: {
        type: Sequelize.STRING
      },
            email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      sifre: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      telefon: {
        type: Sequelize.STRING,
      },
      rol: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'hasta',
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Hasta');
  }
};