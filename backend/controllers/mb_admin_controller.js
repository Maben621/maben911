// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 后台管理控制器：会话 / 联系人 / 应用 CRUD 与仪表盘统计
const { mb_ok, mb_fail } = require('../utils/mb_helper');
const {
  mb_find_conversation_page,
  mb_find_conversation_by_id,
  mb_create_conversation,
  mb_update_conversation,
  mb_delete_conversation,
  mb_create_contact_conversation,
  mb_update_contact_conversation_title,
  mb_delete_conversations_by_contact_id
} = require('../models/mb_conversation_model');
const {
  mb_find_contact_page,
  mb_find_contact_by_id,
  mb_create_contact,
  mb_update_contact,
  mb_delete_contact
} = require('../models/mb_contact_model');
const {
  mb_find_app_page,
  mb_find_app_by_id,
  mb_create_app,
  mb_update_app,
  mb_delete_app
} = require('../models/mb_app_model');
const { mb_get_overview } = require('../models/mb_stat_model');

function mb_read_page(req) {
  const mb_page = Math.max(Number(req.query.page) || 1, 1);
  const mb_size = Math.min(Math.max(Number(req.query.size) || 8, 1), 50);
  return { mb_page, mb_size };
}

function mb_format_date(mb_value) {
  if (!mb_value) return null;
  const mb_date = new Date(mb_value);
  if (Number.isNaN(mb_date.getTime())) return null;
  const mb_pad = (mb_number) => String(mb_number).padStart(2, '0');
  return `${mb_date.getFullYear()}-${mb_pad(mb_date.getMonth() + 1)}-${mb_pad(mb_date.getDate())} ` +
    `${mb_pad(mb_date.getHours())}:${mb_pad(mb_date.getMinutes())}:${mb_pad(mb_date.getSeconds())}`;
}

// ==================== 会话管理 ====================
async function mb_conversation_list(req, res) {
  const { mb_page, mb_size } = mb_read_page(req);
  const mb_data = await mb_find_conversation_page({
    page: mb_page,
    size: mb_size,
    kw: String(req.query.kw || '').trim(),
    user_id: req.mb_user.mb_id
  });
  mb_ok(res, { mb_page, mb_size, ...mb_data });
}

async function mb_conversation_create(req, res) {
  const mb_title = String(req.body.mb_title || '').trim();
  if (!mb_title) {
    mb_fail(res, 400, '会话名称不能为空');
    return;
  }
  const mb_row = await mb_create_conversation({
    ...req.body,
    mb_user_id: req.mb_user.mb_id,
    mb_last_time: mb_format_date(req.body.mb_last_time) || mb_format_date(new Date())
  });
  mb_ok(res, mb_row, '新增成功');
}

async function mb_conversation_update(req, res) {
  const mb_id = Number(req.params.id);
  const mb_exist = await mb_find_conversation_by_id(mb_id);
  if (!mb_exist || Number(mb_exist.mb_user_id) !== Number(req.mb_user.mb_id)) {
    mb_fail(res, 404, '会话不存在');
    return;
  }
  const mb_row = await mb_update_conversation(mb_id, {
    ...req.body,
    mb_title: String(req.body.mb_title || mb_exist.mb_title).trim(),
    mb_last_time: mb_format_date(req.body.mb_last_time) || mb_exist.mb_last_time
  });
  mb_ok(res, mb_row, '修改成功');
}

async function mb_conversation_delete(req, res) {
  const mb_id = Number(req.params.id);
  const mb_exist = await mb_find_conversation_by_id(mb_id);
  if (!mb_exist || Number(mb_exist.mb_user_id) !== Number(req.mb_user.mb_id)) {
    mb_fail(res, 404, '会话不存在');
    return;
  }
  const mb_success = await mb_delete_conversation(mb_id);
  if (!mb_success) {
    mb_fail(res, 404, '会话不存在');
    return;
  }
  mb_ok(res, null, '删除成功');
}

// ==================== 联系人管理 ====================
async function mb_contact_list(req, res) {
  const { mb_page, mb_size } = mb_read_page(req);
  const mb_data = await mb_find_contact_page({
    page: mb_page,
    size: mb_size,
    kw: String(req.query.kw || '').trim()
  });
  mb_ok(res, { mb_page, mb_size, ...mb_data });
}

async function mb_contact_create(req, res) {
  const mb_name = String(req.body.mb_name || '').trim();
  if (!mb_name) {
    mb_fail(res, 400, '联系人姓名不能为空');
    return;
  }
  const mb_row = await mb_create_contact(req.body);
  const mb_conv = await mb_create_contact_conversation(mb_row, req.mb_user.mb_id);
  mb_ok(res, { ...mb_row, mb_conv_id: mb_conv.mb_id }, '新增成功');
}

async function mb_contact_update(req, res) {
  const mb_id = Number(req.params.id);
  const mb_exist = await mb_find_contact_by_id(mb_id);
  if (!mb_exist) {
    mb_fail(res, 404, '联系人不存在');
    return;
  }
  const mb_row = await mb_update_contact(mb_id, { ...mb_exist, ...req.body });
  await mb_update_contact_conversation_title(mb_id, mb_row.mb_name);
  mb_ok(res, mb_row, '修改成功');
}

async function mb_contact_delete(req, res) {
  const mb_id = Number(req.params.id);
  const mb_success = await mb_delete_contact(mb_id);
  if (!mb_success) {
    mb_fail(res, 404, '联系人不存在');
    return;
  }
  await mb_delete_conversations_by_contact_id(mb_id);
  mb_ok(res, null, '删除成功');
}

// ==================== 应用管理 ====================
async function mb_app_list(req, res) {
  const { mb_page, mb_size } = mb_read_page(req);
  const mb_data = await mb_find_app_page({
    page: mb_page,
    size: mb_size,
    kw: String(req.query.kw || '').trim()
  });
  mb_ok(res, { mb_page, mb_size, ...mb_data });
}

async function mb_app_create(req, res) {
  const mb_name = String(req.body.mb_name || '').trim();
  if (!mb_name) {
    mb_fail(res, 400, '应用名称不能为空');
    return;
  }
  const mb_row = await mb_create_app(req.body);
  mb_ok(res, mb_row, '新增成功');
}

async function mb_app_update(req, res) {
  const mb_id = Number(req.params.id);
  const mb_exist = await mb_find_app_by_id(mb_id);
  if (!mb_exist) {
    mb_fail(res, 404, '应用不存在');
    return;
  }
  const mb_row = await mb_update_app(mb_id, { ...mb_exist, ...req.body });
  mb_ok(res, mb_row, '修改成功');
}

async function mb_app_delete(req, res) {
  const mb_id = Number(req.params.id);
  const mb_success = await mb_delete_app(mb_id);
  if (!mb_success) {
    mb_fail(res, 404, '应用不存在');
    return;
  }
  mb_ok(res, null, '删除成功');
}

// ==================== 仪表盘 ====================
async function mb_stat_overview(req, res) {
  const mb_data = await mb_get_overview();
  mb_ok(res, mb_data);
}

module.exports = {
  mb_conversation_list,
  mb_conversation_create,
  mb_conversation_update,
  mb_conversation_delete,
  mb_contact_list,
  mb_contact_create,
  mb_contact_update,
  mb_contact_delete,
  mb_app_list,
  mb_app_create,
  mb_app_update,
  mb_app_delete,
  mb_stat_overview
};


