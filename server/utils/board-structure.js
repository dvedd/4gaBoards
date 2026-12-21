const canCreateStructure = async (inputs, currentUser) => {
  if (currentUser.isAdmin) return true;
  if (inputs.importType) return false;
  if (!inputs.lists?.length) return true;

  const templates = await BoardTemplate.find({ isGlobal: true });
  return templates.some((template) => _.isEqual(template.data.lists, inputs.lists));
};

module.exports = { canCreateStructure };
