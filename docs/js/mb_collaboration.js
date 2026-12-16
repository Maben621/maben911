// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 协作页：协作 / 文档 / AI 表格三个页签、排序规则、筛选与空态

const mb_collab_empty_texts = {
  '协作': '暂无内容',
  '文档': '暂无文档',
  'AI 表格': '暂无表格'
};

let mb_collab_tab = '协作';

function mb_collab_render_empty() {
  const mb_text = document.getElementById('mb_collab_empty_text');
  mb_text.textContent = mb_collab_empty_texts[mb_collab_tab] || '暂无内容';
}

function mb_collab_init_tabs() {
  const mb_tabs = document.querySelectorAll('#mb_collab_tabs .mb_collab_tab');
  mb_tabs.forEach((mb_tab) => {
    mb_tab.addEventListener('click', () => {
      mb_tabs.forEach((mb_item) => mb_item.classList.remove('mb_collab_tab_active'));
      mb_tab.classList.add('mb_collab_tab_active');
      mb_collab_tab = mb_tab.dataset.mbTab;
      mb_collab_render_empty();
      console.log('[mb_collaboration] 切换页签：', mb_collab_tab);
    });
  });
}

function mb_collab_init_filter() {
  const mb_filter_box = document.getElementById('mb_collab_filters');
  document.getElementById('mb_filter_btn').addEventListener('click', () => {
    mb_filter_box.classList.toggle('mb_collab_filters_open');
  });
  mb_filter_box.querySelectorAll('.mb_chip').forEach((mb_chip) => {
    mb_chip.addEventListener('click', () => {
      mb_filter_box.querySelectorAll('.mb_chip').forEach((mb_item) => {
        mb_item.classList.remove('mb_chip_active');
      });
      mb_chip.classList.add('mb_chip_active');
      mb_collab_render_empty();
      mb_toast(`已筛选：${mb_chip.dataset.mbFilter}`);
      console.log('[mb_collaboration] 筛选条件：', mb_chip.dataset.mbFilter);
    });
  });
}

async function mb_collab_load_badge() {
  const mb_result = await mb_api('/api/conversation/list?page=1&size=50');
  if (mb_result.code !== 0 || !mb_result.data) return;
  const mb_unread = (mb_result.data.mb_list || []).reduce(
    (mb_sum, mb_item) => mb_sum + Number(mb_item.mb_unread || 0), 0
  );
  const mb_badge = document.getElementById('mb_collab_badge');
  mb_badge.textContent = mb_unread > 99 ? '99+' : mb_unread;
  mb_badge.style.display = mb_unread > 0 ? 'block' : 'none';
}

window.addEventListener('DOMContentLoaded', () => {
  mb_sync_header_user();
  mb_collab_init_tabs();
  mb_collab_init_filter();
  mb_bind_scroll_effects(document.getElementById('mb_header'), null);

  document.getElementById('mb_sort_btn').addEventListener('click', () => {
    document.getElementById('mb_sort_modal').classList.add('mb_modal_mask_open');
  });
  document.getElementById('mb_sort_close').addEventListener('click', () => {
    document.getElementById('mb_sort_modal').classList.remove('mb_modal_mask_open');
  });
  document.getElementById('mb_sort_modal').addEventListener('click', (mb_event) => {
    if (mb_event.target.id === 'mb_sort_modal') {
      document.getElementById('mb_sort_modal').classList.remove('mb_modal_mask_open');
    }
  });
  document.getElementById('mb_collab_menu').addEventListener('click', () => {
    mb_toast('更多操作为界面演示');
  });

  mb_collab_load_badge();
});
