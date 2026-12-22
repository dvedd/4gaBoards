const memberships = require('./memberships');
const { fail, requireRecord, roleValues, inSeries } = require('./store');

const createGroup = async (data, context) => {
  await Group.create({ name: data.name.trim(), description: data.description.trim(), ...(data.color !== undefined && { color: data.color.toLowerCase() }), createdById: context.currentUser.id }).usingConnection(
    context.connection,
  );
};

const updateGroup = async (data, context) => {
  await requireRecord(Group, data.id, context.connection);
  const group = await Group.updateOne(data.id)
    .set({ name: data.name.trim(), description: data.description.trim(), ...(data.color !== undefined && { color: data.color.toLowerCase() }) })
    .usingConnection(context.connection);
  const assignments = await BoardGroup.find({ groupId: data.id }).usingConnection(context.connection);
  await inSeries(assignments, (assignment) => memberships.sync(assignment, group, context));
};

const deleteGroup = async (data, context) => {
  await requireRecord(Group, data.id, context.connection);
  const assignments = await BoardGroup.find({ groupId: data.id }).usingConnection(context.connection);
  await inSeries(assignments, (assignment) => memberships.remove({ boardGroupId: assignment.id }, context));
  await BoardGroup.destroy({ groupId: data.id }).usingConnection(context.connection);
  await GroupMembership.destroy({ groupId: data.id }).usingConnection(context.connection);
  await Group.destroyOne(data.id).usingConnection(context.connection);
};

const addMember = async (data, context) => {
  const group = await requireRecord(Group, data.id, context.connection);
  const user = await requireRecord(User, { id: data.userId, deletedAt: null }, context.connection);
  if (user.isAdmin || (await GroupMembership.findOne({ userId: user.id }).usingConnection(context.connection))) fail();
  await GroupMembership.create({ groupId: group.id, userId: user.id }).usingConnection(context.connection);

  const assignments = await BoardGroup.find({ groupId: group.id }).usingConnection(context.connection);
  await inSeries(assignments, (assignment) => memberships.apply(assignment, group, user.id, context, true));
};

const removeMember = async (data, context) => {
  const member = await requireRecord(GroupMembership, { groupId: data.id, userId: data.userId }, context.connection);
  const assignments = await BoardGroup.find({ groupId: data.id }).usingConnection(context.connection);
  await inSeries(assignments, (assignment) => memberships.remove({ boardGroupId: assignment.id, userId: data.userId }, context));
  await GroupMembership.destroyOne(member.id).usingConnection(context.connection);
};

const assignBoard = async (data, context) => {
  const group = await requireRecord(Group, data.id, context.connection);
  await requireRecord(Board, data.boardId, context.connection);
  await roleValues(data.roleId, context.connection);
  if (await BoardGroup.findOne({ groupId: group.id, boardId: data.boardId }).usingConnection(context.connection)) fail();

  const assignment = await BoardGroup.create({ groupId: group.id, boardId: data.boardId, roleId: data.roleId, columnLimit: data.columnLimit }).usingConnection(context.connection).fetch();
  await memberships.sync(assignment, group, context, true);
};

const updateBoard = async (data, context) => {
  const previous = await requireRecord(BoardGroup, data.id, context.connection);
  const group = await requireRecord(Group, previous.groupId, context.connection);
  await roleValues(data.roleId, context.connection);
  const assignment = await BoardGroup.updateOne(data.id).set({ roleId: data.roleId, columnLimit: data.columnLimit }).usingConnection(context.connection);
  await memberships.sync(assignment, group, context);
};

const removeBoard = async (data, context) => {
  await requireRecord(BoardGroup, data.id, context.connection);
  await memberships.remove({ boardGroupId: data.id }, context);
  await BoardGroup.destroyOne(data.id).usingConnection(context.connection);
};

module.exports = { createGroup, updateGroup, deleteGroup, addMember, removeMember, assignBoard, updateBoard, removeBoard };
