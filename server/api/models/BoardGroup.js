module.exports = {
  attributes: {
    groupId: { model: 'Group', required: true, columnName: 'group_id' },
    boardId: { model: 'Board', required: true, columnName: 'board_id' },
    roleId: { model: 'BoardRole', required: true, columnName: 'role_id' },
    columnLimit: { type: 'number', allowNull: true, columnName: 'column_limit' },
  },
  tableName: 'board_group',
};
