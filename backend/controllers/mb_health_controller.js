/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：健康检查控制器，返回统一 JSON 响应格式
*/

function mbGetHealth(mbReq, mbRes) {
  mbRes.json({
    code: 0,
    msg: "服务运行正常",
    data: {
      mb_service: "mb_grade_system",
      mb_time: new Date().toLocaleString("zh-CN")
    }
  });
}

module.exports = { mbGetHealth };
