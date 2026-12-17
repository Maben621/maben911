// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 用户模型
const mb_pool = require('../config/mb_db');

async function mb_find_user_by_phone(mb_phone) {
  const [mb_rows] = await mb_pool.query('SELECT * FROM mb_user WHERE mb_phone = ? LIMIT 1', [mb_phone]);
  return mb_rows[0] || null;
}

async function mb_find_user_by_id(mb_id) {
  const [mb_rows] = await mb_pool.query(
    'SELECT mb_id, mb_name, mb_phone, mb_avatar, mb_company, mb_signature, mb_role, mb_created_at FROM mb_user WHERE mb_id = ? LIMIT 1',
    [mb_id]
  );
  return mb_rows[0] || null;
}

async function mb_create_user({ mb_name, mb_phone, mb_password, mb_avatar }) {
  const [mb_result] = await mb_pool.query(
    'INSERT INTO mb_user (mb_name, mb_phone, mb_password, mb_avatar, mb_company, mb_signature, mb_role) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [mb_name, mb_phone, mb_password, mb_avatar || 'blue', '大连东软信息学院', '这个人很懒，什么都没留下', 'guest']
  );
  return mb_find_user_by_id(mb_result.insertId);
}

async function mb_update_user(mb_id, { mb_name, mb_company, mb_signature }) {
  await mb_pool.query(
    'UPDATE mb_user SET mb_name = ?, mb_company = ?, mb_signature = ? WHERE mb_id = ?',
    [mb_name, mb_company, mb_signature, mb_id]
  );
  return mb_find_user_by_id(mb_id);
}

module.exports = { mb_find_user_by_phone, mb_find_user_by_id, mb_create_user, mb_update_user };


