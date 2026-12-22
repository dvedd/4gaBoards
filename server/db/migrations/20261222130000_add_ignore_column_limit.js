module.exports.up = async (knex) => {
  const defaults = JSON.stringify({ ignoreColumnLimit: false });
  await knex.raw('UPDATE board_role SET permissions = ?::jsonb || permissions', [defaults]);
  await knex.raw('UPDATE board_membership SET role_permissions = ?::jsonb || role_permissions WHERE role_permissions IS NOT NULL', [defaults]);
};

module.exports.down = async (knex) => {
  await knex.raw("UPDATE board_role SET permissions = permissions - 'ignoreColumnLimit'");
  await knex.raw("UPDATE board_membership SET role_permissions = role_permissions - 'ignoreColumnLimit' WHERE role_permissions IS NOT NULL");
};
