/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：新闻列表控制器
*/

const mbNewsModel = require("../models/mb_news_model");

async function mbGetList(mbReq, mbRes) {
  try {
    const mbData = await mbNewsModel.mbGetList({
      mb_limit: mbReq.query.mb_limit,
      mb_offset: mbReq.query.mb_offset
    });

    mbRes.json({
      code: 0,
      msg: "新闻列表获取成功",
      data: mbData
    });
  } catch (mbErr) {
    console.error("获取新闻列表失败：", mbErr);
    mbRes.json({ code: 2001, msg: "获取新闻列表失败：" + mbErr.message, data: null });
  }
}

async function mbGetById(mbReq, mbRes) {
  try {
    const mbId = parseInt(mbReq.params.mb_id, 10);
    if (!mbId) {
      mbRes.json({ code: 2002, msg: "新闻 id 不合法", data: null });
      return;
    }

    const mbItem = await mbNewsModel.mbGetById(mbId);
    if (!mbItem) {
      mbRes.json({ code: 2003, msg: "新闻不存在", data: null });
      return;
    }

    mbRes.json({ code: 0, msg: "新闻详情获取成功", data: mbItem });
  } catch (mbErr) {
    console.error("获取新闻详情失败：", mbErr);
    mbRes.json({ code: 2004, msg: "获取新闻详情失败：" + mbErr.message, data: null });
  }
}

module.exports = { mbGetList, mbGetById };
