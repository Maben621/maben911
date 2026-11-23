/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：/api 路由入口，业务路由统一在此挂载
*/

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const mbHealthController = require("../controllers/mb_health_controller");
const mbDbController = require("../controllers/mb_db_controller");
const mbNewsController = require("../controllers/mb_news_controller");
const mbArticleController = require("../controllers/mb_article_controller");
const mbGalleryController = require("../controllers/mb_gallery_controller");
const mbAiController = require("../controllers/mb_ai_controller");
const mbCsController = require("../controllers/mb_cs_controller");
const mbKbController = require("../controllers/mb_kb_controller");
const mbVisionController = require("../controllers/mb_vision_controller");

const mbRouter = express.Router();

// multer 临时存储
const mbUploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(mbUploadDir)) fs.mkdirSync(mbUploadDir, { recursive: true });
const mbUpload = multer({
  dest: mbUploadDir,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: function (mbReq, mbFile, mbCb) { mbCb(null, true); }
});

// 服务健康检查
mbRouter.get("/health", mbHealthController.mbGetHealth);

// 数据库连接
mbRouter.get("/database/default", mbDbController.mbGetDefault);
mbRouter.post("/database/connect", mbDbController.mbPostConnect);

// 科技新闻
mbRouter.get("/news/list", mbNewsController.mbGetList);
mbRouter.get("/news/:mb_id", mbNewsController.mbGetById);

// 图文列表（article 表）
mbRouter.get("/article/list", mbArticleController.mbGetList);
mbRouter.get("/article/:mb_id", mbArticleController.mbGetById);

// 图文画廊（gallery 表）
mbRouter.get("/gallery", mbGalleryController.mbGetAll);

// AI 聊天（硅基流动大模型代理）
// 同时暴露两个路径：/api/chat（截图要求） 和 /api/ai/chat（项目风格）
mbRouter.get("/ai/models", mbAiController.mbGetModels);
mbRouter.post("/chat", mbAiController.mbPostChat);
mbRouter.post("/ai/chat", mbAiController.mbPostChat);

// 在线客服（七牛 Conatus 大模型代理）
mbRouter.get("/customer-service/models", mbCsController.mbGetModels);
mbRouter.post("/customer-service/chat", mbCsController.mbPostChat);

// 知识库 RAG（任务 2）
mbRouter.post("/kb/upload", mbUpload.single("file"), mbKbController.mbUpload);
mbRouter.post("/kb/ask", mbKbController.mbAsk);
mbRouter.get("/kb/list", mbKbController.mbList);
mbRouter.delete("/kb/file/:name", mbKbController.mbDelete);
mbRouter.get("/kb/stats", mbKbController.mbStats);

// 多模态图像识别（任务 3）
mbRouter.post("/vision/analyze", mbUpload.single("image"), mbVisionController.mbAnalyze);

module.exports = mbRouter;
