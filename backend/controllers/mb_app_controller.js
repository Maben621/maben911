// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 工作台应用控制器
const { mb_ok } = require('../utils/mb_helper');
const { mb_find_app_list } = require('../models/mb_app_model');

async function mb_list(req, res) {
  const mb_category = String(req.query.category || '');
  const mb_rows = await mb_find_app_list({ category: mb_category });
  mb_ok(res, mb_rows);
}

module.exports = { mb_list };


