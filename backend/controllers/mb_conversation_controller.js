// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 会话控制器：列表、详情、搜索
const { mb_ok, mb_fail } = require('../utils/mb_helper');
const {
  mb_find_conversation_page,
  mb_find_conversation_by_id,
  mb_find_messages_by_conv_id,
  mb_create_message
} = require('../models/mb_conversation_model');

function mb_read_page(req) {
  const mb_page = Math.max(Number(req.query.page) || 1, 1);
  const mb_size = Math.min(Math.max(Number(req.query.size) || 10, 1), 50);
  return { mb_page, mb_size };
}

async function mb_list(req, res) {
  const { mb_page, mb_size } = mb_read_page(req);
  const mb_type = String(req.query.type || '');
  if (!req.mb_user) {
    mb_ok(res, { mb_page, mb_size, mb_total: 0, mb_list: [] });
    return;
  }
  const mb_data = await mb_find_conversation_page({
    page: mb_page, size: mb_size, type: mb_type, user_id: req.mb_user.mb_id
  });
  mb_ok(res, { mb_page, mb_size, ...mb_data });
}

async function mb_detail(req, res) {
  if (!req.mb_user) {
    mb_fail(res, 401, '请先登录');
    return;
  }
  const mb_id = Number(req.query.id);
  if (!mb_id) {
    mb_fail(res, 400, '缺少会话 id');
    return;
  }
  const mb_conversation = await mb_find_conversation_by_id(mb_id);
  if (!mb_conversation || Number(mb_conversation.mb_user_id) !== Number(req.mb_user.mb_id)) {
    mb_fail(res, 404, '会话不存在');
    return;
  }
  const mb_messages = await mb_find_messages_by_conv_id(mb_id);
  mb_ok(res, { mb_conversation, mb_messages });
}

async function mb_search(req, res) {
  const mb_kw = String(req.query.kw || '').trim();
  if (!mb_kw) {
    mb_fail(res, 400, '请输入搜索关键词');
    return;
  }
  const { mb_page, mb_size } = mb_read_page(req);
  if (!req.mb_user) {
    mb_ok(res, { mb_kw, mb_page, mb_size, mb_total: 0, mb_list: [] });
    return;
  }
  const mb_data = await mb_find_conversation_page({
    page: mb_page, size: mb_size, kw: mb_kw, user_id: req.mb_user.mb_id
  });
  mb_ok(res, { mb_kw, mb_page, mb_size, ...mb_data });
}

async function mb_send_message(req, res) {
  const mb_conv_id = Number(req.body.mb_conv_id);
  const mb_content = String(req.body.mb_content || '').trim();
  if (!mb_conv_id || !mb_content) {
    mb_fail(res, 400, '会话 id 与消息内容不能为空');
    return;
  }
  const mb_conversation = await mb_find_conversation_by_id(mb_conv_id);
  if (!mb_conversation || Number(mb_conversation.mb_user_id) !== Number(req.mb_user.mb_id)) {
    mb_fail(res, 404, '会话不存在');
    return;
  }
  const mb_message = await mb_create_message({
    mb_conv_id,
    mb_sender: req.mb_user.mb_name,
    mb_content: mb_content.slice(0, 500)
  });
  mb_ok(res, mb_message, '发送成功');
}

module.exports = { mb_list, mb_detail, mb_search, mb_send_message };


