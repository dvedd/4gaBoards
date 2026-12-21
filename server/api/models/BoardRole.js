module.exports = {
  attributes: {
    name: { type: 'string', required: true },
    permissions: { type: 'json', required: true },
    columnLimit: { type: 'number', allowNull: true, columnName: 'column_limit' },
    createdById: { model: 'User', required: true, columnName: 'created_by_id' },
    updatedById: { model: 'User', columnName: 'updated_by_id' },
  },
  tableName: 'board_role',
};
