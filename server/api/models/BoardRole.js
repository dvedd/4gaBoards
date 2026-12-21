module.exports = {
  attributes: {
    name: { type: 'string', required: true },
    description: { type: 'string', defaultsTo: '' },
    builtinKey: { type: 'string', allowNull: true, columnName: 'builtin_key' },
    permissions: { type: 'json', required: true },
    createdById: { model: 'User', required: true, columnName: 'created_by_id' },
    updatedById: { model: 'User', columnName: 'updated_by_id' },
  },
  tableName: 'board_role',
};
