module.exports = {
  attributes: {
    groupId: { model: 'Group', required: true, columnName: 'group_id' },
    userId: { model: 'User', required: true, unique: true, columnName: 'user_id' },
  },
  tableName: 'group_membership',
};
