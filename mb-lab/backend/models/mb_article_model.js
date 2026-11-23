/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：mb_article 图文表数据访问层
*/

const mbPool = require("../config/mb_db");

// 查询图文列表，按发布时间倒序
async function mbGetList(mbOptions) {
  const mbLimit = Math.min(100, Math.max(1, parseInt(mbOptions && mbOptions.mb_limit, 10) || 10));
  const mbOffset = Math.max(0, parseInt(mbOptions && mbOptions.mb_offset, 10) || 0);
  const mbTag = (mbOptions && mbOptions.mb_tag ? String(mbOptions.mb_tag).trim() : "") || null;

  let mbSql =
    "SELECT mb_id, mb_title, mb_summary, mb_image_url, mb_tag, mb_author, mb_view_count, mb_publish_time FROM mb_article";
  const mbParams = [];

  if (mbTag) {
    mbSql += " WHERE mb_tag = ?";
    mbParams.push(mbTag);
  }

  mbSql += " ORDER BY mb_publish_time DESC LIMIT ? OFFSET ?";
  mbParams.push(mbLimit, mbOffset);

  const [mbRows] = await mbPool.query(mbSql, mbParams);

  let mbCountSql = "SELECT COUNT(*) AS total FROM mb_article";
  const mbCountParams = [];
  if (mbTag) {
    mbCountSql += " WHERE mb_tag = ?";
    mbCountParams.push(mbTag);
  }
  const [[{ total }]] = await mbPool.query(mbCountSql, mbCountParams);

  return { list: mbRows, total: Number(total), limit: mbLimit, offset: mbOffset, tag: mbTag };
}

// 查询单条详情（同时自增浏览量）
async function mbGetById(mbId) {
  const [mbRows] = await mbPool.query(
    "SELECT mb_id, mb_title, mb_summary, mb_content, mb_image_url, mb_tag, mb_author, mb_view_count, mb_publish_time FROM mb_article WHERE mb_id = ? LIMIT 1",
    [mbId]
  );
  const mbItem = mbRows[0] || null;

  if (mbItem) {
    await mbPool.query("UPDATE mb_article SET mb_view_count = mb_view_count + 1 WHERE mb_id = ?", [mbId]);
    mbItem.mb_view_count = Number(mbItem.mb_view_count) + 1;
  }
  return mbItem;
}

module.exports = { mbGetList, mbGetById };
