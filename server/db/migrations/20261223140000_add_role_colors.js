module.exports.up = async (knex) => {
  await knex.schema.table('board_role', (table) => {
    table.text('color').notNullable().defaultTo('#eab308');
  });

  await knex.raw(`UPDATE board_role SET color = CASE
    WHEN name ~ '(Админ|админ|[Aa]dmin)' THEN '#ef4444'
    WHEN name ~ '(Руковод|руковод|[Mm]anager|[Ll]ead)' THEN '#8b5cf6'
    WHEN builtin_key = 'viewer' THEN '#10b981'
    WHEN builtin_key = 'editor' THEN '#3b82f6'
    ELSE '#eab308' END`);
};

module.exports.down = async (knex) => {
  await knex.schema.table('board_role', (table) => table.dropColumn('color'));
};
