const can = (membership, permission, listId, lists = [], roles = []) => {
  if (!membership) return false;

  const role = roles.find((item) => (membership.roleId ? item.id === membership.roleId : item.builtinKey === membership.role));
  const permissions = role?.permissions || membership.rolePermissions;
  const legacy = membership.role === 'editor' && !permission.startsWith('list');
  const allowed = (permissions ? permissions[permission] === true : legacy) || (permission === 'comment' && membership.role === 'viewer' && membership.canComment);
  if (!allowed) return false;
  if (permissions?.ignoreColumnLimit === true || permission === 'comment' || !listId || membership.columnLimit === null || membership.columnLimit === undefined) return true;

  return [...lists]
    .sort((a, b) => a.position - b.position || a.id.length - b.id.length || a.id.localeCompare(b.id))
    .slice(0, membership.columnLimit)
    .some((list) => list.id === listId);
};

export default can;
