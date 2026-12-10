// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 仪表盘统计模型
const mb_pool = require('../config/mb_db');

async function mb_get_overview() {
  const [mb_totals] = await mb_pool.query(
    'SELECT (SELECT COUNT(*) FROM mb_user) AS mb_user_count,' +
    '(SELECT COUNT(*) FROM mb_conversation) AS mb_conversation_count,' +
    '(SELECT COUNT(*) FROM mb_message) AS mb_message_count,' +
    '(SELECT COUNT(*) FROM mb_contact) AS mb_contact_count,' +
    '(SELECT COUNT(*) FROM mb_app) AS mb_app_count'
  );
  const [mb_type_rows] = await mb_pool.query(
    'SELECT mb_type AS mb_name, COUNT(*) AS mb_count FROM mb_conversation GROUP BY mb_type ORDER BY mb_count DESC'
  );
  const [mb_dept_rows] = await mb_pool.query(
    'SELECT mb_dept AS mb_name, COUNT(*) AS mb_count FROM mb_contact WHERE mb_dept <> "" GROUP BY mb_dept ORDER BY mb_count DESC'
  );
  const [mb_category_rows] = await mb_pool.query(
    'SELECT mb_category AS mb_name, COUNT(*) AS mb_count FROM mb_app GROUP BY mb_category ORDER BY mb_count DESC'
  );
  const [mb_day_rows] = await mb_pool.query(
    'SELECT DATE_FORMAT(mb_time, "%m-%d") AS mb_day, COUNT(*) AS mb_count FROM mb_message ' +
    'WHERE mb_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY DATE(mb_time) ORDER BY DATE(mb_time) ASC'
  );

  const mb_day_map = {};
  mb_day_rows.forEach((mb_item) => { mb_day_map[mb_item.mb_day] = Number(mb_item.mb_count); });
  const mb_message_trend = [];
  for (let mb_index = 6; mb_index >= 0; mb_index -= 1) {
    const mb_date = new Date();
    mb_date.setDate(mb_date.getDate() - mb_index);
    const mb_day = `${String(mb_date.getMonth() + 1).padStart(2, '0')}-${String(mb_date.getDate()).padStart(2, '0')}`;
    mb_message_trend.push({ mb_day: mb_day, mb_count: mb_day_map[mb_day] || 0 });
  }

  return {
    mb_totals: mb_totals[0],
    mb_conversation_by_type: mb_type_rows,
    mb_contact_by_dept: mb_dept_rows,
    mb_app_by_category: mb_category_rows,
    mb_message_trend
  };
}

module.exports = { mb_get_overview };


