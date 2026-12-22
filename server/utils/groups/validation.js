const fields = {
  createGroup: ['name', 'description', 'color'],
  updateGroup: ['id', 'name', 'description', 'color'],
  deleteGroup: ['id'],
  addMember: ['id', 'userId'],
  removeMember: ['id', 'userId'],
  assignBoard: ['id', 'boardId', 'roleId', 'columnLimit'],
  updateBoard: ['id', 'roleId', 'columnLimit'],
  removeBoard: ['id'],
};

const validField = (key, value) => {
  if (key === 'color') return value === undefined || (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value));
  if (key === 'name') return typeof value === 'string' && value.trim().length > 0 && value.length <= 200;
  if (key === 'description') return typeof value === 'string' && value.length <= 2000;
  if (key === 'columnLimit') return value === null || (Number.isInteger(value) && value > 0 && value <= 2147483647);
  return typeof value === 'string' && /^[0-9]+$/.test(value);
};

module.exports = (data) => {
  const allowed = data && Object.hasOwn(fields, data.operation) && fields[data.operation];
  return !!allowed && Object.keys(data).every((key) => key === 'operation' || allowed.includes(key)) && allowed.every((key) => validField(key, data[key]));
};
