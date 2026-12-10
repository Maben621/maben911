<!-- 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash -->
# 钉钉仿站（DingTalk Clone）

姓名：马奔　学号：24001010911　班级：24 级计算机

《高级网页设计 I》三级项目：以移动端钉钉为参考实现的高保真仿站，采用前后端分离架构，路径 A（Node.js + Express + MySQL）。

## 项目概况

- 选题：钉钉（移动端）
- 前台页面：消息首页、消息列表、会话详情、协作、通讯录、工作台、个人中心、登录、注册、关于与帮助、AI 助手（共 11 页）
- 后台页面：数据仪表盘 + 会话 / 联系人 / 应用三个实体的增删改查、搜索与分页
- 数据驱动：所有主数据来自 MySQL，通过 RESTful 接口返回 JSON，前端使用 fetch 渲染
- AI 能力：AI 助手问答与会话摘要，密钥仅保存在后端 .env，前端不可见

## 技术架构

| 层 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5 / CSS3 / ES6+，Flex 布局，Canvas 动画，fetch，localStorage |
| 后端 | Node.js + Express（MVC：routes / controllers / models），cors，dotenv |
| 数据库 | MySQL 8.0，库名 mb_dingtalk，5 张 mb_ 前缀数据表 |
| 鉴权 | HMAC 签名 token，Authorization: Bearer，后台接口 401 拦截 |

## 目录结构

```
├── AGENTS.md                  # 项目规则
├── README.md                  # 项目说明
├── maben_prompt.md            # 提示词记录（只追加）
├── frontend/                  # 前端静态资源
│   ├── index.html             # 消息首页
│   ├── list.html              # 消息列表（搜索 / 分类 / 分页）
│   ├── detail.html            # 会话详情（URL 传参 id）
│   ├── collaboration.html     # 协作（协作 / 文档 / AI 表格）
│   ├── contacts.html          # 通讯录
│   ├── work.html              # 工作台
│   ├── profile.html           # 个人中心
│   ├── login.html             # 登录
│   ├── register.html          # 注册
│   ├── about.html             # 关于与帮助
│   ├── ai.html                # AI 助手
│   ├── admin.html             # 后台管理（仪表盘 + CRUD）
│   ├── css/maben.css          # 全站唯一外部样式
│   ├── js/                    # 公共脚本与各页面脚本
│   ├── fonts/mb_iconfont.svg  # 本地图标 sprite
│   └── images/                # 本地图片素材
└── backend/                   # 后端服务
    ├── app.js                 # 入口，端口 8911，托管 frontend
    ├── config/mb_db.js        # MySQL 连接池
    ├── routes/mb_api.js       # /api 路由
    ├── controllers/           # 控制器
    ├── models/                # 数据模型
    ├── middlewares/mb_auth.js # token 鉴权
    ├── utils/mb_helper.js     # 统一响应 / 加密 / token
    ├── sql/mb_init.sql        # 建库建表与测试数据
    ├── scripts/mb_init_db.js  # 一键初始化数据库
    ├── mb_interface.md        # 接口文档
    └── mb_database.md         # 数据库文档
```

## 本地运行步骤

1. 环境要求：Node.js 18+、MySQL 8.0（服务已启动）。
2. 配置数据库连接：在 `backend/.env` 中填写 DB_HOST、DB_USER、DB_PASSWORD、DB_NAME。
3. 安装依赖（已配置国内镜像）：

```bash
npm config set registry https://registry.npmmirror.com
cd backend
npm i
```

4. 初始化数据库（建库、建表、插入测试数据）：

```bash
cd backend
node scripts/mb_init_db.js
```

5. 启动服务：

```bash
cd backend
node app.js
```

6. 访问页面：<http://localhost:8911/>；后台管理：<http://localhost:8911/admin.html>。

## 测试账号

- 手机号：13800138000
- 密码：123456

## 功能要点

- 消息首页：分类筛选、轮播图、未读角标、滚动吸顶与返回顶部
- 协作页：协作 / 文档 / AI 表格页签、排序规则说明、筛选与空态展示
- 消息列表：关键词搜索（防抖）、本地搜索历史、分类筛选、分页
- 会话详情：`location.search` 取 id 加载、发送消息、AI 摘要
- 登录注册：手机号与密码校验、密码显示切换、sha256 加盐存储、token 保持登录
- 工作台：应用分类筛选、应用入口
- 个人中心：资料展示与编辑、退出登录
- 后台：未登录拦截、仪表盘 Canvas 图表（真实统计接口）、三个实体 CRUD + 搜索 + 分页
- 动画：登录页 Canvas 粒子、CSS transition / animation / keyframes

## 文档

- 接口文档：[backend/mb_interface.md](backend/mb_interface.md)
- 数据库文档：[backend/mb_database.md](backend/mb_database.md)
- 提示词记录：[maben_prompt.md](maben_prompt.md)
- 项目规则：[AGENTS.md](AGENTS.md)
