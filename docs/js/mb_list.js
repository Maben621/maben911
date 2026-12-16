// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 消息列表页：搜索、分类、分页、本地搜索历史

const mb_list_state = {
  mb_page: 1,
  mb_size: 6,
  mb_type: '全部',
  mb_kw: '',
  mb_total: 0
};

const mb_history_key = 'mb_search_history';

function mb_get_history() {
  try {
    return JSON.parse(localStorage.getItem(mb_history_key) || '[]');
  } catch (mb_error) {
    return [];
  }
}

function mb_render_history() {
  const mb_box = document.getElementById('mb_history_chips');
  const mb_history = mb_get_history();
  if (!mb_history.length) {
    mb_box.innerHTML = '<span class="mb_section_more">暂无搜索记录</span>';
    return;
  }
  mb_box.innerHTML = mb_history.map((mb_kw) =>
    `<button class="mb_chip" type="button" data-mb-kw="${mb_escape(mb_kw)}">${mb_escape(mb_kw)}</button>`
  ).join('');
  mb_box.querySelectorAll('.mb_chip').forEach((mb_chip) => {
    mb_chip.addEventListener('click', () => {
      document.getElementById('mb_search_input').value = mb_chip.dataset.mbKw;
      mb_list_state.mb_kw = mb_chip.dataset.mbKw;
      mb_list_state.mb_page = 1;
      mb_load_list();
    });
  });
}

function mb_save_history(mb_kw) {
  if (!mb_kw) return;
  const mb_history = mb_get_history().filter((mb_item) => mb_item !== mb_kw);
  mb_history.unshift(mb_kw);
  localStorage.setItem(mb_history_key, JSON.stringify(mb_history.slice(0, 6)));
  mb_render_history();
}

function mb_list_item_html(mb_item) {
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
          ${mb_item.mb_unread > 0 ? `<span class="mb_unread">${mb_item.mb_unread}</span>` : ''}
        </div>
      </div>
    </div>`;
}

async function mb_load_list() {
  const mb_body = document.getElementById('mb_list_body');
  mb_body.innerHTML = mb_loading_html('正在加载消息');
  let mb_path = '';
  if (mb_list_state.mb_kw) {
    mb_path = `/api/conversation/search?kw=${encodeURIComponent(mb_list_state.mb_kw)}&page=${mb_list_state.mb_page}&size=${mb_list_state.mb_size}`;
  } else {
    const mb_type = mb_list_state.mb_type === '全部' ? '' : mb_list_state.mb_type;
    mb_path = `/api/conversation/list?page=${mb_list_state.mb_page}&size=${mb_list_state.mb_size}&type=${encodeURIComponent(mb_type)}`;
  }
  const mb_result = await mb_api(mb_path);
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_body.innerHTML = mb_empty_html('加载失败，请稍后重试');
    return;
  }
  const mb_rows = mb_result.data.mb_list || [];
  mb_list_state.mb_total = Number(mb_result.data.mb_total || 0);
  if (!mb_rows.length) {
    mb_body.innerHTML = mb_empty_html('没有找到匹配的会话');
  } else {
    mb_body.innerHTML = mb_rows.map(mb_list_item_html).join('');
    mb_body.querySelectorAll('.mb_conv_item').forEach((mb_item_el) => {
      mb_item_el.addEventListener('click', () => {
        window.location.href = `detail.html?id=${mb_item_el.dataset.mbId}`;
      });
    });
  }
  mb_render_pager();
  console.log('[mb_list] 第', mb_list_state.mb_page, '页加载完成，共', mb_list_state.mb_total, '条');
}

function mb_render_pager() {
  const mb_pages = Math.max(Math.ceil(mb_list_state.mb_total / mb_list_state.mb_size), 1);
  document.getElementById('mb_page_info').textContent = `第 ${mb_list_state.mb_page} / ${mb_pages} 页`;
  document.getElementById('mb_prev_btn').disabled = mb_list_state.mb_page <= 1;
  document.getElementById('mb_next_btn').disabled = mb_list_state.mb_page >= mb_pages;
}

function mb_init_search() {
  const mb_input = document.getElementById('mb_search_input');
  const mb_run_search = mb_debounce(() => {
    const mb_kw = mb_input.value.trim();
    if (mb_kw === mb_list_state.mb_kw) return;
    mb_list_state.mb_kw = mb_kw;
    mb_list_state.mb_page = 1;
    if (mb_kw) mb_save_history(mb_kw);
    mb_load_list();
  }, 350);
  mb_input.addEventListener('input', mb_run_search);
  mb_input.addEventListener('keydown', (mb_event) => {
    if (mb_event.key === 'Enter') {
      mb_event.preventDefault();
      mb_input.blur();
      const mb_kw = mb_input.value.trim();
      mb_list_state.mb_kw = mb_kw;
      mb_list_state.mb_page = 1;
      if (mb_kw) mb_save_history(mb_kw);
      mb_load_list();
    }
  });
  document.getElementById('mb_search_clear').addEventListener('click', () => {
    mb_input.value = '';
    mb_list_state.mb_kw = '';
    mb_list_state.mb_page = 1;
    mb_load_list();
  });
  document.getElementById('mb_clear_history').addEventListener('click', () => {
    localStorage.removeItem(mb_history_key);
    mb_render_history();
    mb_toast('搜索历史已清空');
  });
}

function mb_init_type_chips() {
  const mb_chips = document.querySelectorAll('#mb_list_chips .mb_chip');
  mb_chips.forEach((mb_chip) => {
    mb_chip.addEventListener('click', () => {
      mb_chips.forEach((mb_item) => mb_item.classList.remove('mb_chip_active'));
      mb_chip.classList.add('mb_chip_active');
      mb_list_state.mb_type = mb_chip.dataset.mbType;
      mb_list_state.mb_page = 1;
      document.getElementById('mb_search_input').value = '';
      mb_list_state.mb_kw = '';
      mb_load_list();
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mb_back_btn').addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  });
  document.getElementById('mb_prev_btn').addEventListener('click', () => {
    if (mb_list_state.mb_page > 1) {
      mb_list_state.mb_page -= 1;
      mb_load_list();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  document.getElementById('mb_next_btn').addEventListener('click', () => {
    const mb_pages = Math.ceil(mb_list_state.mb_total / mb_list_state.mb_size);
    if (mb_list_state.mb_page < mb_pages) {
      mb_list_state.mb_page += 1;
      mb_load_list();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  mb_init_search();
  mb_init_type_chips();
  mb_render_history();
  mb_bind_scroll_effects(document.getElementById('mb_header'), null);
  mb_load_list();
});
