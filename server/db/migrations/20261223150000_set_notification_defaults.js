module.exports.up = async (knex) => {
  await knex.raw(`ALTER TABLE user_prefs
    ALTER COLUMN notification_types SET DEFAULT '["card","task","comment","attachment"]'::json,
    ALTER COLUMN email_notifications_types SET DEFAULT '["card","task","comment","attachment"]'::json`);
};

module.exports.down = async (knex) => {
  await knex.raw(`ALTER TABLE user_prefs
    ALTER COLUMN notification_types SET DEFAULT '["project","board","list","card","task","comment","attachment"]'::json,
    ALTER COLUMN email_notifications_types SET DEFAULT '["project","board","list","card","task","comment","attachment"]'::json`);
};
