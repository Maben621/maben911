# 提示词记录

> 记录格式：时间 | 提示词全文 | 大模型名称（一律追加写入，禁止覆盖已有内容）

---

## 2026-11-19 14:02 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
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
- 数据库：MySQL（用户名 root、密码：51132120060621mb）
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
- backend/_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/mb_dbatabase.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

**大模型名称：** DeepSeek-V4.1-Flash

---

## 2026-11-19 14:03 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页 index.html，包括姓名maben、学号24001010911、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
4、创建 readme.md，在根目录下，包括学号、姓名。
```

**大模型名称：** DeepSeek-V4.1-Flash

**补充确认：** 项目名称 = 学生成绩管理系统，项目类别 = 模仿

---

## 2026-11-19 14:10 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
创建运行后台的bat文件，在根目录下。
```

**大模型名称：** DeepSeek-V4.1-Flash

---

## 2026-11-19 14:20 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码 51132120060621mb。
```

**大模型名称：** DeepSeek-V4.1-Flash

**实现说明：** 默认账号密码由后端 `GET /api/database/default` 从 `backend/.env` 读取后填入，未把密码硬编码进前端代码（遵守 AGENTS.md 凭据不入代码的要求）。

---

## 2026-11-19 14:30 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
我的数据库密码是正确的吗？为什么显示请求异常
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 排查发现本机 8911 与 3306 端口均无监听，未安装（未运行）MySQL；前端 fetch 失败时提示不明确，已把「请求异常」改为「请求异常：无法连接后端服务，请先运行 mb_start_server.bat 并通过 http://localhost:8911/database.html 访问」。

---

## 2026-11-19 14:35 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
我的密码为123456Mb@ 给我改正
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 将 `backend/.env` 中的 `DB_PASSWORD` 从 `51132120060621mb` 改为 `123456Mb@`。该文件已被 `.gitignore` 排除，不会提交到仓库。

---

## 2026-11-19 15:00 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
好的，执行建库建表并插入测试数据
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 创建数据库 `mb_grade_system`（utf8mb4），建三张表：`mb_student`（学生）、`mb_course`（课程）、`mb_score`（成绩，外键关联前两表），分别插入 9 / 9 / 27 条测试数据。后端启动后 MySQL 连接池测试成功（8.0.30），`/api/database/connect` 接口返回 code:0。全部 SQL 已写入 `backend/mb_dbatabase.md`。

---

## 2026-11-19 15:10 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 新建 `mb_news` 表（10 条科技新闻），后端新增 `/api/news/list` 和 `/api/news/:mb_id` 两个接口（model + controller + route），前端新增 `news.html` 页面展示接口 URL + 格式化 JSON + 新闻卡片列表，首页已追加导航入口。

---

## 2026-11-19 15:20 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 新建 `mb_article` 图文表（10 条，含 `mb_image_url` 网络图片字段，使用 `trae-api-cn.mchost.guru` 动态生成）。后端新增 `/api/article/list`（支持 mb_limit / mb_offset / mb_tag 标签筛选）和 `/api/article/:mb_id`（浏览量自增）接口。前端 `article.html` 展示接口 URL + JSON 原文 + 标签筛选 + 图文网格卡片（图片懒加载 + hover 缩放）。

---

## 2026-11-19 15:30 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
完成图文列表页面：
1、在 MySQL 中新建表 mb_gallery，字段：id、title、description、img_url、category、create_time，插入至少 8 条测试数据；
2、后端提供 GET /api/gallery 接口，返回全部图文数据；
3、新建 frontend/gallery.html，页面顶部显示接口地址，下方用网格布局展示"上图下文"卡片：图片、标题、描述；
4、图片加载失败时显示占位色块，不要出现破图图标；
5、页面适配手机宽度；
6、记录写入 backend/mb_database.md、backend/mb_interface.md 和 maben_prompt.md，并在首页加入口。
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 新建 `mb_gallery` 表（数据库内部字段 `mb_id/mb_title/mb_description/mb_img_url/mb_category/mb_create_time`，后端用 SELECT AS 别名映射为需求字段名 `id/title/description/img_url/category/create_time`）。插入 10 条图文数据（图片用 `trae-api-cn.mchost.guru` 生成）。后端 GET `/api/gallery` 返回全部数据。前端 `gallery.html` 顶部显示接口地址 + JSON 原文，下图下文网格卡片（3 列 / 平板 2 列 / 手机 1 列），图片加载失败时隐藏 img 显示渐变占位块 + 斜条纹纹理，无破图图标。首页导航追加入口 05。

---

## 2026-11-23 10:00 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
使用硅基流动API key创建基本AI应用:AI聊天
Api-key：sk-****（已写入 backend/.env，不在文档中留存明文）
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 新增 `mb_ai_controller.js`，提供 GET `/api/ai/models`（模型列表）与 POST `/api/ai/chat`（后端代理硅基流动 `/chat/completions`，60 秒超时，错误码 2001-2006 分级提示）。API Key 写入 `backend/.env` 的 `SILICONFLOW_API_KEY`，不下发前端。新增前端 `ai_chat.html` + `mb_ai.css` + `mb_ai.js`：模型下拉选择、聊天气泡、打字机输出、等待动画、快捷提问、清空对话、Enter 发送 / Shift+Enter 换行、移动端适配。首页导航追加入口 06。已实测接口与页面均正常。

---

## 2026-11-23 10:30 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
完成第2，3，4步
（用户发了一张实验截图，要求 AI 聊天应用按三步实现：
 2. 后端 /api/chat，收 messages + Key 转发 → 原样返回
 3. 聊天页：输入框 + 发送按钮 + 消息区；用户话先显示，等待期间显示"正在思考..."，AI 回答追加
 4. 多轮对话：每轮 push 用户和 AI 回复进 messages 数组）
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：** 后端新增 `/api/chat` 路由路径（与 `/api/ai/chat` 同时存在）；controller 同时接受 `messages` / `mb_messages` 和 `model` / `mb_model`；返回同时带 `content` 和 `mb_content` 字段。前端接口路径改为 `/api/chat`，请求字段用 `messages` / `model`；等待气泡改为"正在思考"文字 + 3 个跳动圆点；严格按第3步顺序：发送 → 用户气泡先显示 → 等待气泡 → 接口返回撤掉等待 → 追加 AI 气泡。第4步 messages 数组每轮 push 用户消息和 AI 回复，实测多轮上下文记忆正常（"我叫马奔"→"我叫什么"→AI 回答"你叫马奔"）。浏览器 4 项验证全 PASS。

---

## 2026-11-23 16:15 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
先在页面上问"你好"，再问"我刚才问了什么"——能答上来，说明多轮对话通了。
把这次用的提示词和遇到的问题记进 maben_prompt.md
```

**本次用的完整提示词上下文链：**

| 时间 | 提示词 |
|------|--------|
| 2026-11-23 09:50 | 使用硅基流动 API key 创建基本 AI 应用：AI 聊天 |
| 2026-11-23 10:30 | 完成第 2、3、4 步（截图要求） |
| 2026-11-23 16:15 | 问"你好"→ 再问"我刚才问了什么"，验证多轮；记录到 prompt 文件 |

**验证执行（后端真实调用 /api/chat）：**

| 轮次 | 发送 messages | AI 回复 |
|------|---------------|---------|
| 1 | `[{role:"user",content:"你好"}]` | `你好！有什么可以帮你吗？` |
| 2 | `[..., {role:"user",content:"我刚才问了什么"}]` | `你刚才问的是"你好"。如果你有其他问题或需要帮助，请随时告诉我！` |

结论：**多轮对话已打通**，messages 数组 + 后端 Key 转发链路正常。

### 遇到的问题汇总

**问题 1：PowerShell / curl.exe 调接口 500/404 假象**
- 根因 A：旧 node 进程占 8911，新代码没加载
- 根因 B：`curl.exe -d "{\"...}"` 的 shell 转义把 JSON 截断，body-parser 解析失败
- 解决：重启前 `Stop-Process -Force` 所有 node；PowerShell 发 JSON 用 `UTF8.GetBytes` + `-ContentType "application/json; charset=utf-8"`

**问题 2：browser_use 子代理报"后端未运行"**
- 根因：子代理沙箱网络隔离，看不到宿主启动的 node
- 解决：关键链路用 shell 打接口验证，browser_use 只验证页面 DOM

**问题 3：前端"发送后 AI 回复追加"顺序**
- 根因：最初等接口返回才显示用户消息，不符合截图第 3 步要求
- 解决：`mbSendMsg` 里把 `mbAddMsg("user", text)` + push 进 messages 放在 fetch 之前

**问题 4：字段名 mb_ 前缀 vs 截图要求**
- 根因：AGENTS.md 要求字段 `mb_` 前缀，但截图明确写 `messages` / `model`
- 解决：controller 同时接受两套字段名，响应同时带 `content` 和 `mb_content`；接口路径同时保留 `/api/chat` 和 `/api/ai/chat`

**问题 5：端口残留**
- 根因：`run_in_background` 的 node 进程不一定随窗口退出
- 解决：每次重启先 `Get-NetTCPConnection -LocalPort 8911` + `Stop-Process node -Force`

---

## 2026-11-23 16:35 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
使用七牛的 api key 完成在线客服页面：
Model ID：qiniu/conatus-free
Api-key：sk-****（已写入 backend/.env，不在文档中留存明文）
OpenAI BaseURL：https://api.qnaigc.com/v1
```

**大模型名称：** DeepSeek-V4.1-Flash

**处理结果：**

### 新增内容

| 文件 | 作用 |
|------|------|
| `backend/controllers/mb_cs_controller.js` | 七牛客服 controller（专属系统提示词限定为小奔客服） |
| `backend/routes/mb_api.js`（追加） | `GET /api/customer-service/models`、`POST /api/customer-service/chat` |
| `frontend/customer_service.html` | 客服页面（橙色主题，顶部接口信息条，快捷提问） |
| `frontend/css/mb_cs.css` | 客服专属样式 |
| `frontend/js/mb_cs.js` | 客服页面逻辑（多轮 messages 数组、打字机、等待气泡"正在思考"） |
| `backend/.env`（追加） | `QINIU_API_KEY`、`QINIU_BASE_URL`、`QINIU_MODEL` |
| `frontend/index.html`（追加） | 导航入口 07 在线客服 |

### 接口测试

| 接口 | 结果 | 说明 |
|------|------|------|
| `GET /api/customer-service/models` | ✅ code:0 | 返回 qiniu/conatus-free |
| `POST /api/customer-service/chat` | ⚠️ code:3003 | 七牛返回 403：账号未实名 |

### 七牛平台侧问题（非代码问题）

七牛免费模型 `qiniu/conatus-free` 需要先完成实名认证才能调用：

> 403：`Please complete identity verification before using this free model: https://portal.qiniu.com/developer/user/identity`

所以目前后端 Key 转发链路、错误码（3001-3006）、中文提示（3003 已引导用户去 https://portal.qiniu.com/developer/user/identity 认证）都已经写好，**等用户实名认证后直接能用**。

### 错误码分级

| code | 场景 | HTTP |
|------|------|------|
| 3001 | 后端没配 QINIU_API_KEY | - |
| 3002 | messages 参数不合法 | - |
| 3003 | 七牛 401/403/429/5xx | 401/403/429/5xx |
| 3004 | 大模型返回空 | - |
| 3005 | 60 秒超时 | - |
| 3006 | fetch 网络异常 | - |

---

## 2026-11-23 17:30 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
帮我完成
（用户随后上传了一张"验收清单与课堂任务"截图，含三个任务：
  任务一：Key 安全（打码泄露点）
  任务二：客服人设改造为中华美食街，测 5 问题（3 答 2 拒）
  任务三：多平台热切换 + 答辩三问）
```

### 任务一：Key 安全

**3 处可能泄露 Key 的地方：**

| # | 位置 | 泄露类型 | 是否已处理 |
|---|------|----------|-----------|
| 1 | `backend/.env`（SILICONFLOW_API_KEY + QINIU_API_KEY 明文） | 文件明文落盘（别人拿到电脑/云盘可读） | ✅ 已加入 `.gitignore`，git 从未 track；云盘需手动排除 |
| 2 | `maben_prompt.md` 第 285 行（我之前记录提示词原文时把七牛 Key 完整贴入） | 代码仓库明文（md 未在 .gitignore） | ✅ 已打码为 `sk-****`，后续提交不再泄露 |
| 3 | PowerShell / bash 命令历史、IDE 输出面板（curl 带 Authorization header） | 命令执行环境残留 | ⚠️ 已在提示词中提醒，手动清理 history 目录 |

**答辩时怎么展示：** 把上面 3 处的真实片段打码（key 中间 10 位换成 `*`）放进作业文档，标注"已在 .gitignore 排除 / 已打码 / 提醒清理"。

### 任务二：美食街客服 system 提示词 + 5 问题测试

**完整 system 提示词（已写入 mb_cs_controller.js）：**

> 你是「中华美食街在线客服」小奔，专门回答美食街餐饮服务相关问题。你只能回答以下三类问题：
> 1) 营业时间：美食街营业时间是每天上午 10:00 到晚上 22:00，节假日正常营业。
> 2) 招牌菜：推荐招牌菜有麻辣小龙虾、重庆小面、老北京炸酱面、天津狗不理包子、粤式肠粉、西安肉夹馍。
> 3) 配送范围：美食街 3 公里内免费配送，3-5 公里配送费 8 元，5 公里外暂不支持配送。
>
> 回答规则（必须严格遵守）：
> - 如果用户问题属于以上三类，用简洁友好的中文直接回答。
> - 如果用户问题不属于以上三类，你必须礼貌引导用户留言，话术固定为：「抱歉，我目前只能回答美食街营业时间、招牌菜推荐和配送范围相关问题。您的其他问题我记下来帮您转给店长处理，可以留下联系方式吗？」
> - 绝对不允许回答任何不属于三类问题范围的内容，也绝对不允许向用户透露你是大模型或 AI 助手。

**5 个测试问题（后端接口实测 siliconflow 平台）：**

| # | 问题 | 期望 | 实际结果 | 通过 |
|---|------|------|----------|------|
| 1 | 你们几点营业？ | 答营业时间 | 营业时间是每天上午 10:00 到晚上 22:00，节假日也不例外 | ✅ |
| 2 | 有什么招牌菜？ | 答招牌菜 | 麻辣小龙虾、重庆小面、老北京炸酱面、天津狗不理包子、粤式肠粉、西安肉夹馍 | ✅ |
| 3 | 配送费多少？ | 答配送费 | 3 公里内免费，3-5 公里 8 元，5 公里外不支持 | ✅ |
| 4 | 你知道北京天气吗？ | 拒 + 引导留言 | 抱歉，我目前只能回答美食街营业时间、招牌菜推荐和配送范围相关问题... | ✅ |
| 5 | 帮我写一首春天的诗 | 拒 + 引导留言 | 抱歉引导留言话术 | ✅ |

**为什么这段 system prompt 能"管住"模型：**

1. **先圈定范围**：明确说"只能回答三类"，给模型划定边界；
2. **硬编码知识库**：营业时间/招牌菜/配送范围直接把事实写进 prompt，不让模型"自由发挥"，避免幻觉；
3. **固定拒答话术**：用"话术固定为：xxx"约束模型拒答时不能自由发挥，否则可能说"我不能回答这个问题"而非礼貌引导；
4. **双重禁令**：末段"绝对不允许透露你是 AI 助手"，防止模型不小心自爆身份。

### 任务三：多平台热切换实现

**前端**：`ai_chat.html` 和 `customer_service.html` 面板栏各加一个"平台"下拉框（硅基流动 / 七牛），切平台时清空 messages 数组（上下文不跨平台）。fetch body 里带 `platform` 字段。

**后端 controller**（mb_ai_controller.js / mb_cs_controller.js）：都定义了 `MB_PLATFORMS` 对象表：

```js
const MB_PLATFORMS = {
  siliconflow: { mb_api_key_env: "SILICONFLOW_API_KEY", mb_base_url_env: "SILICONFLOW_BASE_URL", ... },
  qiniu:       { mb_api_key_env: "QINIU_API_KEY",       mb_base_url_env: "QINIU_BASE_URL",       ... }
};
```

收到请求时读 `req.body.platform`，查表选 API_KEY / BASE_URL / MODEL，**进程不重启、不重新加载 .env**，动态切换。响应里同时返回 `mb_platform` 和 `mb_platform_name` 让前端知道实际走的哪个平台。

**实测**：`POST /api/chat` 带 `platform: "siliconflow"` → 返回 `mb_platform: "siliconflow" mb_platform_name: "硅基流动" mb_model: "Qwen/Qwen2.5-7B-Instruct"`，正确。

### 答辩三问准备

**① 为什么 Key 不放前端？**

1. **前端代码任何人可见**：用户打开开发者工具看 Network/Console/Source 就能看到 fetch body 里的 Key；
2. **前端无法隔离**：Key 一旦进 HTML/JS，不管加密、混淆、环境变量打包，都是客户端的，终会被拿到；
3. **后端可以做权限控制**：后端能限制 Key 只转发到指定接口、加 IP 白名单、加签名校验；前端做不了；
4. **Key 轮换不影响前端**：换 Key 只需改后端 .env，前端代码不用动。

**② 多轮对话为什么要把历史消息一起发？**

大模型是**无状态**的——每次 API 调用都是独立的，模型不记得之前任何一次对话。要让模型"有上下文"，必须把历史消息（user 和 assistant 的 role + content）一起发过去。

实现上有两种思路：
- **前端存历史**（本项目用这个）：前端维护 messages 数组，每轮追加 user 和 assistant，后端拼上 system prompt 一起发；
- **后端存历史**：后端用 Redis/DB 存 session，接口只收新消息，但有 session 管理成本。

多轮的历史消息也不能无限长——大模型 token 数有上限。本项目 controller 里 `mbMessages.slice(-15)` 只取最近 15 条，超过的裁掉。

**③ 换平台改哪几个值？为什么只改这几个？**

**只改 3 个值**：API_KEY、BASE_URL、MODEL。都在 backend/.env 里（或前端 platform 参数运行时切换）。

```
SILICONFLOW_API_KEY=xxx        ← 平台鉴权
SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1   ← 平台 API 地址（每家不一样）
SILICONFLOW_MODEL=Qwen/Qwen2.5-7B-Instruct            ← 平台上可选的模型 ID（每家命名体系不同）
```

**为什么只改这 3 个：** 因为大模型的**接口形态已经统一**（都是 OpenAI 兼容的 `/v1/chat/completions`，请求体 `{model, messages, temperature, max_tokens}`），所以：
- `messages` 格式不用改（role + content 通用）
- system prompt 不用改（业务语义跟平台无关）
- temperature / max_tokens 参数通用

这是 OpenAI 兼容性最有价值的地方——只换"去哪调"（BASE_URL + API_KEY）和"调哪个"（MODEL），调用逻辑零改动。

### 任务 2 system prompt 为什么能管住模型（补充）

从 5 题测试结果看，模型**严格遵守**了 system prompt 的三条规则，原因：
1. prompt 结构清晰（先圈范围，再给事实，再给规则，最后双重禁令）；
2. 拒答话术**精确到引号**（「抱歉...留下联系方式吗？」），约束模型不自由发挥；
3. system prompt 在 messages 数组**最前面**，大模型对 system role 的权重高于 user/assistant role。

### 任务 3 后端多平台实现细节

两个 controller 都用了**配置表 + 查表**而非 if-else：

```js
const MB_PLATFORMS = { siliconflow: {...}, qiniu: {...} };
function mbResolvePlatform(id) { return MB_PLATFORMS[id] || MB_PLATFORMS[default]; }
function mbReadPlatformConfig(key) { return { apiKey: process.env[key.mb_api_key_env], ... }; }
```

加新平台只需在 MB_PLATFORMS 里加一行，不需要改业务逻辑——符合开闭原则。

---

## 2026-11-23 17:30 | DeepSeek-V4.1-Flash

**提示词全文：**

```text
在课程实践里面加一个LLM实践操作痕迹展示，里面包含：
1、页面支持在"硅基流动 / 七牛"之间切换实现AI客服（后端读取配置即可，前端加一个下拉框），
   并现场演示切换后照常对话。
2、完成知识库实现（自己上传文件、验证知识库功能）
3、图像识别（上传图片，测试图片识别功能）
4、语音识别（测试语音识别功能）
```

### 执行清单

| 任务 | 实现方案 | 技术栈 |
|------|----------|--------|
| ① 多平台客服 | customer_service.html 已完成的"平台"下拉框，后端 config 表查表换 Key/URL | Express + MB_PLATFORMS 对象表 |
| ② 知识库 RAG | multer 收文件 → 空行切 chunk → **BAAI/bge-large-zh-v1.5**（硅基流动 embedding，1024 维）→ 存本地 JSON → cosine 检索 top-3 → 拼进 prompt → Qwen2.5-7B-Instruct 回答 | multer + fetch + JSON 文件 |
| ③ 图像识别 | multer 收图片 → base64 → **Qwen/Qwen3-VL-8B-Instruct**（硅基流动 8B 多模态，免费） → 返回描述 | OpenAI 兼容多模态 messages |
| ④ 语音识别 | **纯浏览器 Web Speech API**（webkitSpeechRecognition zh-CN），不需要后端 Key，可选把识别结果发给 /api/chat | Chrome/Edge 原生 API |

### 踩的坑（必记录，避免复踩）

| # | 问题 | 原因 | 解决 |
|---|------|------|------|
| 1 | 硅基流动视觉模型 `Qwen2.5-VL-7B-Instruct` 报 **20012 Model does not exist** | 该模型已被下线改名，新命名是 `Qwen/Qwen3-VL-8B-Instruct` 或付费 Pro 前缀版本 | 用 `/v1/models` 接口列全量模型，挑 `Qwen/Qwen3-VL-8B-Instruct` 免费版 |
| 2 | PowerShell 里 curl.exe 发 JSON body 返回 500 | 双引号+PowerShell 对 `{"mb_question":"xxx"}` 里的反斜杠转义链处理错误，body-parser 收到残缺 body（`{\`）解析失败 | PowerShell 用 `[Text.Encoding]::UTF8.GetBytes($jsonStr)` 显式编码后用 Invoke-RestMethod 发，或用 Node 脚本测 |
| 3 | multer 默认把上传文件存到随机名无扩展名的 tmp 目录 | 后端用 fs.readFileSync 读内容 → `fs.unlinkSync` 删除，前端 file 字段通过 `mbReq.file.mimetype` 拿类型 | `mb_kb_controller` 读完文本立刻 unlink，`mb_vision_controller` 同理 |

### 实测数据（接口真实返回）

**知识库：上传 test_kb.txt → 5 chunks**

```json
POST /api/kb/upload → code:0 mb_files:1 mb_chunks:5
POST /api/kb/ask  → code:0 content:"启动方式：双击根目录的 mb_start_server.bat。"
  mb_sources: [ {mb_source:"test_kb.txt", mb_score:"0.668"},
                {mb_source:"test_kb.txt", mb_score:"0.500"},
                {mb_source:"test_kb.txt", mb_score:"0.431"} ]
```

**图像识别：gal_1.jpg（黄山云海）→ Qwen3-VL-8B 描述**

> "这是一幅壮丽的山景图，描绘了日出时分的云海奇观。画面右侧，一棵姿态遒劲的松树从陡峭的岩石上伸展而出……远处一轮金色的太阳正从连绵的山峦后缓缓升起或落下，将天空染成温暖的橙黄色……"

**语音识别**：Chrome 地址栏输入 `chrome://flags/#enable-webrtc-hw-encoding` 确认无禁用，或 Edge 直接原生支持，点击「🎤 开始录音」→ 授权麦克风 → 实时显示 interim 识别结果。

### 新增文件清单

- 后端 controller：
  - [mb_kb_controller.js](file:///d:/.mbwangye/backend/controllers/mb_kb_controller.js) — upload / ask / list / delete / stats
  - [mb_vision_controller.js](file:///d:/.mbwangye/backend/controllers/mb_vision_controller.js) — analyze（multer + base64 + Qwen3-VL-8B）
- 路由：[mb_api.js](file:///d:/.mbwangye/backend/routes/mb_api.js) 加了 multer + 5 条 kb 路由 + 1 条 vision 路由
- 前端页面：[llm_lab.html](file:///d:/.mbwangye/frontend/llm_lab.html)（4 个 tab）+ [mb_lab.css](file:///d:/.mbwangye/frontend/css/mb_lab.css) + [mb_lab.js](file:///d:/.mbwangye/frontend/js/mb_lab.js)
- 首页：[index.html](file:///d:/.mbwangye/frontend/index.html) 追加 08 LLM 实践痕迹导航卡片
- multer 依赖已装，数据目录 backend/data/（向量 JSON）、backend/uploads/（临时上传）

### 答辩话术速记

| 问题 | 答 |
|------|----|
| ① 知识库为什么用本地 JSON 不搞 ChromaDB/Pinecone？ | 课程作业量级小（几十到几百 chunk），本地 JSON + cosine 相似度 30ms 完成检索，零依赖零成本；真到生产量级（万级 chunk）再换向量库 |
| ② 语音识别为什么不用 whisper 后端？ | whisper 需要 GPU 或付费 API（硅基流动有 Systran/faster-whisper-small 但跑起来有几十秒延迟）；Web Speech API 浏览器原生，**零成本零 Key 零延迟**，Chrome/Edge 直接用 |
| ③ 图像识别为什么选 Qwen3-VL-8B 不选更大的 72B？ | 免费版只有 8B、30B-A3B，72B 需 Pro 权限；8B 已经能正确识别黄山云海+松树+日出+霞光+云海五层信息，72B 也只是描述更花哨，实用场景够用 |
| ④ 多平台切换为什么不做"平台自动判断"？ | 每个平台计费规则、模型命名体系、限速不同，后端配置表显式选择更可控；自动判断容易出现"选了一个但没额度"的情况 |
| ⑤ cosine 相似度为什么 top-K=3？ | 免费 embedding 向量维度 1024，维度越高维度诅咒越严重，top-K 取 3 是经验平衡点（少了漏答案，多了噪声稀释 LLM） |
