﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 联系人模型
const mb_pool = require('../config/mb_db');

const mb_fields = 'mb_id, mb_name, mb_position, mb_dept, mb_phone, mb_status, mb_created_at';

function mb_build_where({ dept, kw }) {
  const mb_where = [];
  const mb_params = [];
  if (dept && dept !== '全部') {
    mb_where.push('mb_dept = ?');
    mb_params.push(dept);
  }
  if (kw) {
    mb_where.push('(mb_name LIKE ? OR mb_position LIKE ? OR mb_dept LIKE ? OR mb_phone LIKE ?)');
    mb_params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  return { mb_where_sql: mb_where.length ? `WHERE ${mb_where.join(' AND ')}` : '', mb_params };
}

async function mb_find_contact_page({ page = 1, size = 10, dept = '', kw = '' }) {
  const { mb_where_sql, mb_params } = mb_build_where({ dept, kw });
  const mb_offset = (Number(page) - 1) * Number(size);
  const [mb_count_rows] = await mb_pool.query(
    `SELECT COUNT(*) AS mb_total FROM mb_contact ${mb_where_sql}`,
    mb_params
  );
  const [mb_rows] = await mb_pool.query(
    `SELECT ${mb_fields} FROM mb_contact ${mb_where_sql} ORDER BY mb_id ASC LIMIT ? OFFSET ?`,
    [...mb_params, Number(size), mb_offset]
  );
  return { mb_total: mb_count_rows[0].mb_total, mb_list: mb_rows };
}

async function mb_find_contact_by_id(mb_id) {
  const [mb_rows] = await mb_pool.query(`SELECT ${mb_fields} FROM mb_contact WHERE mb_id = ? LIMIT 1`, [mb_id]);
  return mb_rows[0] || null;
}

async function mb_find_dept_list() {
  const [mb_rows] = await mb_pool.query('SELECT DISTINCT mb_dept FROM mb_contact WHERE mb_dept <> ""');
  return mb_rows.map((mb_item) => mb_item.mb_dept);
}

async function mb_create_contact(mb_data) {
  const [mb_result] = await mb_pool.query(
    'INSERT INTO mb_contact (mb_name, mb_position, mb_dept, mb_phone, mb_status) VALUES (?, ?, ?, ?, ?)',
    [mb_data.mb_name, mb_data.mb_position || '', mb_data.mb_dept || '', mb_data.mb_phone || '', mb_data.mb_status || '离线']
  );
  return mb_find_contact_by_id(mb_result.insertId);
}

async function mb_update_contact(mb_id, mb_data) {
  await mb_pool.query(
    'UPDATE mb_contact SET mb_name = ?, mb_position = ?, mb_dept = ?, mb_phone = ?, mb_status = ? WHERE mb_id = ?',
    [mb_data.mb_name, mb_data.mb_position, mb_data.mb_dept, mb_data.mb_phone, mb_data.mb_status, mb_id]
  );
  return mb_find_contact_by_id(mb_id);
}

async function mb_delete_contact(mb_id) {
  const [mb_result] = await mb_pool.query('DELETE FROM mb_contact WHERE mb_id = ?', [mb_id]);
  return mb_result.affectedRows > 0;
}

module.exports = {
  mb_find_contact_page,
  mb_find_contact_by_id,
  mb_find_dept_list,
  mb_create_contact,
  mb_update_contact,
  mb_delete_contact
};


