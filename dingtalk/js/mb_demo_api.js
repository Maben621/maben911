// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
// GitHub Pages 静态演示适配层：拦截 /api 请求，用浏览器内置数据模拟后端（增删改查保存在 localStorage）

(function () {
  const mb_storage_key = 'mb_dingtalk_demo_db_v3';
  const mb_reset_version = 3;
  const mb_avatar_colors = ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'];

  function mb_clone(mb_value) {
    return JSON.parse(JSON.stringify(mb_value));
  }

  function mb_seed_db() {
    const mb_seed = mb_clone(window.MB_DEMO_DATA || {});
    const mb_users = (mb_seed.mb_users || []).map((mb_item) => ({
      ...mb_item,
      mb_password: '123456',
      mb_role: mb_item.mb_phone === '13800138000' || Number(mb_item.mb_id) === 1 ? 'admin' : 'guest'
    }));
    return {
      mb_reset_version,
      mb_users,
      mb_conversations: (mb_seed.mb_conversations || []).map((mb_item) => ({ ...mb_item, mb_user_id: 1 })),
      mb_messages: mb_seed.mb_messages || [],
      mb_contacts: mb_seed.mb_contacts || [],
      mb_apps: mb_seed.mb_apps || []
    };
  }

  let mb_db = mb_seed_db();
  try {
    const mb_saved_raw = localStorage.getItem(mb_storage_key);
    if (mb_saved_raw) {
      const mb_saved = JSON.parse(mb_saved_raw);
      if (mb_saved && mb_saved.mb_reset_version === mb_reset_version && Array.isArray(mb_saved.mb_users)) {
        mb_db = mb_saved;
      }
    }
  } catch (mb_error) {
    console.warn('[mb_demo] 本地演示数据读取失败，使用内置数据', mb_error);
  }

  function mb_save_db() {
    try {
      localStorage.setItem(mb_storage_key, JSON.stringify(mb_db));
    } catch (mb_error) {
      console.warn('[mb_demo] 本地演示数据保存失败', mb_error);
    }
  }

  function mb_next_id(mb_rows) {
    return mb_rows.reduce((mb_max, mb_item) => Math.max(mb_max, Number(mb_item.mb_id) || 0), 0) + 1;
  }

  function mb_ok(mb_data, mb_msg) {
    return { status: 200, body: { code: 0, msg: mb_msg || 'ok', data: mb_data === undefined ? null : mb_data } };
  }

  function mb_fail(mb_code, mb_msg, mb_status) {
    return { status: mb_status || 200, body: { code: mb_code, msg: mb_msg, data: null } };
  }

  function mb_public_user(mb_user) {
    if (!mb_user) return null;
    return {
      mb_id: mb_user.mb_id,
      mb_name: mb_user.mb_name,
      mb_phone: mb_user.mb_phone,
      mb_avatar: mb_user.mb_avatar,
      mb_company: mb_user.mb_company,
      mb_signature: mb_user.mb_signature,
      mb_role: mb_user.mb_role || 'guest',
      mb_created_at: mb_user.mb_created_at
    };
  }

  function mb_sign_token(mb_user) {
    return `mbdemo-${mb_user.mb_id}-${Date.now()}`;
  }

  function mb_auth_user(mb_headers) {
    const mb_header = (mb_headers && (mb_headers.Authorization || mb_headers.authorization)) || '';
    const mb_token = String(mb_header).startsWith('Bearer ') ? String(mb_header).slice(7) : String(mb_header);
    const mb_match = /^mbdemo-(\d+)-/.exec(mb_token);
    if (!mb_match) return null;
    const mb_id = Number(mb_match[1]);
    return mb_db.mb_users.find((mb_item) => Number(mb_item.mb_id) === mb_id) || null;
  }

  function mb_read_page(mb_query, mb_default_size) {
    const mb_page = Math.max(Number(mb_query.get('page')) || 1, 1);
    const mb_size = Math.min(Math.max(Number(mb_query.get('size')) || mb_default_size || 10, 1), 50);
    return { mb_page, mb_size };
  }

  function mb_paginate(mb_rows, mb_page, mb_size) {
    const mb_offset = (mb_page - 1) * mb_size;
    return { mb_page, mb_size, mb_total: mb_rows.length, mb_list: mb_rows.slice(mb_offset, mb_offset + mb_size) };
  }

  function mb_moment(mb_value) {
    const mb_time = new Date(mb_value).getTime();
    return Number.isNaN(mb_time) ? 0 : mb_time;
  }

  function mb_to_iso(mb_value) {
    if (!mb_value) return new Date().toISOString();
    const mb_time = new Date(String(mb_value).replace(' ', 'T')).getTime();
    return Number.isNaN(mb_time) ? new Date().toISOString() : new Date(mb_time).toISOString();
  }

  function mb_include(mb_value, mb_kw) {
    return String(mb_value == null ? '' : mb_value).toLowerCase().includes(mb_kw);
  }

  // ==================== 前台接口 ====================
  function mb_list_conversations(mb_query, mb_user_id) {
    const { mb_page, mb_size } = mb_read_page(mb_query, 10);
    if (!mb_user_id) return mb_ok({ mb_page, mb_size, mb_total: 0, mb_list: [] });
    const mb_type = String(mb_query.get('type') || '');
    let mb_rows = mb_db.mb_conversations.filter((mb_item) => Number(mb_item.mb_user_id) === Number(mb_user_id));
    if (mb_type && mb_type !== '全部') {
      mb_rows = mb_rows.filter((mb_item) => mb_item.mb_type === mb_type);
    }
    mb_rows.sort((mb_a, mb_b) => mb_moment(mb_b.mb_last_time) - mb_moment(mb_a.mb_last_time));
    return mb_ok(mb_paginate(mb_rows, mb_page, mb_size));
  }

  function mb_search_conversations(mb_query, mb_user_id) {
    const mb_kw = String(mb_query.get('kw') || '').trim();
    if (!mb_kw) return mb_fail(400, '请输入搜索关键词');
    const { mb_page, mb_size } = mb_read_page(mb_query, 10);
    if (!mb_user_id) return mb_ok({ mb_kw, mb_page, mb_size, mb_total: 0, mb_list: [] });
    const mb_lower = mb_kw.toLowerCase();
    let mb_rows = mb_db.mb_conversations.filter((mb_item) =>
      Number(mb_item.mb_user_id) === Number(mb_user_id) &&
      (mb_include(mb_item.mb_title, mb_lower) || mb_include(mb_item.mb_last_msg, mb_lower)));
    mb_rows.sort((mb_a, mb_b) => mb_moment(mb_b.mb_last_time) - mb_moment(mb_a.mb_last_time));
    const mb_data = mb_paginate(mb_rows, mb_page, mb_size);
    return mb_ok({ mb_kw, ...mb_data });
  }

  function mb_contact_list_response(mb_rows, mb_query) {
    const { mb_page, mb_size } = mb_read_page(mb_query, 10);
    return mb_paginate([...mb_rows].sort((mb_a, mb_b) => Number(mb_a.mb_id) - Number(mb_b.mb_id)), mb_page, mb_size);
  }

  function mb_list_contacts(mb_query) {
    const mb_dept = String(mb_query.get('dept') || '');
    let mb_rows = mb_db.mb_contacts;
    if (mb_dept && mb_dept !== '全部') {
      mb_rows = mb_rows.filter((mb_item) => mb_item.mb_dept === mb_dept);
    }
    return mb_ok(mb_contact_list_response(mb_rows, mb_query));
  }

  function mb_search_contacts(mb_query) {
    const mb_kw = String(mb_query.get('kw') || '').trim();
    if (!mb_kw) return mb_fail(400, '请输入搜索关键词');
    const { mb_page, mb_size } = mb_read_page(mb_query, 10);
    const mb_lower = mb_kw.toLowerCase();
    const mb_rows = mb_db.mb_contacts.filter((mb_item) =>
      mb_include(mb_item.mb_name, mb_lower) || mb_include(mb_item.mb_position, mb_lower) ||
      mb_include(mb_item.mb_dept, mb_lower) || mb_include(mb_item.mb_phone, mb_lower));
    return mb_ok({ mb_kw, ...mb_contact_list_response(mb_rows, mb_query) });
  }

  function mb_list_apps(mb_query) {
    const mb_category = String(mb_query.get('category') || '');
    let mb_rows = [...mb_db.mb_apps];
    if (mb_category && mb_category !== '全部') {
      mb_rows = mb_rows.filter((mb_item) => mb_item.mb_category === mb_category);
    }
    mb_rows.sort((mb_a, mb_b) => {
      const mb_sort = (Number(mb_a.mb_sort) || 0) - (Number(mb_b.mb_sort) || 0);
      return mb_sort !== 0 ? mb_sort : Number(mb_a.mb_id) - Number(mb_b.mb_id);
    });
    return mb_ok(mb_rows);
  }

  // ==================== 用户接口 ====================
  const mb_phone_reg = /^1[3-9]\d{9}$/;

  function mb_login(mb_body) {
    const mb_phone = String(mb_body.mb_phone || '').trim();
    const mb_password = String(mb_body.mb_password || '');
    if (!mb_phone_reg.test(mb_phone)) return mb_fail(400, '请输入正确的手机号');
    if (!mb_password) return mb_fail(400, '请输入密码');
    const mb_user = mb_db.mb_users.find((mb_item) => mb_item.mb_phone === mb_phone);
    if (!mb_user || mb_user.mb_password !== mb_password) return mb_fail(401, '手机号或密码错误');
    return mb_ok({ mb_token: mb_sign_token(mb_user), mb_user: mb_public_user(mb_user) }, '登录成功');
  }

  function mb_register(mb_body) {
    const mb_name = String(mb_body.mb_name || '').trim();
    const mb_phone = String(mb_body.mb_phone || '').trim();
    const mb_password = String(mb_body.mb_password || '');
    if (mb_name.length < 2 || mb_name.length > 10) return mb_fail(400, '姓名长度需为 2-10 个字符');
    if (!mb_phone_reg.test(mb_phone)) return mb_fail(400, '请输入正确的手机号');
    if (mb_password.length < 6 || mb_password.length > 20) return mb_fail(400, '密码长度需为 6-20 位');
    if (mb_db.mb_users.some((mb_item) => mb_item.mb_phone === mb_phone)) return mb_fail(409, '该手机号已注册');
    const mb_user = {
      mb_id: mb_next_id(mb_db.mb_users),
      mb_name,
      mb_phone,
      mb_password,
      mb_avatar: mb_avatar_colors[Math.floor(Math.random() * mb_avatar_colors.length)],
      mb_company: '',
      mb_signature: '',
      mb_role: 'guest',
      mb_created_at: new Date().toISOString()
    };
    mb_db.mb_users.push(mb_user);
    mb_save_db();
    return mb_ok({ mb_token: mb_sign_token(mb_user), mb_user: mb_public_user(mb_user) }, '注册成功');
  }

  // ==================== AI 接口 ====================
  function mb_local_reply(mb_text) {
    const mb_ki = String(mb_text || '');
    if (/你好|您好|hi|hello/i.test(mb_ki)) {
      return '你好，我是钉钉智能办公助手。可以问我：如何发起审批、如何创建待办、考勤规则怎么设置、如何预约视频会议。';
    }
    if (/审批/.test(mb_ki)) {
      return '发起审批：进入【工作台】→【审批】→ 选择审批模板 → 填写表单 → 选择审批人 → 提交。\n' +
        '你也可以在消息里直接发送“我要请假”，我会帮你生成请假审批单。';
    }
    if (/待办|任务/.test(mb_ki)) {
      return '创建待办：【工作台】→【待办】→ 右下角“+”→ 填写标题、截止时间、参与人 → 保存。\n' +
        '待办支持子任务拆解和完成进度统计，完成后会自动同步给参与人。';
    }
    if (/考勤|打卡/.test(mb_ki)) {
      return '考勤打卡：【工作台】→【考勤打卡】→ 点击“打卡”。\n' +
        '若需要设置考勤组，管理员可进入【管理后台】→【考勤】→ 新建考勤组，配置打卡范围与班次。';
    }
    if (/会议|视频/.test(mb_ki)) {
      return '预约视频会议：【工作台】→【视频会议】→ 预约会议 → 选择时间与参会人 → 发送邀请。\n' +
        '会议开始前 5 分钟会自动提醒，支持屏幕共享与会议录制。';
    }
    if (/文档|云盘|文件/.test(mb_ki)) {
      return '文档协同：在【工作台】→【文档】新建文档，右上角“分享”可直接添加协作者。\n' +
        '文件统一存放在【钉钉云盘】，群聊里上传的文件会自动同步到对应群文件夹。';
    }
    if (/请假/.test(mb_ki)) {
      return '请假流程：【工作台】→【审批】→【请假】→ 选择请假类型与时间 → 填写事由 → 提交给班主任/主管审批。\n' +
        '审批通过后会同步到考勤记录，无需重复报备。';
    }
    if (/摘要|总结/.test(mb_ki)) {
      return '在会话详情页点击右上角“AI 摘要”，我可以把群聊内容提炼为要点、结论和待办事项。';
    }
    return '我已经收到你的问题：“' + mb_ki.slice(0, 60) + '”。\n' +
      '当前为本地演示模式（静态演示页未接入大模型）。你可以尝试询问：如何发起审批、如何创建待办、考勤打卡规则、视频会议预约、云盘文件共享。';
  }

  function mb_ai_summary(mb_body, mb_user_id) {
    if (!mb_user_id) return mb_fail(401, '请先登录', 401);
    const mb_conv_id = Number(mb_body.mb_conv_id);
    if (!mb_conv_id) return mb_fail(400, '缺少会话 id');
    const mb_conversation = mb_db.mb_conversations.find((mb_item) =>
      Number(mb_item.mb_id) === mb_conv_id && Number(mb_item.mb_user_id) === Number(mb_user_id));
    if (!mb_conversation) return mb_fail(404, '会话不存在');
    const mb_messages = mb_db.mb_messages
      .filter((mb_item) => Number(mb_item.mb_conv_id) === mb_conv_id)
      .sort((mb_a, mb_b) => mb_moment(mb_a.mb_time) - mb_moment(mb_b.mb_time));
    if (!mb_messages.length) {
      return mb_ok({ mb_summary: '当前会话还没有聊天记录，暂时无法生成摘要。', mb_source: 'local' });
    }
    const mb_senders = [...new Set(mb_messages.map((mb_item) => mb_item.mb_sender))];
    const mb_latest = mb_messages[mb_messages.length - 1];
    return mb_ok({
      mb_summary: `“${mb_conversation.mb_title}”共有 ${mb_messages.length} 条消息，` +
        `${mb_senders.slice(0, 5).join('、')} 等 ${mb_senders.length} 人参与讨论。` +
        `最近一条来自 ${mb_latest.mb_sender}：${mb_latest.mb_content}`,
      mb_source: 'local'
    });
  }

  // ==================== 后台接口 ====================
  function mb_admin_rows_by_key(mb_rows, mb_keys, mb_kw) {
    if (!mb_kw) return mb_rows;
    const mb_lower = mb_kw.toLowerCase();
    return mb_rows.filter((mb_item) => mb_keys.some((mb_key) => mb_include(mb_item[mb_key], mb_lower)));
  }

  function mb_create_contact_conversation(mb_contact, mb_user_id) {
    const mb_conv = {
      mb_id: mb_next_id(mb_db.mb_conversations),
      mb_user_id: Number(mb_user_id) || 1,
      mb_title: mb_contact.mb_name,
      mb_type: '单聊',
      mb_avatar: mb_avatar_colors[Number(mb_contact.mb_id) % mb_avatar_colors.length],
      mb_last_msg: '',
      mb_last_time: new Date().toISOString(),
      mb_unread: 0,
      mb_member_count: 2,
      mb_tag: '',
      mb_contact_id: mb_contact.mb_id,
      mb_created_at: new Date().toISOString()
    };
    mb_db.mb_conversations.push(mb_conv);
    return mb_conv;
  }

  function mb_delete_conversation_by_id(mb_id) {
    mb_db.mb_conversations = mb_db.mb_conversations.filter((mb_item) => Number(mb_item.mb_id) !== mb_id);
    mb_db.mb_messages = mb_db.mb_messages.filter((mb_item) => Number(mb_item.mb_conv_id) !== mb_id);
  }

  function mb_stat_overview() {
    const mb_group = (mb_rows, mb_key, mb_filter) => {
      const mb_map = {};
      mb_rows.forEach((mb_item) => {
        if (mb_filter && !mb_filter(mb_item)) return;
        const mb_name = mb_item[mb_key];
        mb_map[mb_name] = (mb_map[mb_name] || 0) + 1;
      });
      return Object.keys(mb_map)
        .map((mb_name) => ({ mb_name, mb_count: mb_map[mb_name] }))
        .sort((mb_a, mb_b) => mb_b.mb_count - mb_a.mb_count);
    };
    const mb_trend = [];
    const mb_today = new Date();
    mb_today.setHours(0, 0, 0, 0);
    const mb_start = mb_today.getTime() - 6 * 24 * 60 * 60 * 1000;
    const mb_day_map = {};
    mb_db.mb_messages.forEach((mb_item) => {
      const mb_time = mb_moment(mb_item.mb_time);
      if (mb_time < mb_start) return;
      const mb_date = new Date(mb_time);
      const mb_key = `${String(mb_date.getMonth() + 1).padStart(2, '0')}-${String(mb_date.getDate()).padStart(2, '0')}`;
      mb_day_map[mb_key] = (mb_day_map[mb_key] || 0) + 1;
    });
    for (let mb_index = 6; mb_index >= 0; mb_index -= 1) {
      const mb_date = new Date(mb_today.getTime() - mb_index * 24 * 60 * 60 * 1000);
      const mb_day = `${String(mb_date.getMonth() + 1).padStart(2, '0')}-${String(mb_date.getDate()).padStart(2, '0')}`;
      mb_trend.push({ mb_day: mb_day, mb_count: mb_day_map[mb_day] || 0 });
    }
    return mb_ok({
      mb_totals: {
        mb_user_count: mb_db.mb_users.length,
        mb_conversation_count: mb_db.mb_conversations.length,
        mb_message_count: mb_db.mb_messages.length,
        mb_contact_count: mb_db.mb_contacts.length,
        mb_app_count: mb_db.mb_apps.length
      },
      mb_conversation_by_type: mb_group(mb_db.mb_conversations, 'mb_type'),
      mb_contact_by_dept: mb_group(mb_db.mb_contacts, 'mb_dept', (mb_item) => mb_item.mb_dept !== ''),
      mb_app_by_category: mb_group(mb_db.mb_apps, 'mb_category'),
      mb_message_trend: mb_trend
    });
  }

  function mb_admin_route(mb_method, mb_path, mb_query, mb_body, mb_user) {
    if (!mb_user) return mb_fail(401, '未登录或登录已过期', 401);
    if (mb_user.mb_role !== 'admin') return mb_fail(403, '无管理员权限，游客账号不能访问后台', 403);

    // 仪表盘统计
    if (mb_path === '/api/admin/stat/overview' && mb_method === 'GET') {
      return mb_stat_overview();
    }

    // 会话管理
    if (mb_path === '/api/admin/conversation') {
      if (mb_method === 'GET') {
        const { mb_page, mb_size } = mb_read_page(mb_query, 8);
        const mb_owned = mb_db.mb_conversations.filter((mb_item) => Number(mb_item.mb_user_id) === Number(mb_user.mb_id));
        let mb_rows = mb_admin_rows_by_key([...mb_owned], ['mb_title', 'mb_last_msg'], String(mb_query.get('kw') || '').trim());
        mb_rows.sort((mb_a, mb_b) => mb_moment(mb_b.mb_last_time) - mb_moment(mb_a.mb_last_time));
        return mb_ok(mb_paginate(mb_rows, mb_page, mb_size));
      }
      if (mb_method === 'POST') {
        const mb_title = String(mb_body.mb_title || '').trim();
        if (!mb_title) return mb_fail(400, '会话名称不能为空');
        const mb_row = {
          mb_id: mb_next_id(mb_db.mb_conversations),
          mb_user_id: mb_user.mb_id,
          mb_title,
          mb_type: mb_body.mb_type || '单聊',
          mb_avatar: mb_body.mb_avatar || 'blue',
          mb_last_msg: mb_body.mb_last_msg || '',
          mb_last_time: mb_to_iso(mb_body.mb_last_time),
          mb_unread: Number(mb_body.mb_unread) || 0,
          mb_member_count: Number(mb_body.mb_member_count) || 2,
          mb_tag: mb_body.mb_tag || '',
          mb_contact_id: null,
          mb_created_at: new Date().toISOString()
        };
        mb_db.mb_conversations.push(mb_row);
        mb_save_db();
        return mb_ok(mb_row, '新增成功');
      }
    }

    const mb_conv_match = /^\/api\/admin\/conversation\/(\d+)$/.exec(mb_path);
    if (mb_conv_match) {
      const mb_id = Number(mb_conv_match[1]);
      const mb_exist = mb_db.mb_conversations.find((mb_item) =>
        Number(mb_item.mb_id) === mb_id && Number(mb_item.mb_user_id) === Number(mb_user.mb_id));
      if (!mb_exist) return mb_fail(404, '会话不存在');
      if (mb_method === 'PUT') {
        mb_exist.mb_title = String(mb_body.mb_title || mb_exist.mb_title).trim();
        mb_exist.mb_type = mb_body.mb_type || mb_exist.mb_type;
        mb_exist.mb_avatar = mb_body.mb_avatar || mb_exist.mb_avatar;
        mb_exist.mb_last_msg = mb_body.mb_last_msg != null ? mb_body.mb_last_msg : mb_exist.mb_last_msg;
        mb_exist.mb_last_time = mb_body.mb_last_time ? mb_to_iso(mb_body.mb_last_time) : mb_exist.mb_last_time;
        mb_exist.mb_unread = Number(mb_body.mb_unread) || 0;
        mb_exist.mb_member_count = Number(mb_body.mb_member_count) || 2;
        mb_exist.mb_tag = mb_body.mb_tag || '';
        mb_save_db();
        return mb_ok(mb_exist, '修改成功');
      }
      if (mb_method === 'DELETE') {
        mb_delete_conversation_by_id(mb_id);
        mb_save_db();
        return mb_ok(null, '删除成功');
      }
    }

    // 联系人管理
    if (mb_path === '/api/admin/contact') {
      if (mb_method === 'GET') {
        const { mb_page, mb_size } = mb_read_page(mb_query, 8);
        const mb_rows = mb_admin_rows_by_key(
          [...mb_db.mb_contacts].sort((mb_a, mb_b) => Number(mb_a.mb_id) - Number(mb_b.mb_id)),
          ['mb_name', 'mb_position', 'mb_dept', 'mb_phone'],
          String(mb_query.get('kw') || '').trim()
        );
        return mb_ok(mb_paginate(mb_rows, mb_page, mb_size));
      }
      if (mb_method === 'POST') {
        const mb_name = String(mb_body.mb_name || '').trim();
        if (!mb_name) return mb_fail(400, '联系人姓名不能为空');
        const mb_row = {
          mb_id: mb_next_id(mb_db.mb_contacts),
          mb_name,
          mb_position: mb_body.mb_position || '',
          mb_dept: mb_body.mb_dept || '',
          mb_phone: mb_body.mb_phone || '',
          mb_status: mb_body.mb_status || '离线',
          mb_created_at: new Date().toISOString()
        };
        mb_db.mb_contacts.push(mb_row);
        const mb_conv = mb_create_contact_conversation(mb_row, mb_user.mb_id);
        mb_save_db();
        return mb_ok({ ...mb_row, mb_conv_id: mb_conv.mb_id }, '新增成功');
      }
    }

    const mb_contact_match = /^\/api\/admin\/contact\/(\d+)$/.exec(mb_path);
    if (mb_contact_match) {
      const mb_id = Number(mb_contact_match[1]);
      const mb_exist = mb_db.mb_contacts.find((mb_item) => Number(mb_item.mb_id) === mb_id);
      if (!mb_exist) return mb_fail(404, '联系人不存在');
      if (mb_method === 'PUT') {
        mb_exist.mb_name = String(mb_body.mb_name || mb_exist.mb_name).trim();
        mb_exist.mb_position = mb_body.mb_position != null ? mb_body.mb_position : mb_exist.mb_position;
        mb_exist.mb_dept = mb_body.mb_dept != null ? mb_body.mb_dept : mb_exist.mb_dept;
        mb_exist.mb_phone = mb_body.mb_phone != null ? mb_body.mb_phone : mb_exist.mb_phone;
        mb_exist.mb_status = mb_body.mb_status || mb_exist.mb_status;
        mb_db.mb_conversations.forEach((mb_conv) => {
          if (Number(mb_conv.mb_contact_id) === mb_id) mb_conv.mb_title = mb_exist.mb_name;
        });
        mb_save_db();
        return mb_ok(mb_exist, '修改成功');
      }
      if (mb_method === 'DELETE') {
        mb_db.mb_contacts = mb_db.mb_contacts.filter((mb_item) => Number(mb_item.mb_id) !== mb_id);
        const mb_linked_ids = mb_db.mb_conversations
          .filter((mb_item) => Number(mb_item.mb_contact_id) === mb_id)
          .map((mb_item) => Number(mb_item.mb_id));
        mb_linked_ids.forEach((mb_conv_id) => mb_delete_conversation_by_id(mb_conv_id));
        mb_save_db();
        return mb_ok(null, '删除成功');
      }
    }

    // 应用管理
    if (mb_path === '/api/admin/app') {
      if (mb_method === 'GET') {
        const { mb_page, mb_size } = mb_read_page(mb_query, 8);
        const mb_rows = mb_admin_rows_by_key(
          [...mb_db.mb_apps].sort((mb_a, mb_b) => {
            const mb_sort = (Number(mb_a.mb_sort) || 0) - (Number(mb_b.mb_sort) || 0);
            return mb_sort !== 0 ? mb_sort : Number(mb_a.mb_id) - Number(mb_b.mb_id);
          }),
          ['mb_name', 'mb_desc', 'mb_category'],
          String(mb_query.get('kw') || '').trim()
        );
        return mb_ok(mb_paginate(mb_rows, mb_page, mb_size));
      }
      if (mb_method === 'POST') {
        const mb_name = String(mb_body.mb_name || '').trim();
        if (!mb_name) return mb_fail(400, '应用名称不能为空');
        const mb_row = {
          mb_id: mb_next_id(mb_db.mb_apps),
          mb_name,
          mb_desc: mb_body.mb_desc || '',
          mb_icon: mb_body.mb_icon || 'app',
          mb_color: mb_body.mb_color || '#1677ff',
          mb_category: mb_body.mb_category || '协同',
          mb_sort: Number(mb_body.mb_sort) || 0,
          mb_created_at: new Date().toISOString()
        };
        mb_db.mb_apps.push(mb_row);
        mb_save_db();
        return mb_ok(mb_row, '新增成功');
      }
    }

    const mb_app_match = /^\/api\/admin\/app\/(\d+)$/.exec(mb_path);
    if (mb_app_match) {
      const mb_id = Number(mb_app_match[1]);
      const mb_exist = mb_db.mb_apps.find((mb_item) => Number(mb_item.mb_id) === mb_id);
      if (!mb_exist) return mb_fail(404, '应用不存在');
      if (mb_method === 'PUT') {
        mb_exist.mb_name = String(mb_body.mb_name || mb_exist.mb_name).trim();
        mb_exist.mb_desc = mb_body.mb_desc != null ? mb_body.mb_desc : mb_exist.mb_desc;
        mb_exist.mb_icon = mb_body.mb_icon || mb_exist.mb_icon;
        mb_exist.mb_color = mb_body.mb_color || mb_exist.mb_color;
        mb_exist.mb_category = mb_body.mb_category || mb_exist.mb_category;
        mb_exist.mb_sort = Number(mb_body.mb_sort) || 0;
        mb_save_db();
        return mb_ok(mb_exist, '修改成功');
      }
      if (mb_method === 'DELETE') {
        mb_db.mb_apps = mb_db.mb_apps.filter((mb_item) => Number(mb_item.mb_id) !== mb_id);
        mb_save_db();
        return mb_ok(null, '删除成功');
      }
    }

    return mb_fail(404, '接口不存在', 404);
  }

  // ==================== 路由分发 ====================
  function mb_route(mb_method, mb_path, mb_query, mb_body, mb_headers) {
    try {
      if (mb_path === '/api/health') {
        return mb_ok({ mb_service: 'mb-dingtalk-demo', mb_time: new Date().toISOString() });
      }

      // 前台：会话（按当前登录账号隔离）
      if (mb_path === '/api/conversation/list' && mb_method === 'GET') {
        const mb_user = mb_auth_user(mb_headers);
        return mb_list_conversations(mb_query, mb_user ? mb_user.mb_id : null);
      }
      if (mb_path === '/api/conversation/search' && mb_method === 'GET') {
        const mb_user = mb_auth_user(mb_headers);
        return mb_search_conversations(mb_query, mb_user ? mb_user.mb_id : null);
      }
      if (mb_path === '/api/conversation/detail' && mb_method === 'GET') {
        const mb_user = mb_auth_user(mb_headers);
        if (!mb_user) return mb_fail(401, '请先登录', 401);
        const mb_id = Number(mb_query.get('id'));
        if (!mb_id) return mb_fail(400, '缺少会话 id');
        const mb_conversation = mb_db.mb_conversations.find((mb_item) =>
          Number(mb_item.mb_id) === mb_id && Number(mb_item.mb_user_id) === Number(mb_user.mb_id));
        if (!mb_conversation) return mb_fail(404, '会话不存在');
        const mb_messages = mb_db.mb_messages
          .filter((mb_item) => Number(mb_item.mb_conv_id) === mb_id)
          .sort((mb_a, mb_b) => mb_moment(mb_a.mb_time) - mb_moment(mb_b.mb_time));
        return mb_ok({ mb_conversation, mb_messages });
      }
      if (mb_path === '/api/conversation/message' && mb_method === 'POST') {
        const mb_user = mb_auth_user(mb_headers);
        if (!mb_user) return mb_fail(401, '未登录或登录已过期', 401);
        const mb_conv_id = Number(mb_body.mb_conv_id);
        const mb_content = String(mb_body.mb_content || '').trim();
        if (!mb_conv_id || !mb_content) return mb_fail(400, '会话 id 与消息内容不能为空');
        const mb_conversation = mb_db.mb_conversations.find((mb_item) =>
          Number(mb_item.mb_id) === mb_conv_id && Number(mb_item.mb_user_id) === Number(mb_user.mb_id));
        if (!mb_conversation) return mb_fail(404, '会话不存在');
        const mb_message = {
          mb_id: mb_next_id(mb_db.mb_messages),
          mb_conv_id,
          mb_sender: mb_user.mb_name,
          mb_content: mb_content.slice(0, 500),
          mb_msg_type: 'text',
          mb_time: new Date().toISOString()
        };
        mb_db.mb_messages.push(mb_message);
        mb_conversation.mb_last_msg = mb_message.mb_content;
        mb_conversation.mb_last_time = mb_message.mb_time;
        mb_save_db();
        return mb_ok(mb_message, '发送成功');
      }

      // 前台：联系人
      if (mb_path === '/api/contact/list' && mb_method === 'GET') return mb_list_contacts(mb_query);
      if (mb_path === '/api/contact/search' && mb_method === 'GET') return mb_search_contacts(mb_query);
      if (mb_path === '/api/contact/detail' && mb_method === 'GET') {
        const mb_id = Number(mb_query.get('id'));
        if (!mb_id) return mb_fail(400, '缺少联系人 id');
        const mb_contact = mb_db.mb_contacts.find((mb_item) => Number(mb_item.mb_id) === mb_id);
        if (!mb_contact) return mb_fail(404, '联系人不存在');
        return mb_ok(mb_contact);
      }
      if (mb_path === '/api/contact/depts' && mb_method === 'GET') {
        return mb_ok([...new Set(mb_db.mb_contacts.map((mb_item) => mb_item.mb_dept).filter(Boolean))]);
      }

      // 前台：工作台应用
      if (mb_path === '/api/app/list' && mb_method === 'GET') return mb_list_apps(mb_query);

      // 用户
      if (mb_path === '/api/user/login' && mb_method === 'POST') return mb_login(mb_body);
      if (mb_path === '/api/user/register' && mb_method === 'POST') return mb_register(mb_body);
      if (mb_path === '/api/user/profile') {
        const mb_user = mb_auth_user(mb_headers);
        if (!mb_user) return mb_fail(401, '未登录或登录已过期', 401);
        if (mb_method === 'GET') return mb_ok(mb_public_user(mb_user));
        if (mb_method === 'PUT') {
          const mb_name = String(mb_body.mb_name || '').trim();
          if (mb_name.length < 2 || mb_name.length > 10) return mb_fail(400, '姓名长度需为 2-10 个字符');
          mb_user.mb_name = mb_name;
          mb_user.mb_company = String(mb_body.mb_company || '').trim();
          mb_user.mb_signature = String(mb_body.mb_signature || '').trim();
          mb_save_db();
          return mb_ok(mb_public_user(mb_user), '资料已更新');
        }
      }

      // AI
      if (mb_path === '/api/ai/chat' && mb_method === 'POST') {
        const mb_content = String(mb_body.mb_content || '').trim();
        if (!mb_content) return mb_fail(400, '消息内容不能为空');
        return mb_ok({ mb_reply: mb_local_reply(mb_content), mb_source: 'local' });
      }
      if (mb_path === '/api/ai/summary' && mb_method === 'POST') {
        const mb_user = mb_auth_user(mb_headers);
        return mb_ai_summary(mb_body, mb_user ? mb_user.mb_id : null);
      }

      // 后台
      if (mb_path.startsWith('/api/admin/')) {
        return mb_admin_route(mb_method, mb_path, mb_query, mb_body, mb_auth_user(mb_headers));
      }

      return mb_fail(404, '接口不存在', 404);
    } catch (mb_error) {
      console.error('[mb_demo] 模拟接口异常：', mb_error);
      return mb_fail(500, '服务器内部错误', 500);
    }
  }

  const mb_orig_fetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (mb_input, mb_init) {
    const mb_url = typeof mb_input === 'string' ? mb_input : (mb_input && mb_input.url) || '';
    const mb_api_index = mb_url.indexOf('/api/');
    if (mb_api_index === -1) {
      if (mb_orig_fetch) return mb_orig_fetch(mb_input, mb_init);
      return Promise.reject(new Error('fetch 不可用'));
    }
    const mb_options = mb_init || {};
    const mb_method = String(mb_options.method || 'GET').toUpperCase();
    const mb_parsed = new URL(mb_url.slice(mb_api_index), window.location.origin);
    const mb_headers = mb_options.headers || {};
    let mb_body = {};
    if (mb_options.body) {
      try {
        mb_body = typeof mb_options.body === 'string' ? JSON.parse(mb_options.body) : mb_options.body;
      } catch (mb_error) {
        mb_body = {};
      }
    }
    const mb_result = mb_route(mb_method, mb_parsed.pathname, mb_parsed.searchParams, mb_body, mb_headers);
    return Promise.resolve(new Response(JSON.stringify(mb_result.body), {
      status: mb_result.status || 200,
      headers: { 'Content-Type': 'application/json' }
    }));
  };

  // 控制台可执行 mb_demo_reset() 恢复内置演示数据
  window.mb_demo_reset = function () {
    localStorage.removeItem(mb_storage_key);
    window.location.reload();
  };
  console.log('[mb_demo] GitHub Pages 静态演示模式已启用（数据保存在浏览器本地）');
})();
