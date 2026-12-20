// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 后台管理：登录拦截、仪表盘 canvas 图表、三个实体增删改查 + 搜索 + 分页

if (!mb_get_token()) {
  window.location.replace(`login.html?redirect=${encodeURIComponent('admin.html')}`);
} else if (!mb_is_admin()) {
  window.location.replace('index.html');
}

const mb_admin_config = {
  conversation: {
    mb_title: '会话管理',
    mb_api: '/api/admin/conversation',
    mb_fields: [
      { mb_key: 'mb_title', mb_label: '会话名称', mb_type: 'text', mb_required: true },
      { mb_key: 'mb_type', mb_label: '会话类型', mb_type: 'select', mb_options: ['群聊', '单聊', '外部群', '服务号'] },
      { mb_key: 'mb_avatar', mb_label: '头像配色', mb_type: 'select', mb_options: ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'] },
      { mb_key: 'mb_tag', mb_label: '会话标签', mb_type: 'text' },
      { mb_key: 'mb_last_msg', mb_label: '最后一条消息', mb_type: 'text', mb_full: true },
      { mb_key: 'mb_last_time', mb_label: '最后消息时间', mb_type: 'datetime' },
      { mb_key: 'mb_unread', mb_label: '未读数', mb_type: 'number' },
      { mb_key: 'mb_member_count', mb_label: '成员数', mb_type: 'number' }
    ]
  },
  contact: {
    mb_title: '联系人管理',
    mb_api: '/api/admin/contact',
    mb_fields: [
      { mb_key: 'mb_name', mb_label: '姓名', mb_type: 'text', mb_required: true },
      { mb_key: 'mb_position', mb_label: '职位', mb_type: 'text' },
      { mb_key: 'mb_dept', mb_label: '部门', mb_type: 'text' },
      { mb_key: 'mb_phone', mb_label: '手机号', mb_type: 'text' },
      { mb_key: 'mb_status', mb_label: '在线状态', mb_type: 'select', mb_options: ['在线', '忙碌', '离线'] }
    ]
  },
  app: {
    mb_title: '应用管理',
    mb_api: '/api/admin/app',
    mb_fields: [
      { mb_key: 'mb_name', mb_label: '应用名称', mb_type: 'text', mb_required: true },
      { mb_key: 'mb_desc', mb_label: '应用简介', mb_type: 'text' },
      {
        mb_key: 'mb_icon', mb_label: '图标', mb_type: 'select',
        mb_options: ['table', 'audio', 'approve', 'todo', 'doc', 'video', 'calendar', 'checkin', 'staff', 'notice', 'app', 'folder']
      },
      { mb_key: 'mb_color', mb_label: '图标颜色', mb_type: 'color' },
      { mb_key: 'mb_category', mb_label: '分类', mb_type: 'select', mb_options: ['AI办公', '协同', '管理', '人事'] },
      { mb_key: 'mb_sort', mb_label: '排序值', mb_type: 'number' }
    ]
  }
};

const mb_admin_state = {
  mb_section: 'dashboard',
  mb_size: 8,
  mb_page: { conversation: 1, contact: 1, app: 1 },
  mb_kw: { conversation: '', contact: '', app: '' },
  mb_total: { conversation: 0, contact: 0, app: 0 },
  mb_editing: null,
  mb_stats: null
};

function mb_admin_datetime(mb_value) {
  const mb_date = new Date(mb_value);
  if (Number.isNaN(mb_date.getTime())) return '-';
  const mb_pad = (mb_number) => String(mb_number).padStart(2, '0');
  return `${mb_date.getFullYear()}-${mb_pad(mb_date.getMonth() + 1)}-${mb_pad(mb_date.getDate())} ` +
    `${mb_pad(mb_date.getHours())}:${mb_pad(mb_date.getMinutes())}`;
}

function mb_admin_to_input_datetime(mb_value) {
  const mb_date = mb_value ? new Date(mb_value) : new Date();
  if (Number.isNaN(mb_date.getTime())) return '';
  const mb_pad = (mb_number) => String(mb_number).padStart(2, '0');
  return `${mb_date.getFullYear()}-${mb_pad(mb_date.getMonth() + 1)}-${mb_pad(mb_date.getDate())}` +
    `T${mb_pad(mb_date.getHours())}:${mb_pad(mb_date.getMinutes())}`;
}

// ==================== 顶部导航 ====================
function mb_admin_switch(mb_section) {
  mb_admin_state.mb_section = mb_section;
  document.querySelectorAll('.mb_admin_nav_item').forEach((mb_item) => {
    mb_item.classList.toggle('mb_admin_nav_item_active', mb_item.dataset.mbSection === mb_section);
  });
  ['dashboard', 'conversation', 'contact', 'app'].forEach((mb_name) => {
    document.getElementById(`mb_section_${mb_name}`).style.display = mb_name === mb_section ? 'block' : 'none';
  });
  document.getElementById('mb_admin_title').textContent =
    mb_section === 'dashboard' ? '数据仪表盘' : mb_admin_config[mb_section].mb_title;
  if (mb_section === 'dashboard') mb_admin_load_stats();
  else mb_admin_load_table(mb_section);
}

// ==================== 仪表盘 ====================
function mb_admin_canvas(mb_canvas) {
  const mb_rect = mb_canvas.getBoundingClientRect();
  const mb_ratio = window.devicePixelRatio || 1;
  const mb_width = mb_rect.width || 480;
  const mb_height = mb_rect.height || 200;
  mb_canvas.width = mb_width * mb_ratio;
  mb_canvas.height = mb_height * mb_ratio;
  const mb_ctx = mb_canvas.getContext('2d');
  mb_ctx.setTransform(mb_ratio, 0, 0, mb_ratio, 0, 0);
  mb_ctx.clearRect(0, 0, mb_width, mb_height);
  return { mb_ctx, mb_width, mb_height };
}

function mb_admin_draw_bar(mb_canvas, mb_rows) {
  const { mb_ctx, mb_width, mb_height } = mb_admin_canvas(mb_canvas);
  const mb_pad = { mb_left: 34, mb_right: 14, mb_top: 20, mb_bottom: 30 };
  const mb_chart_width = mb_width - mb_pad.mb_left - mb_pad.mb_right;
  const mb_chart_height = mb_height - mb_pad.mb_top - mb_pad.mb_bottom;
  const mb_max = Math.max(...mb_rows.map((mb_row) => Number(mb_row.mb_count)), 4);
  mb_ctx.strokeStyle = '#eef0f3';
  mb_ctx.fillStyle = '#9aa1ac';
  mb_ctx.font = '11px sans-serif';
  mb_ctx.lineWidth = 1;
  for (let mb_i = 0; mb_i <= 4; mb_i += 1) {
    const mb_y = mb_pad.mb_top + (mb_chart_height / 4) * mb_i;
    mb_ctx.beginPath();
    mb_ctx.moveTo(mb_pad.mb_left, mb_y);
    mb_ctx.lineTo(mb_width - mb_pad.mb_right, mb_y);
    mb_ctx.stroke();
    mb_ctx.fillText(String(Math.round(mb_max - (mb_max / 4) * mb_i)), 6, mb_y + 4);
  }
  const mb_slot = mb_chart_width / mb_rows.length;
  const mb_bar_width = Math.min(mb_slot * 0.46, 34);
  mb_rows.forEach((mb_row, mb_index) => {
    const mb_bar_height = (Number(mb_row.mb_count) / mb_max) * mb_chart_height;
    const mb_x = mb_pad.mb_left + mb_slot * mb_index + (mb_slot - mb_bar_width) / 2;
    const mb_y = mb_pad.mb_top + mb_chart_height - mb_bar_height;
    const mb_gradient = mb_ctx.createLinearGradient(0, mb_y, 0, mb_y + mb_bar_height);
    mb_gradient.addColorStop(0, '#4da3ff');
    mb_gradient.addColorStop(1, '#1677ff');
    mb_ctx.fillStyle = mb_gradient;
    mb_ctx.beginPath();
    mb_ctx.roundRect(mb_x, mb_y, mb_bar_width, mb_bar_height, 5);
    mb_ctx.fill();
    mb_ctx.fillStyle = '#5b6270';
    mb_ctx.textAlign = 'center';
    mb_ctx.fillText(mb_row.mb_name, mb_x + mb_bar_width / 2, mb_height - 10);
    mb_ctx.fillStyle = '#1677ff';
    mb_ctx.fillText(String(mb_row.mb_count), mb_x + mb_bar_width / 2, mb_y - 5);
    mb_ctx.textAlign = 'left';
  });
}

function mb_admin_draw_line(mb_canvas, mb_rows) {
  const { mb_ctx, mb_width, mb_height } = mb_admin_canvas(mb_canvas);
  const mb_pad = { mb_left: 34, mb_right: 16, mb_top: 20, mb_bottom: 28 };
  const mb_chart_width = mb_width - mb_pad.mb_left - mb_pad.mb_right;
  const mb_chart_height = mb_height - mb_pad.mb_top - mb_pad.mb_bottom;
  const mb_max = Math.max(...mb_rows.map((mb_row) => Number(mb_row.mb_count)), 3);
  mb_ctx.strokeStyle = '#eef0f3';
  mb_ctx.fillStyle = '#9aa1ac';
  mb_ctx.font = '11px sans-serif';
  mb_ctx.lineWidth = 1;
  for (let mb_i = 0; mb_i <= 4; mb_i += 1) {
    const mb_y = mb_pad.mb_top + (mb_chart_height / 4) * mb_i;
    mb_ctx.beginPath();
    mb_ctx.moveTo(mb_pad.mb_left, mb_y);
    mb_ctx.lineTo(mb_width - mb_pad.mb_right, mb_y);
    mb_ctx.stroke();
    mb_ctx.fillText(String(Math.round(mb_max - (mb_max / 4) * mb_i)), 6, mb_y + 4);
  }
  const mb_points = mb_rows.map((mb_row, mb_index) => ({
    mb_x: mb_pad.mb_left + (mb_chart_width / Math.max(mb_rows.length - 1, 1)) * mb_index,
    mb_y: mb_pad.mb_top + mb_chart_height - (Number(mb_row.mb_count) / mb_max) * mb_chart_height,
    mb_label: mb_row.mb_day,
    mb_value: mb_row.mb_count
  }));
  const mb_area = mb_ctx.createLinearGradient(0, mb_pad.mb_top, 0, mb_height);
  mb_area.addColorStop(0, 'rgba(22, 119, 255, 0.22)');
  mb_area.addColorStop(1, 'rgba(22, 119, 255, 0.02)');
  mb_ctx.beginPath();
  mb_ctx.moveTo(mb_points[0].mb_x, mb_pad.mb_top + mb_chart_height);
  mb_points.forEach((mb_point) => mb_ctx.lineTo(mb_point.mb_x, mb_point.mb_y));
  mb_ctx.lineTo(mb_points[mb_points.length - 1].mb_x, mb_pad.mb_top + mb_chart_height);
  mb_ctx.closePath();
  mb_ctx.fillStyle = mb_area;
  mb_ctx.fill();
  mb_ctx.beginPath();
  mb_points.forEach((mb_point, mb_index) => {
    if (mb_index === 0) mb_ctx.moveTo(mb_point.mb_x, mb_point.mb_y);
    else mb_ctx.lineTo(mb_point.mb_x, mb_point.mb_y);
  });
  mb_ctx.strokeStyle = '#1677ff';
  mb_ctx.lineWidth = 2;
  mb_ctx.stroke();
  mb_points.forEach((mb_point) => {
    mb_ctx.beginPath();
    mb_ctx.arc(mb_point.mb_x, mb_point.mb_y, 3.2, 0, Math.PI * 2);
    mb_ctx.fillStyle = '#fff';
    mb_ctx.fill();
    mb_ctx.strokeStyle = '#1677ff';
    mb_ctx.lineWidth = 2;
    mb_ctx.stroke();
    mb_ctx.fillStyle = '#5b6270';
    mb_ctx.textAlign = 'center';
    mb_ctx.fillText(mb_point.mb_label, mb_point.mb_x, mb_height - 10);
    mb_ctx.fillStyle = '#1677ff';
    mb_ctx.fillText(String(mb_point.mb_value), mb_point.mb_x, mb_point.mb_y - 9);
    mb_ctx.textAlign = 'left';
  });
}

function mb_admin_draw_charts() {
  if (!mb_admin_state.mb_stats) return;
  mb_admin_draw_line(document.getElementById('mb_chart_trend'), mb_admin_state.mb_stats.mb_message_trend);
  mb_admin_draw_bar(document.getElementById('mb_chart_type'), mb_admin_state.mb_stats.mb_conversation_by_type);
}

async function mb_admin_load_stats() {
  const mb_result = await mb_api('/api/admin/stat/overview');
  if (mb_result.code !== 0 || !mb_result.data) return;
  mb_admin_state.mb_stats = mb_result.data;
  const mb_totals = mb_result.data.mb_totals;
  document.getElementById('mb_stat_user').textContent = mb_totals.mb_user_count;
  document.getElementById('mb_stat_conversation').textContent = mb_totals.mb_conversation_count;
  document.getElementById('mb_stat_message').textContent = mb_totals.mb_message_count;
  document.getElementById('mb_stat_contact').textContent = mb_totals.mb_contact_count;
  document.getElementById('mb_stat_app').textContent = mb_totals.mb_app_count;
  mb_admin_draw_charts();
  console.log('[mb_admin] 仪表盘统计加载完成', mb_result.data);
}

// ==================== 表格 ====================
function mb_admin_actions_html(mb_id) {
  return `<div class="mb_table_actions">
    <button class="mb_link_btn" data-mb-edit="${mb_id}" type="button">编辑</button>
    <button class="mb_link_btn mb_link_btn_danger" data-mb-delete="${mb_id}" type="button">删除</button>
  </div>`;
}

function mb_admin_row_conversation(mb_row) {
  return `<tr>
    <td>${mb_row.mb_id}</td>
    <td>${mb_escape(mb_row.mb_title)}</td>
    <td>${mb_escape(mb_row.mb_type)}</td>
    <td title="${mb_escape(mb_row.mb_last_msg)}">${mb_escape(String(mb_row.mb_last_msg).slice(0, 18))}</td>
    <td>${mb_admin_datetime(mb_row.mb_last_time)}</td>
    <td>${mb_row.mb_unread}</td>
    <td>${mb_row.mb_member_count}</td>
    <td>${mb_escape(mb_row.mb_tag)}</td>
    <td>${mb_admin_actions_html(mb_row.mb_id)}</td>
  </tr>`;
}

function mb_admin_row_contact(mb_row) {
  return `<tr>
    <td>${mb_row.mb_id}</td>
    <td>${mb_escape(mb_row.mb_name)}</td>
    <td>${mb_escape(mb_row.mb_position)}</td>
    <td>${mb_escape(mb_row.mb_dept)}</td>
    <td>${mb_escape(mb_row.mb_phone)}</td>
    <td>${mb_escape(mb_row.mb_status)}</td>
    <td>${mb_admin_actions_html(mb_row.mb_id)}</td>
  </tr>`;
}

function mb_admin_row_app(mb_row) {
  return `<tr>
    <td>${mb_row.mb_id}</td>
    <td>${mb_escape(mb_row.mb_name)}</td>
    <td>${mb_escape(mb_row.mb_desc)}</td>
    <td>${mb_escape(mb_row.mb_category)}</td>
    <td>${mb_escape(mb_row.mb_icon)}</td>
    <td><span style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;background:${mb_escape(mb_row.mb_color)}"></span> ${mb_escape(mb_row.mb_color)}</td>
    <td>${mb_row.mb_sort}</td>
    <td>${mb_admin_actions_html(mb_row.mb_id)}</td>
  </tr>`;
}

async function mb_admin_load_table(mb_entity) {
  const mb_config = mb_admin_config[mb_entity];
  const mb_tbody = document.getElementById(`mb_tbody_${mb_entity}`);
  mb_tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:#8a9099;">加载中...</td></tr>`;
  const mb_page = mb_admin_state.mb_page[mb_entity];
  const mb_kw = mb_admin_state.mb_kw[mb_entity];
  const mb_path = `${mb_config.mb_api}?page=${mb_page}&size=${mb_admin_state.mb_size}&kw=${encodeURIComponent(mb_kw)}`;
  const mb_result = await mb_api(mb_path);
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#f5222d;">加载失败</td></tr>';
    return;
  }
  const mb_rows = mb_result.data.mb_list || [];
  mb_admin_state.mb_total[mb_entity] = Number(mb_result.data.mb_total || 0);
  if (!mb_rows.length) {
    mb_tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#8a9099;padding:24px;">暂无数据</td></tr>';
  } else {
    mb_tbody.innerHTML = mb_rows.map((mb_row) => {
      if (mb_entity === 'conversation') return mb_admin_row_conversation(mb_row);
      if (mb_entity === 'contact') return mb_admin_row_contact(mb_row);
      return mb_admin_row_app(mb_row);
    }).join('');
    mb_tbody.querySelectorAll('[data-mb-edit]').forEach((mb_button) => {
      mb_button.addEventListener('click', () => {
        mb_admin_open_form(mb_entity, mb_rows.find((mb_row) => String(mb_row.mb_id) === mb_button.dataset.mbEdit));
      });
    });
    mb_tbody.querySelectorAll('[data-mb-delete]').forEach((mb_button) => {
      mb_button.addEventListener('click', () => mb_admin_delete(mb_entity, mb_button.dataset.mbDelete));
    });
  }
  const mb_pages = Math.max(Math.ceil(mb_admin_state.mb_total[mb_entity] / mb_admin_state.mb_size), 1);
  document.getElementById(`mb_pager_info_${mb_entity}`).textContent =
    `第 ${mb_admin_state.mb_page[mb_entity]} / ${mb_pages} 页 · 共 ${mb_admin_state.mb_total[mb_entity]} 条`;
  document.getElementById(`mb_prev_${mb_entity}`).disabled = mb_admin_state.mb_page[mb_entity] <= 1;
  document.getElementById(`mb_next_${mb_entity}`).disabled = mb_admin_state.mb_page[mb_entity] >= mb_pages;
  console.log(`[mb_admin] ${mb_entity} 列表加载完成，共 ${mb_admin_state.mb_total[mb_entity]} 条`);
}

// ==================== 新增 / 编辑 / 删除 ====================
function mb_admin_open_form(mb_entity, mb_record) {
  const mb_config = mb_admin_config[mb_entity];
  mb_admin_state.mb_editing = { mb_entity, mb_id: mb_record ? mb_record.mb_id : null };
  document.getElementById('mb_admin_form_title').textContent =
    `${
      mb_record ? '编辑' : '新增'
    }${mb_config.mb_title.replace('管理', '')}`;
  const mb_form = document.getElementById('mb_admin_form');
  mb_form.innerHTML = mb_config.mb_fields.map((mb_field) => {
    const mb_value = mb_record ? mb_record[mb_field.mb_key] : '';
    const mb_row_class = `mb_admin_form_row${mb_field.mb_full ? ' mb_admin_form_row_full' : ''}`;
    let mb_control = '';
    if (mb_field.mb_type === 'select') {
      mb_control = `<select data-mb-field="${mb_field.mb_key}">${
        mb_field.mb_options.map((mb_option) =>
          `<option value="${mb_option}"${String(mb_value) === mb_option ? ' selected' : ''}>${mb_option}</option>`
        ).join('')
      }</select>`;
    } else if (mb_field.mb_type === 'datetime') {
      mb_control = `<input type="datetime-local" data-mb-field="${mb_field.mb_key}" value="${mb_admin_to_input_datetime(mb_value)}">`;
    } else if (mb_field.mb_type === 'color') {
      mb_control = `<input type="color" data-mb-field="${mb_field.mb_key}" value="${mb_value || '#1677ff'}">`;
    } else if (mb_field.mb_type === 'number') {
      mb_control = `<input type="number" data-mb-field="${mb_field.mb_key}" value="${mb_value === '' || mb_value == null ? 0 : mb_value}">`;
    } else {
      mb_control = `<input type="text" data-mb-field="${mb_field.mb_key}" value="${mb_escape(mb_value)}" placeholder="请输入${mb_field.mb_label}">`;
    }
    return `<label class="${mb_row_class}"><span>${mb_field.mb_label}</span>${mb_control}</label>`;
  }).join('');
  document.getElementById('mb_admin_form_modal').classList.add('mb_modal_mask_open');
}

async function mb_admin_save_form() {
  if (!mb_admin_state.mb_editing) return;
  const { mb_entity, mb_id } = mb_admin_state.mb_editing;
  const mb_config = mb_admin_config[mb_entity];
  const mb_body = {};
  let mb_valid = true;
  mb_config.mb_fields.forEach((mb_field) => {
    const mb_input = document.querySelector(`#mb_admin_form [data-mb-field="${mb_field.mb_key}"]`);
    let mb_value = mb_input ? mb_input.value : '';
    if (mb_field.mb_required && !String(mb_value).trim()) mb_valid = false;
    if (mb_field.mb_type === 'datetime') mb_value = mb_value ? mb_value.replace('T', ' ') + ':00' : '';
    mb_body[mb_field.mb_key] = mb_value;
  });
  if (!mb_valid) {
    mb_toast('请填写必填项');
    return;
  }
  const mb_result = mb_id
    ? await mb_put(`${mb_config.mb_api}/${mb_id}`, mb_body)
    : await mb_post(mb_config.mb_api, mb_body);
  if (mb_result.code !== 0) {
    mb_toast(mb_result.msg || '保存失败');
    return;
  }
  document.getElementById('mb_admin_form_modal').classList.remove('mb_modal_mask_open');
  mb_toast(mb_id ? '修改成功' : '新增成功');
  mb_admin_load_table(mb_entity);
}

async function mb_admin_delete(mb_entity, mb_id) {
  if (!window.confirm(`确定删除这条${mb_admin_config[mb_entity].mb_title.replace('管理', '')}吗？`)) return;
  const mb_result = await mb_delete(`${mb_admin_config[mb_entity].mb_api}/${mb_id}`);
  if (mb_result.code !== 0) {
    mb_toast(mb_result.msg || '删除失败');
    return;
  }
  mb_toast('删除成功');
  mb_admin_load_table(mb_entity);
}

// ==================== 初始化 ====================
window.addEventListener('DOMContentLoaded', () => {
  const mb_user = mb_get_user();
  if (mb_user) document.getElementById('mb_admin_user_name').textContent = mb_user.mb_name || '管理员';
  document.getElementById('mb_admin_logout').addEventListener('click', mb_logout);

  document.querySelectorAll('.mb_admin_nav_item').forEach((mb_item) => {
    mb_item.addEventListener('click', () => mb_admin_switch(mb_item.dataset.mbSection));
  });

  ['conversation', 'contact', 'app'].forEach((mb_entity) => {
    document.getElementById(`mb_add_${mb_entity}`).addEventListener('click', () => mb_admin_open_form(mb_entity, null));
    document.getElementById(`mb_search_${mb_entity}`).addEventListener('input', mb_debounce((mb_event) => {
      mb_admin_state.mb_kw[mb_entity] = mb_event.target.value.trim();
      mb_admin_state.mb_page[mb_entity] = 1;
      mb_admin_load_table(mb_entity);
    }, 350));
    document.getElementById(`mb_prev_${mb_entity}`).addEventListener('click', () => {
      if (mb_admin_state.mb_page[mb_entity] > 1) {
        mb_admin_state.mb_page[mb_entity] -= 1;
        mb_admin_load_table(mb_entity);
      }
    });
    document.getElementById(`mb_next_${mb_entity}`).addEventListener('click', () => {
      const mb_pages = Math.ceil(mb_admin_state.mb_total[mb_entity] / mb_admin_state.mb_size);
      if (mb_admin_state.mb_page[mb_entity] < mb_pages) {
        mb_admin_state.mb_page[mb_entity] += 1;
        mb_admin_load_table(mb_entity);
      }
    });
  });

  document.getElementById('mb_admin_form_cancel').addEventListener('click', () => {
    document.getElementById('mb_admin_form_modal').classList.remove('mb_modal_mask_open');
  });
  document.getElementById('mb_admin_form_save').addEventListener('click', mb_admin_save_form);
  document.getElementById('mb_admin_form_modal').addEventListener('click', (mb_event) => {
    if (mb_event.target.id === 'mb_admin_form_modal') {
      document.getElementById('mb_admin_form_modal').classList.remove('mb_modal_mask_open');
    }
  });

  window.addEventListener('resize', () => {
    if (mb_admin_state.mb_section === 'dashboard') mb_admin_draw_charts();
  });

  mb_admin_load_stats();
});
