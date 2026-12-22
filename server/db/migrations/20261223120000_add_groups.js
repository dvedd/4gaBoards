const timestamps = (table) => {
  table.timestamp('created_at', true);
  table.timestamp('updated_at', true);
};

const createGroups = async (knex) => {
  await knex.schema.createTable('user_group', (table) => {
    table.bigInteger('id').primary().defaultTo(knex.raw('next_id()'));
    table.text('name').notNullable();
    table.text('description').notNullable().defaultTo('');
    table.bigInteger('created_by_id').notNullable();
    timestamps(table);
  });

  await knex.schema.createTable('group_membership', (table) => {
    table.bigInteger('id').primary().defaultTo(knex.raw('next_id()'));
    table.bigInteger('group_id').notNullable().references('id').inTable('user_group').onDelete('CASCADE');
    table.bigInteger('user_id').notNullable().unique().references('id').inTable('user_account').onDelete('CASCADE');
    timestamps(table);
  });
};

const createBoardGroups = async (knex) => {
  await knex.schema.createTable('board_group', (table) => {
    table.bigInteger('id').primary().defaultTo(knex.raw('next_id()'));
    table.bigInteger('group_id').notNullable().references('id').inTable('user_group').onDelete('CASCADE');
    table.bigInteger('board_id').notNullable().references('id').inTable('board').onDelete('CASCADE');
    table.bigInteger('role_id').notNullable().references('id').inTable('board_role').onDelete('RESTRICT');
    table.integer('column_limit');
    table.unique(['group_id', 'board_id']);
    timestamps(table);
  });

  await knex.schema.table('board_membership', (table) => {
    table.bigInteger('board_group_id').references('id').inTable('board_group').onDelete('CASCADE');
    table.text('group_name');
    table.boolean('is_role_overridden').notNullable().defaultTo(false);
  });
};

module.exports.up = async (knex) => {
  await createGroups(knex);
  await createBoardGroups(knex);
};

module.exports.down = async (knex) => {
  await knex.schema.table('board_membership', (table) => {
    table.dropColumn('board_group_id');
    table.dropColumn('group_name');
    table.dropColumn('is_role_overridden');
  });

  await knex.schema.dropTable('board_group');
  await knex.schema.dropTable('group_membership');
  await knex.schema.dropTable('user_group');
};
