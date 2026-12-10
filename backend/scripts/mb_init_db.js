﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 数据库初始化脚本：执行 backend/sql/mb_init.sql
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function mb_init_database() {
  const sqlPath = path.join(__dirname, '..', 'sql', 'mb_init.sql');
  const sqlText = fs.readFileSync(sqlPath, 'utf8');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });
  await connection.query(sqlText);
  const [rows] = await connection.query(
    'SELECT (SELECT COUNT(*) FROM mb_dingtalk.mb_user) AS mb_user_count,' +
    '(SELECT COUNT(*) FROM mb_dingtalk.mb_conversation) AS mb_conversation_count,' +
    '(SELECT COUNT(*) FROM mb_dingtalk.mb_message) AS mb_message_count,' +
    '(SELECT COUNT(*) FROM mb_dingtalk.mb_contact) AS mb_contact_count,' +
    '(SELECT COUNT(*) FROM mb_dingtalk.mb_app) AS mb_app_count'
  );
  console.log('数据库初始化完成：', rows[0]);
  await connection.end();
}

mb_init_database().catch((error) => {
  console.error('数据库初始化失败：', error.message);
  process.exit(1);
});


