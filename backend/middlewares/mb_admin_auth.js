// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-17 | 大模型：DeepSeek-V4.1-Flash
// 管理员鉴权中间件：校验 token 且角色必须为 admin，游客返回 403
const { mb_verify_token } = require('../utils/mb_helper');

function mb_admin_auth(req, res, next) {
  const mb_header = req.headers.authorization || '';
  const mb_token = mb_header.startsWith('Bearer ') ? mb_header.slice(7) : mb_header;
  const mb_user = mb_verify_token(mb_token);
  if (!mb_user) {
    res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
    return;
  }
  if (mb_user.mb_role !== 'admin') {
    res.status(403).json({ code: 403, msg: '无管理员权限，游客账号不能访问后台', data: null });
    return;
  }
  req.mb_user = mb_user;
  next();
}

module.exports = mb_admin_auth;
