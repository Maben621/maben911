/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：mb_gallery 图文列表数据访问层
*/

const mbPool = require("../config/mb_db");

// 查询全部图文，按 create_time 倒序
async function mbGetAll() {
  const [mbRows] = await mbPool.query(
    "SELECT mb_id AS id, mb_title AS title, mb_description AS description, mb_img_url AS img_url, mb_category AS category, mb_create_time AS create_time FROM mb_gallery ORDER BY mb_create_time DESC"
  );
  return mbRows;
}

module.exports = { mbGetAll };
