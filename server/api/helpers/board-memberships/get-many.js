const criteriaValidator = (value) => _.isArray(value) || _.isPlainObject(value);

module.exports = {
  inputs: {
    criteria: {
      type: 'json',
      custom: criteriaValidator,
    },
  },

  async fn(inputs) {
    const memberships = await BoardMembership.find(inputs.criteria).sort('id');
    if (!memberships.length) return memberships;

    const users = await User.find({ id: _.uniq(memberships.map((membership) => membership.userId)), deletedAt: null });
    const activeIds = new Set(users.map((user) => user.id));
    return memberships.filter((membership) => activeIds.has(membership.userId));
  },
};
