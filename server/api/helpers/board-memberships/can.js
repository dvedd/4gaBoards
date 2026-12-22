module.exports = {
  inputs: {
    membership: { type: 'ref' },
    permission: { type: 'string', required: true },
    listId: { type: 'string' },
  },

  async fn({ membership, permission, listId }) {
    if (!membership) return false;

    const role = membership.roleId ? await BoardRole.findOne(membership.roleId) : await BoardRole.findOne({ builtinKey: membership.role });
    if (membership.roleId && !role) return false;
    const legacy = membership.role === 'editor' && !permission.startsWith('list');
    const allowed = (role ? role.permissions[permission] === true : legacy) || (permission === 'comment' && membership.role === 'viewer' && membership.canComment);
    if (!allowed) return false;
    if (role?.permissions.ignoreColumnLimit === true || membership.columnLimit === null || membership.columnLimit === undefined || permission === 'comment' || !listId) return true;

    const lists = await List.find({ boardId: membership.boardId }).sort([{ position: 'ASC' }, { id: 'ASC' }]);
    return lists.slice(0, membership.columnLimit).some((list) => list.id === listId);
  },
};
