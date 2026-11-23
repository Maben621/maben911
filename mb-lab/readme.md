# 学生成绩管理系统

- 学号：24001010911
- 姓名：maben
- 项目类别：模仿
- 技术栈：原生 HTML / CSS / JavaScript + Node.js / Express + MySQL

## 功能简介

模仿常见的学生成绩管理系统，提供学生信息、课程信息、成绩录入与查询等页面与接口。（页面与接口随开发进度逐步补充，所有页面入口统一收录在 `frontend/index.html`。）

## 目录结构

```text
.
├── frontend/              # 前端静态资源（express.static 托管）
│   ├── index.html         # 首页：项目信息 + 页面导航
│   ├── css/               # 样式
│   ├── js/                # 脚本
│   ├── fonts/             # iconfont 图标
│   └── images/            # 图片资源
├── backend/               # 后端（Express，MVC）
│   ├── app.js             # 入口，端口 8911
│   ├── config/            # 数据库连接池等配置
│   ├── routes/            # 路由（统一 /api 前缀）
│   ├── controllers/       # 控制器
│   ├── models/            # 模型（数据库操作）
│   ├── _interface.md      # 接口变更记录
│   └── mb_dbatabase.md    # 数据库建表 / 测试数据 SQL 记录
├── readme.md
├── AGENTS.md              # 项目开发规则
└── maben_prompt.md        # AI 指令记录
```

## 本地运行

```bash
cd backend
npm install
npm start
```

启动后访问：

- 前端首页：<http://localhost:8911/>
- 接口示例：<http://localhost:8911/api/health>

## 数据库配置

数据库凭据保存在 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），该文件已被 `.gitignore` 排除，不会提交到仓库。首次运行前请先在本地 MySQL 中创建 `DB_NAME` 对应的数据库，并按 `backend/mb_dbatabase.md` 中的 SQL 语句重建表结构与测试数据。
