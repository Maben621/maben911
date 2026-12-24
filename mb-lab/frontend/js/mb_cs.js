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
  var mbBrandStatus = document.querySelector(".mb_brand_status");

  // 后端不在线时的离线演示回答（GitHub Pages 纯静态托管、未启动 mb_start_server.bat 时使用）
  var MB_CS_OFFLINE_KB = [
    {
      mbKeys: ["营业", "几点", "时间", "开门", "关门"],
      mbReply: "「中华美食街」每天 10:00 开始营业，21:30 打烊，节假日照常。午市 11:00–14:00 人最多，建议提前 15 分钟到店。"
    },
    {
      mbKeys: ["招牌", "推荐", "好吃", "特色", "必点"],
      mbReply: "招牌三样：① 老坛酸菜鱼（酸辣开胃）② 黑椒和牛粒（现煎现上）③ 桂花酒酿圆子（餐后甜点）。第一次来可以点「招牌三样套餐」，两人份刚好。"
    },
    {
      mbKeys: ["配送", "外卖", "范围", "送餐", "多久"],
      mbReply: "外卖配送范围：门店 3 公里内约 20 分钟送达；3–5 公里加收 5 元配送费；超过 5 公里建议到店或自提。"
    },
    {
      mbKeys: ["天气"],
      mbReply: "我查不到实时天气哦～建议打开手机天气 App 看一眼。下雨天门店会提供免费姜茶，外卖也照常配送。"
    },
    {
      mbKeys: ["优惠", "折扣", "团购", "券"],
      mbReply: "本周优惠：工作日午市 8.8 折，学生证再减 5 元；3 人以上可拼「招牌三样套餐」，比单点省 30 元左右。"
    },
    {
      mbKeys: ["位置", "地址", "在哪", "怎么走"],
      mbReply: "门店地址：软件园路 18 号「中华美食街」一层 A-03，地铁 3 号线 B 口出站步行 200 米。"
    }
  ];

  var MB_CS_OFFLINE_DEFAULT =
    "这个问题我先按常见情况回答：营业时间 10:00–21:30，招牌菜是老坛酸菜鱼，外卖 3 公里内配送。" +
    "想要更精确的回答，启动 mb_start_server.bat 后再问一次即可。";

  function mbOfflineReply(mbText) {
    var mbHit = null;
    MB_CS_OFFLINE_KB.forEach(function (mbItem) {
      if (mbHit) return;
      mbItem.mbKeys.forEach(function (mbKey) {
        if (!mbHit && mbText.indexOf(mbKey) !== -1) mbHit = mbItem;
      });
    });
    return mbHit ? mbHit.mbReply : MB_CS_OFFLINE_DEFAULT;
  }

  // 标记为离线演示状态（只在首次切换）
  function mbMarkOffline() {
    if (!mbBrandStatus || mbBrandStatus.textContent === "离线演示") return;
    mbBrandStatus.textContent = "离线演示";
  }

  // 后端不可用时：用预设回答继续演示对话
  function mbAnswerOffline(mbText, mbReason) {
    console.warn("[mb_cs] 后端不可用，改用离线演示回答：", mbReason);
    mbMarkOffline();
    var mbReply = mbOfflineReply(mbText);
    mbMessages.push({ role: "assistant", content: mbReply });
    mbAddMsg("assistant", "");
    mbTypewrite(mbChat.lastElementChild.querySelector(".mb_bubble"), mbReply, function () {
      mbSetBusy(false);
      mbInput.focus();
    });
  }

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
      .then(function (mbRes) {
        if (!mbRes.ok) throw new Error("HTTP " + mbRes.status);
        return mbRes.json();
      })
      .then(function (mbJson) {
        console.log("/api/customer-service/chat 返回：", mbJson);
        mbTyping.parentElement.remove();

        var mbContent = (mbJson.data && (mbJson.data.content || mbJson.data.mb_content)) || "";
        if (mbJson.code !== 0 || !mbContent) {
          // 后端在线但调用失败（缺密钥 / 模型超时等），同样降级为离线演示回答
          mbAnswerOffline(mbText, mbJson.msg || "接口返回异常");
          return;
        }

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
        mbAnswerOffline(mbText, mbErr);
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
        mbMarkOffline();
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
