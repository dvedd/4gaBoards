module.exports = {
  attributes: {
    name: { type: 'string', required: true },
    description: { type: 'string', defaultsTo: '' },
    color: { type: 'string', defaultsTo: '#3b82f6', regex: /^#[0-9a-f]{6}$/i },
    createdById: { model: 'User', required: true, columnName: 'created_by_id' },
  },
  tableName: 'user_group',
};
