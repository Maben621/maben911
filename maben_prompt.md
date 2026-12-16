# 提示词记录（maben_prompt.md）

姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

> 规则：本文件只追加，不覆盖。每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称。

---

## 记录 1

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8911。
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry `https://registry.npmmirror.com`
- 后端依赖安装： npm i 包名
- 数据库：MySQL（用户名 root、密码：123456Mb@）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 mb_ 开头
- 每个文件头部包含注释块：
  姓名：【需修改：马奔】 | 学号：【需修改：24001010911】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- maben_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/mb_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/mb_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
```

---

## 记录 2

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8911。
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry `https://registry.npmmirror.com`
- 后端依赖安装： npm i 包名
- 数据库：MySQL（用户名 root、密码：123456Mb@）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 mb_ 开头
- 每个文件头部包含注释块：
  姓名：【需修改：马奔】 | 学号：【需修改：24001010911】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- maben_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/mb_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/mb_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
```

---

## 记录 3

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

---

## 记录 4

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
按照指导书写出代码，我的题目是钉钉，按照图片做出类似的。后端环境（按所选路径）：路径 A 使用 Node.js（Express、KOA）等 + MySQL / SQLite；路径 B 使用 Supabase 等 BAAS，A和B选其一
```

---

## 记录 5

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
这是协作功能的页面
```

说明：随提示词上传了钉钉协作页参考截图（页签：协作 / 文档 / AI 表格，排序规则、筛选、暂无内容空态）。

---

## 记录 6

- 时间：2026-12-16
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
我的前端和后端不通，在后端进行操作前端没有新内容，就像图片这样
```

说明：随提示词上传了两张截图（后台“联系人管理”新增联系人弹窗；前端“消息列表”单聊筛选页），据此修复后台联系人与前端通讯录、消息列表的数据联动。

---

## 记录 7

- 时间：2026-12-16
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```
需要别人在线查看，最好是通过上传到Github就能看到
```

说明：为了让别人通过 GitHub Pages 在线查看钉钉仿站项目，在 docs/ 目录生成纯静态演示版（内置演示数据与 /api 模拟层，使用 localStorage 保存增删改查），推送到 dingtalk 分支后由 GitHub Pages 自动发布。

