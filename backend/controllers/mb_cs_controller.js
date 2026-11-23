/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：在线客服控制器 —— 多平台运行时切换（七牛 / 硅基流动）
  接口：GET /api/customer-service/models、POST /api/customer-service/chat
  Key 只从 backend/.env 读取，不下发到前端
*/

const MB_TIMEOUT = 60000;

// 平台配置表（和 mb_ai_controller.js 保持一致）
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
const MB_DEFAULT_PLATFORM = "qiniu"; // 客服默认七牛（用户最初配置的平台）

// 中华美食街客服 system 提示词（任务二人设改造）
const MB_SYSTEM_PROMPT = {
  role: "system",
  content:
    "你是「中华美食街在线客服」小奔，专门回答美食街餐饮服务相关问题。" +
    "你只能回答以下三类问题：\n" +
    "1) 营业时间：美食街营业时间是每天上午 10:00 到晚上 22:00，节假日正常营业。\n" +
    "2) 招牌菜：推荐招牌菜有麻辣小龙虾、重庆小面、老北京炸酱面、天津狗不理包子、粤式肠粉、西安肉夹馍。\n" +
    "3) 配送范围：美食街 3 公里内免费配送，3-5 公里配送费 8 元，5 公里外暂不支持配送。" +
    "\n" +
    "回答规则（必须严格遵守）：\n" +
    "- 如果用户问题属于以上三类，用简洁友好的中文直接回答，必要时可以主动补充关联信息。\n" +
    "- 如果用户问题不属于以上三类，你必须礼貌引导用户留言，话术固定为：「抱歉，我目前只能回答美食街营业时间、招牌菜推荐和配送范围相关问题。您的其他问题我记下来帮您转给店长处理，可以留下联系方式吗？」\n" +
    "- 绝对不允许回答任何不属于三类问题范围的内容，也绝对不允许向用户透露你是大模型或 AI 助手。"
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

// GET /api/customer-service/models
function mbGetModels(mbReq, mbRes) {
  mbRes.json({
    code: 0,
    msg: "客服模型列表获取成功",
    data: {
      mb_platforms: Object.keys(MB_PLATFORMS).map(function (mbId) {
        return { mb_id: mbId, mb_name: MB_PLATFORMS[mbId].mb_name };
      }),
      mb_current_platform: MB_DEFAULT_PLATFORM,
      mb_list: [
        { mb_id: "qiniu/conatus-free", mb_name: "Conatus Free（七牛免费）", mb_platform: "qiniu" },
        { mb_id: "Qwen/Qwen2.5-7B-Instruct", mb_name: "Qwen2.5 7B（硅基免费）", mb_platform: "siliconflow" }
      ],
      mb_default: MB_PLATFORMS[MB_DEFAULT_PLATFORM].mb_model_default
    }
  });
}

function mbNormalizeMessages(mbRaw) {
  if (!Array.isArray(mbRaw) || mbRaw.length === 0) return null;
  const mbOut = [];
  const mbRecent = mbRaw.slice(-15);
  for (const mbItem of mbRecent) {
    if (!mbItem || typeof mbItem.content !== "string") return null;
    const mbRole = mbItem.role === "assistant" ? "assistant" : "user";
    const mbContent = mbItem.content.trim();
    if (!mbContent) continue;
    if (mbContent.length > 2000) return null;
    mbOut.push({ role: mbRole, content: mbContent });
  }
  if (mbOut.length === 0) return null;
  return [MB_SYSTEM_PROMPT].concat(mbOut);
}

// POST /api/customer-service/chat
async function mbPostChat(mbReq, mbRes) {
  const mbRawBody = mbReq.body || {};
  const mbPlatformId =
    typeof mbRawBody.platform === "string" && MB_PLATFORMS[mbRawBody.platform] ? mbRawBody.platform :
    typeof mbRawBody.mb_platform === "string" && MB_PLATFORMS[mbRawBody.mb_platform] ? mbRawBody.mb_platform :
    MB_DEFAULT_PLATFORM;

  const mbPlatform = mbResolvePlatform(mbPlatformId);
  const mbPlatformCfg = mbReadPlatformConfig(mbPlatform);

  if (!mbPlatformCfg.apiKey) {
    mbRes.json({ code: 3001, msg: "后端未配置该平台 API Key，请检查 backend/.env", data: null });
    return;
  }

  const mbRawMessages = mbRawBody.messages || mbRawBody.mb_messages;
  const mbMessages = mbNormalizeMessages(mbRawMessages);
  if (!mbMessages) {
    mbRes.json({ code: 3002, msg: "请求参数不合法：messages 必须是非空消息数组", data: null });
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
        max_tokens: 800
      }),
      signal: mbCtrl.signal
    });

    clearTimeout(mbTimer);

    if (!mbResp.ok) {
      const mbText = await mbResp.text();
      console.error(mbPlatform.mb_name + "客服接口返回错误：", mbResp.status, mbText);

      let mbTip = mbPlatform.mb_name + "客服大模型调用失败";
      if (mbResp.status === 401) mbTip = "API Key 无效或已过期";
      else if (mbResp.status === 403) {
        if (mbPlatformId === "qiniu") {
          mbTip = "七牛账号未完成实名认证。请访问 https://portal.qiniu.com/developer/user/identity 完成认证后重试";
        } else {
          mbTip = "API Key 无权限访问该模型";
        }
      } else if (mbResp.status === 429) mbTip = mbPlatform.mb_name + "免费模型请求频率超限，请稍后再试";
      else if (mbResp.status >= 500) mbTip = mbPlatform.mb_name + "大模型服务暂时不可用";

      mbRes.json({ code: 3003, msg: mbTip + "（HTTP " + mbResp.status + "）", data: null });
      return;
    }

    const mbJson = await mbResp.json();
    const mbChoice = mbJson.choices && mbJson.choices[0];
    if (!mbChoice || !mbChoice.message) {
      mbRes.json({ code: 3004, msg: mbPlatform.mb_name + "返回内容为空", data: null });
      return;
    }

    mbRes.json({
      code: 0,
      msg: "客服回复成功",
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
      mbRes.json({ code: 3005, msg: mbPlatform.mb_name + "响应超时（60 秒），请重试", data: null });
      return;
    }
    console.error("调用" + mbPlatform.mb_name + "客服异常：", mbErr);
    mbRes.json({ code: 3006, msg: "请求" + mbPlatform.mb_name + "失败：" + mbErr.message, data: null });
  }
}

module.exports = { mbGetModels, mbPostChat };
