# 接口记录

> 记录格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间（一律追加写入）
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功，非 0 失败。

---

## /api/health | GET

- 修改时间：2026-11-19 14:03
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "mb_service": "mb_grade_system",
    "mb_time": "2026/11/19 14:05:45"
  }
}
```

---

## /api/database/default | GET

- 修改时间：2026-11-19 14:20
- 请求参数：无
- 说明：读取 backend/.env 中的 DB_USER / DB_PASSWORD / DB_HOST，供数据库连接页自动填入默认值
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取默认连接信息成功",
  "data": {
    "mb_user": "root",
    "mb_password": "******",
    "mb_host": "localhost"
  }
}
```

---

## /api/database/connect | POST

- 修改时间：2026-11-19 14:20
- 请求参数（JSON）：

```json
{
  "mb_user": "root",
  "mb_password": "******"
}
```

- 说明：使用传入的用户名 / 密码尝试连接本机 MySQL（localhost:3306），成功后返回版本与账号信息，失败返回 code=1002 及中文错误提示；用户名为空返回 code=1001。
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "mb_host": "localhost",
    "mb_account": "root@localhost",
    "mb_version": "8.0.36",
    "mb_database": null
  }
}
```

- 失败响应示例：

```json
{
  "code": 1002,
  "msg": "数据库连接失败：无法连接数据库服务器，请确认 MySQL 服务已启动（ECONNREFUSED）",
  "data": null
}
```

---

## /api/news/list | GET

- 修改时间：2026-11-19 15:10
- 请求参数（query，可选）：

| 参数 | 类型 | 默认 | 说明 |
|------|------|------|------|
| mb_limit | int | 10 | 每页条数（上限 100） |
| mb_offset | int | 0 | 偏移量（配合翻页用） |

- 请求示例：`GET /api/news/list?mb_limit=10&mb_offset=0`
- 数据表：`mb_news`（按 `mb_publish_time` DESC 排序，只返回列表字段，不含正文 `mb_content`）
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "新闻列表获取成功",
  "data": {
    "list": [
      {
        "mb_id": 1,
        "mb_title": "国产大模型 DeepSeek-V4 在多项基准测试中超越 GPT-4o",
        "mb_summary": "国产开源大模型 DeepSeek-V4 发布...",
        "mb_source": "36氪",
        "mb_category": "人工智能",
        "mb_author": "张伟",
        "mb_publish_time": "2026-11-15T01:30:00.000Z"
      }
    ],
    "total": 10,
    "limit": 10,
    "offset": 0
  }
}
```

---

## /api/news/:mb_id | GET

- 修改时间：2026-11-19 15:10
- 路径参数：`mb_id` 新闻主键 id
- 请求示例：`GET /api/news/1`
- 说明：返回指定新闻的完整详情（含正文 `mb_content`）；id 非法返回 `code: 2002`，不存在返回 `code: 2003`。
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "新闻详情获取成功",
  "data": {
    "mb_id": 1,
    "mb_title": "国产大模型 DeepSeek-V4 在多项基准测试中超越 GPT-4o",
    "mb_summary": "国产开源大模型 DeepSeek-V4 发布...",
    "mb_content": "DeepSeek 团队于 2026 年 11 月发布...",
    "mb_source": "36氪",
    "mb_category": "人工智能",
    "mb_author": "张伟",
    "mb_publish_time": "2026-11-15T01:30:00.000Z"
  }
}
```

---

## /api/article/list | GET

- 修改时间：2026-11-19 15:20
- 请求参数（query，均可选）：

| 参数 | 类型 | 默认 | 说明 |
|------|------|------|------|
| mb_limit | int | 10 | 每页条数（上限 100） |
| mb_offset | int | 0 | 偏移量 |
| mb_tag | string | - | 按标签筛选 |

- 请求示例：`GET /api/article/list?mb_limit=12` 或 `GET /api/article/list?mb_tag=编程`
- 数据表：`mb_article`（按 `mb_publish_time` DESC 排序，列表不含正文 `mb_content`）
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "list": [
      {
        "mb_id": 1,
        "mb_title": "高等数学期末冲刺：这 5 类题型必考",
        "mb_summary": "高等数学期末考试临近...",
        "mb_image_url": "https://trae-api-cn.mchost.guru/...&image_size=landscape_4_3",
        "mb_tag": "学习方法",
        "mb_author": "王建国",
        "mb_view_count": 1286,
        "mb_publish_time": "2026-11-18T02:00:00.000Z"
      }
    ],
    "total": 10,
    "limit": 12,
    "offset": 0,
    "tag": null
  }
}
```

---

## /api/article/:mb_id | GET

- 修改时间：2026-11-19 15:20
- 路径参数：`mb_id` 图文主键 id
- 请求示例：`GET /api/article/1`
- 说明：返回完整详情（含正文），**浏览量自动 +1**；id 非法返回 `code: 3002`，不存在返回 `code: 3003`。
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "图文详情获取成功",
  "data": {
    "mb_id": 1,
    "mb_title": "高等数学期末冲刺：这 5 类题型必考",
    "mb_summary": "高等数学期末考试临近...",
    "mb_content": "高数上学期期末通常覆盖...",
    "mb_image_url": "https://trae-api-cn.mchost.guru/...",
    "mb_tag": "学习方法",
    "mb_author": "王建国",
    "mb_view_count": 1287,
    "mb_publish_time": "2026-11-18T02:00:00.000Z"
  }
}
```

---

## /api/gallery | GET

- 修改时间：2026-11-19 15:30
- 请求参数：无
- 数据表：`mb_gallery`（按 `mb_create_time` DESC 排序）
- 返回字段：`id`、`title`、`description`、`img_url`、`category`、`create_time`
  （数据库内部字段为 `mb_id / mb_title / mb_description / mb_img_url / mb_category / mb_create_time`，model 层通过 `AS` 别名映射成需求字段名）
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": [
    {
      "id": 1,
      "title": "黄山云海",
      "description": "黄山日出时分，云海翻涌，奇松、怪石在云雾中若隐若现，是中国山水的经典之作。",
      "img_url": "https://trae-api-cn.mchost.guru/...&image_size=landscape_4_3",
      "category": "自然风光",
      "create_time": "2026-11-01T00:00:00.000Z"
    }
  ]
}
```

- 失败响应示例：

```json
{
  "code": 4001,
  "msg": "获取图文列表失败：数据库连接异常",
  "data": null
}
```

---

## /api/ai/models | GET

- 修改时间：2026-11-23
- 请求参数：无
- 说明：返回可选的大模型列表，默认模型取自 `.env` 的 `SILICONFLOW_MODEL`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "模型列表获取成功",
  "data": {
    "mb_list": [
      { "mb_id": "Qwen/Qwen2.5-7B-Instruct", "mb_name": "Qwen2.5 7B（免费）" },
      { "mb_id": "THUDM/glm-4-9b-chat", "mb_name": "GLM-4 9B（免费）" },
      { "mb_id": "Qwen/Qwen3-8B", "mb_name": "Qwen3 8B" },
      { "mb_id": "deepseek-ai/DeepSeek-V3", "mb_name": "DeepSeek V3" }
    ],
    "mb_default": "Qwen/Qwen2.5-7B-Instruct"
  }
}
```

---

## /api/chat | POST（截图要求路径）

- 修改时间：2026-11-23（补齐截图 3 步要求）
- 说明：后端代理硅基流动接口，**同时**暴露 `/api/chat`（截图要求）和 `/api/ai/chat`（项目风格），两个路径走同一个 controller
- 请求字段名同时接受 `messages`（截图要求）和 `mb_messages`（本项目前缀），`model` / `mb_model` 同理
- 请求参数（JSON）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| messages | Array | 是 | 对话消息数组，只取最近 20 条，单条内容不超过 4000 字 |
| model | String | 否 | 模型 ID，默认 `.env` 的 `SILICONFLOW_MODEL` |

请求示例（截图要求的字段名）：

```json
{
  "model": "Qwen/Qwen2.5-7B-Instruct",
  "messages": [
    { "role": "user", "content": "用一句话解释什么是 RESTful 接口" }
  ]
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "mb_content": "RESTful 接口是一种基于 HTTP 协议的设计风格...",
    "content": "RESTful 接口是一种基于 HTTP 协议的设计风格...",
    "mb_model": "Qwen/Qwen2.5-7B-Instruct",
    "mb_usage": { "prompt_tokens": 45, "completion_tokens": 38, "total_tokens": 83 }
  }
}
```

- 失败响应：与 /api/ai/chat 相同，错误码 2001-2006

---

## /api/ai/chat | POST（项目风格路径）

- 修改时间：2026-11-23
- 说明：与 `/api/chat` 完全等价，仅字段名示例用 `mb_messages` / `mb_model`

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "mb_content": "RESTful 接口是一种基于 HTTP 协议的设计风格，它通过统一的接口定义来实现对资源的创建、读取、更新和删除等操作。",
    "mb_model": "Qwen/Qwen2.5-7B-Instruct",
    "mb_usage": { "prompt_tokens": 45, "completion_tokens": 38, "total_tokens": 83 }
  }
}
```

- 失败响应示例：

```json
{ "code": 2001, "msg": "后端未配置 SILICONFLOW_API_KEY，请检查 backend/.env", "data": null }
{ "code": 2002, "msg": "请求参数不合法：mb_messages 必须是非空消息数组", "data": null }
{ "code": 2003, "msg": "API Key 无效或已过期，请检查 backend/.env 中的 SILICONFLOW_API_KEY（HTTP 401）", "data": null }
{ "code": 2005, "msg": "大模型响应超时（60 秒），请重试", "data": null }
{ "code": 2006, "msg": "请求大模型失败：网络异常", "data": null }
```

---

## /api/customer-service/models | GET

- 修改时间：2026-11-23
- 请求参数：无
- 说明：返回可用的客服模型列表，固定为七牛 `qiniu/conatus-free`

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "客服模型列表获取成功",
  "data": {
    "mb_list": [
      { "mb_id": "qiniu/conatus-free", "mb_name": "Conatus Free（七牛免费）" }
    ],
    "mb_default": "qiniu/conatus-free"
  }
}
```

---

## /api/customer-service/chat | POST

- 修改时间：2026-11-23
- 说明：后端代理七牛 OpenAI 兼容接口 `https://api.qnaigc.com/v1/chat/completions`
  客服专属系统提示词：限定助手为「学生成绩管理系统」在线客服小奔
- 请求参数（JSON）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| messages | Array | 是 | 对话消息数组，只取最近 15 条，单条不超过 2000 字 |
| model | String | 否 | 默认 `qiniu/conatus-free` |

请求示例：

```json
{
  "model": "qiniu/conatus-free",
  "messages": [
    { "role": "user", "content": "系统怎么启动？" }
  ]
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "客服回复成功",
  "data": {
    "content": "美食街3公里内免费配送...",
    "mb_content": "美食街3公里内免费配送...",
    "mb_model": "qiniu/conatus-free",
    "mb_platform": "qiniu",
    "mb_platform_name": "七牛",
    "mb_usage": null
  }
}
```

- 多平台运行时切换（任务三）

两个接口都支持 `platform` 参数，可选值 `siliconflow` / `qiniu`，默认值：
- `/api/chat` 默认 `siliconflow`
- `/api/customer-service/chat` 默认 `qiniu`

```json
POST /api/chat
{ "messages": [...], "platform": "siliconflow" }
{ "messages": [...], "platform": "qiniu" }
```

响应里会返回实际走的平台 `mb_platform` 和中文名 `mb_platform_name`，方便前端展示。后端 controller 内部根据 platform 从 `.env` 读取对应的 API_KEY / BASE_URL / MODEL，不用重启即可切换。

- 失败响应示例：

```json
{ "code": 3001, "msg": "后端未配置该平台 API Key，请检查 backend/.env", "data": null }
{ "code": 3003, "msg": "七牛账号未完成实名认证。请访问 https://portal.qiniu.com/developer/user/identity 完成认证后重试（HTTP 403）", "data": null }
{ "code": 3003, "msg": "七牛免费模型请求频率超限，请稍后再试（HTTP 429）", "data": null }
{ "code": 3005, "msg": "七牛响应超时（60 秒），请重试", "data": null }
{ "code": 3006, "msg": "请求七牛失败：网络异常", "data": null }
```

---

## 知识库 RAG — 任务 2（LLM 实践痕迹展示）

**上传文件**

```
POST /api/kb/upload
Content-Type: multipart/form-data
Body: file=@xxx.txt
```

后端流程：multer 收文件 → 按空行切块（每块 ≤ 500 字）→ 调硅基流动 BAAI/bge-large-zh-v1.5 生成 embedding（1024 维）→ 存到 backend/data/mb_knowledge.json。

成功响应（后端流式逐行 JSON）：

```json
{"code":0,"msg":"已读取5 块，开始生成向量…"}
{"code":0,"msg":"完成","data":{"mb_files":1,"mb_chunks":5}}
```

**知识库问答**

```
POST /api/kb/ask
Content-Type: application/json

请求示例：
{ "mb_question": "怎么启动本项目？" }

成功响应示例：
{
  "code": 0,
  "msg": "问答成功",
  "data": {
    "content": "启动方式：双击根目录的 mb_start_server.bat。",
    "mb_content": "启动方式：双击根目录的 mb_start_server.bat。",
    "mb_sources": [
      { "mb_source": "test_kb.txt", "mb_score": "0.668" },
      { "mb_source": "test_kb.txt", "mb_score": "0.500" },
      { "mb_source": "test_kb.txt", "mb_score": "0.431" }
    ]
  }
}
```

后端流程：问题 embedding → cosine 相似度检索 top-3 chunk → 拼进 system prompt → 调 Qwen2.5-7B-Instruct 回答。

**知识库统计 / 列表 / 删除**

```
GET  /api/kb/stats          → { code:0, data:{ mb_files, mb_chunks, mb_dim } }
GET  /api/kb/list           → { code:0, data:{ mb_files:[{ mb_name, mb_chunks, mb_time }] } }
DELETE /api/kb/file/:name   → 删除某文件的所有 chunks
```

错误码：4001 未配置 API Key · 4002 参数不合法 · 4003 重复文件 · 4005 文件过大 · 4007 知识库为空 · 4008 embedding 失败 · 4009 LLM 调用失败

---

## 多模态图像识别 — 任务 3

```
POST /api/vision/analyze
Content-Type: multipart/form-data

字段：
  image       — 图片文件（multer 收，≤ 20MB）
  mb_prompt   — 可选，分析提示词，默认「请详细描述这张图片」

模型：Qwen/Qwen3-VL-8B-Instruct（硅基流动免费视觉模型）

成功响应示例：
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "content": "这是一幅壮丽的山景图，描绘了日出时分的云海奇观…",
    "mb_content": "这是一幅壮丽的山景图，描绘了日出时分的云海奇观…",
    "mb_model": "Qwen/Qwen3-VL-8B-Instruct"
  }
}
```

错误码：5001 未配置 API Key · 5002 图片读取失败 · 5003 图片过大 · 5004 没传图片 · 5005 上游 HTTP 错误 · 5007 超时（60s）

---

## 语音识别 — 任务 4（纯前端）

**不使用后端 API Key**，完全浏览器端 Web Speech API。

实现要点：
1. Chrome/Edge 内置 `webkitSpeechRecognition`（`SpeechRecognition` 需 webkit 前缀）
2. `recognition.lang = "zh-CN"` 设中文识别
3. `continuous: true` + `interimResults: true` → 实时 interim 结果 + 最终 final 累积
4. `navigator.mediaDevices.getUserMedia({ audio: true })` 申请麦克风权限
5. 可选：把识别结果发给 `/api/chat`（siliconflow Qwen2.5-7B-Instruct）做 AI 回复

前端文件：[mb_lab.js](file:///d:/.mbwangye/frontend/js/mb_lab.js)（`mb_voice_*` 相关函数）
