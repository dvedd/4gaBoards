const columnPermissions = { listCreate: false, listEdit: false, listMove: false, listDelete: false };

const createBuiltin = async (knex, key, permissions, createdById) => {
  const [role] = await knex('board_role')
    .insert({ name: `common.${key}`, description: '', builtin_key: key, permissions: JSON.stringify({ ...permissions, ...columnPermissions }), created_by_id: createdById })
    .returning('id');
  await knex('board_membership')
    .where({ role: key })
    .whereNull('role_id')
    .update({ role_id: role.id, role_permissions: JSON.stringify({ ...permissions, ...columnPermissions }) });
};

module.exports.up = async (knex) => {
  await knex.schema.table('board_role', (table) => {
    table.text('description').notNullable().defaultTo('');
    table.text('builtin_key').unique();
  });

  await knex.raw('UPDATE board_role SET permissions = ?::jsonb || permissions', [JSON.stringify(columnPermissions)]);
  await knex.raw('UPDATE board_membership SET role_permissions = ?::jsonb || role_permissions WHERE role_id IS NOT NULL', [JSON.stringify(columnPermissions)]);
  const user = await knex('user_account').orderBy('created_at').first();
  await createBuiltin(knex, 'editor', { create: true, edit: true, move: true, delete: true, comment: true }, user?.id || 0);
  await createBuiltin(knex, 'viewer', { create: false, edit: false, move: false, delete: false, comment: false }, user?.id || 0);
};

module.exports.down = async (knex) => {
  const builtins = await knex('board_role').whereNotNull('builtin_key').select('id');
  await knex('board_membership')
    .whereIn(
      'role_id',
      builtins.map((role) => role.id),
    )
    .update({ role_id: null, role_permissions: null });
  await knex('board_role').whereNotNull('builtin_key').delete();
  await knex.schema.table('board_role', (table) => {
    table.dropColumn('description');
    table.dropColumn('builtin_key');
  });
};
