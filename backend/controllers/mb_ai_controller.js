﻿// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// AI 控制器：接入大模型实现办公问答与会话摘要，密钥仅保存在服务端 .env
const { mb_ok, mb_fail } = require('../utils/mb_helper');
const { mb_find_conversation_by_id, mb_find_messages_by_conv_id } = require('../models/mb_conversation_model');

const mb_system_prompt = '你是钉钉智能办公助手，负责解答审批、待办、考勤、会议、文档、云盘等企业协同办公问题。' +
  '回答要简洁、分点、给出可执行步骤，使用中文。';

function mb_local_reply(mb_text) {
  const mb_ki = String(mb_text || '');
  if (/你好|您好|hi|hello/i.test(mb_ki)) {
    return '你好，我是钉钉智能办公助手。可以问我：如何发起审批、如何创建待办、考勤规则怎么设置、如何预约视频会议。';
  }
  if (/审批/.test(mb_ki)) {
    return '发起审批：进入【工作台】→【审批】→ 选择审批模板 → 填写表单 → 选择审批人 → 提交。\n' +
      '你也可以在消息里直接发送“我要请假”，我会帮你生成请假审批单。';
  }
  if (/待办|任务/.test(mb_ki)) {
    return '创建待办：【工作台】→【待办】→ 右下角“+”→ 填写标题、截止时间、参与人 → 保存。\n' +
      '待办支持子任务拆解和完成进度统计，完成后会自动同步给参与人。';
  }
  if (/考勤|打卡/.test(mb_ki)) {
    return '考勤打卡：【工作台】→【考勤打卡】→ 点击“打卡”。\n' +
      '若需要设置考勤组，管理员可进入【管理后台】→【考勤】→ 新建考勤组，配置打卡范围与班次。';
  }
  if (/会议|视频/.test(mb_ki)) {
    return '预约视频会议：【工作台】→【视频会议】→ 预约会议 → 选择时间与参会人 → 发送邀请。\n' +
      '会议开始前 5 分钟会自动提醒，支持屏幕共享与会议录制。';
  }
  if (/文档|云盘|文件/.test(mb_ki)) {
    return '文档协同：在【工作台】→【文档】新建文档，右上角“分享”可直接添加协作者。\n' +
      '文件统一存放在【钉钉云盘】，群聊里上传的文件会自动同步到对应群文件夹。';
  }
  if (/请假/.test(mb_ki)) {
    return '请假流程：【工作台】→【审批】→【请假】→ 选择请假类型与时间 → 填写事由 → 提交给班主任/主管审批。\n' +
      '审批通过后会同步到考勤记录，无需重复报备。';
  }
  if (/摘要|总结/.test(mb_ki)) {
    return '在会话详情页点击右上角“AI 摘要”，我可以把群聊内容提炼为要点、结论和待办事项。';
  }
  return '我已经收到你的问题：“' + mb_ki.slice(0, 60) + '”。\n' +
    '当前为本地演示模式（服务端未配置大模型密钥）。你可以尝试询问：如何发起审批、如何创建待办、考勤打卡规则、视频会议预约、云盘文件共享。';
}

async function mb_call_llm(mb_messages) {
  const mb_api_key = process.env.LLM_API_KEY;
  if (!mb_api_key) return null;
  const mb_base_url = (process.env.LLM_BASE_URL || '').replace(/\/+$/, '');
  if (!mb_base_url) return null;
  const mb_response = await fetch(`${mb_base_url}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${mb_api_key}`
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'qwen-turbo',
      messages: [{ role: 'system', content: mb_system_prompt }, ...mb_messages],
      temperature: 0.6
    })
  });
  if (!mb_response.ok) {
    throw new Error(`大模型接口返回 ${mb_response.status}`);
  }
  const mb_result = await mb_response.json();
  return mb_result.choices && mb_result.choices[0] && mb_result.choices[0].message
    ? mb_result.choices[0].message.content
    : null;
}

async function mb_chat(req, res) {
  const mb_content = String(req.body.mb_content || '').trim();
  if (!mb_content) {
    mb_fail(res, 400, '消息内容不能为空');
    return;
  }
  const mb_history = Array.isArray(req.body.mb_history) ? req.body.mb_history.slice(-10) : [];
  const mb_messages = [
    ...mb_history
      .filter((mb_item) => mb_item && mb_item.role && mb_item.content)
      .map((mb_item) => ({ role: mb_item.role === 'assistant' ? 'assistant' : 'user', content: String(mb_item.content) })),
    { role: 'user', content: mb_content }
  ];
  try {
    const mb_reply = await mb_call_llm(mb_messages);
    if (mb_reply) {
      mb_ok(res, { mb_reply, mb_source: 'llm' });
      return;
    }
  } catch (mb_error) {
    console.error('大模型调用失败，使用本地回复：', mb_error.message);
  }
  mb_ok(res, { mb_reply: mb_local_reply(mb_content), mb_source: 'local' });
}

async function mb_summary(req, res) {
  const mb_conv_id = Number(req.body.mb_conv_id || req.query.mb_conv_id);
  if (!mb_conv_id) {
    mb_fail(res, 400, '缺少会话 id');
    return;
  }
  if (!req.mb_user) {
    mb_fail(res, 401, '请先登录');
    return;
  }
  const mb_conversation = await mb_find_conversation_by_id(mb_conv_id);
  if (!mb_conversation || Number(mb_conversation.mb_user_id) !== Number(req.mb_user.mb_id)) {
    mb_fail(res, 404, '会话不存在');
    return;
  }
  const mb_messages = await mb_find_messages_by_conv_id(mb_conv_id);
  if (!mb_messages.length) {
    mb_ok(res, { mb_summary: '当前会话还没有聊天记录，暂时无法生成摘要。', mb_source: 'local' });
    return;
  }
  const mb_plain = mb_messages.slice(-20).map((mb_item) => `${mb_item.mb_sender}：${mb_item.mb_content}`).join('\n');
  try {
    const mb_reply = await mb_call_llm([
      { role: 'user', content: `请把下面群聊记录总结为三点要点，并列出待办事项：\n${mb_plain}` }
    ]);
    if (mb_reply) {
      mb_ok(res, { mb_summary: mb_reply, mb_source: 'llm' });
      return;
    }
  } catch (mb_error) {
    console.error('大模型摘要失败，使用本地摘要：', mb_error.message);
  }
  const mb_senders = [...new Set(mb_messages.map((mb_item) => mb_item.mb_sender))];
  const mb_latest = mb_messages[mb_messages.length - 1];
  mb_ok(res, {
    mb_summary: `“${mb_conversation.mb_title}”共有 ${mb_messages.length} 条消息，` +
      `${mb_senders.slice(0, 5).join('、')} 等 ${mb_senders.length} 人参与讨论。` +
      `最近一条来自 ${mb_latest.mb_sender}：${mb_latest.mb_content}`,
    mb_source: 'local'
  });
}

module.exports = { mb_chat, mb_summary };


