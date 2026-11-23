/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：图文列表控制器（GET /api/gallery）
*/

const mbGalleryModel = require("../models/mb_gallery_model");

async function mbGetAll(mbReq, mbRes) {
  try {
    const mbList = await mbGalleryModel.mbGetAll();
    mbRes.json({
      code: 0,
      msg: "图文列表获取成功",
      data: mbList
    });
  } catch (mbErr) {
    console.error("获取图文列表失败：", mbErr);
    mbRes.json({ code: 4001, msg: "获取图文列表失败：" + mbErr.message, data: null });
  }
}

module.exports = { mbGetAll };
