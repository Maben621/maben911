/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：科技新闻列表页脚本（拉取后端接口，展示接口 URL + JSON 原文 + 新闻卡片）
*/

(function () {
  "use strict";

  var MB_API_URL = "/api/news/list?mb_limit=10";
  var mbListEl = document.getElementById("mb_list");
  var mbApiJsonEl = document.getElementById("mb_api_json");
  var mbApiCountEl = document.getElementById("mb_api_count");
  var mbCopyBtn = document.getElementById("mb_copy_btn");

  // 解析时间字符串（MySQL 返回 DATETIME 可能是字符串）
  function mbFormatTime(mbVal) {
    if (!mbVal) return "-";
    var mbDate = new Date(mbVal);
    if (isNaN(mbDate.getTime())) return mbVal;
    var mbY = mbDate.getFullYear();
    var mbM = pad(mbDate.getMonth() + 1);
    var mbD = pad(mbDate.getDate());
    var mbH = pad(mbDate.getHours());
    var mbMi = pad(mbDate.getMinutes());
    return mbY + "-" + mbM + "-" + mbD + " " + mbH + ":" + mbMi;
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  // 渲染新闻列表
  function mbRenderList(mbList) {
    mbListEl.innerHTML = "";
    if (!mbList || mbList.length === 0) {
      mbListEl.innerHTML = '<div class="mb_empty">暂无新闻数据</div>';
      return;
    }

    for (var i = 0; i < mbList.length; i++) {
      var mbItem = mbList[i];

      var mbEl = document.createElement("article");
      mbEl.className = "mb_news_item";

      mbEl.innerHTML =
        '<div class="mb_news_head">' +
          '<h3 class="mb_news_title">' + escapeHtml(mbItem.mb_title) + '</h3>' +
          '<span class="mb_news_category">' + escapeHtml(mbItem.mb_category) + '</span>' +
        '</div>' +
        '<p class="mb_news_summary">' + escapeHtml(mbItem.mb_summary) + '</p>' +
        '<div class="mb_news_meta">' +
          '<span class="mb_news_id">id: ' + mbItem.mb_id + '</span>' +
          '<span>来源：' + escapeHtml(mbItem.mb_source) + '</span>' +
          (mbItem.mb_author ? '<span>作者：' + escapeHtml(mbItem.mb_author) + '</span>' : '') +
          '<span>发布时间：' + mbFormatTime(mbItem.mb_publish_time) + '</span>' +
        '</div>';

      mbListEl.appendChild(mbEl);
    }
  }

  function escapeHtml(s) {
    if (!s) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // 拉取接口
  function mbFetch() {
    fetch(MB_API_URL)
      .then(function (mbRes) { return mbRes.json(); })
      .then(function (mbJson) {
        console.log("新闻接口返回：", mbJson);

        // 页面上同步展示接口原始 JSON（格式化）
        mbApiJsonEl.textContent = JSON.stringify(mbJson, null, 2);

        if (mbJson.code !== 0) {
          mbApiCountEl.textContent = "接口错误：" + mbJson.msg;
          mbListEl.innerHTML = '<div class="mb_error">接口返回失败：' + escapeHtml(mbJson.msg) + '</div>';
          return;
        }

        mbApiCountEl.textContent = mbJson.data.list.length + " 条 / 总计 " + mbJson.data.total + " 条";
        mbRenderList(mbJson.data.list);
      })
      .catch(function (mbErr) {
        console.error("新闻接口请求异常：", mbErr);
        mbApiJsonEl.textContent = "请求异常：" + mbErr;
        mbListEl.innerHTML =
          '<div class="mb_error">请求异常：无法连接后端服务。请先运行 mb_start_server.bat，再通过 http://localhost:8911/news.html 访问。</div>';
      });
  }

  // 复制接口地址
  mbCopyBtn.addEventListener("click", function () {
    var mbText = location.origin + MB_API_URL;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mbText).then(function () {
        mbCopyBtn.textContent = "已复制";
        setTimeout(function () { mbCopyBtn.textContent = "复制"; }, 1500);
      });
    } else {
      prompt("请手动复制以下接口地址：", mbText);
    }
  });

  mbFetch();
})();
