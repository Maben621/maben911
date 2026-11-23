/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：图文画廊 gallery.js —— 拉接口、渲染网格卡片、图片加载处理、复制接口
*/

(function () {
  "use strict";

  var MB_API = "/api/gallery";
  var mbGrid = document.getElementById("mb_grid");
  var mbApiJson = document.getElementById("mb_api_json");
  var mbApiCopy = document.getElementById("mb_api_copy");

  // HTML 转义防 XSS
  function mbEscape(s) {
    if (s === null || s === undefined) return "";
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function mbFormatTime(v) {
    if (!v) return "-";
    var d = new Date(v);
    if (isNaN(d.getTime())) return v;
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  // 渲染错误状态
  function mbShowState(cls, text) {
    mbGrid.innerHTML = '<div class="mb_state ' + (cls || "") + '">' + text + "</div>";
  }

  // 渲染网格
  function mbRender(list) {
    mbGrid.innerHTML = "";
    if (!list || list.length === 0) {
      mbShowState("mb_state--empty", "暂无图文数据");
      return;
    }

    for (var i = 0; i < list.length; i++) {
      var item = list[i];

      var card = document.createElement("article");
      card.className = "mb_card";

      // 图片容器 + img（onload 成功后显示，onerror 失败显示占位）
      var media = document.createElement("div");
      media.className = "mb_media";

      var img = document.createElement("img");
      img.loading = "lazy";
      img.alt = mbEscape(item.title || "");
      img.src = item.img_url || "";

      img.addEventListener("load", function () {
        // 注意：这里 this 是 img
        this.classList.add("mb_img--ok");
      });
      img.addEventListener("error", function () {
        var m = this.parentElement;
        if (m) m.classList.add("mb_img--error");
      });

      media.appendChild(img);

      card.innerHTML =
        '<div class="mb_body">' +
          '<h3 class="mb_title">' + mbEscape(item.title) + '</h3>' +
          '<p class="mb_desc">' + mbEscape(item.description) + '</p>' +
          '<div class="mb_meta">' +
            '<span class="mb_id">id: ' + item.id + '</span>' +
            '<span class="mb_cat">' + mbEscape(item.category || "-") + '</span>' +
            '<span>' + mbFormatTime(item.create_time) + '</span>' +
          '</div>' +
        '</div>';
      // 把 media 插到 card 最前面（上图下文）
      card.insertBefore(media, card.firstChild);

      mbGrid.appendChild(card);
    }
  }

  // 拉接口
  function mbFetch() {
    fetch(MB_API)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        console.log("/api/gallery 返回：", json);
        mbApiJson.textContent = JSON.stringify(json, null, 2);

        if (json.code !== 0) {
          mbShowState("mb_state--error", "接口返回失败：" + json.msg);
          return;
        }
        mbRender(json.data || []);
      })
      .catch(function (err) {
        console.error("/api/gallery 请求异常：", err);
        mbApiJson.textContent = "请求异常：" + err;
        mbShowState(
          "mb_state--error",
          "请求异常：无法连接后端服务。请先运行 mb_start_server.bat，再通过 http://localhost:8911/gallery.html 访问。"
        );
      });
  }

  // 复制接口地址
  mbApiCopy.addEventListener("click", function () {
    var full = location.origin + MB_API;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).then(function () {
        mbApiCopy.textContent = "已复制";
        setTimeout(function () { mbApiCopy.textContent = "复制"; }, 1500);
      });
    } else {
      prompt("请手动复制接口地址：", full);
    }
  });

  mbFetch();
})();
