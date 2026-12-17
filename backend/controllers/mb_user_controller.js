﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 用户控制器：登录、注册、个人资料
const { mb_ok, mb_fail, mb_hash_password, mb_sign_token } = require('../utils/mb_helper');
const { mb_find_user_by_phone, mb_find_user_by_id, mb_create_user, mb_update_user } = require('../models/mb_user_model');

const mb_phone_reg = /^1[3-9]\d{9}$/;

function mb_public_user(mb_user) {
  return {
    mb_id: mb_user.mb_id,
    mb_name: mb_user.mb_name,
    mb_phone: mb_user.mb_phone,
    mb_avatar: mb_user.mb_avatar,
    mb_company: mb_user.mb_company,
    mb_signature: mb_user.mb_signature,
    mb_role: mb_user.mb_role || 'guest',
    mb_created_at: mb_user.mb_created_at
  };
}

async function mb_login(req, res) {
  const mb_phone = String(req.body.mb_phone || '').trim();
  const mb_password = String(req.body.mb_password || '');
  if (!mb_phone_reg.test(mb_phone)) {
    mb_fail(res, 400, '请输入正确的手机号');
    return;
  }
  if (!mb_password) {
    mb_fail(res, 400, '请输入密码');
    return;
  }
  const mb_user = await mb_find_user_by_phone(mb_phone);
  if (!mb_user || mb_user.mb_password !== mb_hash_password(mb_password)) {
    mb_fail(res, 401, '手机号或密码错误');
    return;
  }
  mb_ok(res, { mb_token: mb_sign_token(mb_user), mb_user: mb_public_user(mb_user) }, '登录成功');
}

async function mb_register(req, res) {
  const mb_name = String(req.body.mb_name || '').trim();
  const mb_phone = String(req.body.mb_phone || '').trim();
  const mb_password = String(req.body.mb_password || '');
  if (mb_name.length < 2 || mb_name.length > 10) {
    mb_fail(res, 400, '姓名长度需为 2-10 个字符');
    return;
  }
  if (!mb_phone_reg.test(mb_phone)) {
    mb_fail(res, 400, '请输入正确的手机号');
    return;
  }
  if (mb_password.length < 6 || mb_password.length > 20) {
    mb_fail(res, 400, '密码长度需为 6-20 位');
    return;
  }
  const mb_exist = await mb_find_user_by_phone(mb_phone);
  if (mb_exist) {
    mb_fail(res, 409, '该手机号已注册');
    return;
  }
  const mb_colors = ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'];
  const mb_user = await mb_create_user({
    mb_name,
    mb_phone,
    mb_password: mb_hash_password(mb_password),
    mb_avatar: mb_colors[Math.floor(Math.random() * mb_colors.length)]
  });
  mb_ok(res, { mb_token: mb_sign_token(mb_user), mb_user: mb_public_user(mb_user) }, '注册成功');
}

async function mb_profile(req, res) {
  const mb_user = await mb_find_user_by_id(req.mb_user.mb_id);
  if (!mb_user) {
    mb_fail(res, 404, '用户不存在');
    return;
  }
  mb_ok(res, mb_public_user(mb_user));
}

async function mb_update_profile(req, res) {
  const mb_name = String(req.body.mb_name || '').trim();
  const mb_company = String(req.body.mb_company || '').trim();
  const mb_signature = String(req.body.mb_signature || '').trim();
  if (mb_name.length < 2 || mb_name.length > 10) {
    mb_fail(res, 400, '姓名长度需为 2-10 个字符');
    return;
  }
  const mb_user = await mb_update_user(req.mb_user.mb_id, { mb_name, mb_company, mb_signature });
  mb_ok(res, mb_public_user(mb_user), '资料已更新');
}

module.exports = { mb_login, mb_register, mb_profile, mb_update_profile };


