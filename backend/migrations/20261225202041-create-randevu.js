'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Randevus', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
            hastaId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Hasta',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      doktorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Doktors',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      tarih: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      durum: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'bekliyor',
      },

      notlar: {
        type: Sequelize.TEXT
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
    await queryInterface.dropTable('Randevus');
  }
};