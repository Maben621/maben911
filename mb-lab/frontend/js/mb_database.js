/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：数据库连接页面逻辑（读取默认账号、提交连接测试、控制台输出结果）
*/

(function () {
  "use strict";

  var mbForm = document.getElementById("mb_form");
  var mbUserInput = document.getElementById("mb_user");
  var mbPasswordInput = document.getElementById("mb_password");
  var mbSubmitBtn = document.getElementById("mb_submit");
  var mbResetBtn = document.getElementById("mb_reset");
  var mbResult = document.getElementById("mb_result");

  // 统一更新结果提示区
  function mbSetResult(mbType, mbTitle, mbDetail) {
    mbResult.className = "mb_result mb_result--" + mbType;
    mbResult.innerHTML = "";

    var mbTitleEl = document.createElement("span");
    mbTitleEl.className = "mb_result_title";
    mbTitleEl.textContent = mbTitle;

    var mbDetailEl = document.createElement("span");
    mbDetailEl.className = "mb_result_detail";
    mbDetailEl.textContent = mbDetail;

    mbResult.appendChild(mbTitleEl);
    mbResult.appendChild(mbDetailEl);
  }

  // 读取后端 .env 中的默认账号密码并填入表单
  function mbLoadDefault() {
    mbSetResult("loading", "正在读取默认连接信息", "请稍候…");

    fetch("/api/database/default")
      .then(function (mbRes) {
        return mbRes.json();
      })
      .then(function (mbJson) {
        console.log("默认连接信息：", mbJson);

        if (mbJson.code !== 0) {
          mbSetResult("error", "读取默认连接信息失败", mbJson.msg);
          return;
        }

        mbUserInput.value = mbJson.data.mb_user;
        mbPasswordInput.value = mbJson.data.mb_password;
        mbSetResult("loading", "等待连接", "默认账号已填入，点击「连接数据库」开始测试。");
      })
      .catch(function (mbErr) {
        console.error("读取默认连接信息异常：", mbErr);
        mbSetResult(
          "error",
          "请求异常：无法连接后端服务",
          "请先运行根目录的 mb_start_server.bat，再通过 http://localhost:8911/database.html 打开本页面（不要直接双击 html 文件）。详情：" + String(mbErr)
        );
      });
  }

  // 提交连接测试
  function mbConnect(mbEvent) {
    mbEvent.preventDefault();

    var mbUser = mbUserInput.value.trim();
    var mbPassword = mbPasswordInput.value;

    if (!mbUser) {
      mbSetResult("error", "用户名不能为空", "请先输入 MySQL 用户名。");
      return;
    }

    mbSubmitBtn.disabled = true;
    mbSetResult("loading", "正在连接数据库", "目标主机 localhost:3306，请稍候…");

    fetch("/api/database/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mb_user: mbUser, mb_password: mbPassword })
    })
      .then(function (mbRes) {
        return mbRes.json();
      })
      .then(function (mbJson) {
        if (mbJson.code === 0) {
          console.log("数据库连接成功：", mbJson.data);
          mbSetResult(
            "success",
            "数据库连接成功",
            "主机：" + mbJson.data.mb_host +
              "　账号：" + mbJson.data.mb_account +
              "　版本：" + mbJson.data.mb_version +
              "　当前库：" + (mbJson.data.mb_database || "未选择")
          );
        } else {
          console.error("数据库连接失败：", mbJson);
          mbSetResult("error", "数据库连接失败", mbJson.msg);
        }
      })
      .catch(function (mbErr) {
        console.error("请求数据库连接接口异常：", mbErr);
        mbSetResult(
          "error",
          "请求异常：无法连接后端服务",
          "请先运行根目录的 mb_start_server.bat，再通过 http://localhost:8911/database.html 打开本页面（不要直接双击 html 文件）。详情：" + String(mbErr)
        );
      })
      .finally(function () {
        mbSubmitBtn.disabled = false;
      });
  }

  mbForm.addEventListener("submit", mbConnect);
  mbResetBtn.addEventListener("click", mbLoadDefault);
  mbLoadDefault();
})();
