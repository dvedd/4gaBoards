const fail = () => {
  throw { insufficientPermissions: 'Invalid group operation' };
};

const requireRecord = async (model, criteria, connection) => {
  const record = await model.findOne(criteria).usingConnection(connection);
  if (!record) fail();
  return record;
};

const roleValues = async (roleId, connection) => {
  const role = await requireRecord(BoardRole, roleId, connection);
  return { roleId: role.id, role: role.builtinKey || 'editor', rolePermissions: role.permissions, canComment: role.builtinKey === 'viewer' ? false : null };
};

const transaction = async (callback) => {
  try {
    return await sails.getDatastore().transaction(async (connection) => {
      // Serialize group reconciliation and personal overrides across server processes.
      await sails.sendNativeQuery('SELECT pg_advisory_xact_lock(74248321)').usingConnection(connection);
      return callback(connection);
    });
  } catch (error) {
    if (error.raw?.insufficientPermissions) throw error.raw;
    if (error.code === 'E_UNIQUE' || error.raw?.code === 'E_UNIQUE') fail();
    throw error;
  }
};

const list = async () => {
  const [groups, members, assignments, boards, users] = await Promise.all([Group.find().sort('name ASC'), GroupMembership.find(), BoardGroup.find(), Board.find(), User.find({ deletedAt: null })]);
  const activeIds = new Set(users.map((user) => user.id));
  const names = new Map(boards.map((board) => [board.id, board.name]));
  return groups.map((group) => ({
    ...group,
    userIds: members.filter((member) => member.groupId === group.id && activeIds.has(member.userId)).map((member) => member.userId),
    boards: assignments.filter((assignment) => assignment.groupId === group.id).map((assignment) => ({ ...assignment, boardName: names.get(assignment.boardId) })),
  }));
};

const inSeries = (items, callback) => items.reduce((pending, item) => pending.then(() => callback(item)), Promise.resolve());

module.exports = { fail, requireRecord, roleValues, transaction, list, inSeries };
