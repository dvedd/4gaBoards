module.exports.up = async (knex) => {
  await knex.schema.createTable('board_role', (table) => {
    table.bigInteger('id').primary().defaultTo(knex.raw('next_id()'));
    table.text('name').notNullable();
    table.jsonb('permissions').notNullable();
    table.integer('column_limit');
    table.bigInteger('created_by_id').notNullable();
    table.bigInteger('updated_by_id');
    table.timestamp('created_at', true);
    table.timestamp('updated_at', true);
  });

  await knex.schema.table('board_membership', (table) => {
    table.bigInteger('role_id').references('id').inTable('board_role').onDelete('RESTRICT');
    table.jsonb('role_permissions');
    table.integer('column_limit');
  });
};

module.exports.down = async (knex) => {
  await knex.schema.table('board_membership', (table) => {
    table.dropColumn('role_id');
    table.dropColumn('role_permissions');
    table.dropColumn('column_limit');
  });

  await knex.schema.dropTable('board_role');
};
