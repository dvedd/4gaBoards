module.exports.up = async (knex) => {
  await knex.schema.table('user_group', (table) => {
    table.text('color').notNullable().defaultTo('#3b82f6');
  });

  await knex.schema.table('board_membership', (table) => {
    table.text('group_color');
  });

  await knex.raw('UPDATE board_membership bm SET group_color = g.color FROM board_group bg JOIN user_group g ON g.id = bg.group_id WHERE bm.board_group_id = bg.id');
};

module.exports.down = async (knex) => {
  await knex.schema.table('board_membership', (table) => table.dropColumn('group_color'));
  await knex.schema.table('user_group', (table) => table.dropColumn('color'));
};
