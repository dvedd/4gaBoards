const can = (membership, permission, listId, lists = []) => {
  if (!membership) return false;

  const allowed = membership.roleId ? membership.rolePermissions?.[permission] === true : membership.role === 'editor' || (permission === 'comment' && membership.canComment);
  if (!allowed) return false;
  if (permission === 'comment' || !listId || !membership.roleId || membership.columnLimit === null) return true;

  return [...lists]
    .sort((a, b) => a.position - b.position || a.id.length - b.id.length || a.id.localeCompare(b.id))
    .slice(0, membership.columnLimit)
    .some((list) => list.id === listId);
};

export default can;
