﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 工作台应用模型
const mb_pool = require('../config/mb_db');

const mb_fields = 'mb_id, mb_name, mb_desc, mb_icon, mb_color, mb_category, mb_sort, mb_created_at';

async function mb_find_app_list({ category = '', kw = '' } = {}) {
  const mb_where = [];
  const mb_params = [];
  if (category && category !== '全部') {
    mb_where.push('mb_category = ?');
    mb_params.push(category);
  }
  if (kw) {
    mb_where.push('(mb_name LIKE ? OR mb_desc LIKE ?)');
    mb_params.push(`%${kw}%`, `%${kw}%`);
  }
  const mb_where_sql = mb_where.length ? `WHERE ${mb_where.join(' AND ')}` : '';
  const [mb_rows] = await mb_pool.query(
    `SELECT ${mb_fields} FROM mb_app ${mb_where_sql} ORDER BY mb_sort ASC, mb_id ASC`,
    mb_params
  );
  return mb_rows;
}

async function mb_find_app_page({ page = 1, size = 10, kw = '' }) {
  const mb_where = [];
  const mb_params = [];
  if (kw) {
    mb_where.push('(mb_name LIKE ? OR mb_desc LIKE ? OR mb_category LIKE ?)');
    mb_params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  const mb_where_sql = mb_where.length ? `WHERE ${mb_where.join(' AND ')}` : '';
  const mb_offset = (Number(page) - 1) * Number(size);
  const [mb_count_rows] = await mb_pool.query(`SELECT COUNT(*) AS mb_total FROM mb_app ${mb_where_sql}`, mb_params);
  const [mb_rows] = await mb_pool.query(
    `SELECT ${mb_fields} FROM mb_app ${mb_where_sql} ORDER BY mb_sort ASC, mb_id ASC LIMIT ? OFFSET ?`,
    [...mb_params, Number(size), mb_offset]
  );
  return { mb_total: mb_count_rows[0].mb_total, mb_list: mb_rows };
}

async function mb_find_app_by_id(mb_id) {
  const [mb_rows] = await mb_pool.query(`SELECT ${mb_fields} FROM mb_app WHERE mb_id = ? LIMIT 1`, [mb_id]);
  return mb_rows[0] || null;
}

async function mb_create_app(mb_data) {
  const [mb_result] = await mb_pool.query(
    'INSERT INTO mb_app (mb_name, mb_desc, mb_icon, mb_color, mb_category, mb_sort) VALUES (?, ?, ?, ?, ?, ?)',
    [mb_data.mb_name, mb_data.mb_desc || '', mb_data.mb_icon || 'app', mb_data.mb_color || '#1677ff', mb_data.mb_category || '协同', Number(mb_data.mb_sort) || 0]
  );
  return mb_find_app_by_id(mb_result.insertId);
}

async function mb_update_app(mb_id, mb_data) {
  await mb_pool.query(
    'UPDATE mb_app SET mb_name = ?, mb_desc = ?, mb_icon = ?, mb_color = ?, mb_category = ?, mb_sort = ? WHERE mb_id = ?',
    [mb_data.mb_name, mb_data.mb_desc, mb_data.mb_icon, mb_data.mb_color, mb_data.mb_category, Number(mb_data.mb_sort) || 0, mb_id]
  );
  return mb_find_app_by_id(mb_id);
}

async function mb_delete_app(mb_id) {
  const [mb_result] = await mb_pool.query('DELETE FROM mb_app WHERE mb_id = ?', [mb_id]);
  return mb_result.affectedRows > 0;
}

module.exports = {
  mb_find_app_list,
  mb_find_app_page,
  mb_find_app_by_id,
  mb_create_app,
  mb_update_app,
  mb_delete_app
};


