﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 会话与消息模型
const mb_pool = require('../config/mb_db');

const mb_fields = 'mb_id, mb_user_id, mb_title, mb_type, mb_avatar, mb_last_msg, mb_last_time, mb_unread, mb_member_count, mb_tag, mb_contact_id, mb_created_at';

function mb_build_where({ type, kw, user_id }) {
  const mb_where = [];
  const mb_params = [];
  mb_where.push('mb_user_id = ?');
  mb_params.push(user_id);
  if (type && type !== '全部') {
    mb_where.push('mb_type = ?');
    mb_params.push(type);
  }
  if (kw) {
    mb_where.push('(mb_title LIKE ? OR mb_last_msg LIKE ?)');
    mb_params.push(`%${kw}%`, `%${kw}%`);
  }
  return { mb_where_sql: `WHERE ${mb_where.join(' AND ')}`, mb_params };
}

async function mb_find_conversation_page({ page = 1, size = 10, type = '', kw = '', user_id = 1 }) {
  const { mb_where_sql, mb_params } = mb_build_where({ type, kw, user_id });
  const mb_offset = (Number(page) - 1) * Number(size);
  const [mb_count_rows] = await mb_pool.query(
    `SELECT COUNT(*) AS mb_total FROM mb_conversation ${mb_where_sql}`,
    mb_params
  );
  const [mb_rows] = await mb_pool.query(
    `SELECT ${mb_fields} FROM mb_conversation ${mb_where_sql} ORDER BY mb_last_time DESC LIMIT ? OFFSET ?`,
    [...mb_params, Number(size), mb_offset]
  );
  return { mb_total: mb_count_rows[0].mb_total, mb_list: mb_rows };
}

async function mb_find_conversation_by_id(mb_id) {
  const [mb_rows] = await mb_pool.query(`SELECT ${mb_fields} FROM mb_conversation WHERE mb_id = ? LIMIT 1`, [mb_id]);
  return mb_rows[0] || null;
}

async function mb_find_messages_by_conv_id(mb_conv_id) {
  const [mb_rows] = await mb_pool.query(
    'SELECT mb_id, mb_conv_id, mb_sender, mb_content, mb_msg_type, mb_time FROM mb_message WHERE mb_conv_id = ? ORDER BY mb_time ASC',
    [mb_conv_id]
  );
  return mb_rows;
}

async function mb_create_message({ mb_conv_id, mb_sender, mb_content, mb_msg_type = 'text' }) {
  const [mb_result] = await mb_pool.query(
    'INSERT INTO mb_message (mb_conv_id, mb_sender, mb_content, mb_msg_type, mb_time) VALUES (?, ?, ?, ?, NOW())',
    [mb_conv_id, mb_sender, mb_content, mb_msg_type]
  );
  await mb_pool.query(
    'UPDATE mb_conversation SET mb_last_msg = ?, mb_last_time = NOW() WHERE mb_id = ?',
    [mb_content, mb_conv_id]
  );
  const [mb_rows] = await mb_pool.query(
    'SELECT mb_id, mb_conv_id, mb_sender, mb_content, mb_msg_type, mb_time FROM mb_message WHERE mb_id = ?',
    [mb_result.insertId]
  );
  return mb_rows[0];
}

async function mb_create_conversation(mb_data) {
  const [mb_result] = await mb_pool.query(
    'INSERT INTO mb_conversation (mb_user_id, mb_title, mb_type, mb_avatar, mb_last_msg, mb_last_time, mb_unread, mb_member_count, mb_tag, mb_contact_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      Number(mb_data.mb_user_id) || 1,
      mb_data.mb_title, mb_data.mb_type || '单聊', mb_data.mb_avatar || 'blue',
      mb_data.mb_last_msg || '', mb_data.mb_last_time || new Date(),
      Number(mb_data.mb_unread) || 0, Number(mb_data.mb_member_count) || 2, mb_data.mb_tag || '',
      mb_data.mb_contact_id || null
    ]
  );
  return mb_find_conversation_by_id(mb_result.insertId);
}

async function mb_update_conversation(mb_id, mb_data) {
  await mb_pool.query(
    'UPDATE mb_conversation SET mb_title = ?, mb_type = ?, mb_avatar = ?, mb_last_msg = ?, mb_last_time = ?, mb_unread = ?, mb_member_count = ?, mb_tag = ? WHERE mb_id = ?',
    [
      mb_data.mb_title, mb_data.mb_type, mb_data.mb_avatar, mb_data.mb_last_msg,
      mb_data.mb_last_time, Number(mb_data.mb_unread) || 0,
      Number(mb_data.mb_member_count) || 2, mb_data.mb_tag || '', mb_id
    ]
  );
  return mb_find_conversation_by_id(mb_id);
}

async function mb_delete_conversation(mb_id) {
  const [mb_result] = await mb_pool.query('DELETE FROM mb_conversation WHERE mb_id = ?', [mb_id]);
  await mb_pool.query('DELETE FROM mb_message WHERE mb_conv_id = ?', [mb_id]);
  return mb_result.affectedRows > 0;
}

// 根据联系人自动创建同名单聊会话，供消息列表展示
async function mb_create_contact_conversation(mb_contact, mb_user_id = 1) {
  const mb_colors = ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'];
  const mb_avatar = mb_colors[Number(mb_contact.mb_id) % mb_colors.length];
  const [mb_result] = await mb_pool.query(
    'INSERT INTO mb_conversation (mb_user_id, mb_title, mb_type, mb_avatar, mb_last_msg, mb_last_time, mb_unread, mb_member_count, mb_tag, mb_contact_id) VALUES (?, ?, ?, ?, ?, NOW(), 0, 2, ?, ?)',
    [Number(mb_user_id) || 1, mb_contact.mb_name, '单聊', mb_avatar, '', '', mb_contact.mb_id]
  );
  return mb_find_conversation_by_id(mb_result.insertId);
}

async function mb_update_contact_conversation_title(mb_contact_id, mb_title) {
  await mb_pool.query('UPDATE mb_conversation SET mb_title = ? WHERE mb_contact_id = ?', [mb_title, mb_contact_id]);
}

async function mb_delete_conversations_by_contact_id(mb_contact_id) {
  const [mb_rows] = await mb_pool.query('SELECT mb_id FROM mb_conversation WHERE mb_contact_id = ?', [mb_contact_id]);
  for (const mb_row of mb_rows) {
    await mb_delete_conversation(mb_row.mb_id);
  }
}

module.exports = {
  mb_find_conversation_page,
  mb_find_conversation_by_id,
  mb_find_messages_by_conv_id,
  mb_create_message,
  mb_create_conversation,
  mb_update_conversation,
  mb_delete_conversation,
  mb_create_contact_conversation,
  mb_update_contact_conversation_title,
  mb_delete_conversations_by_contact_id
};


