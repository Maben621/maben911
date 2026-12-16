// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 会话详情页：URL 传参取 id、聊天记录渲染、发送消息、AI 摘要

const mb_detail_state = {
  mb_id: 0,
  mb_conversation: null,
  mb_messages: [],
  mb_user: null
};

function mb_avatar_color_by_name(mb_name) {
  const mb_colors = ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'];
  let mb_sum = 0;
  String(mb_name || '').split('').forEach((mb_char) => {
    mb_sum += mb_char.charCodeAt(0);
  });
  return mb_colors[mb_sum % mb_colors.length];
}

function mb_message_html(mb_item) {
  const mb_is_self = mb_detail_state.mb_user && mb_item.mb_sender === mb_detail_state.mb_user.mb_name;
  const mb_icon_name = mb_item.mb_msg_type === 'file' ? 'folder' : (mb_item.mb_msg_type === 'image' ? 'play' : 'mine');
  return `
    <div class="mb_msg${mb_is_self ? ' mb_msg_self' : ''}">
      ${mb_avatar_html(mb_avatar_color_by_name(mb_item.mb_sender), mb_icon_name, 'mb_msg_avatar')}
      <div class="mb_msg_body">
        <div class="mb_msg_name">${mb_escape(mb_item.mb_sender)}</div>
        <div class="mb_msg_bubble">${mb_escape(mb_item.mb_content)}</div>
        <div class="mb_msg_time">${mb_format_time(mb_item.mb_time)}</div>
      </div>
    </div>`;
}

function mb_render_messages() {
  const mb_list_el = document.getElementById('mb_chat_list');
  if (!mb_detail_state.mb_messages.length) {
    mb_list_el.innerHTML = mb_empty_html('暂无聊天记录，发一条消息试试');
    return;
  }
  mb_list_el.innerHTML = mb_detail_state.mb_messages.map(mb_message_html).join('');
}

async function mb_load_detail() {
  const mb_params = new URLSearchParams(window.location.search);
  const mb_id = Number(mb_params.get('id'));
  if (!mb_id) {
    document.getElementById('mb_chat_list').innerHTML = mb_empty_html('缺少会话 id 参数');
    return;
  }
  mb_detail_state.mb_id = mb_id;
  mb_detail_state.mb_user = mb_get_user();
  const mb_result = await mb_api(`/api/conversation/detail?id=${mb_id}`);
  if (mb_result.code !== 0 || !mb_result.data) {
    document.getElementById('mb_chat_list').innerHTML = mb_empty_html('会话不存在或已删除');
    return;
  }
  mb_detail_state.mb_conversation = mb_result.data.mb_conversation;
  mb_detail_state.mb_messages = mb_result.data.mb_messages || [];
  const mb_conv = mb_detail_state.mb_conversation;
  document.getElementById('mb_conv_title').textContent = mb_conv.mb_title;
  document.getElementById('mb_conv_sub').textContent =
    `${mb_conv.mb_type} · ${mb_conv.mb_member_count} 人`;
  mb_render_messages();
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  console.log('[mb_detail] 会话详情加载完成', mb_conv, '消息数：', mb_detail_state.mb_messages.length);
}

async function mb_send_message() {
  const mb_input = document.getElementById('mb_chat_input');
  const mb_content = mb_input.value.trim();
  if (!mb_content) {
    mb_toast('请输入消息内容');
    return;
  }
  const mb_user = mb_get_user();
  if (!mb_user) {
    mb_toast('请先登录后再发送消息');
    setTimeout(() => {
      window.location.href = `login.html?redirect=${encodeURIComponent(`detail.html?id=${mb_detail_state.mb_id}`)}`;
    }, 700);
    return;
  }
  mb_input.value = '';
  const mb_result = await mb_post('/api/conversation/message', {
    mb_conv_id: mb_detail_state.mb_id,
    mb_content
  });
  if (mb_result.code !== 0 || !mb_result.data) return;
  mb_detail_state.mb_messages.push(mb_result.data);
  mb_render_messages();
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

async function mb_open_summary() {
  const mb_modal = document.getElementById('mb_summary_modal');
  const mb_text = document.getElementById('mb_summary_text');
  mb_modal.classList.add('mb_modal_mask_open');
  mb_text.textContent = 'AI 正在阅读聊天记录，请稍候...';
  const mb_result = await mb_post('/api/ai/summary', { mb_conv_id: mb_detail_state.mb_id });
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_text.textContent = '摘要生成失败，请稍后重试。';
    return;
  }
  const mb_source = mb_result.data.mb_source === 'llm' ? '大模型生成' : '本地演示摘要';
  mb_text.textContent = `${mb_result.data.mb_summary}\n\n（来源：${mb_source}）`;
  console.log('[mb_detail] AI 摘要', mb_result.data);
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mb_back_btn').addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  });
  document.getElementById('mb_send_btn').addEventListener('click', mb_send_message);
  document.getElementById('mb_chat_input').addEventListener('keydown', (mb_event) => {
    if (mb_event.key === 'Enter') mb_send_message();
  });
  document.getElementById('mb_summary_bar').addEventListener('click', mb_open_summary);
  document.getElementById('mb_summary_btn').addEventListener('click', mb_open_summary);
  document.getElementById('mb_summary_close').addEventListener('click', () => {
    document.getElementById('mb_summary_modal').classList.remove('mb_modal_mask_open');
  });
  document.getElementById('mb_summary_modal').addEventListener('click', (mb_event) => {
    if (mb_event.target.id === 'mb_summary_modal') {
      document.getElementById('mb_summary_modal').classList.remove('mb_modal_mask_open');
    }
  });
  document.getElementById('mb_more_btn').addEventListener('click', () => mb_toast('更多功能为界面演示'));
  document.getElementById('mb_voice_btn').addEventListener('click', () => mb_toast('语音输入为界面演示'));
  document.getElementById('mb_emoji_btn').addEventListener('click', () => mb_toast('表情面板为界面演示'));
  mb_load_detail();
});
