// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-17 | 大模型：DeepSeek-V4.1-Flash
// 可选登录鉴权中间件：有 token 则解析出当前用户，没有也不拦截（用于按账号隔离数据）
const { mb_verify_token } = require('../utils/mb_helper');

function mb_auth_optional(req, res, next) {
  const mb_header = req.headers.authorization || '';
  const mb_token = mb_header.startsWith('Bearer ') ? mb_header.slice(7) : mb_header;
  const mb_user = mb_verify_token(mb_token);
  if (mb_user) req.mb_user = mb_user;
  next();
}

module.exports = mb_auth_optional;
