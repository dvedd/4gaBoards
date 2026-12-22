module.exports = {
  inputs: {
    membership: { type: 'ref' },
    permission: { type: 'string', required: true },
    listId: { type: 'string' },
    position: { type: 'number' },
  },

  async fn({ membership, permission, listId, position }) {
    if (!membership) return false;
    const user = await User.findOne({ id: membership.userId, deletedAt: null });
    if (user?.isAdmin) return true;

    const role = membership.roleId ? await BoardRole.findOne(membership.roleId) : await BoardRole.findOne({ builtinKey: membership.role });
    if (membership.roleId && !role) return false;
    const legacy = membership.role === 'editor' && !permission.startsWith('list');
    const allowed = (role ? role.permissions[permission] === true : legacy) || (permission === 'comment' && membership.role === 'viewer' && membership.canComment);
    if (!allowed) return false;
    if (role?.permissions.ignoreColumnLimit === true || membership.columnLimit === null || membership.columnLimit === undefined || permission === 'comment' || (!listId && position === undefined)) return true;

    const lists = await List.find({ boardId: membership.boardId }).sort([{ position: 'ASC' }, { id: 'ASC' }]);
    if (listId && !lists.slice(0, membership.columnLimit).some((list) => list.id === listId)) return false;
    return position === undefined || lists.filter((list) => list.id !== listId && list.position < position).length < membership.columnLimit;
  },
};
