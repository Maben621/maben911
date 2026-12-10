// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 联系人控制器：列表、详情、搜索、部门
const { mb_ok, mb_fail } = require('../utils/mb_helper');
const {
  mb_find_contact_page,
  mb_find_contact_by_id,
  mb_find_dept_list
} = require('../models/mb_contact_model');

function mb_read_page(req) {
  const mb_page = Math.max(Number(req.query.page) || 1, 1);
  const mb_size = Math.min(Math.max(Number(req.query.size) || 10, 1), 50);
  return { mb_page, mb_size };
}

async function mb_list(req, res) {
  const { mb_page, mb_size } = mb_read_page(req);
  const mb_dept = String(req.query.dept || '');
  const mb_data = await mb_find_contact_page({ page: mb_page, size: mb_size, dept: mb_dept });
  mb_ok(res, { mb_page, mb_size, ...mb_data });
}

async function mb_detail(req, res) {
  const mb_id = Number(req.query.id);
  if (!mb_id) {
    mb_fail(res, 400, '缺少联系人 id');
    return;
  }
  const mb_contact = await mb_find_contact_by_id(mb_id);
  if (!mb_contact) {
    mb_fail(res, 404, '联系人不存在');
    return;
  }
  mb_ok(res, mb_contact);
}

async function mb_search(req, res) {
  const mb_kw = String(req.query.kw || '').trim();
  if (!mb_kw) {
    mb_fail(res, 400, '请输入搜索关键词');
    return;
  }
  const { mb_page, mb_size } = mb_read_page(req);
  const mb_data = await mb_find_contact_page({ page: mb_page, size: mb_size, kw: mb_kw });
  mb_ok(res, { mb_kw, mb_page, mb_size, ...mb_data });
}

async function mb_dept(req, res) {
  const mb_list_data = await mb_find_dept_list();
  mb_ok(res, mb_list_data);
}

module.exports = { mb_list, mb_detail, mb_search, mb_dept };


