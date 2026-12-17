﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 通用工具：统一响应、密码加密、token 签发与校验
const crypto = require('crypto');

const mb_password_salt = 'mb_dingtalk_2026';

function mb_ok(res, data = null, msg = 'ok') {
  res.json({ code: 0, msg, data });
}

function mb_fail(res, code = 1, msg = '操作失败', data = null) {
  res.json({ code, msg, data });
}

function mb_hash_password(mb_password) {
  return crypto.createHash('sha256').update(mb_password + mb_password_salt).digest('hex');
}

function mb_sign_token(mb_user) {
  const mb_payload = Buffer.from(JSON.stringify({
    mb_id: mb_user.mb_id,
    mb_name: mb_user.mb_name,
    mb_role: mb_user.mb_role || 'guest',
    mb_exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  })).toString('base64url');
  const mb_sig = crypto
    .createHmac('sha256', process.env.TOKEN_SECRET || 'mb_secret')
    .update(mb_payload)
    .digest('base64url');
  return `${mb_payload}.${mb_sig}`;
}

function mb_verify_token(mb_token) {
  if (!mb_token || typeof mb_token !== 'string' || !mb_token.includes('.')) return null;
  const [mb_payload, mb_sig] = mb_token.split('.');
  const mb_expect = crypto
    .createHmac('sha256', process.env.TOKEN_SECRET || 'mb_secret')
    .update(mb_payload)
    .digest('base64url');
  if (mb_sig !== mb_expect) return null;
  try {
    const mb_data = JSON.parse(Buffer.from(mb_payload, 'base64url').toString('utf8'));
    if (!mb_data.mb_exp || mb_data.mb_exp < Date.now()) return null;
    return mb_data;
  } catch (mb_error) {
    return null;
  }
}

module.exports = { mb_ok, mb_fail, mb_hash_password, mb_sign_token, mb_verify_token };


