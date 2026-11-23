/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：多模态图像识别控制器（Qwen2.5-VL-7B-Instruct）
  接口：POST /api/vision/analyze
  请求体：{ image_base64: "data:image/xxx;base64,...", mb_prompt: "可选，默认描述图片" }
  响应：code / content / mb_content
*/

const MB_SF_KEY = process.env.SILICONFLOW_API_KEY;
const MB_SF_BASE = process.env.SILICONFLOW_BASE_URL || "https://api.siliconflow.cn/v1";
const MB_VISION_MODEL = "Qwen/Qwen3-VL-8B-Instruct"; // 硅基流动免费视觉模型

async function mbAnalyze(mbReq, mbRes) {
  if (!MB_SF_KEY) { mbRes.json({ code: 5001, msg: "后端未配置 SILICONFLOW_API_KEY", data: null }); return; }

  let mbBase64 = "";
  let mbPrompt = "请详细描述这张图片里的内容，包括物体、文字、场景等。";

  if (mbReq.file && mbReq.file.path) {
    const fs = require("fs");
    try {
      const mbType = mbReq.file.mimetype || "image/jpeg";
      const mbData = fs.readFileSync(mbReq.file.path).toString("base64");
      mbBase64 = "data:" + mbType + ";base64," + mbData;
    } catch (mbErr) {
      mbRes.json({ code: 5002, msg: "图片读取失败：" + mbErr.message, data: null }); return;
    } finally { try { fs.unlinkSync(mbReq.file.path); } catch (e) {} }
  } else if (mbReq.body && mbReq.body.image_base64) {
    mbBase64 = String(mbReq.body.image_base64).trim();
    if (mbBase64.length > 3000000) { mbRes.json({ code: 5003, msg: "图片过大（>3MB）", data: null }); return; }
  } else {
    mbRes.json({ code: 5004, msg: "请上传图片或传 image_base64", data: null }); return;
  }

  if (mbReq.body && mbReq.body.mb_prompt) mbPrompt = String(mbReq.body.mb_prompt);

  try {
    const MB_RESP = await fetch(MB_SF_BASE + "/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + MB_SF_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MB_VISION_MODEL,
        messages: [{
          role: "user",
          content: [
            { type: "image_url", image_url: { url: mbBase64 } },
            { type: "text", text: mbPrompt }
          ]
        }],
        temperature: 0.7, max_tokens: 600, stream: false
      }),
      signal: (function () {
        const MB_CTRL = new AbortController();
        setTimeout(function () { MB_CTRL.abort(); }, 60000);
        return MB_CTRL.signal;
      })()
    });

    if (!MB_RESP.ok) {
      const MB_TEXT = await MB_RESP.text();
      console.error("Vision HTTP", MB_RESP.status, MB_TEXT);
      mbRes.json({ code: 5005, msg: "图像识别接口返回 HTTP " + MB_RESP.status, data: null }); return;
    }

    const MB_JSON = await MB_RESP.json();
    const MB_CONTENT = MB_JSON.choices && MB_JSON.choices[0] && MB_JSON.choices[0].message && MB_JSON.choices[0].message.content;
    if (!MB_CONTENT) { mbRes.json({ code: 5006, msg: "图像识别返回为空", data: null }); return; }

    mbRes.json({
      code: 0, msg: "识别成功",
      data: { content: MB_CONTENT, mb_content: MB_CONTENT, mb_model: MB_JSON.model || MB_VISION_MODEL }
    });
  } catch (mbErr) {
    if (mbErr.name === "AbortError") { mbRes.json({ code: 5007, msg: "图像识别超时（60 秒）", data: null }); return; }
    console.error("Vision fail：", mbErr);
    mbRes.json({ code: 5008, msg: "图像识别失败：" + mbErr.message, data: null });
  }
}

module.exports = { mbAnalyze };
