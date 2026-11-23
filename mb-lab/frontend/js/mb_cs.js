/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
  说明：在线客服页面逻辑 —— 调用后端 /api/customer-service/chat
*/

(function () {
  "use strict";

  var MB_CS_API = "/api/customer-service/chat";
  var MB_MODELS_API = "/api/customer-service/models";

  var mbChat = document.getElementById("mb_chat");
  var mbInput = document.getElementById("mb_input");
  var mbSend = document.getElementById("mb_send");
  var mbClear = document.getElementById("mb_clear");
  var mbPlatform = document.getElementById("mb_platform");
  var mbChips = document.getElementById("mb_chips");
  var mbApiCopy = document.getElementById("mb_api_copy");

  // 截图第4步：多轮对话靠 messages 数组
  var mbMessages = [];
  var mbBusy = false;
  var mbTypeTimer = null;

  function mbScrollBottom() { mbChat.scrollTop = mbChat.scrollHeight; }

  // 追加消息气泡
  function mbAddMsg(mbRole, mbText) {
    var mbMsg = document.createElement("div");
    mbMsg.className = "mb_msg " + (mbRole === "user" ? "mb_msg--user" : "mb_msg--cs");

    var mbAvatar = document.createElement("div");
    mbAvatar.className = "mb_avatar " + (mbRole === "user" ? "" : "mb_avatar--cs");
    mbAvatar.textContent = mbRole === "user" ? "我" : "客";

    var mbBubble = document.createElement("div");
    mbBubble.className = "mb_bubble";
    mbBubble.textContent = mbText;

    mbMsg.appendChild(mbAvatar);
    mbMsg.appendChild(mbBubble);
    mbChat.appendChild(mbMsg);
    mbScrollBottom();
    return mbBubble;
  }

  // 等待气泡
  function mbShowTyping() {
    var mbBubble = mbAddMsg("assistant", "");
    mbBubble.innerHTML = '<span>正在思考</span><span class="mb_dots"><i></i><i></i><i></i></span>';
    return mbBubble;
  }

  // 打字机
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

  // 发送消息：用户话先显示 → push → 等待气泡 → fetch → 撤等待 → 追加 AI 气泡
  function mbSendMsg() {
    var mbText = mbInput.value.trim();
    if (!mbText || mbBusy) return;

    mbInput.value = "";
    mbInput.style.height = "auto";
    mbAddMsg("user", mbText);
    mbMessages.push({ role: "user", content: mbText });

    mbSetBusy(true);
    var mbTyping = mbShowTyping();

    fetch(MB_CS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: mbMessages, platform: mbPlatform.value })
    })
      .then(function (mbRes) { return mbRes.json(); })
      .then(function (mbJson) {
        console.log("/api/customer-service/chat 返回：", mbJson);
        mbTyping.parentElement.remove();

        if (mbJson.code !== 0) {
          var mbErrBubble = mbAddMsg("assistant", mbJson.msg || "客服调用失败");
          mbErrBubble.classList.add("mb_bubble--error");
          mbSetBusy(false);
          return;
        }

        var mbContent = (mbJson.data && (mbJson.data.content || mbJson.data.mb_content)) || "";
        mbMessages.push({ role: "assistant", content: mbContent });

        mbAddMsg("assistant", "");
        mbTypewrite(mbChat.lastElementChild.querySelector(".mb_bubble"), mbContent, function () {
          mbSetBusy(false);
          mbInput.focus();
        });
      })
      .catch(function (mbErr) {
        console.error("/api/customer-service/chat 请求异常：", mbErr);
        mbTyping.parentElement.remove();
        var mbErrBubble = mbAddMsg(
          "assistant",
          "请求异常：无法连接后端服务。请先运行 mb_start_server.bat，再通过 http://localhost:8911/customer_service.html 访问。"
        );
        mbErrBubble.classList.add("mb_bubble--error");
        mbSetBusy(false);
      });
  }

  // 加载模型列表（用于调试显示，不影响客服使用）
  function mbLoadModels() {
    fetch(MB_MODELS_API)
      .then(function (mbRes) { return mbRes.json(); })
      .then(function (mbJson) {
        console.log("/api/customer-service/models 返回：", mbJson);
      })
      .catch(function (mbErr) {
        console.warn("/api/customer-service/models 请求失败：", mbErr);
      });
  }

  // 事件绑定
  mbSend.addEventListener("click", mbSendMsg);
  mbInput.addEventListener("keydown", function (mbEvt) {
    if (mbEvt.key === "Enter" && !mbEvt.shiftKey) { mbEvt.preventDefault(); mbSendMsg(); }
  });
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
      '<div class="mb_msg mb_msg--cs">' +
        '<div class="mb_avatar mb_avatar--cs">客</div>' +
        '<div class="mb_bubble">对话已清空。还有什么可以帮您？</div>' +
      "</div>";
  });
  mbApiCopy.addEventListener("click", function () {
    var mbFull = location.origin + MB_CS_API;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mbFull).then(function () {
        mbApiCopy.textContent = "已复制";
        setTimeout(function () { mbApiCopy.textContent = "复制"; }, 1500);
      });
    } else {
      prompt("请手动复制接口地址：", mbFull);
    }
  });

  // 任务三：切换平台时清空对话
  mbPlatform.addEventListener("change", function () {
    mbMessages = [];
    mbChat.innerHTML =
      '<div class="mb_msg mb_msg--cs">' +
        '<div class="mb_avatar mb_avatar--cs">客</div>' +
        '<div class="mb_bubble">已切换到「' + (mbPlatform.value === "qiniu" ? "七牛" : "硅基流动") + '」。有什么可以帮您？</div>' +
      "</div>";
  });

  mbLoadModels();
  mbInput.focus();
})();
