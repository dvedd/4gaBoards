module.exports = {
  attributes: {
    position: { type: 'number', defaultsTo: 1 },
    name: { type: 'string', required: true },
    description: { type: 'string', defaultsTo: '' },
    color: { type: 'string', defaultsTo: '#eab308', regex: /^#[0-9a-f]{6}$/i },
    builtinKey: { type: 'string', allowNull: true, columnName: 'builtin_key' },
    permissions: { type: 'json', required: true },
    createdById: { model: 'User', required: true, columnName: 'created_by_id' },
    updatedById: { model: 'User', columnName: 'updated_by_id' },
  },
  tableName: 'board_role',
};
