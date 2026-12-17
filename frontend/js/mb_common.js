// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 公共脚本：接口请求封装、登录态、格式化、图标与提示

// 后端接口地址：由 Express 托管时为同源，直接打开文件或其他端口时指向 8911
const mb_api_base = (window.location.protocol === 'file:' || window.location.port !== '8911')
  ? 'http://localhost:8911'
  : '';

const mb_storage_token = 'mb_token';
const mb_storage_user = 'mb_user';

// 统一请求封装：自动携带 token，统一处理 401 与日志
async function mb_api(mb_path, mb_options = {}) {
  const mb_token = mb_get_token();
  const mb_headers = {
    'Content-Type': 'application/json',
    ...(mb_options.headers || {})
  };
  if (mb_token) {
    mb_headers.Authorization = `Bearer ${mb_token}`;
  }
  try {
    const mb_response = await fetch(mb_api_base + mb_path, { ...mb_options, headers: mb_headers });
    const mb_json = await mb_response.json();
    console.log(`[mb_api] ${mb_options.method || 'GET'} ${mb_path}`, mb_json);
    if (mb_json.code === 401) {
      mb_clear_login();
      mb_toast(mb_json.msg || '请先登录');
      const mb_page = window.location.pathname.split('/').pop();
      if (mb_page !== 'login.html' && mb_page !== 'register.html') {
        setTimeout(() => {
          window.location.href = `login.html?redirect=${encodeURIComponent(mb_page || 'index.html')}`;
        }, 600);
      }
    } else if (mb_json.code !== 0) {
      console.error(`[mb_api] 接口返回异常：${mb_json.msg}`);
    }
    return mb_json;
  } catch (mb_error) {
    console.error('[mb_api] 网络请求失败：', mb_error);
    mb_toast('网络请求失败，请确认后端服务已启动');
    return { code: -1, msg: '网络请求失败', data: null };
  }
}

function mb_post(mb_path, mb_body) {
  return mb_api(mb_path, { method: 'POST', body: JSON.stringify(mb_body || {}) });
}

function mb_put(mb_path, mb_body) {
  return mb_api(mb_path, { method: 'PUT', body: JSON.stringify(mb_body || {}) });
}

function mb_delete(mb_path) {
  return mb_api(mb_path, { method: 'DELETE' });
}

// ==================== 登录态 ====================
function mb_get_token() {
  return localStorage.getItem(mb_storage_token) || '';
}

function mb_get_user() {
  try {
    return JSON.parse(localStorage.getItem(mb_storage_user) || 'null');
  } catch (mb_error) {
    console.error('[mb_common] 用户信息解析失败', mb_error);
    return null;
  }
}

function mb_save_login(mb_token, mb_user) {
  localStorage.setItem(mb_storage_token, mb_token);
  localStorage.setItem(mb_storage_user, JSON.stringify(mb_user));
}

function mb_clear_login() {
  localStorage.removeItem(mb_storage_token);
  localStorage.removeItem(mb_storage_user);
}

// 判断当前登录账号是否为管理员（游客账号返回 false）
function mb_is_admin() {
  const mb_user = mb_get_user();
  return !!(mb_user && mb_user.mb_role === 'admin');
}

function mb_require_login(mb_redirect) {
  if (mb_get_token()) return true;
  const mb_to = mb_redirect || window.location.pathname.split('/').pop() || 'index.html';
  window.location.replace(`login.html?redirect=${encodeURIComponent(mb_to)}`);
  return false;
}

function mb_logout() {
  mb_clear_login();
  mb_toast('已退出登录');
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 500);
}

// 登录成功后的跳转地址，只允许站内 html 页面
function mb_redirect_target() {
  const mb_params = new URLSearchParams(window.location.search);
  const mb_redirect = mb_params.get('redirect') || 'index.html';
  if (/^[a-zA-Z0-9_-]+\.html(\?[a-zA-Z0-9_=&%-]+)?$/.test(mb_redirect)) return mb_redirect;
  return 'index.html';
}

// ==================== 格式化 ====================
function mb_escape(mb_text) {
  return String(mb_text == null ? '' : mb_text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function mb_format_time(mb_value) {
  if (!mb_value) return '';
  const mb_date = new Date(mb_value);
  if (Number.isNaN(mb_date.getTime())) return '';
  const mb_now = new Date();
  const mb_same_day = mb_date.toDateString() === mb_now.toDateString();
  const mb_pad = (mb_number) => String(mb_number).padStart(2, '0');
  if (mb_same_day) return `${mb_pad(mb_date.getHours())}:${mb_pad(mb_date.getMinutes())}`;
  const mb_yesterday = new Date(mb_now);
  mb_yesterday.setDate(mb_now.getDate() - 1);
  if (mb_date.toDateString() === mb_yesterday.toDateString()) return '昨天';
  if (mb_date.getFullYear() === mb_now.getFullYear()) {
    return `${mb_date.getMonth() + 1}月${mb_date.getDate()}日`;
  }
  return `${mb_date.getFullYear()}/${mb_date.getMonth() + 1}/${mb_date.getDate()}`;
}

function mb_valid_color(mb_color) {
  const mb_colors = ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'];
  return mb_colors.includes(mb_color) ? mb_color : 'blue';
}

function mb_avatar_html(mb_color, mb_icon_name, mb_extra_class) {
  const mb_class = `mb_avatar mb_avatar_${mb_valid_color(mb_color)}${mb_extra_class ? ` ${mb_extra_class}` : ''}`;
  return `<span class="${mb_class}">${mb_icon(mb_icon_name || 'mine')}</span>`;
}

function mb_type_icon(mb_type) {
  if (mb_type === '群聊' || mb_type === '外部群') return 'group';
  if (mb_type === '服务号') return 'cloud';
  return 'mine';
}

function mb_tag_html(mb_tag) {
  if (!mb_tag) return '';
  let mb_class = 'mb_conv_tag mb_conv_tag_group';
  if (mb_tag === '师生') mb_class = 'mb_conv_tag mb_conv_tag_teacher';
  if (mb_tag === '外部群') mb_class = 'mb_conv_tag mb_conv_tag_outer';
  return `<span class="${mb_class}">${mb_escape(mb_tag)}</span>`;
}

function mb_icon(mb_name, mb_extra_class) {
  return `<svg class="mb_icon${mb_extra_class ? ` ${mb_extra_class}` : ''}" aria-hidden="true">` +
    `<use href="fonts/mb_iconfont.svg#mb_icon_${mb_name}"></use></svg>`;
}

function mb_loading_html(mb_text) {
  return `<div class="mb_loading"><span class="mb_spinner"></span>${mb_escape(mb_text || '加载中')}</div>`;
}

function mb_empty_html(mb_text) {
  return `<div class="mb_empty"><img src="images/mb_empty.svg" alt="暂无数据">` +
    `<span>${mb_escape(mb_text || '暂无数据')}</span></div>`;
}

// ==================== 交互辅助 ====================
function mb_toast(mb_text) {
  let mb_el = document.getElementById('mb_toast');
  if (!mb_el) {
    mb_el = document.createElement('div');
    mb_el.id = 'mb_toast';
    mb_el.className = 'mb_toast';
    document.body.appendChild(mb_el);
  }
  mb_el.textContent = mb_text;
  mb_el.classList.add('mb_toast_show');
  clearTimeout(mb_el.mb_timer);
  mb_el.mb_timer = setTimeout(() => {
    mb_el.classList.remove('mb_toast_show');
  }, 1800);
}

function mb_debounce(mb_fn, mb_delay) {
  let mb_timer = null;
  return function (...mb_args) {
    clearTimeout(mb_timer);
    mb_timer = setTimeout(() => mb_fn.apply(this, mb_args), mb_delay || 300);
  };
}

// 顶部吸顶阴影 + 返回顶部按钮
function mb_bind_scroll_effects(mb_header_el, mb_backtop_el) {
  const mb_on_scroll = () => {
    const mb_top = window.scrollY || document.documentElement.scrollTop;
    if (mb_header_el) mb_header_el.classList.toggle('mb_header_scrolled', mb_top > 6);
    if (mb_backtop_el) mb_backtop_el.classList.toggle('mb_backtop_show', mb_top > 320);
  };
  window.addEventListener('scroll', mb_on_scroll, { passive: true });
  if (mb_backtop_el) {
    mb_backtop_el.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  mb_on_scroll();
}

// 同步顶部头像与昵称
function mb_sync_header_user() {
  const mb_user = mb_get_user();
  const mb_name_el = document.getElementById('mb_user_name');
  const mb_avatar_el = document.getElementById('mb_header_avatar');
  if (mb_name_el && mb_user && mb_user.mb_name) mb_name_el.textContent = mb_user.mb_name;
  if (mb_avatar_el && mb_user) {
    mb_avatar_el.className = `mb_avatar mb_avatar_${mb_valid_color(mb_user.mb_avatar)} mb_header_avatar`;
  }
}

// 非管理员隐藏页面上的后台管理入口
document.addEventListener('DOMContentLoaded', () => {
  if (!mb_is_admin()) {
    document.querySelectorAll('.mb_admin_entry').forEach((mb_el) => {
      mb_el.style.display = 'none';
    });
  }
});

// 登录页 / 注册页的 canvas 背景动画
function mb_start_canvas(mb_canvas_el) {
  if (!mb_canvas_el) return;
  const mb_ctx = mb_canvas_el.getContext('2d');
  let mb_width = 0;
  let mb_height = 0;
  let mb_dots = [];
  const mb_resize = () => {
    const mb_rect = mb_canvas_el.getBoundingClientRect();
    const mb_ratio = window.devicePixelRatio || 1;
    mb_width = mb_rect.width;
    mb_height = mb_rect.height;
    mb_canvas_el.width = mb_width * mb_ratio;
    mb_canvas_el.height = mb_height * mb_ratio;
    mb_ctx.setTransform(mb_ratio, 0, 0, mb_ratio, 0, 0);
    mb_dots = Array.from({ length: 26 }, () => ({
      mb_x: Math.random() * mb_width,
      mb_y: Math.random() * mb_height,
      mb_vx: (Math.random() - 0.5) * 0.35,
      mb_vy: (Math.random() - 0.5) * 0.35,
      mb_r: Math.random() * 2 + 1
    }));
  };
  const mb_draw = () => {
    mb_ctx.clearRect(0, 0, mb_width, mb_height);
    mb_dots.forEach((mb_dot, mb_index) => {
      mb_dot.mb_x += mb_dot.mb_vx;
      mb_dot.mb_y += mb_dot.mb_vy;
      if (mb_dot.mb_x < 0 || mb_dot.mb_x > mb_width) mb_dot.mb_vx *= -1;
      if (mb_dot.mb_y < 0 || mb_dot.mb_y > mb_height) mb_dot.mb_vy *= -1;
      mb_ctx.beginPath();
      mb_ctx.arc(mb_dot.mb_x, mb_dot.mb_y, mb_dot.mb_r, 0, Math.PI * 2);
      mb_ctx.fillStyle = 'rgba(22, 119, 255, 0.32)';
      mb_ctx.fill();
      for (let mb_j = mb_index + 1; mb_j < mb_dots.length; mb_j += 1) {
        const mb_other = mb_dots[mb_j];
        const mb_dist = Math.hypot(mb_dot.mb_x - mb_other.mb_x, mb_dot.mb_y - mb_other.mb_y);
        if (mb_dist < 96) {
          mb_ctx.beginPath();
          mb_ctx.moveTo(mb_dot.mb_x, mb_dot.mb_y);
          mb_ctx.lineTo(mb_other.mb_x, mb_other.mb_y);
          mb_ctx.strokeStyle = `rgba(22, 119, 255, ${0.16 * (1 - mb_dist / 96)})`;
          mb_ctx.lineWidth = 1;
          mb_ctx.stroke();
        }
      }
    });
    requestAnimationFrame(mb_draw);
  };
  window.addEventListener('resize', mb_resize);
  mb_resize();
  mb_draw();
}
