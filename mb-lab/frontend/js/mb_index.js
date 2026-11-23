/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：学生成绩管理系统 - 首页 canvas 背景动画（粒子连线）
*/

(function () {
  "use strict";

  var mbCanvas = document.getElementById("mb_canvas");
  if (!mbCanvas) {
    return;
  }

  var mbCtx = mbCanvas.getContext("2d");
  var mbDpr = window.devicePixelRatio || 1;
  var mbWidth = 0;
  var mbHeight = 0;
  var mbPoints = [];
  var mbLinkDistance = 140;
  var mbAnimateId = null;

  // 初始化画布尺寸，返回粒子数量
  function mbResize() {
    mbWidth = window.innerWidth;
    mbHeight = window.innerHeight;
    mbCanvas.width = mbWidth * mbDpr;
    mbCanvas.height = mbHeight * mbDpr;
    mbCtx.setTransform(mbDpr, 0, 0, mbDpr, 0, 0);

    var mbCount = Math.min(120, Math.max(40, Math.floor((mbWidth * mbHeight) / 16000)));
    mbPoints = [];

    for (var i = 0; i < mbCount; i++) {
      mbPoints.push({
        x: Math.random() * mbWidth,
        y: Math.random() * mbHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.6 + 0.8
      });
    }
  }

  // 绘制一帧：粒子 + 就近连线
  function mbDraw() {
    mbCtx.clearRect(0, 0, mbWidth, mbHeight);

    for (var i = 0; i < mbPoints.length; i++) {
      var mbPoint = mbPoints[i];

      mbPoint.x += mbPoint.vx;
      mbPoint.y += mbPoint.vy;

      if (mbPoint.x < 0 || mbPoint.x > mbWidth) {
        mbPoint.vx = -mbPoint.vx;
      }
      if (mbPoint.y < 0 || mbPoint.y > mbHeight) {
        mbPoint.vy = -mbPoint.vy;
      }

      mbCtx.beginPath();
      mbCtx.arc(mbPoint.x, mbPoint.y, mbPoint.r, 0, Math.PI * 2);
      mbCtx.fillStyle = "rgba(120, 210, 255, 0.85)";
      mbCtx.fill();

      for (var j = i + 1; j < mbPoints.length; j++) {
        var mbOther = mbPoints[j];
        var mbDx = mbPoint.x - mbOther.x;
        var mbDy = mbPoint.y - mbOther.y;
        var mbGap = Math.sqrt(mbDx * mbDx + mbDy * mbDy);

        if (mbGap < mbLinkDistance) {
          mbCtx.beginPath();
          mbCtx.moveTo(mbPoint.x, mbPoint.y);
          mbCtx.lineTo(mbOther.x, mbOther.y);
          mbCtx.strokeStyle = "rgba(90, 170, 255, " + (0.22 * (1 - mbGap / mbLinkDistance)).toFixed(3) + ")";
          mbCtx.lineWidth = 1;
          mbCtx.stroke();
        }
      }
    }

    mbAnimateId = window.requestAnimationFrame(mbDraw);
  }

  function mbStart() {
    if (mbAnimateId !== null) {
      window.cancelAnimationFrame(mbAnimateId);
    }
    mbResize();
    mbDraw();
  }

  var mbResizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(mbResizeTimer);
    mbResizeTimer = window.setTimeout(mbStart, 180);
  });

  mbStart();
  console.log("学生成绩管理系统首页已加载，粒子数量：", mbPoints.length);
})();
