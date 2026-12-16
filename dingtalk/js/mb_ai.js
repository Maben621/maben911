// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// AI 助手页：对话渲染、调用 /api/ai/chat、本地保存对话

const mb_ai_key = 'mb_ai_history';
let mb_ai_history = [];
let mb_ai_busy = false;

function mb_ai_load_history() {
  try {
    mb_ai_history = JSON.parse(localStorage.getItem(mb_ai_key) || '[]');
  } catch (mb_error) {
    mb_ai_history = [];
  }
}

function mb_ai_save_history() {
  localStorage.setItem(mb_ai_key, JSON.stringify(mb_ai_history.slice(-20)));
}

function mb_ai_render() {
  const mb_list_el = document.getElementById('mb_ai_list');
  const mb_welcome = mb_list_el.querySelector('.mb_ai_welcome');
  mb_list_el.innerHTML = '';
  if (mb_welcome && !mb_ai_history.length) mb_list_el.appendChild(mb_welcome);
  mb_ai_history.forEach((mb_item) => {
    const mb_is_user = mb_item.role === 'user';
    mb_list_el.insertAdjacentHTML('beforeend', `
      <div class="mb_msg${mb_is_user ? ' mb_msg_self' : ''}">
        ${mb_avatar_html(mb_is_user ? 'blue' : 'purple', mb_is_user ? 'mine' : 'ai', 'mb_msg_avatar')}
        <div class="mb_msg_body">
          <div class="mb_msg_name">${mb_is_user ? '我' : 'AI 助手'}</div>
          <div class="mb_msg_bubble">${mb_escape(mb_item.content)}</div>
        </div>
      </div>`);
  });
}

function mb_ai_show_typing() {
  const mb_list_el = document.getElementById('mb_ai_list');
  mb_list_el.insertAdjacentHTML('beforeend', `
    <div class="mb_msg" id="mb_ai_typing">
      ${mb_avatar_html('purple', 'ai', 'mb_msg_avatar')}
      <div class="mb_msg_body">
        <div class="mb_msg_name">AI 助手正在思考</div>
        <div class="mb_typing"><i></i><i></i><i></i></div>
      </div>
    </div>`);
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

async function mb_ai_send(mb_text) {
  const mb_input = document.getElementById('mb_ai_input');
  const mb_content = (mb_text || mb_input.value).trim();
  if (!mb_content || mb_ai_busy) return;
  mb_input.value = '';
  mb_ai_busy = true;
  const mb_history = mb_ai_history.slice(-10);
  mb_ai_history.push({ role: 'user', content: mb_content });
  mb_ai_save_history();
  mb_ai_render();
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  mb_ai_show_typing();

  const mb_result = await mb_post('/api/ai/chat', {
    mb_content,
    mb_history
  });
  const mb_typing = document.getElementById('mb_ai_typing');
  if (mb_typing) mb_typing.remove();
  mb_ai_busy = false;
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_toast('AI 助手暂时不可用');
    return;
  }
  mb_ai_history.push({ role: 'assistant', content: mb_result.data.mb_reply });
  mb_ai_save_history();
  mb_ai_render();
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  console.log('[mb_ai] AI 回复来源：', mb_result.data.mb_source);
}

window.addEventListener('DOMContentLoaded', () => {
  mb_ai_load_history();
  mb_ai_render();
  document.getElementById('mb_ai_send').addEventListener('click', () => mb_ai_send());
  document.getElementById('mb_ai_input').addEventListener('keydown', (mb_event) => {
    if (mb_event.key === 'Enter') mb_ai_send();
  });
  document.getElementById('mb_back_btn').addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  });
  document.getElementById('mb_ai_clear').addEventListener('click', () => {
    mb_ai_history = [];
    localStorage.removeItem(mb_ai_key);
    window.location.reload();
  });
  document.querySelectorAll('.mb_ai_suggest').forEach((mb_button) => {
    mb_button.addEventListener('click', () => mb_ai_send(mb_button.dataset.mbText));
  });
  mb_bind_scroll_effects(document.getElementById('mb_header'), null);
});
