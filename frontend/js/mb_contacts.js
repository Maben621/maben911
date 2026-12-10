// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 通讯录首页：好友头像预览与入口跳转

function mb_render_friend_avatars(mb_list) {
  const mb_box = document.getElementById('mb_friend_avatars');
  if (!mb_list.length) {
    mb_box.innerHTML = '<span class="mb_section_more">暂无好友数据</span>';
    return;
  }
  const mb_colors = ['blue', 'orange', 'green', 'purple', 'pink', 'cyan'];
  mb_box.innerHTML = mb_list.slice(0, 8).map((mb_item, mb_index) => `
    <a href="list.html" style="display:flex;flex-direction:column;align-items:center;gap:4px;margin:0 10px 8px 0;width:48px;">
      <span class="mb_avatar mb_avatar_${mb_colors[mb_index % mb_colors.length]} mb_avatar_round" style="width:46px;height:46px;">
        ${mb_icon('mine')}
      </span>
      <span style="font-size:10.5px;color:#5b6270;max-width:48px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
        ${mb_escape(mb_item.mb_name)}
      </span>
    </a>`).join('');
}

async function mb_load_friends() {
  const mb_result = await mb_api('/api/contact/list?page=1&size=8');
  if (mb_result.code !== 0 || !mb_result.data) return;
  mb_render_friend_avatars(mb_result.data.mb_list || []);
  console.log('[mb_contacts] 好友预览加载完成', mb_result.data.mb_total);
}

window.addEventListener('DOMContentLoaded', () => {
  mb_sync_header_user();
  document.querySelectorAll('[data-mb-tip]').forEach((mb_cell) => {
    mb_cell.addEventListener('click', () => mb_toast(`${mb_cell.dataset.mbTip}为界面演示`));
  });
  mb_bind_scroll_effects(document.getElementById('mb_header'), null);
  mb_load_friends();
});
