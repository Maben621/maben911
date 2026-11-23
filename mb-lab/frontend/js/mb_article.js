/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：图文列表页脚本（拉取接口、填充标签筛选、渲染图文卡片 + 显示图片）
*/

(function () {
  "use strict";

  var MB_API_URL = "/api/article/list?mb_limit=12";
  var mbGridEl = document.getElementById("mb_grid");
  var mbApiJsonEl = document.getElementById("mb_api_json");
  var mbApiCountEl = document.getElementById("mb_api_count");
  var mbCopyBtn = document.getElementById("mb_copy_btn");
  var mbTagSelect = document.getElementById("mb_tag_select");

  // HTML 转义
  function mbEscape(s) {
    if (!s) return "";
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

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

  // 渲染图文卡片
  function mbRenderGrid(mbList) {
    mbGridEl.innerHTML = "";
    if (!mbList || mbList.length === 0) {
      mbGridEl.innerHTML = '<div class="mb_empty">该标签下暂无图文数据</div>';
      return;
    }

    for (var i = 0; i < mbList.length; i++) {
      var item = mbList[i];
      var card = document.createElement("article");
      card.className = "mb_article";

      card.innerHTML =
        '<div class="mb_article_img">' +
          '<img loading="lazy" src="' + mbEscape(item.mb_image_url) + '" alt="' + mbEscape(item.mb_title) + '" onerror="this.style.opacity=0">' +
          '<span class="mb_article_tag">' + mbEscape(item.mb_tag) + '</span>' +
        '</div>' +
        '<div class="mb_article_body">' +
          '<h3 class="mb_article_title">' + mbEscape(item.mb_title) + '</h3>' +
          '<p class="mb_article_summary">' + mbEscape(item.mb_summary) + '</p>' +
          '<div class="mb_article_meta">' +
            '<span class="mb_article_id">id: ' + item.mb_id + '</span>' +
            '<span>' + mbEscape(item.mb_author || "-") + ' · ' + mbFormatTime(item.mb_publish_time) + '</span>' +
            '<span class="mb_article_views">👁 ' + item.mb_view_count + '</span>' +
          '</div>' +
        '</div>';

      mbGridEl.appendChild(card);
    }
  }

  // 拉取接口
  function mbFetch(mbTag) {
    var mbUrl = MB_API_URL;
    if (mbTag) mbUrl += "&mb_tag=" + encodeURIComponent(mbTag);

    console.log("请求接口：", mbUrl);

    fetch(mbUrl)
      .then(function (mbRes) { return mbRes.json(); })
      .then(function (mbJson) {
        console.log("图文接口返回：", mbJson);
        mbApiJsonEl.textContent = JSON.stringify(mbJson, null, 2);

        if (mbJson.code !== 0) {
          mbApiCountEl.textContent = "接口错误：" + mbJson.msg;
          mbGridEl.innerHTML = '<div class="mb_error">接口返回失败：' + mbEscape(mbJson.msg) + '</div>';
          return;
        }

        mbApiCountEl.textContent = mbJson.data.list.length + " 条 / 总计 " + mbJson.data.total + " 条";
        mbRenderGrid(mbJson.data.list);

        // 填充标签筛选项（首次）
        mbFillTags(mbJson.data.list);
      })
      .catch(function (mbErr) {
        console.error("图文接口请求异常：", mbErr);
        mbApiJsonEl.textContent = "请求异常：" + mbErr;
        mbGridEl.innerHTML =
          '<div class="mb_error">请求异常：无法连接后端服务。请先运行 mb_start_server.bat，再通过 http://localhost:8911/article.html 访问。</div>';
      });
  }

  // 从返回数据里抽取全部标签
  var mbTagsLoaded = false;
  function mbFillTags(mbList) {
    if (mbTagsLoaded) return;
    var mbSet = {};
    for (var i = 0; i < mbList.length; i++) mbSet[mbList[i].mb_tag] = true;

    var mbKeys = Object.keys(mbSet);
    if (mbKeys.length === 0) return;

    for (var j = 0; j < mbKeys.length; j++) {
      var mbOpt = document.createElement("option");
      mbOpt.value = mbKeys[j];
      mbOpt.textContent = mbKeys[j];
      mbTagSelect.appendChild(mbOpt);
    }
    mbTagsLoaded = true;
  }

  mbCopyBtn.addEventListener("click", function () {
    var mbText = location.origin + MB_API_URL;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mbText).then(function () {
        mbCopyBtn.textContent = "已复制";
        setTimeout(function () { mbCopyBtn.textContent = "复制"; }, 1500);
      });
    } else {
      prompt("请手动复制接口地址：", mbText);
    }
  });

  mbTagSelect.addEventListener("change", function () {
    mbFetch(mbTagSelect.value);
  });

  mbFetch("");
})();
