/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：mb_news 新闻表数据访问层
*/

const mbPool = require("../config/mb_db");

// 查询新闻列表，按发布时间倒序
async function mbGetList(mbOptions) {
  const mbLimit = Math.min(100, Math.max(1, parseInt(mbOptions && mbOptions.mb_limit, 10) || 10));
  const mbOffset = Math.max(0, parseInt(mbOptions && mbOptions.mb_offset, 10) || 0);

  const [mbRows] = await mbPool.query(
    "SELECT mb_id, mb_title, mb_summary, mb_source, mb_category, mb_author, mb_publish_time FROM mb_news ORDER BY mb_publish_time DESC LIMIT ? OFFSET ?",
    [mbLimit, mbOffset]
  );

  const [[{ total }]] = await mbPool.query("SELECT COUNT(*) AS total FROM mb_news");

  return { list: mbRows, total: Number(total), limit: mbLimit, offset: mbOffset };
}

// 查询单条详情
async function mbGetById(mbId) {
  const [mbRows] = await mbPool.query(
    "SELECT mb_id, mb_title, mb_summary, mb_content, mb_source, mb_category, mb_author, mb_publish_time FROM mb_news WHERE mb_id = ? LIMIT 1",
    [mbId]
  );
  return mbRows[0] || null;
}

module.exports = { mbGetList, mbGetById };
