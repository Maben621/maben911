/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：知识库 RAG 控制器
  接口：POST /api/kb/upload（上传文件→embedding→存向量）
        POST /api/kb/ask（问题→embedding→检索→LLM 回答）
        GET  /api/kb/list（列出已上传文件）
        GET  /api/kb/stats（知识库统计）
  向量存 backend/data/mb_knowledge.json（本地 JSON 文件），
  用 cosine 相似度检索 top-N chunk。
*/

const fs = require("fs");
const path = require("path");

const MB_DATA_DIR = path.join(__dirname, "..", "data");
const MB_KV_FILE = path.join(MB_DATA_DIR, "mb_knowledge.json");

const MB_SF_KEY = process.env.SILICONFLOW_API_KEY;
const MB_SF_BASE = process.env.SILICONFLOW_BASE_URL || "https://api.siliconflow.cn/v1";
const MB_EMBED_MODEL = "BAAI/bge-large-zh-v1.5";
const MB_LLM_MODEL = process.env.SILICONFLOW_MODEL || "Qwen/Qwen2.5-7B-Instruct";
const MB_CHUNK_SIZE = 500;   // 每个 chunk 最大字符数
const MB_TOP_K = 3;          // 检索 top-K
const MB_EMBED_BATCH = 32;   // embedding 每次批量上限（siliconflow 免费限制）

function mbReadStore() {
  if (!fs.existsSync(MB_KV_FILE)) return { mb_files: [], mb_chunks: [] };
  try { return JSON.parse(fs.readFileSync(MB_KV_FILE, "utf-8")); }
  catch (mbErr) { console.error("知识库存储文件损坏：", mbErr); return { mb_files: [], mb_chunks: [] }; }
}
function mbWriteStore(mbStore) {
  if (!fs.existsSync(MB_DATA_DIR)) fs.mkdirSync(MB_DATA_DIR, { recursive: true });
  fs.writeFileSync(MB_KV_FILE, JSON.stringify(mbStore, null, 2), "utf-8");
}

// 切 chunk：按空行 + 单 chunk 上限
function mbSplitChunks(mbText, mbSource) {
  const mbChunks = [];
  const mbParagraphs = mbText.split(/\n\s*\n/);
  let mbCounter = 0;
  mbParagraphs.forEach(function (mbPara) {
    let mbRemain = mbPara.trim();
    while (mbRemain.length > MB_CHUNK_SIZE) {
      mbChunks.push({ mb_id: "c" + (++mbCounter), mb_source: mbSource, mb_text: mbRemain.slice(0, MB_CHUNK_SIZE) });
      mbRemain = mbRemain.slice(MB_CHUNK_SIZE).trim();
    }
    if (mbRemain.length > 0) {
      mbChunks.push({ mb_id: "c" + (++mbCounter), mb_source: mbSource, mb_text: mbRemain });
    }
  });
  return mbChunks;
}

// embedding 批量请求
async function mbEmbedTexts(mbTexts) {
  if (!MB_SF_KEY) throw new Error("未配置 SILICONFLOW_API_KEY");
  const MB_URL = MB_SF_BASE + "/embeddings";
  const MB_BODY = { model: MB_EMBED_MODEL, input: mbTexts };
  const MB_RESP = await fetch(MB_URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + MB_SF_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(MB_BODY)
  });
  if (!MB_RESP.ok) throw new Error("embedding HTTP " + MB_RESP.status);
  const MB_JSON = await MB_RESP.json();
  return MB_JSON.data.map(function (d) { return d.embedding; });
}

async function mbCosineTopK(mbQueryVec, mbChunks, mbK) {
  const mbNorms = mbChunks.map(function (mbC) {
    if (!mbC.mb_norm) {
      let mbSum = 0;
      for (const mbV of mbC.mb_vector) mbSum += mbV * mbV;
      mbC.mb_norm = Math.sqrt(mbSum);
    }
    let mbQNorm = 0;
    for (const mbV of mbQueryVec) mbQNorm += mbV * mbV;
    mbQNorm = Math.sqrt(mbQNorm);
    let mbDot = 0;
    for (let i = 0; i < mbQueryVec.length; i++) mbDot += mbQueryVec[i] * mbC.mb_vector[i];
    return mbDot / (mbC.mb_norm * mbQNorm + 1e-10);
  });
  const mbPairs = mbChunks.map(function (mbC, i) { return { mbChunk: mbC, mbScore: mbNorms[i] }; });
  mbPairs.sort(function (a, b) { return b.mbScore - a.mbScore; });
  return mbPairs.slice(0, mbK);
}

// POST /api/kb/upload
async function mbUpload(mbReq, mbRes) {
  if (!MB_SF_KEY) { mbRes.json({ code: 4001, msg: "后端未配置 SILICONFLOW_API_KEY" }); return; }
  if (!mbReq.file) { mbRes.json({ code: 4002, msg: "请上传文件" }); return; }

  const mbStore = mbReadStore();
  const mbName = mbReq.file.originalname;
  if (mbStore.mb_files.find(function (f) { return f.mb_name === mbName; })) {
    mbRes.json({ code: 4003, msg: "该文件已上传过，如需重建请先删除" }); return;
  }

  let mbContent;
  try { mbContent = fs.readFileSync(mbReq.file.path, "utf-8"); }
  catch (mbErr) { mbRes.json({ code: 4004, msg: "文件读取失败：" + mbErr.message }); return; }
  finally { try { fs.unlinkSync(mbReq.file.path); } catch (e) {} }

  if (mbContent.length > 200000) { mbRes.json({ code: 4005, msg: "文件过大（>200KB）" }); return; }

  const mbChunks = mbSplitChunks(mbContent, mbName);
  if (mbChunks.length === 0) { mbRes.json({ code: 4006, msg: "文件无有效内容" }); return; }

  mbRes.write(JSON.stringify({ code: 0, msg: "已读取" + mbChunks.length + " 块，开始生成向量…" }) + "\n");
  mbReq.flushHeaders && mbReq.flushHeaders();

  const mbNewChunks = [];
  for (let i = 0; i < mbChunks.length; i += MB_EMBED_BATCH) {
    const mbBatch = mbChunks.slice(i, i + MB_EMBED_BATCH);
    const mbVecs = await mbEmbedTexts(mbBatch.map(function (c) { return c.mb_text; }));
    mbBatch.forEach(function (c, j) { c.mb_vector = mbVecs[j]; mbNewChunks.push(c); });
  }

  mbStore.mb_chunks = mbStore.mb_chunks.concat(mbNewChunks);
  mbStore.mb_files.push({
    mb_name: mbName, mb_chunks: mbNewChunks.length, mb_time: new Date().toISOString()
  });
  mbWriteStore(mbStore);

  mbRes.write(JSON.stringify({ code: 0, msg: "完成", data: { mb_files: mbStore.mb_files.length, mb_chunks: mbStore.mb_chunks.length } }));
  mbRes.end();
}

// POST /api/kb/ask
async function mbAsk(mbReq, mbRes) {
  if (!MB_SF_KEY) { mbRes.json({ code: 4001, msg: "后端未配置 SILICONFLOW_API_KEY", data: null }); return; }
  const mbQuestion = (mbReq.body && (mbReq.body.mb_question || mbReq.body.question)) || "";
  if (!mbQuestion.trim()) { mbRes.json({ code: 4002, msg: "问题不能为空", data: null }); return; }

  const mbStore = mbReadStore();
  if (mbStore.mb_chunks.length === 0) {
    mbRes.json({ code: 4007, msg: "知识库为空，请先上传文件", data: null }); return;
  }

  let mbQVec;
  try { mbQVec = await mbEmbedTexts([mbQuestion]); }
  catch (mbErr) { mbRes.json({ code: 4008, msg: "问题 embedding 失败：" + mbErr.message, data: null }); return; }

  const mbTop = await mbCosineTopK(mbQVec[0], mbStore.mb_chunks, MB_TOP_K);
  const mbContext = mbTop.map(function (p, i) {
    return "[资料" + (i + 1) + "（" + p.mbChunk.mb_source + "）]\n" + p.mbChunk.mb_text;
  }).join("\n\n");

  const MB_PROMPT = "你是知识问答助手，只能根据下面给的「资料」回答问题。" +
    "如果资料里找不到答案，就说「抱歉，资料库里暂时没有相关内容」，不要自己瞎编。\n\n" +
    "【资料】\n" + mbContext + "\n\n【问题】" + mbQuestion;

  try {
    const MB_RESP = await fetch(MB_SF_BASE + "/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + MB_SF_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MB_LLM_MODEL,
        messages: [{ role: "user", content: MB_PROMPT }],
        temperature: 0.3, max_tokens: 800, stream: false
      })
    });
    if (!MB_RESP.ok) throw new Error("LLM HTTP " + MB_RESP.status);
    const MB_JSON = await MB_RESP.json();
    const MB_ANSWER = MB_JSON.choices[0].message.content;
    mbRes.json({
      code: 0, msg: "问答成功",
      data: {
        content: MB_ANSWER,
        mb_content: MB_ANSWER,
        mb_sources: mbTop.map(function (p) { return { mb_source: p.mbChunk.mb_source, mb_score: p.mbScore.toFixed(3) }; })
      }
    });
  } catch (mbErr) {
    mbRes.json({ code: 4009, msg: "LLM 调用失败：" + mbErr.message, data: null });
  }
}

// GET /api/kb/list
function mbList(mbReq, mbRes) {
  const mbStore = mbReadStore();
  mbRes.json({ code: 0, msg: "知识库文件列表", data: { mb_files: mbStore.mb_files } });
}

// DELETE /api/kb/file/:name
function mbDelete(mbReq, mbRes) {
  const mbName = mbReq.params.name;
  const mbStore = mbReadStore();
  const mbBefore = mbStore.mb_chunks.length;
  mbStore.mb_chunks = mbStore.mb_chunks.filter(function (c) { return c.mb_source !== mbName; });
  mbStore.mb_files = mbStore.mb_files.filter(function (f) { return f.mb_name !== mbName; });
  mbWriteStore(mbStore);
  mbRes.json({ code: 0, msg: "已删除", data: { mb_removed: mbBefore - mbStore.mb_chunks.length } });
}

// GET /api/kb/stats
function mbStats(mbReq, mbRes) {
  const mbStore = mbReadStore();
  mbRes.json({
    code: 0, msg: "知识库统计",
    data: { mb_files: mbStore.mb_files.length, mb_chunks: mbStore.mb_chunks.length, mb_dim: mbStore.mb_chunks[0] ? mbStore.mb_chunks[0].mb_vector.length : 0 }
  });
}

module.exports = { mbUpload, mbAsk, mbList, mbDelete, mbStats };
