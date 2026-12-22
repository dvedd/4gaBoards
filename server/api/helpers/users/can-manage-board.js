module.exports = {
  inputs: {
    user: { type: 'ref', required: true },
    board: { type: 'ref', required: true },
  },

  async fn({ user, board }) {
    if (await sails.helpers.users.isProjectManager(user.id, board.projectId)) return true;
    return !!user.isAdmin && !!(await BoardMembership.findOne({ boardId: board.id, userId: user.id }));
  },
};
