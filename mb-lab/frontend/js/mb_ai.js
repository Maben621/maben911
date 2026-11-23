/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：AI 聊天页面逻辑 —— 调用后端 /api/chat，维护上下文 messages 数组，打字机渲染回复
  按截图三步：① 前端 /api/chat → 后端 Key 转发 → 原样返回；② 用户话先显示，等待"正在思考..."，AI 回答后追加；③ 每轮 push 用户 + AI 回复进 messages
*/

(function () {
  "use strict";

  // 按截图要求的接口路径 /api/chat，字段名 messages / model
  var MB_CHAT_API = "/api/chat";
  var MB_MODELS_API = "/api/ai/models";

  var mbChat = document.getElementById("mb_chat");
  var mbInput = document.getElementById("mb_input");
  var mbSend = document.getElementById("mb_send");
  var mbClear = document.getElementById("mb_clear");
  var mbModel = document.getElementById("mb_model");
  var mbPlatform = document.getElementById("mb_platform");
  var mbChips = document.getElementById("mb_chips");
  var mbApiCopy = document.getElementById("mb_api_copy");

  // 截图第4步：多轮对话靠 messages 数组，每轮把用户和 AI 回复都 push 进去
  var mbMessages = [];
  var mbBusy = false;
  var mbTypeTimer = null;

  function mbEscape(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function mbScrollBottom() {
    mbChat.scrollTop = mbChat.scrollHeight;
  }

  // 追加一条消息气泡，返回 bubble 元素
  function mbAddMsg(mbRole, mbText) {
    var mbMsg = document.createElement("div");
    mbMsg.className = "mb_msg " + (mbRole === "user" ? "mb_msg--user" : "mb_msg--ai");

    var mbAvatar = document.createElement("div");
    mbAvatar.className = "mb_avatar";
    mbAvatar.textContent = mbRole === "user" ? "我" : "AI";

    var mbBubble = document.createElement("div");
    mbBubble.className = "mb_bubble";
    mbBubble.textContent = mbText;

    mbMsg.appendChild(mbAvatar);
    mbMsg.appendChild(mbBubble);
    mbChat.appendChild(mbMsg);
    mbScrollBottom();
    return mbBubble;
  }

  // 截图第3步：等待期间显示 "正在思考..."
  function mbShowTyping() {
    var mbBubble = mbAddMsg("assistant", "");
    mbBubble.innerHTML = '<span>正在思考</span><span class="mb_dots"><i></i><i></i><i></i></span>';
    return mbBubble;
  }

  // 打字机逐字显示
  function mbTypewrite(mbBubble, mbText, mbDone) {
    var mbIndex = 0;
    mbBubble.innerHTML = "";
    var mbTextNode = document.createTextNode("");
    var mbCursor = document.createElement("span");
    mbCursor.className = "mb_cursor";
    mbBubble.appendChild(mbTextNode);
    mbBubble.appendChild(mbCursor);

    mbTypeTimer = setInterval(function () {
      var mbStep = Math.max(1, Math.ceil(mbText.length / 180));
      mbIndex = Math.min(mbText.length, mbIndex + mbStep);
      mbTextNode.nodeValue = mbText.slice(0, mbIndex);
      mbScrollBottom();

      if (mbIndex >= mbText.length) {
        clearInterval(mbTypeTimer);
        mbTypeTimer = null;
        mbCursor.remove();
        if (mbDone) mbDone();
      }
    }, 16);
  }

  function mbSetBusy(mbFlag) {
    mbBusy = mbFlag;
    mbSend.disabled = mbFlag;
    mbSend.textContent = mbFlag ? "回复中…" : "发送";
  }

  // 截图第3步：发送后把"用户的话"先显示出来，再等接口返回追加"AI的回答"
  function mbSendMsg() {
    var mbText = mbInput.value.trim();
    if (!mbText || mbBusy) return;

    mbInput.value = "";
    mbInput.style.height = "auto";
    mbAddMsg("user", mbText);                  // 用户的话先显示
    mbMessages.push({ role: "user", content: mbText });   // 截图第4步：push 进 messages

    mbSetBusy(true);
    var mbTyping = mbShowTyping();             // 等待期间显示"正在思考..."

    // 截图第2步：前端 /api/chat → 后端 Key 转发 → 原样返回
    fetch(MB_CHAT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: mbMessages,                  // 截图要求字段名 messages
        model: mbModel.value,
        platform: mbPlatform.value            // 任务三：多平台热切换
      })
    })
      .then(function (mbRes) { return mbRes.json(); })
      .then(function (mbJson) {
        console.log("/api/chat 返回：", mbJson);
        mbTyping.parentElement.remove();       // 等接口返回，先撤掉等待气泡

        if (mbJson.code !== 0) {
          var mbErrBubble = mbAddMsg("assistant", mbJson.msg || "调用失败");
          mbErrBubble.classList.add("mb_bubble--error");
          mbSetBusy(false);
          return;
        }

        var mbContent = (mbJson.data && (mbJson.data.content || mbJson.data.mb_content)) || "";
        mbMessages.push({ role: "assistant", content: mbContent });   // 截图第4步：push AI 回复

        mbAddMsg("assistant", "");             // 再追加 AI 的回答气泡
        mbTypewrite(mbChat.lastElementChild.querySelector(".mb_bubble"), mbContent, function () {
          mbSetBusy(false);
          mbInput.focus();
        });
      })
      .catch(function (mbErr) {
        console.error("/api/chat 请求异常：", mbErr);
        mbTyping.parentElement.remove();
        var mbErrBubble = mbAddMsg(
          "assistant",
          "请求异常：无法连接后端服务。请先运行 mb_start_server.bat，再通过 http://localhost:8911/ai_chat.html 访问。"
        );
        mbErrBubble.classList.add("mb_bubble--error");
        mbSetBusy(false);
      });
  }

  // 加载模型列表（按平台筛选）
  function mbLoadModels(mbPlatformId) {
    mbPlatformId = mbPlatformId || mbPlatform.value;
    fetch(MB_MODELS_API + "?mb_platform=" + encodeURIComponent(mbPlatformId))
      .then(function (mbRes) { return mbRes.json(); })
      .then(function (mbJson) {
        console.log("/api/ai/models 返回：", mbJson);
        if (mbJson.code !== 0) throw new Error(mbJson.msg);

        var mbList = mbJson.data.mb_list || [];
        mbModel.innerHTML = "";
        mbList.forEach(function (mbItem) {
          var mbOpt = document.createElement("option");
          mbOpt.value = mbItem.mb_id;
          mbOpt.textContent = mbItem.mb_name;
          mbModel.appendChild(mbOpt);
        });
        // 切换平台时清空对话（上下文不跨平台）
        mbMessages = [];
        mbChat.innerHTML =
          '<div class="mb_msg mb_msg--ai">' +
            '<div class="mb_avatar">AI</div>' +
            '<div class="mb_bubble">已切换到「' + (mbPlatformId === "siliconflow" ? "硅基流动" : "七牛") + '」。有什么想聊的？</div>' +
          "</div>";
      })
      .catch(function (mbErr) {
        console.error("/api/ai/models 请求失败：", mbErr);
        mbModel.innerHTML = '<option value="">模型列表不可用</option>';
      });
  }

  // 事件绑定
  mbSend.addEventListener("click", mbSendMsg);

  mbInput.addEventListener("keydown", function (mbEvt) {
    if (mbEvt.key === "Enter" && !mbEvt.shiftKey) {
      mbEvt.preventDefault();
      mbSendMsg();
    }
  });

  // 输入框自动增高
  mbInput.addEventListener("input", function () {
    mbInput.style.height = "auto";
    mbInput.style.height = Math.min(mbInput.scrollHeight, 140) + "px";
  });

  mbChips.addEventListener("click", function (mbEvt) {
    var mbChip = mbEvt.target.closest(".mb_chip");
    if (!mbChip) return;
    mbInput.value = mbChip.textContent;
    mbInput.focus();
  });

  mbClear.addEventListener("click", function () {
    if (mbBusy) return;
    if (mbTypeTimer) { clearInterval(mbTypeTimer); mbTypeTimer = null; }
    mbMessages = [];
    mbChat.innerHTML =
      '<div class="mb_msg mb_msg--ai">' +
        '<div class="mb_avatar">AI</div>' +
        '<div class="mb_bubble">对话已清空。有什么想聊的？</div>' +
      "</div>";
  });

  mbApiCopy.addEventListener("click", function () {
    var mbFull = location.origin + MB_CHAT_API;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mbFull).then(function () {
        mbApiCopy.textContent = "已复制";
        setTimeout(function () { mbApiCopy.textContent = "复制"; }, 1500);
      });
    } else {
      prompt("请手动复制接口地址：", mbFull);
    }
  });

  // 任务三：切换平台时重新加载模型 + 清空对话
  mbPlatform.addEventListener("change", function () {
    mbLoadModels(mbPlatform.value);
  });

  mbLoadModels();
  mbInput.focus();
})();
