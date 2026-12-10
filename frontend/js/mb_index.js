// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 消息首页：会话列表、分类筛选、轮播图、滚动监听

const mb_index_state = {
  mb_list: [],
  mb_filter: '全部'
};

function mb_conversation_item_html(mb_item) {
  const mb_unread_html = mb_item.mb_unread > 0
    ? `<span class="mb_unread">${mb_item.mb_unread > 99 ? '99+' : mb_item.mb_unread}</span>`
    : '';
  return `
    <div class="mb_conv_item" data-mb-id="${mb_item.mb_id}">
      ${mb_avatar_html(mb_item.mb_avatar, mb_type_icon(mb_item.mb_type))}
      <div class="mb_conv_body">
        <div class="mb_conv_row">
          <span class="mb_conv_title">${mb_escape(mb_item.mb_title)}</span>
          ${mb_tag_html(mb_item.mb_tag)}
          <span class="mb_conv_time">${mb_format_time(mb_item.mb_last_time)}</span>
        </div>
        <div class="mb_conv_row">
          <span class="mb_conv_msg">${mb_escape(mb_item.mb_last_msg)}</span>
          ${mb_unread_html}
        </div>
      </div>
    </div>`;
}

function mb_filter_conversations() {
  const mb_filter = mb_index_state.mb_filter;
  if (mb_filter === '全部') return mb_index_state.mb_list;
  if (mb_filter === '未读') return mb_index_state.mb_list.filter((mb_item) => mb_item.mb_unread > 0);
  if (mb_filter === '@我') return mb_index_state.mb_list.filter((mb_item) => String(mb_item.mb_last_msg).includes('@'));
  return mb_index_state.mb_list.filter((mb_item) => mb_item.mb_type === mb_filter);
}

function mb_render_conversations() {
  const mb_list_el = document.getElementById('mb_conv_list');
  const mb_rows = mb_filter_conversations();
  if (!mb_rows.length) {
    mb_list_el.innerHTML = mb_empty_html('当前分类下暂无会话');
    return;
  }
  mb_list_el.innerHTML = mb_rows.map(mb_conversation_item_html).join('');
  mb_list_el.querySelectorAll('.mb_conv_item').forEach((mb_item_el) => {
    mb_item_el.addEventListener('click', () => {
      window.location.href = `detail.html?id=${mb_item_el.dataset.mbId}`;
    });
  });
}

function mb_update_counts() {
  const mb_list = mb_index_state.mb_list;
  const mb_unread = mb_list.filter((mb_item) => mb_item.mb_unread > 0).length;
  const mb_at = mb_list.filter((mb_item) => String(mb_item.mb_last_msg).includes('@')).length;
  document.getElementById('mb_count_all').textContent = mb_list.length;
  document.getElementById('mb_count_unread').textContent = mb_unread;
  document.getElementById('mb_count_at').textContent = mb_at;
  const mb_badge = document.getElementById('mb_tabbar_badge');
  const mb_unread_total = mb_list.reduce((mb_sum, mb_item) => mb_sum + Number(mb_item.mb_unread || 0), 0);
  mb_badge.textContent = mb_unread_total > 99 ? '99+' : mb_unread_total;
  mb_badge.style.display = mb_unread_total > 0 ? 'block' : 'none';
}

async function mb_load_conversations() {
  const mb_result = await mb_api('/api/conversation/list?page=1&size=30');
  if (mb_result.code !== 0 || !mb_result.data) {
    document.getElementById('mb_conv_list').innerHTML = mb_empty_html('会话加载失败，请稍后重试');
    return;
  }
  mb_index_state.mb_list = mb_result.data.mb_list || [];
  mb_update_counts();
  mb_render_conversations();
  console.log('[mb_index] 会话加载完成，共', mb_index_state.mb_list.length, '条');
}

function mb_init_filter_chips() {
  const mb_chips = document.querySelectorAll('#mb_type_chips .mb_chip');
  mb_chips.forEach((mb_chip) => {
    mb_chip.addEventListener('click', () => {
      mb_chips.forEach((mb_item) => mb_item.classList.remove('mb_chip_active'));
      mb_chip.classList.add('mb_chip_active');
      mb_index_state.mb_filter = mb_chip.dataset.mbFilter;
      mb_render_conversations();
    });
  });
}

function mb_init_carousel() {
  const mb_slides = document.querySelectorAll('#mb_banner .mb_banner_slide');
  const mb_dots = document.querySelectorAll('#mb_banner_dots .mb_banner_dot');
  if (!mb_slides.length) return;
  let mb_current = 0;
  const mb_go = (mb_index) => {
    mb_current = (mb_index + mb_slides.length) % mb_slides.length;
    mb_slides.forEach((mb_slide, mb_i) => {
      mb_slide.classList.toggle('mb_banner_slide_active', mb_i === mb_current);
    });
    mb_dots.forEach((mb_dot, mb_i) => {
      mb_dot.classList.toggle('mb_banner_dot_active', mb_i === mb_current);
    });
  };
  let mb_timer = setInterval(() => mb_go(mb_current + 1), 4000);
  mb_dots.forEach((mb_dot, mb_i) => {
    mb_dot.addEventListener('click', () => {
      clearInterval(mb_timer);
      mb_go(mb_i);
      mb_timer = setInterval(() => mb_go(mb_current + 1), 4000);
    });
  });
}

function mb_init_buttons() {
  document.getElementById('mb_add_btn').addEventListener('click', () => {
    window.location.href = 'contacts.html';
  });
  document.getElementById('mb_scan_btn').addEventListener('click', () => {
    mb_toast('扫一扫为界面演示功能');
  });
}

window.addEventListener('DOMContentLoaded', () => {
  mb_sync_header_user();
  mb_init_filter_chips();
  mb_init_carousel();
  mb_init_buttons();
  mb_bind_scroll_effects(document.getElementById('mb_header'), document.getElementById('mb_backtop'));
  mb_load_conversations();
});
