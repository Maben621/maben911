/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：AI 聊天控制器，支持多平台运行时切换（硅基流动 / 七牛）
  接口：GET /api/ai/models、POST /api/ai/chat、POST /api/chat
  密钥只从 backend/.env 读取，不下发到前端
*/

const MB_TIMEOUT = 60000;

// 平台配置表 —— 运行时根据 platform 参数选一行
const MB_PLATFORMS = {
  siliconflow: {
    mb_name: "硅基流动",
    mb_api_key_env: "SILICONFLOW_API_KEY",
    mb_base_url_env: "SILICONFLOW_BASE_URL",
    mb_base_url_default: "https://api.siliconflow.cn/v1",
    mb_model_env: "SILICONFLOW_MODEL",
    mb_model_default: "Qwen/Qwen2.5-7B-Instruct"
  },
  qiniu: {
    mb_name: "七牛",
    mb_api_key_env: "QINIU_API_KEY",
    mb_base_url_env: "QINIU_BASE_URL",
    mb_base_url_default: "https://api.qnaigc.com/v1",
    mb_model_env: "QINIU_MODEL",
    mb_model_default: "qiniu/conatus-free"
  }
};

// 默认平台
const MB_DEFAULT_PLATFORM = "siliconflow";

// 可选模型列表（平台无关，前端展示用）
const MB_MODELS = [
  { mb_id: "Qwen/Qwen2.5-7B-Instruct", mb_name: "Qwen2.5 7B（硅基·免费）", mb_platform: "siliconflow" },
  { mb_id: "THUDM/glm-4-9b-chat", mb_name: "GLM-4 9B（硅基·免费）", mb_platform: "siliconflow" },
  { mb_id: "qiniu/conatus-free", mb_name: "Conatus Free（七牛·免费）", mb_platform: "qiniu" }
];

// 系统提示词
const MB_SYSTEM_PROMPT = {
  role: "system",
  content: "你是「马奔的 AI 助手」，一个中文智能助理。回答要准确、简洁、条理清晰；涉及代码时用 Markdown 代码块；不确定的内容要明确说明。"
};

function mbResolvePlatform(mbPlatform) {
  if (mbPlatform && MB_PLATFORMS[mbPlatform]) return MB_PLATFORMS[mbPlatform];
  return MB_PLATFORMS[MB_DEFAULT_PLATFORM];
}

function mbReadPlatformConfig(mbKey) {
  return {
    apiKey: process.env[mbKey.mb_api_key_env],
    baseUrl: process.env[mbKey.mb_base_url_env] || mbKey.mb_base_url_default,
    model: process.env[mbKey.mb_model_env] || mbKey.mb_model_default
  };
}

// GET /api/ai/models
function mbGetModels(mbReq, mbRes) {
  const mbPlatformId = (mbReq.query && mbReq.query.mb_platform) || MB_DEFAULT_PLATFORM;
  mbRes.json({
    code: 0,
    msg: "模型列表获取成功",
    data: {
      mb_platforms: Object.keys(MB_PLATFORMS).map(function (mbId) {
        return { mb_id: mbId, mb_name: MB_PLATFORMS[mbId].mb_name };
      }),
      mb_current_platform: mbPlatformId,
      mb_list: MB_MODELS.filter(function (mbItem) {
        return mbItem.mb_platform === mbPlatformId;
      }),
      mb_default:
        (MB_PLATFORMS[mbPlatformId] && mbReadPlatformConfig(MB_PLATFORMS[mbPlatformId]).model) ||
        MB_DEFAULT_PLATFORM
    }
  });
}

function mbNormalizeMessages(mbRaw) {
  if (!Array.isArray(mbRaw) || mbRaw.length === 0) return null;
  const mbOut = [];
  const mbRecent = mbRaw.slice(-20);
  for (const mbItem of mbRecent) {
    if (!mbItem || typeof mbItem.content !== "string") return null;
    const mbRole = mbItem.role === "assistant" ? "assistant" : "user";
    const mbContent = mbItem.content.trim();
    if (!mbContent) continue;
    if (mbContent.length > 4000) return null;
    mbOut.push({ role: mbRole, content: mbContent });
  }
  if (mbOut.length === 0) return null;
  return [MB_SYSTEM_PROMPT].concat(mbOut);
}

function mbWrapError(mbStatus, mbPlatformId) {
  const mbPlatformName = (MB_PLATFORMS[mbPlatformId] && MB_PLATFORMS[mbPlatformId].mb_name) || "大模型";
  return {
    2001: "后端未配置该平台 API Key，请检查 backend/.env",
    2002: "请求参数不合法：messages 必须是非空消息数组",
    2003: mbPlatformName + " 接口返回错误（HTTP " + mbStatus + "）",
    2004: mbPlatformName + " 返回内容为空",
    2005: mbPlatformName + " 响应超时（60 秒）",
    2006: "请求 " + mbPlatformName + " 失败"
  };
}

// POST /api/chat 和 /api/ai/chat
async function mbPostChat(mbReq, mbRes) {
  const mbRawBody = mbReq.body || {};
  const mbPlatformId =
    typeof mbRawBody.platform === "string" && MB_PLATFORMS[mbRawBody.platform] ? mbRawBody.platform :
    typeof mbRawBody.mb_platform === "string" && MB_PLATFORMS[mbRawBody.mb_platform] ? mbRawBody.mb_platform :
    MB_DEFAULT_PLATFORM;

  const mbPlatform = mbResolvePlatform(mbPlatformId);
  const mbPlatformCfg = mbReadPlatformConfig(mbPlatform);

  if (!mbPlatformCfg.apiKey) {
    mbRes.json({ code: 2001, msg: mbWrapError(0, mbPlatformId)[2001], data: null });
    return;
  }

  const mbRawMessages = mbRawBody.messages || mbRawBody.mb_messages;
  const mbMessages = mbNormalizeMessages(mbRawMessages);

  if (!mbMessages) {
    mbRes.json({ code: 2002, msg: mbWrapError(0, mbPlatformId)[2002], data: null });
    return;
  }

  const mbModel =
    typeof mbRawBody.model === "string" && mbRawBody.model.trim() ? mbRawBody.model.trim() :
    typeof mbRawBody.mb_model === "string" && mbRawBody.mb_model.trim() ? mbRawBody.mb_model.trim() :
    mbPlatformCfg.model;

  const mbCtrl = new AbortController();
  const mbTimer = setTimeout(function () { mbCtrl.abort(); }, MB_TIMEOUT);

  try {
    const mbResp = await fetch(mbPlatformCfg.baseUrl + "/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + mbPlatformCfg.apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: mbModel,
        messages: mbMessages,
        stream: false,
        temperature: 0.7,
        max_tokens: 1024
      }),
      signal: mbCtrl.signal
    });

    clearTimeout(mbTimer);

    if (!mbResp.ok) {
      const mbText = await mbResp.text();
      console.error(mbPlatform.mb_name + " 接口返回错误：", mbResp.status, mbText);
      mbRes.json({ code: 2003, msg: mbWrapError(mbResp.status, mbPlatformId)[2003], data: null });
      return;
    }

    const mbJson = await mbResp.json();
    const mbChoice = mbJson.choices && mbJson.choices[0];

    if (!mbChoice || !mbChoice.message) {
      mbRes.json({ code: 2004, msg: mbWrapError(0, mbPlatformId)[2004], data: null });
      return;
    }

    mbRes.json({
      code: 0,
      msg: "对话成功",
      data: {
        content: mbChoice.message.content,
        mb_content: mbChoice.message.content,
        mb_model: mbJson.model || mbModel,
        mb_platform: mbPlatformId,
        mb_platform_name: mbPlatform.mb_name,
        mb_usage: mbJson.usage || null
      }
    });
  } catch (mbErr) {
    clearTimeout(mbTimer);
    if (mbErr.name === "AbortError") {
      mbRes.json({ code: 2005, msg: mbWrapError(0, mbPlatformId)[2005], data: null });
      return;
    }
    console.error("调用" + mbPlatform.mb_name + "异常：", mbErr);
    mbRes.json({ code: 2006, msg: mbWrapError(0, mbPlatformId)[2006] + "：" + mbErr.message, data: null });
  }
}

module.exports = { mbGetModels, mbPostChat };
