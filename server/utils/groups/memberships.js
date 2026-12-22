const { roleValues, inSeries } = require('./store');

const ensureProject = async (board, userId, prefs, connection) => {
  if (await ProjectMembership.findOne({ projectId: board.projectId, userId }).usingConnection(connection)) return;
  const [last] = await ProjectMembership.find({ userId }).sort('position DESC').limit(1).usingConnection(connection);
  await ProjectMembership.create({ projectId: board.projectId, userId, position: (last?.position || 0) + sails.config.custom.positionGap, isSubscribed: prefs?.subscribeToNewProjects || false }).usingConnection(
    connection,
  );
};

const apply = async (assignment, group, userId, context, reset = false) => {
  const { connection, currentUser, changes } = context;
  if (!(await User.findOne({ id: userId, deletedAt: null, isAdmin: false }).usingConnection(connection))) return;
  const previous = await BoardMembership.findOne({ boardId: assignment.boardId, userId }).usingConnection(connection);
  const preserve = !reset && previous?.boardGroupId === assignment.id && previous.isRoleOverridden;
  const values = { boardGroupId: assignment.id, groupName: group.name, groupColor: group.color, columnLimit: assignment.columnLimit, updatedById: currentUser.id, isRoleOverridden: !!preserve };
  if (!preserve) Object.assign(values, await roleValues(assignment.roleId, connection));

  const board = await Board.findOne(assignment.boardId).usingConnection(connection);
  const prefs = await UserPrefs.findOne(userId).usingConnection(connection);
  await ensureProject(board, userId, prefs, connection);
  const item = previous
    ? await BoardMembership.updateOne(previous.id).set(values).usingConnection(connection)
    : await BoardMembership.create({ ...values, boardId: board.id, userId, createdById: currentUser.id, isSubscribed: prefs?.subscribeToNewBoards || false })
        .usingConnection(connection)
        .fetch();
  changes.push({ item, previous, board, event: previous ? 'boardMembershipUpdate' : 'boardMembershipCreate' });
};

const cleanupProject = async (board, userId, connection) => {
  if (await ProjectManager.findOne({ projectId: board.projectId, userId }).usingConnection(connection)) return;
  const boards = await Board.find({ projectId: board.projectId }).usingConnection(connection);
  if (await BoardMembership.count({ boardId: boards.map((item) => item.id), userId }).usingConnection(connection)) return;
  await ProjectMembership.destroy({ projectId: board.projectId, userId }).usingConnection(connection);
};

const remove = async (criteria, context) => {
  const { connection, changes } = context;
  const memberships = await BoardMembership.find(criteria).usingConnection(connection);
  await inSeries(memberships, async (item) => {
    const board = await Board.findOne(item.boardId).usingConnection(connection);
    const cards = await Card.find({ boardId: item.boardId }).usingConnection(connection);
    await CardSubscription.destroy({ userId: item.userId, cardId: cards.map((card) => card.id) }).usingConnection(connection);
    await BoardMembership.destroyOne(item.id).usingConnection(connection);
    await cleanupProject(board, item.userId, connection);
    changes.push({ item, board, event: 'boardMembershipDelete' });
  });
};

const sync = async (assignment, group, context, reset = false) => {
  const members = await GroupMembership.find({ groupId: group.id }).usingConnection(context.connection);
  await inSeries(members, (member) => apply(assignment, group, member.userId, context, reset));
};

module.exports = { apply, remove, sync };
