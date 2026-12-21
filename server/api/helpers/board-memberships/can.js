module.exports = {
  inputs: {
    membership: { type: 'ref' },
    permission: { type: 'string', required: true },
    listId: { type: 'string' },
  },

  async fn({ membership, permission, listId }) {
    if (!membership) return false;

    const role = membership.roleId ? await BoardRole.findOne(membership.roleId) : null;
    if (membership.roleId && !role) return false;
    const allowed = role ? role.permissions[permission] === true : membership.role === 'editor' || (permission === 'comment' && membership.canComment);
    if (!allowed) return false;
    if (!role || role.columnLimit === null || permission === 'comment' || !listId) return true;

    const lists = await List.find({ boardId: membership.boardId }).sort([{ position: 'ASC' }, { id: 'ASC' }]);
    return lists.slice(0, role.columnLimit).some((list) => list.id === listId);
  },
};
