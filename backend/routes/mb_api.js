﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// API 路由：所有接口统一 /api 前缀
const express = require('express');
const mb_auth = require('../middlewares/mb_auth');
const mb_auth_optional = require('../middlewares/mb_auth_optional');
const mb_admin_auth = require('../middlewares/mb_admin_auth');
const mb_user_controller = require('../controllers/mb_user_controller');
const mb_conversation_controller = require('../controllers/mb_conversation_controller');
const mb_contact_controller = require('../controllers/mb_contact_controller');
const mb_app_controller = require('../controllers/mb_app_controller');
const mb_admin_controller = require('../controllers/mb_admin_controller');
const mb_ai_controller = require('../controllers/mb_ai_controller');

const mb_router = express.Router();

// 健康检查
mb_router.get('/health', (req, res) => {
  res.json({ code: 0, msg: 'ok', data: { mb_service: 'mb-dingtalk-api', mb_time: new Date().toISOString() } });
});

// 前台：会话
mb_router.get('/conversation/list', mb_auth_optional, mb_conversation_controller.mb_list);
mb_router.get('/conversation/detail', mb_auth_optional, mb_conversation_controller.mb_detail);
mb_router.get('/conversation/search', mb_auth_optional, mb_conversation_controller.mb_search);
mb_router.post('/conversation/message', mb_auth, mb_conversation_controller.mb_send_message);

// 前台：联系人
mb_router.get('/contact/list', mb_contact_controller.mb_list);
mb_router.get('/contact/detail', mb_contact_controller.mb_detail);
mb_router.get('/contact/search', mb_contact_controller.mb_search);
mb_router.get('/contact/depts', mb_contact_controller.mb_dept);

// 前台：工作台应用
mb_router.get('/app/list', mb_app_controller.mb_list);

// 用户
mb_router.post('/user/login', mb_user_controller.mb_login);
mb_router.post('/user/register', mb_user_controller.mb_register);
mb_router.get('/user/profile', mb_auth, mb_user_controller.mb_profile);
mb_router.put('/user/profile', mb_auth, mb_user_controller.mb_update_profile);

// AI 能力
mb_router.post('/ai/chat', mb_ai_controller.mb_chat);
mb_router.post('/ai/summary', mb_auth_optional, mb_ai_controller.mb_summary);

// 后台：会话管理
mb_router.get('/admin/conversation', mb_admin_auth, mb_admin_controller.mb_conversation_list);
mb_router.post('/admin/conversation', mb_admin_auth, mb_admin_controller.mb_conversation_create);
mb_router.put('/admin/conversation/:id', mb_admin_auth, mb_admin_controller.mb_conversation_update);
mb_router.delete('/admin/conversation/:id', mb_admin_auth, mb_admin_controller.mb_conversation_delete);

// 后台：联系人管理
mb_router.get('/admin/contact', mb_admin_auth, mb_admin_controller.mb_contact_list);
mb_router.post('/admin/contact', mb_admin_auth, mb_admin_controller.mb_contact_create);
mb_router.put('/admin/contact/:id', mb_admin_auth, mb_admin_controller.mb_contact_update);
mb_router.delete('/admin/contact/:id', mb_admin_auth, mb_admin_controller.mb_contact_delete);

// 后台：应用管理
mb_router.get('/admin/app', mb_admin_auth, mb_admin_controller.mb_app_list);
mb_router.post('/admin/app', mb_admin_auth, mb_admin_controller.mb_app_create);
mb_router.put('/admin/app/:id', mb_admin_auth, mb_admin_controller.mb_app_update);
mb_router.delete('/admin/app/:id', mb_admin_auth, mb_admin_controller.mb_app_delete);

// 后台：仪表盘统计
mb_router.get('/admin/stat/overview', mb_admin_auth, mb_admin_controller.mb_stat_overview);

module.exports = mb_router;


