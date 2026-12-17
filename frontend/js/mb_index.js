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
  const mb_banner = document.getElementById('mb_banner');
  const mb_slides = document.querySelectorAll('#mb_banner .mb_banner_slide');
  const mb_dots = document.querySelectorAll('#mb_banner_dots .mb_banner_dot');
  if (!mb_banner || !mb_slides.length) return;
  let mb_current = 0;
  let mb_timer = null;
  let mb_resume_timer = null;
  let mb_swiped = false;
  const mb_go = (mb_index) => {
    mb_current = (mb_index + mb_slides.length) % mb_slides.length;
    mb_slides.forEach((mb_slide, mb_i) => {
      mb_slide.classList.toggle('mb_banner_slide_active', mb_i === mb_current);
    });
    mb_dots.forEach((mb_dot, mb_i) => {
      mb_dot.classList.toggle('mb_banner_dot_active', mb_i === mb_current);
    });
  };
  const mb_stop_auto = () => {
    clearInterval(mb_timer);
    clearTimeout(mb_resume_timer);
  };
  const mb_start_auto = () => {
    clearInterval(mb_timer);
    mb_timer = setInterval(() => mb_go(mb_current + 1), 4000);
  };
  // 手动操作后暂停自动播放 8 秒，避免刚翻过去又被自动切走
  const mb_pause_auto = () => {
    mb_stop_auto();
    mb_resume_timer = setTimeout(mb_start_auto, 8000);
  };
  const mb_manual_go = (mb_step) => {
    mb_go(mb_current + mb_step);
    mb_pause_auto();
  };
  mb_start_auto();

  mb_dots.forEach((mb_dot, mb_i) => {
    mb_dot.addEventListener('click', () => {
      mb_go(mb_i);
      mb_pause_auto();
    });
  });

  // 鼠标悬停时暂停自动播放，移开后恢复
  mb_banner.addEventListener('mouseenter', mb_stop_auto);
  mb_banner.addEventListener('mouseleave', mb_start_auto);

  // 左右箭头点击翻页
  const mb_prev = document.getElementById('mb_banner_prev');
  const mb_next = document.getElementById('mb_banner_next');
  if (mb_prev) mb_prev.addEventListener('click', (mb_event) => { mb_event.preventDefault(); mb_manual_go(-1); });
  if (mb_next) mb_next.addEventListener('click', (mb_event) => { mb_event.preventDefault(); mb_manual_go(1); });

  // 触摸滑动翻页（移动端）
  let mb_touch_start_x = 0;
  let mb_touch_start_y = 0;
  let mb_touch_dx = 0;
  mb_banner.addEventListener('touchstart', (mb_event) => {
    if (mb_event.touches.length !== 1) return;
    mb_touch_start_x = mb_event.touches[0].clientX;
    mb_touch_start_y = mb_event.touches[0].clientY;
    mb_touch_dx = 0;
    mb_stop_auto();
  }, { passive: true });
  mb_banner.addEventListener('touchmove', (mb_event) => {
    if (mb_event.touches.length !== 1) return;
    mb_touch_dx = mb_event.touches[0].clientX - mb_touch_start_x;
    const mb_dy = mb_event.touches[0].clientY - mb_touch_start_y;
    if (Math.abs(mb_touch_dx) > Math.abs(mb_dy) && mb_event.cancelable) {
      mb_event.preventDefault();
    }
  }, { passive: false });
  mb_banner.addEventListener('touchend', () => {
    if (Math.abs(mb_touch_dx) > 40) {
      mb_swiped = true;
      mb_go(mb_current + (mb_touch_dx < 0 ? 1 : -1));
      setTimeout(() => { mb_swiped = false; }, 300);
    }
    mb_touch_dx = 0;
    mb_pause_auto();
  });

  // 鼠标按住拖动翻页（电脑端）
  let mb_mouse_down = false;
  let mb_mouse_start_x = 0;
  mb_banner.addEventListener('mousedown', (mb_event) => {
    if (mb_event.button !== 0) return;
    mb_mouse_down = true;
    mb_mouse_start_x = mb_event.clientX;
    mb_stop_auto();
  });
  window.addEventListener('mouseup', (mb_event) => {
    if (!mb_mouse_down) return;
    mb_mouse_down = false;
    const mb_dx = mb_event.clientX - mb_mouse_start_x;
    if (Math.abs(mb_dx) > 40) {
      mb_swiped = true;
      mb_go(mb_current + (mb_dx < 0 ? 1 : -1));
      setTimeout(() => { mb_swiped = false; }, 300);
    }
    mb_pause_auto();
  });

  // 滑动/拖动后拦截误触发的链接跳转
  mb_banner.addEventListener('click', (mb_event) => {
    if (mb_swiped) {
      mb_event.preventDefault();
      mb_event.stopPropagation();
      mb_swiped = false;
    }
  }, true);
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
