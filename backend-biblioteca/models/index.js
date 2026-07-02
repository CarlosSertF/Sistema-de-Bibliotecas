const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Leitor = require('./Leitor');
const Livro = require('./Livro');
const Emprestimo = require('./Emprestimo');

// 1. Relacionamento 1:1 entre Usuario e Leitor
// (Um leitor possui um perfil de usuário no sistema; um usuário do tipo leitor pertence a um cadastro de leitor)
Usuario.hasOne(Leitor, { foreignKey: 'usuario_id', as: 'perfil_leitor', onDelete: 'CASCADE' });
Leitor.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// 2. Relacionamento 1:N entre Leitor e Emprestimo
// (Um leitor pode realizar vários empréstimos)
Leitor.hasMany(Emprestimo, { foreignKey: 'leitor_id', as: 'emprestimos' });
Emprestimo.belongsTo(Leitor, { foreignKey: 'leitor_id', as: 'leitor' });

// 3. Relacionamento 1:N entre Livro e Emprestimo
// (Um livro específico pode estar presente em vários históricos de empréstimos)
Livro.hasMany(Emprestimo, { foreignKey: 'livro_id', as: 'historico_emprestimos' });
Emprestimo.belongsTo(Livro, { foreignKey: 'livro_id', as: 'livro' });

module.exports = {
  sequelize,
  Usuario,
  Leitor,
  Livro,
  Emprestimo
};