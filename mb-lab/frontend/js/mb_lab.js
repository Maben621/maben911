/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：LLM 实践痕迹展示页面逻辑 — 4 个 tab
*/

(function () {
  "use strict";

  // ======= Tab 切换 =======
  document.querySelectorAll(".mb_tab").forEach(function (mbBtn) {
    mbBtn.addEventListener("click", function () {
      document.querySelectorAll(".mb_tab").forEach(function (b) { b.classList.remove("mb_tab--active"); });
      document.querySelectorAll(".mb_pane").forEach(function (p) { p.classList.remove("mb_pane--active"); });
      mbBtn.classList.add("mb_tab--active");
      var mbTab = mbBtn.getAttribute("data-tab");
      document.querySelector('.mb_pane[data-pane="' + mbTab + '"]').classList.add("mb_pane--active");
      if (mbTab === "kb") mbLoadKbFiles();
      if (mbTab === "voice") mbCheckSpeech();
    });
  });

  // ======= Tab 2：知识库 =======
  var mbKbFile = document.getElementById("mb_kb_file");
  var mbKbFileName = document.getElementById("mb_kb_file_name");
  var mbKbUpload = document.getElementById("mb_kb_upload");
  var mbKbStats = document.getElementById("mb_kb_stats");
  var mbKbFiles = document.getElementById("mb_kb_files");
  var mbKbQ = document.getElementById("mb_kb_q");
  var mbKbAsk = document.getElementById("mb_kb_ask");
  var mbKbAnswer = document.getElementById("mb_kb_answer");
  var mbKbSources = document.getElementById("mb_kb_sources");

  mbKbFile.addEventListener("change", function () {
    if (mbKbFile.files.length > 0) mbKbFileName.textContent = mbKbFile.files[0].name + " (" + (mbKbFile.files[0].size / 1024).toFixed(1) + " KB)";
    else mbKbFileName.textContent = "未选择文件";
  });

  mbKbUpload.addEventListener("click", async function () {
    if (!mbKbFile.files[0]) { alert("请先选择文件"); return; }
    var mbForm = new FormData();
    mbForm.append("file", mbKbFile.files[0]);
    mbKbUpload.disabled = true;
    mbKbUpload.textContent = "上传中…";
    mbKbAnswer.innerHTML = '<span class="mb_loading"></span>正在切块 + 生成向量…';
    mbKbSources.innerHTML = "";
    try {
      var mbResp = await fetch("/api/kb/upload", { method: "POST", body: mbForm });
      var mbText = await mbResp.text();
      // 后端流式返回多行 JSON，取最后一行
      var mbLines = mbText.trim().split("\n").filter(function (l) { return l.trim(); });
      var mbLast = JSON.parse(mbLines[mbLines.length - 1]);
      if (mbLast.code === 0) {
        mbKbAnswer.textContent = "✅ 知识库准备完成：" + mbLast.data.mb_files + " 个文件 / " + mbLast.data.mb_chunks + " 块向量";
        mbLoadKbFiles();
      } else {
        mbKbAnswer.textContent = "❌ " + mbLast.msg;
      }
    } catch (mbErr) {
      mbKbAnswer.textContent = "❌ 上传请求异常：" + mbErr.message;
    }
    mbKbUpload.disabled = false;
    mbKbUpload.textContent = "上传并生成向量";
    mbKbFile.value = "";
    mbKbFileName.textContent = "未选择文件";
  });

  mbKbAsk.addEventListener("click", async function () {
    var mbQText = mbKbQ.value.trim();
    if (!mbQText) { alert("请输入问题"); return; }
    mbKbAsk.disabled = true;
    mbKbAsk.textContent = "检索中…";
    mbKbAnswer.innerHTML = '<span class="mb_loading"></span>正在检索知识库 + 调用 LLM…';
    mbKbSources.innerHTML = "";
    try {
      var mbResp = await fetch("/api/kb/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mb_question: mbQText })
      });
      var mbJson = await mbResp.json();
      if (mbJson.code !== 0) { mbKbAnswer.textContent = "❌ " + mbJson.msg; }
      else {
        mbKbAnswer.textContent = mbJson.data.content;
        if (mbJson.data.mb_sources && mbJson.data.mb_sources.length > 0) {
          mbKbSources.innerHTML = "<b>参考来源：</b>" + mbJson.data.mb_sources.map(function (s) {
            return '<div class="mb_src_item">' + s.mb_source + ' · 相似度 ' + s.mb_score + '</div>';
          }).join("");
        }
      }
    } catch (mbErr) {
      mbKbAnswer.textContent = "❌ 请求异常：" + mbErr.message;
    }
    mbKbAsk.disabled = false;
    mbKbAsk.textContent = "提问";
  });

  async function mbLoadKbFiles() {
    try {
      var mbResp = await fetch("/api/kb/list");
      var mbJson = await mbResp.json();
      if (mbJson.code === 0) {
        var mbFiles = mbJson.data.mb_files;
        mbKbStats.textContent = mbFiles.length + " 个文件";
        if (mbFiles.length === 0) {
          mbKbFiles.innerHTML = '<span class="mb_hint">尚未上传任何文件</span>';
        } else {
          mbKbFiles.innerHTML = mbFiles.map(function (f) {
            return '<div class="mb_kb_file_item">' +
              '<span class="mb_kb_file_name">' + f.mb_name + '<span class="mb_kb_file_chunks">' + f.mb_chunks + ' 块</span></span>' +
              '<button class="mb_kb_file_del" data-name="' + f.mb_name + '">删除</button>' +
            "</div>";
          }).join("");
          mbKbFiles.querySelectorAll(".mb_kb_file_del").forEach(function (btn) {
            btn.addEventListener("click", function () {
              var mbName = btn.getAttribute("data-name");
              if (!confirm("确认删除 " + mbName + " ？")) return;
              fetch("/api/kb/file/" + encodeURIComponent(mbName), { method: "DELETE" })
                .then(function (r) { return r.json(); })
                .then(function (j) {
                  if (j.code === 0) mbLoadKbFiles();
                  else alert("删除失败：" + j.msg);
                });
            });
          });
        }
      }
    } catch (mbErr) {
      mbKbStats.textContent = "加载失败";
    }
  }

  mbLoadKbFiles();

  // ======= Tab 3：图像识别 =======
  var mbVisionFile = document.getElementById("mb_vision_file");
  var mbVisionFileName = document.getElementById("mb_vision_file_name");
  var mbVisionPrompt = document.getElementById("mb_vision_prompt");
  var mbImgPreview = document.getElementById("mb_img_preview");
  var mbVisionAnalyze = document.getElementById("mb_vision_analyze");
  var mbVisionResult = document.getElementById("mb_vision_result");
  var mbSelectedImageData = null;

  mbVisionFile.addEventListener("change", function () {
    if (mbVisionFile.files[0]) {
      mbVisionFileName.textContent = mbVisionFile.files[0].name + " (" + (mbVisionFile.files[0].size / 1024).toFixed(1) + " KB)";
      mbSelectedImageData = mbVisionFile.files[0];
      var mbUrl = URL.createObjectURL(mbSelectedImageData);
      mbImgPreview.innerHTML = '<img src="' + mbUrl + '" alt="preview">';
      mbVisionAnalyze.disabled = false;
    } else {
      mbImgPreview.innerHTML = '<span class="mb_hint">图片预览区域</span>';
      mbVisionAnalyze.disabled = true;
    }
  });

  mbVisionAnalyze.addEventListener("click", async function () {
    if (!mbSelectedImageData) return;
    mbVisionAnalyze.disabled = true;
    mbVisionAnalyze.textContent = "识别中…";
    mbVisionResult.innerHTML = '<span class="mb_loading"></span>上传 + 调用 Qwen2.5-VL-7B…';
    try {
      var mbForm = new FormData();
      mbForm.append("image", mbSelectedImageData);
      mbForm.append("mb_prompt", mbVisionPrompt.value);
      var mbResp = await fetch("/api/vision/analyze", { method: "POST", body: mbForm });
      var mbJson = await mbResp.json();
      if (mbJson.code !== 0) { mbVisionResult.textContent = "❌ " + mbJson.msg; }
      else { mbVisionResult.textContent = mbJson.data.content; }
    } catch (mbErr) {
      mbVisionResult.textContent = "❌ 请求异常：" + mbErr.message;
    }
    mbVisionAnalyze.disabled = false;
    mbVisionAnalyze.textContent = "开始识别";
  });

  // ======= Tab 4：语音识别 =======
  var mbVoiceStart = document.getElementById("mb_voice_start");
  var mbVoiceStop = document.getElementById("mb_voice_stop");
  var mbVoiceStatus = document.getElementById("mb_voice_status");
  var mbVoiceWave = document.getElementById("mb_voice_wave");
  var mbVoiceText = document.getElementById("mb_voice_text");
  var mbVoiceSend = document.getElementById("mb_voice_send");
  var mbVoiceReply = document.getElementById("mb_voice_reply");
  var mbRecognition = null;
  var mbStream = null;
  var mbMediaRecorder = null;

  function mbCheckSpeech() {
    var mbSR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!mbSR) {
      mbVoiceStatus.textContent = "当前浏览器不支持 Web Speech API，请用 Chrome / Edge";
      mbVoiceStart.disabled = true;
    } else {
      mbVoiceStatus.textContent = "待开始（Chrome/Edge 麦克风授权）";
    }
  }
  mbCheckSpeech();

  mbVoiceStart.addEventListener("click", async function () {
    try {
      mbStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mbVoiceStart.disabled = true;
      mbVoiceStop.disabled = false;
      mbVoiceStatus.textContent = "🎙 正在录音…";
      // 音频波形（简单模拟）
      var mbDots = [];
      for (var i = 0; i < 20; i++) { var d = document.createElement("span"); d.className = "active"; mbVoiceWave.appendChild(d); mbDots.push(d); }
      var mbWaveTimer = setInterval(function () {
        mbDots.forEach(function (d) { d.style.height = (3 + Math.random() * 18) + "px"; });
      }, 120);

      var mbSR = window.SpeechRecognition || window.webkitSpeechRecognition;
      mbRecognition = new mbSR();
      mbRecognition.lang = "zh-CN";
      mbRecognition.continuous = true;
      mbRecognition.interimResults = true;

      var mbFinalText = "";
      mbRecognition.onresult = function (e) {
        var mbInterim = "";
        for (var i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) mbFinalText += e.results[i][0].transcript;
          else mbInterim += e.results[i][0].transcript;
        }
        mbVoiceText.value = mbFinalText + mbInterim;
      };
      mbRecognition.onerror = function (e) {
        mbVoiceStatus.textContent = "识别出错：" + e.error;
        clearInterval(mbWaveTimer);
        mbStream && mbStream.getTracks().forEach(function (t) { t.stop(); });
        mbVoiceStart.disabled = false; mbVoiceStop.disabled = true;
        mbVoiceWave.innerHTML = "";
      };
      mbRecognition.onend = function () {
        clearInterval(mbWaveTimer);
        mbStream && mbStream.getTracks().forEach(function (t) { t.stop(); });
        mbVoiceStart.disabled = false; mbVoiceStop.disabled = true;
        mbVoiceStatus.textContent = "停止，已识别 " + (mbFinalText.length || mbVoiceText.value.length) + " 字";
        mbVoiceWave.innerHTML = "";
      };
      mbRecognition.start();
    } catch (mbErr) {
      mbVoiceStatus.textContent = "无法打开麦克风：" + mbErr.message;
    }
  });

  mbVoiceStop.addEventListener("click", function () {
    if (mbRecognition) mbRecognition.stop();
  });

  mbVoiceSend.addEventListener("click", async function () {
    var mbTxt = mbVoiceText.value.trim();
    if (!mbTxt) { alert("没有识别结果"); return; }
    mbVoiceSend.disabled = true;
    mbVoiceSend.textContent = "AI 思考中…";
    mbVoiceReply.innerHTML = '<span class="mb_loading"></span>';
    try {
      var mbResp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: mbTxt }], platform: "siliconflow" })
      });
      var mbJson = await mbResp.json();
      if (mbJson.code !== 0) mbVoiceReply.textContent = "❌ " + mbJson.msg;
      else mbVoiceReply.textContent = mbJson.data.content;
    } catch (mbErr) {
      mbVoiceReply.textContent = "❌ " + mbErr.message;
    }
    mbVoiceSend.disabled = false;
    mbVoiceSend.textContent = "把识别结果发给 AI 聊天（/api/chat）";
  });

})();
