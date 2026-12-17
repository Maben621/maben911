# 接口文档（mb_interface.md）

姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

## 一、通用说明

- 服务地址：`http://localhost:8911`
- 接口前缀：`/api`
- 请求数据格式：`application/json`
- 响应统一格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功，非 0 表示失败
- 鉴权方式：登录成功后返回 `mb_token`，需在请求头携带 `Authorization: Bearer <mb_token>`
- 未登录访问后台接口返回：HTTP 401 + `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`
- 分页参数：`page`（默认 1）、`size`（默认 10，最大 50），响应包含 `mb_total` 与 `mb_list`

## 二、接口清单

| 编号 | 接口路径 | HTTP 方法 | 说明 | 是否鉴权 |
| --- | --- | --- | --- | --- |
| 1 | /api/health | GET | 服务健康检查 | 否 |
| 2 | /api/conversation/list | GET | 会话分页列表 | 否 |
| 3 | /api/conversation/detail | GET | 会话详情与聊天记录 | 否 |
| 4 | /api/conversation/search | GET | 会话关键词搜索 | 否 |
| 5 | /api/conversation/message | POST | 发送聊天消息 | 是 |
| 6 | /api/contact/list | GET | 联系人分页列表 | 否 |
| 7 | /api/contact/detail | GET | 联系人详情 | 否 |
| 8 | /api/contact/search | GET | 联系人搜索 | 否 |
| 9 | /api/contact/depts | GET | 部门列表 | 否 |
| 10 | /api/app/list | GET | 工作台应用列表 | 否 |
| 11 | /api/user/login | POST | 登录 | 否 |
| 12 | /api/user/register | POST | 注册 | 否 |
| 13 | /api/user/profile | GET | 获取个人资料 | 是 |
| 14 | /api/user/profile | PUT | 修改个人资料 | 是 |
| 15 | /api/ai/chat | POST | AI 助手问答 | 否 |
| 16 | /api/ai/summary | POST | AI 会话摘要 | 否 |
| 17 | /api/admin/conversation | GET | 后台会话列表 | 是 |
| 18 | /api/admin/conversation | POST | 新增会话 | 是 |
| 19 | /api/admin/conversation/:id | PUT | 修改会话 | 是 |
| 20 | /api/admin/conversation/:id | DELETE | 删除会话 | 是 |
| 21 | /api/admin/contact | GET | 后台联系人列表 | 是 |
| 22 | /api/admin/contact | POST | 新增联系人 | 是 |
| 23 | /api/admin/contact/:id | PUT | 修改联系人 | 是 |
| 24 | /api/admin/contact/:id | DELETE | 删除联系人 | 是 |
| 25 | /api/admin/app | GET | 后台应用列表 | 是 |
| 26 | /api/admin/app | POST | 新增应用 | 是 |
| 27 | /api/admin/app/:id | PUT | 修改应用 | 是 |
| 28 | /api/admin/app/:id | DELETE | 删除应用 | 是 |
| 29 | /api/admin/stat/overview | GET | 仪表盘统计数据 | 是 |

## 三、接口详情

### 1. 服务健康检查

- 路径：`/api/health`
- 方法：GET
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": { "mbService": "mb-dingtalk-api", "mbTime": "2026-12-07T06:40:05.913Z" }
}
```

修改时间：2026-12-07

### 2. 会话分页列表

- 路径：`/api/conversation/list`
- 方法：GET
- 请求参数：`page=1&size=10&type=群聊`（type 可选，支持 单聊 / 群聊 / 外部群 / 服务号）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mbPage": 1,
    "mbSize": 10,
    "mbTotal": 10,
    "mbList": [
      {
        "mb_id": 1,
        "mb_title": "26春毛概24级计算机789",
        "mb_type": "群聊",
        "mb_avatar": "orange",
        "mb_last_msg": "[@所有人]吕珍珍（班主任）：@所有人",
        "mb_last_time": "2026-12-07T02:20:00.000Z",
        "mb_unread": 4,
        "mb_member_count": 128,
        "mb_tag": "师生",
        "mb_created_at": "2026-02-20T01:00:00.000Z"
      }
    ]
  }
}
```

修改时间：2026-12-07

### 3. 会话详情与聊天记录

- 路径：`/api/conversation/detail`
- 方法：GET
- 请求参数：`id=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mb_conversation": {
      "mb_id": 1,
      "mb_title": "26春毛概24级计算机789",
      "mb_type": "群聊",
      "mb_member_count": 128,
      "mb_tag": "师生"
    },
    "mb_messages": [
      { "mb_id": 1, "mb_conv_id": 1, "mb_sender": "吕珍珍", "mb_content": "同学们注意，明天上午8:00的毛概课调整到 A3-201 教室。", "mb_msg_type": "text", "mb_time": "2026-12-07T00:30:00.000Z" },
      { "mb_id": 2, "mb_conv_id": 1, "mb_sender": "韩明", "mb_content": "收到，谢谢老师。", "mb_msg_type": "text", "mb_time": "2026-12-07T00:32:00.000Z" }
    ]
  }
}
```

修改时间：2026-12-07

### 4. 会话搜索

- 路径：`/api/conversation/search`
- 方法：GET
- 请求参数：`kw=毛概&page=1&size=6`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mbKw": "毛概",
    "mbPage": 1,
    "mbSize": 6,
    "mbTotal": 1,
    "mbList": [ { "mb_id": 1, "mb_title": "26春毛概24级计算机789", "mb_type": "群聊", "mb_last_msg": "[@所有人]吕珍珍（班主任）：@所有人" } ]
  }
}
```

修改时间：2026-12-07

### 5. 发送聊天消息

- 路径：`/api/conversation/message`
- 方法：POST
- 是否鉴权：是
- 请求参数：

```json
{ "mb_conv_id": 1, "mb_content": "收到，谢谢老师。" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "发送成功",
  "data": {
    "mb_id": 33,
    "mb_conv_id": 1,
    "mb_sender": "马奔",
    "mb_content": "收到，谢谢老师。",
    "mb_msg_type": "text",
    "mb_time": "2026-12-07T07:12:00.000Z"
  }
}
```

修改时间：2026-12-07

### 6. 联系人分页列表

- 路径：`/api/contact/list`
- 方法：GET
- 请求参数：`page=1&size=8&dept=技术部`（dept 可选）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mbPage": 1,
    "mbSize": 8,
    "mbTotal": 10,
    "mbList": [
      { "mb_id": 1, "mb_name": "吕珍珍", "mb_position": "班主任", "mb_dept": "计算机学院", "mb_phone": "13800138001", "mb_status": "在线", "mb_created_at": "2026-01-10T01:00:00.000Z" }
    ]
  }
}
```

修改时间：2026-12-07

### 7. 联系人详情

- 路径：`/api/contact/detail`
- 方法：GET
- 请求参数：`id=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": { "mb_id": 1, "mb_name": "吕珍珍", "mb_position": "班主任", "mb_dept": "计算机学院", "mb_phone": "13800138001", "mb_status": "在线" }
}
```

修改时间：2026-12-07

### 8. 联系人搜索

- 路径：`/api/contact/search`
- 方法：GET
- 请求参数：`kw=技术&page=1&size=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": { "mbKw": "技术", "mbPage": 1, "mbSize": 10, "mbTotal": 3, "mbList": [ { "mb_id": 4, "mb_name": "韩明", "mb_position": "前端工程师", "mb_dept": "技术部" } ] }
}
```

修改时间：2026-12-07

### 9. 部门列表

- 路径：`/api/contact/depts`
- 方法：GET
- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": ["计算机学院", "技术部", "设计部", "市场部", "产品部"] }
```

修改时间：2026-12-07

### 10. 工作台应用列表

- 路径：`/api/app/list`
- 方法：GET
- 请求参数：`category=AI办公`（可选）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "mb_id": 1, "mb_name": "AI 表格", "mb_desc": "数据自动处理", "mb_icon": "table", "mb_color": "#1677ff", "mb_category": "AI办公", "mb_sort": 1 }
  ]
}
```

修改时间：2026-12-07

### 11. 登录

- 路径：`/api/user/login`
- 方法：POST
- 请求参数：

```json
{ "mb_phone": "13800138000", "mb_password": "123456" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "mb_token": "eyJtYl9pZCI6MSwibWJfbmFtZSI6IumprOWlpSJ9.xxxxx",
    "mb_user": { "mb_id": 1, "mb_name": "马奔", "mb_phone": "13800138000", "mb_avatar": "orange", "mb_company": "大连东软信息学院", "mb_signature": "basi 中" }
  }
}
```

失败示例：`{ "code": 401, "msg": "手机号或密码错误", "data": null }`

修改时间：2026-12-07

### 12. 注册

- 路径：`/api/user/register`
- 方法：POST
- 请求参数：

```json
{ "mb_name": "张三", "mb_phone": "13900001111", "mb_password": "abc123456" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "mb_token": "eyJtYl9pZCI6OSwibWJfbmFtZSI6IuW8oOS4iSJ9.xxxxx",
    "mb_user": { "mb_id": 9, "mb_name": "张三", "mb_phone": "13900001111", "mb_avatar": "green" }
  }
}
```

失败示例：`{ "code": 409, "msg": "该手机号已注册", "data": null }`

修改时间：2026-12-07

### 13. 获取个人资料

- 路径：`/api/user/profile`
- 方法：GET
- 是否鉴权：是
- 请求参数：无（token 从请求头读取）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": { "mb_id": 1, "mb_name": "马奔", "mb_phone": "13800138000", "mb_avatar": "orange", "mb_company": "大连东软信息学院", "mb_signature": "basi 中", "mb_created_at": "2026-01-08T01:00:00.000Z" }
}
```

修改时间：2026-12-07

### 14. 修改个人资料

- 路径：`/api/user/profile`
- 方法：PUT
- 是否鉴权：是
- 请求参数：

```json
{ "mb_name": "马奔", "mb_company": "大连东软信息学院", "mb_signature": "专注前端开发" }
```

- 响应示例：

```json
{ "code": 0, "msg": "资料已更新", "data": { "mb_id": 1, "mb_name": "马奔", "mb_company": "大连东软信息学院", "mb_signature": "专注前端开发" } }
```

修改时间：2026-12-07

### 15. AI 助手问答

- 路径：`/api/ai/chat`
- 方法：POST
- 请求参数：

```json
{
  "mb_content": "如何发起审批？",
  "mb_history": [ { "role": "user", "content": "你好" }, { "role": "assistant", "content": "你好，我是钉钉智能办公助手。" } ]
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mb_reply": "发起审批：进入【工作台】→【审批】→ 选择审批模板 → 填写表单 → 选择审批人 → 提交。",
    "mb_source": "local"
  }
}
```

说明：服务端配置 LLM_API_KEY 后调用大模型，返回 `mb_source=llm`；未配置时使用本地兜底回复，密钥不会暴露在前端。
修改时间：2026-12-07

### 16. AI 会话摘要

- 路径：`/api/ai/summary`
- 方法：POST
- 请求参数：

```json
{ "mb_conv_id": 1 }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mb_summary": "“26春毛概24级计算机789”共有 33 条消息，吕珍珍、韩明、王雨 等 9 人参与讨论。最近一条来自 张一凡：收到，谢谢老师。",
    "mb_source": "local"
  }
}
```

修改时间：2026-12-07

### 17-20. 后台会话管理

- 列表：`GET /api/admin/conversation?page=1&size=8&kw=毛概`（鉴权）
- 新增：`POST /api/admin/conversation`（鉴权）
- 修改：`PUT /api/admin/conversation/:id`（鉴权）
- 删除：`DELETE /api/admin/conversation/:id`（鉴权）

新增请求示例：

```json
{
  "mb_title": "项目周会群",
  "mb_type": "群聊",
  "mb_avatar": "blue",
  "mb_last_msg": "本周迭代已完成",
  "mb_last_time": "2026-12-07 18:00:00",
  "mb_unread": 0,
  "mb_member_count": 12,
  "mb_tag": "普通群"
}
```

列表响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "mbPage": 1, "mbSize": 8, "mbTotal": 10, "mb_list": [ { "mb_id": 1, "mb_title": "26春毛概24级计算机789", "mb_type": "群聊" } ] } }
```

新增成功示例：`{ "code": 0, "msg": "新增成功", "data": { "mb_id": 11, "mb_title": "项目周会群" } }`
删除成功示例：`{ "code": 0, "msg": "删除成功", "data": null }`

修改时间：2026-12-07

### 21-24. 后台联系人管理

- 列表：`GET /api/admin/contact?page=1&size=8&kw=技术`（鉴权）
- 新增：`POST /api/admin/contact`（鉴权）
- 修改：`PUT /api/admin/contact/:id`（鉴权）
- 删除：`DELETE /api/admin/contact/:id`（鉴权）

新增请求示例：

```json
{ "mb_name": "李雷", "mb_position": "前端工程师", "mb_dept": "技术部", "mb_phone": "13900002222", "mb_status": "在线" }
```

新增成功示例：`{ "code": 0, "msg": "新增成功", "data": { "mb_id": 11, "mb_name": "李雷", "mb_dept": "技术部" } }`

修改时间：2026-12-07

### 25-28. 后台应用管理

- 列表：`GET /api/admin/app?page=1&size=8&kw=AI`（鉴权）
- 新增：`POST /api/admin/app`（鉴权）
- 修改：`PUT /api/admin/app/:id`（鉴权）
- 删除：`DELETE /api/admin/app/:id`（鉴权）

新增请求示例：

```json
{ "mb_name": "智能报表", "mb_desc": "一键生成经营报表", "mb_icon": "chart", "mb_color": "#1677ff", "mb_category": "AI办公", "mb_sort": 11 }
```

新增成功示例：`{ "code": 0, "msg": "新增成功", "data": { "mb_id": 11, "mb_name": "智能报表", "mb_category": "AI办公" } }`

修改时间：2026-12-07

### 29. 仪表盘统计

- 路径：`/api/admin/stat/overview`
- 方法：GET
- 是否鉴权：是
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "mb_totals": { "mb_user_count": 8, "mb_conversation_count": 10, "mb_message_count": 32, "mb_contact_count": 10, "mb_app_count": 10 },
    "mb_conversation_by_type": [ { "mb_name": "服务号", "mb_count": 4 }, { "mb_name": "群聊", "mb_count": 3 } ],
    "mb_contact_by_dept": [ { "mb_name": "技术部", "mb_count": 3 } ],
    "mb_app_by_category": [ { "mb_name": "协同", "mb_count": 4 } ],
    "mb_message_trend": [ { "mb_day": "12-01", "mb_count": 0 }, { "mb_day": "12-07", "mb_count": 8 } ]
  }
}
```

修改时间：2026-12-07

## 四、错误码说明

| code | 含义 |
| --- | --- |
| 0 | 成功 |
| 1 | 通用失败 |
| 400 | 参数校验失败 |
| 401 | 未登录 / 登录过期 / 账号密码错误 |
| 404 | 资源不存在 |
| 409 | 数据冲突（手机号已注册） |
| 500 | 服务器内部错误 |

## 五、修改记录（按时间追加）

### 2026-12-16 后台联系人接口联动单聊会话（编号 22-24）

- 修改接口：
  - `POST /api/admin/contact` 新增联系人后自动创建同名单聊会话（`mb_conversation.mb_contact_id` 关联）
  - `PUT /api/admin/contact/:id` 修改姓名时同步修改对应单聊会话名称
  - `DELETE /api/admin/contact/:id` 删除联系人时同步删除对应单聊会话及消息
- 同时 `GET /api/conversation/list`、`GET /api/conversation/detail` 返回的会话对象新增字段 `mb_contact_id`（未关联联系人为 `null`）

`POST /api/admin/contact` 请求示例：

```json
{ "mb_name": "张博鑫", "mb_position": "老师", "mb_dept": "603", "mb_phone": "15042192008", "mb_status": "在线" }
```

响应示例：

```json
{
  "code": 0,
  "msg": "新增成功",
  "data": {
    "mb_id": 11,
    "mb_name": "张博鑫",
    "mb_position": "老师",
    "mb_dept": "603",
    "mb_phone": "15042192008",
    "mb_status": "在线",
    "mb_created_at": "2026-12-16T02:00:00.000Z",
    "mb_conv_id": 11
  }
}
```

修改时间：2026-12-16

## 2026-12-17 角色区分（管理员 / 游客）

### POST /api/user/login、POST /api/user/register、GET /api/user/profile、PUT /api/user/profile

请求参数不变。响应中的 `mb_user` 新增 `mb_role` 字段：`admin` 表示管理员，`guest` 表示游客（注册账号默认 guest）。

响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "mb_token": "xxx.yyy",
    "mb_user": {
      "mb_id": 1,
      "mb_name": "马奔",
      "mb_phone": "13800138000",
      "mb_avatar": "orange",
      "mb_company": "大连东软信息学院",
      "mb_signature": "basi 中",
      "mb_role": "admin"
    }
  }
}
```

### /api/admin/*（所有后台接口）

鉴权由登录校验升级为管理员校验：游客账号携带有效 token 访问时返回 HTTP 403：

```json
{ "code": 403, "msg": "无管理员权限，游客账号不能访问后台", "data": null }
```

修改时间：2026-12-17

## 2026-12-17 会话数据按账号隔离

- GET `/api/conversation/list`、`/api/conversation/search`：需在请求头携带 `Authorization: Bearer token`，只返回当前登录用户的会话；未登录返回空列表。
- GET `/api/conversation/detail?id=1`：未登录返回 `401`；访问不属于当前账号的会话返回 `404 会话不存在`。
- POST `/api/conversation/message`、`/api/ai/summary`：只能操作当前登录用户自己的会话。
- 后台 `/api/admin/conversation` 只管理当前管理员自己的会话。

修改时间：2026-12-17
