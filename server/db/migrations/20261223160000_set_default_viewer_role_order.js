const viewerPermissions = Object.fromEntries(['create', 'edit', 'move', 'delete', 'comment', 'listCreate', 'listEdit', 'listMove', 'listDelete', 'ignoreColumnLimit'].map((key) => [key, false]));

module.exports.up = async (knex) => {
  await knex.schema.table('board_role', (table) => table.integer('position').notNullable().defaultTo(1));

  await knex.raw(`WITH ordered AS (
    SELECT id, row_number() OVER (ORDER BY CASE WHEN builtin_key = 'viewer' THEN 0 WHEN builtin_key = 'editor' THEN 1 ELSE 2 END, id) - 1 AS position
    FROM board_role
  ) UPDATE board_role SET position = ordered.position FROM ordered WHERE board_role.id = ordered.id`);

  const admins = knex('user_account').where({ is_admin: true }).select('id');
  await knex('board_membership').whereIn('user_id', admins).whereNotNull('board_group_id').update({ board_group_id: null, group_name: null, group_color: null, is_role_overridden: false });
  await knex('group_membership').whereIn('user_id', admins).delete();

  await knex('board_role')
    .where({ builtin_key: 'viewer' })
    .update({ name: 'common.viewer', description: '', permissions: JSON.stringify(viewerPermissions) });
  await knex('board_membership')
    .whereIn('role_id', knex('board_role').where({ builtin_key: 'viewer' }).select('id'))
    .update({ role_permissions: JSON.stringify(viewerPermissions), can_comment: false });
};

module.exports.down = async (knex) => {
  await knex.schema.table('board_role', (table) => table.dropColumn('position'));
};
