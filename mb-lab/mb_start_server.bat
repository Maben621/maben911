@echo off
REM ============================================================
REM 姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
REM 说明：一键启动学生成绩管理系统后端服务（Express，端口 8911）
REM 注意：本文件以 UTF-8 编码保存，开头已切换控制台为 65001
REM ============================================================

chcp 65001 >nul
title 学生成绩管理系统 - 后端服务（端口 8911）

cd /d "%~dp0backend"

if not exist node_modules (
    echo [提示] 未检测到依赖，正在安装...
    call npm install
)

echo.
echo [提示] 正在启动服务：http://localhost:8911
echo [提示] 按 Ctrl + C 可停止服务
echo.

node app.js

echo.
echo [提示] 服务已退出，按任意键关闭窗口。
pause >nul
