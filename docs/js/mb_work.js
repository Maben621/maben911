// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 工作台：问候语、应用列表分类筛选、应用跳转

let mb_work_apps = [];
let mb_work_category = '全部';

function mb_work_greeting() {
  const mb_hour = new Date().getHours();
  let mb_text = '你好~';
  if (mb_hour < 6) mb_text = '夜深了~';
  else if (mb_hour < 12) mb_text = '上午好~';
  else if (mb_hour < 18) mb_text = '下午好~';
  else mb_text = '晚上好~';
  const mb_user = mb_get_user();
  document.getElementById('mb_greeting').textContent = mb_user
    ? `${mb_text}${mb_user.mb_name}`
    : mb_text;
}

function mb_app_item_html(mb_item) {
  return `
    <button class="mb_app_item" type="button" data-mb-app="${mb_item.mb_id}" data-mb-name="${mb_escape(mb_item.mb_name)}" style="border:none;text-align:left;">
      <span class="mb_app_icon" style="background:${mb_escape(mb_item.mb_color || '#1677ff')}">
        ${mb_icon(mb_item.mb_icon, '')}
      </span>
      <span class="mb_app_name">${mb_escape(mb_item.mb_name)}</span>
      <span class="mb_app_desc">${mb_escape(mb_item.mb_desc)}</span>
    </button>`;
}

function mb_render_apps() {
  const mb_grid = document.getElementById('mb_app_grid');
  const mb_rows = mb_work_category === '全部'
    ? mb_work_apps
    : mb_work_apps.filter((mb_item) => mb_item.mb_category === mb_work_category);
  if (!mb_rows.length) {
    mb_grid.innerHTML = mb_empty_html('该分类下暂无应用');
    return;
  }
  mb_grid.innerHTML = mb_rows.map(mb_app_item_html).join('');
  mb_grid.querySelectorAll('.mb_app_item').forEach((mb_item) => {
    mb_item.addEventListener('click', () => {
      const mb_name = mb_item.dataset.mbName;
      if (mb_name.includes('AI')) {
        window.location.href = 'ai.html';
        return;
      }
      mb_toast(`${mb_name} 为课程演示应用`);
    });
  });
}

async function mb_load_apps() {
  const mb_result = await mb_api('/api/app/list');
  if (mb_result.code !== 0 || !mb_result.data) {
    document.getElementById('mb_app_grid').innerHTML = mb_empty_html('应用加载失败');
    return;
  }
  mb_work_apps = mb_result.data;
  mb_render_apps();
  console.log('[mb_work] 工作台应用加载完成', mb_work_apps.length, '个');
}

window.addEventListener('DOMContentLoaded', () => {
  mb_sync_header_user();
  mb_work_greeting();
  document.querySelectorAll('#mb_app_chips .mb_chip').forEach((mb_chip) => {
    mb_chip.addEventListener('click', () => {
      document.querySelectorAll('#mb_app_chips .mb_chip').forEach((mb_item) => {
        mb_item.classList.remove('mb_chip_active');
      });
      mb_chip.classList.add('mb_chip_active');
      mb_work_category = mb_chip.dataset.mbCategory;
      mb_render_apps();
    });
  });
  document.getElementById('mb_create_team').addEventListener('click', () => mb_toast('创建企业 / 团队为界面演示'));
  document.getElementById('mb_join_team').addEventListener('click', () => mb_toast('加入企业团队为界面演示'));
  document.getElementById('mb_work_scan').addEventListener('click', () => mb_toast('扫一扫为界面演示'));
  mb_bind_scroll_effects(document.getElementById('mb_header'), null);
  mb_load_apps();
});
