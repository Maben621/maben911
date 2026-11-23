/*
  姓名：马奔 | 学号：24001010911 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
  说明：数据库连接控制器（提供默认连接信息、测试 MySQL 连接）
*/

const mbMysql = require("mysql2/promise");

// 读取 .env 中的默认用户名 / 密码，避免把凭据写进前端代码
function mbGetDefault(mbReq, mbRes) {
  mbRes.json({
    code: 0,
    msg: "获取默认连接信息成功",
    data: {
      mb_user: process.env.DB_USER || "",
      mb_password: process.env.DB_PASSWORD || "",
      mb_host: process.env.DB_HOST || ""
    }
  });
}

// 使用用户填写的账号密码尝试连接 MySQL
async function mbPostConnect(mbReq, mbRes) {
  const mbUser = String(mbReq.body.mb_user || "").trim();
  const mbPassword = String(mbReq.body.mb_password || "");

  if (!mbUser) {
    mbRes.json({ code: 1001, msg: "用户名不能为空", data: null });
    return;
  }

  let mbConn = null;

  try {
    mbConn = await mbMysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: 3306,
      user: mbUser,
      password: mbPassword,
      connectTimeout: 5000
    });

    const [mbRows] = await mbConn.query(
      "SELECT VERSION() AS mb_version, USER() AS mb_account, DATABASE() AS mb_database"
    );

    mbRes.json({
      code: 0,
      msg: "数据库连接成功",
      data: {
        mb_host: process.env.DB_HOST || "localhost",
        mb_account: mbRows[0].mb_account,
        mb_version: mbRows[0].mb_version,
        mb_database: mbRows[0].mb_database
      }
    });
  } catch (mbErr) {
    console.error("数据库连接失败：", mbErr.code, mbErr.message);

    // 把常见错误码转成易读的提示
    const mbErrorMap = {
      ECONNREFUSED: "无法连接数据库服务器，请确认 MySQL 服务已启动",
      ER_ACCESS_DENIED_ERROR: "用户名或密码错误，请重新输入",
      ER_DBACCESS_DENIED_ERROR: "该账号没有访问数据库的权限",
      ENOTFOUND: "数据库主机地址不存在",
      ETIMEDOUT: "连接数据库超时，请检查 MySQL 服务与网络",
      ECONNRESET: "数据库连接被重置"
    };
    const mbHint = mbErrorMap[mbErr.code] || mbErr.message || "未知错误";

    mbRes.json({
      code: 1002,
      msg: "数据库连接失败：" + mbHint + "（" + (mbErr.code || "UNKNOWN") + "）",
      data: null
    });
  } finally {
    if (mbConn) {
      await mbConn.end();
    }
  }
}

module.exports = { mbGetDefault, mbPostConnect };
