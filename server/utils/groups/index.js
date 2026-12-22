const memberships = require('./memberships');
const { publish, publishGroups } = require('./notifications');
const operations = require('./operations');
const { list, transaction, requireRecord, roleValues, fail, inSeries } = require('./store');
const validate = require('./validation');

const execute = async (data, currentUser, request) => {
  const changes = [];
  await transaction((connection) => operations[data.operation](data, { connection, currentUser, changes }));
  await publish(changes, currentUser);
  const groups = await list();
  await publishGroups(groups, request);
  return groups;
};

const individualValues = async (previous, values, inherit, connection) => {
  const next = { ...values };
  if (previous.boardGroupId) {
    const assignment = await requireRecord(BoardGroup, previous.boardGroupId, connection);
    if (values.columnLimit !== undefined && values.columnLimit !== assignment.columnLimit) fail();
    next.columnLimit = assignment.columnLimit;
    if (inherit) Object.assign(next, await roleValues(assignment.roleId, connection), { isRoleOverridden: false });
    else if (values.role !== undefined || values.roleId !== undefined || values.canComment !== undefined) next.isRoleOverridden = true;
  } else if (inherit) fail();

  const role = next.role || previous.role;
  if (role === 'editor') next.canComment = null;
  else if ((next.canComment === undefined ? previous.canComment : next.canComment) === null) next.canComment = false;
  return next;
};

const updateIndividual = async (id, values, inherit, currentUser) => {
  const changes = [];
  const item = await transaction(async (connection) => {
    const previous = await requireRecord(BoardMembership, id, connection);
    const next = await individualValues(previous, values, inherit, connection);
    const result = await BoardMembership.updateOne(id)
      .set({ ...next, updatedById: currentUser.id })
      .usingConnection(connection);
    const board = await Board.findOne(result.boardId).usingConnection(connection);
    changes.push({ item: result, previous, board, event: 'boardMembershipUpdate' });
    return result;
  });
  await publish(changes, currentUser);
  return item;
};

const removeDeletedUser = async (userId, currentUser) => {
  const changes = [];
  await transaction(async (connection) => {
    await GroupMembership.destroy({ userId }).usingConnection(connection);
    await memberships.remove({ userId, boardGroupId: { '!=': null } }, { connection, currentUser, changes });
  });
  await publish(changes, currentUser);
  await publishGroups(await list());
};

const detachAdministrator = async (userId, currentUser) => {
  const changes = [];
  await transaction(async (connection) => {
    await GroupMembership.destroy({ userId }).usingConnection(connection);
    const records = await BoardMembership.find({ userId, boardGroupId: { '!=': null } }).usingConnection(connection);
    await inSeries(records, async (previous) => {
      const item = await BoardMembership.updateOne(previous.id).set({ boardGroupId: null, groupName: null, groupColor: null, isRoleOverridden: false }).usingConnection(connection);
      const board = await Board.findOne(item.boardId).usingConnection(connection);
      changes.push({ item, previous, board, event: 'boardMembershipUpdate' });
    });
  });
  await publish(changes, currentUser);
  await publishGroups(await list());
};

module.exports = { validate, list, execute, updateIndividual, removeDeletedUser, detachAdministrator };
