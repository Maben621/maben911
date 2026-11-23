/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：后端入口（Express），托管 frontend 静态资源并提供 /api 接口，端口固定 8911
*/

require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const mbApiRouter = require("./routes/mb_api");
const mbPool = require("./config/mb_db");

const mbApp = express();
const MB_PORT = 8911;

// 跨域与请求体解析（仅用于课程作业）
mbApp.use(cors());
mbApp.use(express.json());
mbApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
mbApp.use(express.static(path.join(__dirname, "..", "frontend")));

// 所有接口统一 /api 前缀
mbApp.use("/api", mbApiRouter);

// 接口 404 处理
mbApp.use("/api", function (mbReq, mbRes) {
  mbRes.status(404).json({ code: 404, msg: "接口不存在", data: null });
});

// 统一错误处理
mbApp.use(function (mbErr, mbReq, mbRes, mbNext) {
  console.error("服务器异常：", mbErr);
  mbRes.status(500).json({ code: 500, msg: "服务器内部错误", data: null });
});

mbApp.listen(MB_PORT, function () {
  console.log("服务已启动：http://localhost:" + MB_PORT);
  console.log("数据库连接池已创建，目标库：" + process.env.DB_NAME);

  mbPool
    .query("SELECT 1 AS mb_ok")
    .then(function () {
      console.log("MySQL 连接测试成功");
    })
    .catch(function (mbErr) {
      console.error("MySQL 连接测试失败：", mbErr.message);
    });
});

module.exports = mbApp;
