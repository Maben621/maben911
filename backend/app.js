﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 应用入口：Express 服务，端口 8911，托管 frontend 静态资源
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const mb_api_router = require('./routes/mb_api');

const mb_app = express();
const mb_port = Number(process.env.PORT) || 8911;

// 开放全部跨域（仅用于课程作业）
mb_app.use(cors());
mb_app.use(express.json());

// API 路由
mb_app.use('/api', mb_api_router);
mb_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 静态资源
mb_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 统一错误处理
mb_app.use((mb_error, req, res, next) => {
  console.error('服务端异常：', mb_error);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

mb_app.listen(mb_port, () => {
  console.log(`钉钉仿站服务已启动：http://localhost:${mb_port}`);
});


