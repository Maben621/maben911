/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：图文列表控制器
*/

const mbArticleModel = require("../models/mb_article_model");

async function mbGetList(mbReq, mbRes) {
  try {
    const mbData = await mbArticleModel.mbGetList({
      mb_limit: mbReq.query.mb_limit,
      mb_offset: mbReq.query.mb_offset,
      mb_tag: mbReq.query.mb_tag
    });

    mbRes.json({ code: 0, msg: "图文列表获取成功", data: mbData });
  } catch (mbErr) {
    console.error("获取图文列表失败：", mbErr);
    mbRes.json({ code: 3001, msg: "获取图文列表失败：" + mbErr.message, data: null });
  }
}

async function mbGetById(mbReq, mbRes) {
  try {
    const mbId = parseInt(mbReq.params.mb_id, 10);
    if (!mbId) {
      mbRes.json({ code: 3002, msg: "图文 id 不合法", data: null });
      return;
    }
    const mbItem = await mbArticleModel.mbGetById(mbId);
    if (!mbItem) {
      mbRes.json({ code: 3003, msg: "图文不存在", data: null });
      return;
    }
    mbRes.json({ code: 0, msg: "图文详情获取成功", data: mbItem });
  } catch (mbErr) {
    console.error("获取图文详情失败：", mbErr);
    mbRes.json({ code: 3004, msg: "获取图文详情失败：" + mbErr.message, data: null });
  }
}

module.exports = { mbGetList, mbGetById };
