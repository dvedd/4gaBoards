const { inSeries } = require('./store');

const activityTypes = {
  boardMembershipCreate: 'BOARD_USER_ADD',
  boardMembershipDelete: 'BOARD_USER_REMOVE',
  boardMembershipUpdate: 'BOARD_USER_UPDATE',
};

const changesAccess = ({ item, previous, event }) =>
  event !== 'boardMembershipUpdate' || !previous || ['roleId', 'role', 'canComment', 'columnLimit', 'boardGroupId', 'isRoleOverridden'].some((key) => item[key] !== previous[key]);

const recordActivity = async ({ item, event, board, previous }, currentUser) => {
  if (!changesAccess({ item, event, previous })) return;
  const user = await User.findOne(item.userId);
  if (!user || !board) return;
  const data = {
    boardMembershipId: item.id,
    boardId: board.id,
    userId: item.userId,
    userName: user.name,
    role: item.role,
    canComment: item.canComment,
    prevRole: previous?.role,
    prevCanComment: previous?.canComment,
  };
  await sails.helpers.actions.createOne.with({ values: { board, scope: Action.Scopes.BOARD, type: Action.Types[activityTypes[event]], data }, currentUser });
};

const notifyMembership = async (change, currentUser) => {
  const { item: previousItem, board } = change;
  const latest = await BoardMembership.findOne({ boardId: previousItem.boardId, userId: previousItem.userId });
  const item = latest || previousItem;
  let event = latest ? change.event : 'boardMembershipDelete';
  if (latest && (event === 'boardMembershipDelete' || latest.id !== previousItem.id)) event = 'boardMembershipCreate';
  if (!latest) {
    const manager = await ProjectManager.findOne({ projectId: board.projectId, userId: item.userId });
    if (!manager)
      await new Promise((resolve) => {
        sails.sockets.removeRoomMembersFromRooms(`@user:${item.userId}`, `board:${item.boardId}`, resolve);
      });
  }

  sails.sockets.broadcast(`board:${item.boardId}`, event, { item });
  sails.sockets.broadcast(`user:${item.userId}`, event, { item });
  await recordActivity(change, currentUser);
};

const publish = async (changes, currentUser) => {
  await inSeries(changes, (change) => notifyMembership(change, currentUser));
  const boardIds = [...new Set(changes.filter(changesAccess).map(({ item }) => item.boardId))];
  await inSeries(boardIds, (id) => sails.helpers.boards.updateMeta.with({ id, currentUser }));
};

const publishGroups = async (groups, request) => {
  const admins = await User.find({ isAdmin: true, deletedAt: null });
  admins.forEach((admin) => sails.sockets.broadcast(`user:${admin.id}`, 'coreSettingsUpdate', { item: { id: '0', groups } }, request));
};

module.exports = { publish, publishGroups };
