const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Emprestimo = sequelize.define('Emprestimo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  data_emprestimo: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  data_prevista_devolucao: {
    type: DataTypes.DATE,
    allowNull: false
  },
  data_real_devolucao: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('EM_ABERTO', 'DEVOLVIDO', 'ATRASADO'),
    allowNull: false,
    defaultValue: 'EM_ABERTO'
  }
});

module.exports = Emprestimo;