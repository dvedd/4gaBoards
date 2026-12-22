const permissions = ['create', 'edit', 'move', 'delete', 'comment', 'listCreate', 'listEdit', 'listMove', 'listDelete'];

const validate = (roles) =>
  Array.isArray(roles) &&
  new Set(roles.filter((role) => role?.id).map((role) => role.id)).size === roles.filter((role) => role?.id).length &&
  roles.every(
    (role) =>
      role &&
      typeof role.name === 'string' &&
      role.name.trim().length > 0 &&
      role.name.length <= 200 &&
      (role.id === undefined || /^[0-9]+$/.test(role.id)) &&
      (role.description === undefined || (typeof role.description === 'string' && role.description.length <= 2000)) &&
      (role.color === undefined || (typeof role.color === 'string' && /^#[0-9a-f]{6}$/i.test(role.color))) &&
      role.permissions &&
      permissions.every((key) => typeof role.permissions[key] === 'boolean') &&
      (role.permissions.ignoreColumnLimit === undefined || typeof role.permissions.ignoreColumnLimit === 'boolean') &&
      Object.keys(role.permissions).every((key) => permissions.includes(key) || key === 'ignoreColumnLimit'),
  );

const list = async () => {
  const roles = await BoardRole.find().sort([{ position: 'ASC' }, { id: 'ASC' }]);
  return Promise.all(
    roles.map(async (role) => ({
      ...role,
      assignmentCount:
        (await BoardGroup.count({ roleId: role.id })) + (await BoardMembership.count(role.builtinKey ? { or: [{ roleId: role.id }, { roleId: null, role: role.builtinKey }] } : { roleId: role.id })),
    })),
  );
};

const assignmentValues = async (roleId) => {
  if (!roleId) return { roleId: null, rolePermissions: null };
  const role = await BoardRole.findOne(roleId);
  if (!role) throw { notEnoughRights: 'Not enough rights' };

  return { roleId: role.id, role: role.builtinKey || 'editor', rolePermissions: role.permissions, ...(role.builtinKey === 'viewer' && { canComment: false }) };
};

const persistRole = async (role, position, currentUser, connection) => {
  const existing = role.id && (await BoardRole.findOne(role.id).usingConnection(connection));
  if (existing?.builtinKey === 'viewer') return existing;

  const values = {
    position,
    name: role.name.trim(),
    ...(role.color !== undefined && { color: role.color.toLowerCase() }),
    permissions: { ...role.permissions, ignoreColumnLimit: role.permissions.ignoreColumnLimit === true },
    description: (role.description || '').trim(),
    updatedById: currentUser.id,
  };
  if (!role.id)
    return BoardRole.create({ ...values, createdById: currentUser.id })
      .usingConnection(connection)
      .fetch();
  const updated = await BoardRole.updateOne(role.id).set(values).usingConnection(connection);
  if (!updated) throw { insufficientPermissions: 'Unknown role' };

  await BoardMembership.update({ roleId: updated.id }).set({ rolePermissions: updated.permissions }).usingConnection(connection);
  return updated;
};

const persistRoles = async (roles, currentUser) => {
  await sails.getDatastore().transaction(async (connection) => {
    await sails.sendNativeQuery('SELECT pg_advisory_xact_lock(74248321)').usingConnection(connection);
    const previous = await BoardRole.find().usingConnection(connection);
    const removed = previous.filter((role) => !roles.some((next) => next.id === role.id));
    await Promise.all(
      removed.map(async (role) => {
        if (role.builtinKey === 'viewer') throw { insufficientPermissions: 'The default viewer role cannot be deleted' };
        if (
          (await BoardMembership.count(role.builtinKey ? { or: [{ roleId: role.id }, { roleId: null, role: role.builtinKey }] } : { roleId: role.id }).usingConnection(connection)) ||
          (await BoardGroup.count({ roleId: role.id }).usingConnection(connection))
        )
          throw { insufficientPermissions: 'Role is in use' };
        await BoardRole.destroyOne(role.id).usingConnection(connection);
      }),
    );
    const viewer = previous.find((role) => role.builtinKey === 'viewer');
    const ordered = roles.filter((role) => role.id !== viewer?.id);
    await Promise.all(ordered.map((role, index) => persistRole(role, index + 1, currentUser, connection)));
  });
};

const save = async (roles, currentUser) => {
  try {
    await persistRoles(roles, currentUser);
  } catch (error) {
    if (error.raw?.insufficientPermissions) throw error.raw;
    throw error;
  }

  const memberships = await BoardMembership.find();
  memberships.forEach((item) => sails.sockets.broadcast(`board:${item.boardId}`, 'boardMembershipUpdate', { item }));
};

module.exports = { validate, list, assignmentValues, save };
