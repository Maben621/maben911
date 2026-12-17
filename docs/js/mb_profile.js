// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 个人中心：用户资料展示与编辑、退出登录

let mb_profile_user = null;

function mb_render_profile(mb_user) {
  const mb_name_el = document.getElementById('mb_profile_name');
  const mb_avatar_el = document.getElementById('mb_profile_avatar');
  const mb_company_el = document.getElementById('mb_profile_company');
  const mb_signature_el = document.getElementById('mb_profile_signature');
  const mb_login_link = document.getElementById('mb_profile_login_link');
  const mb_role_tag = document.getElementById('mb_profile_role_tag');
  if (mb_role_tag) mb_role_tag.textContent = mb_user && mb_user.mb_role === 'admin' ? '管理员' : '游客';
  if (!mb_user) {
    mb_name_el.textContent = '未登录';
    mb_company_el.textContent = '登录后可同步通讯录与工作台';
    mb_signature_el.textContent = '暂无个性签名';
    mb_login_link.textContent = '去登录';
    mb_login_link.href = 'login.html?redirect=profile.html';
    return;
  }
  mb_name_el.textContent = mb_user.mb_name;
  mb_avatar_el.className = `mb_avatar mb_avatar_${mb_valid_color(mb_user.mb_avatar)} mb_avatar_lg`;
  mb_company_el.textContent = mb_user.mb_company || '暂无组织信息';
  mb_signature_el.textContent = mb_user.mb_signature || '暂无个性签名';
  mb_login_link.textContent = '已登录';
  mb_login_link.href = 'about.html';
  mb_login_link.style.color = '#20b26c';
}

async function mb_load_profile() {
  const mb_user = mb_get_user();
  if (!mb_get_token()) {
    mb_render_profile(null);
    return;
  }
  mb_render_profile(mb_user);
  const mb_result = await mb_api('/api/user/profile');
  if (mb_result.code === 0 && mb_result.data) {
    mb_profile_user = mb_result.data;
    mb_save_login(mb_get_token(), {
      mb_name: mb_result.data.mb_name,
      mb_avatar: mb_result.data.mb_avatar,
      mb_phone: mb_result.data.mb_phone,
      mb_role: mb_result.data.mb_role || 'guest'
    });
    mb_render_profile(mb_result.data);
    console.log('[mb_profile] 资料加载完成', mb_result.data);
  }
}

function mb_open_edit_modal() {
  if (!mb_get_token()) {
    mb_toast('请先登录');
    setTimeout(() => {
      window.location.href = 'login.html?redirect=profile.html';
    }, 600);
    return;
  }
  const mb_user = mb_profile_user || {};
  document.getElementById('mb_edit_name').value = mb_user.mb_name || '';
  document.getElementById('mb_edit_company').value = mb_user.mb_company || '';
  document.getElementById('mb_edit_signature').value = mb_user.mb_signature || '';
  document.getElementById('mb_edit_modal').classList.add('mb_modal_mask_open');
}

async function mb_save_profile() {
  const mb_name = document.getElementById('mb_edit_name').value.trim();
  if (mb_name.length < 2 || mb_name.length > 10) {
    mb_toast('姓名长度需为 2-10 个字符');
    return;
  }
  const mb_result = await mb_put('/api/user/profile', {
    mb_name,
    mb_company: document.getElementById('mb_edit_company').value.trim(),
    mb_signature: document.getElementById('mb_edit_signature').value.trim()
  });
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_toast(mb_result.msg || '保存失败');
    return;
  }
  mb_profile_user = mb_result.data;
  mb_save_login(mb_get_token(), {
    mb_name: mb_result.data.mb_name,
    mb_avatar: mb_result.data.mb_avatar,
    mb_phone: mb_result.data.mb_phone,
    mb_role: mb_result.data.mb_role || 'guest'
  });
  mb_render_profile(mb_profile_user);
  document.getElementById('mb_edit_modal').classList.remove('mb_modal_mask_open');
  mb_toast('资料已保存');
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mb_edit_profile').addEventListener('click', mb_open_edit_modal);
  document.getElementById('mb_edit_cancel').addEventListener('click', () => {
    document.getElementById('mb_edit_modal').classList.remove('mb_modal_mask_open');
  });
  document.getElementById('mb_edit_save').addEventListener('click', mb_save_profile);
  document.getElementById('mb_logout_cell').addEventListener('click', () => {
    if (!mb_get_token()) {
      mb_toast('当前未登录');
      return;
    }
    mb_logout();
  });
  document.querySelectorAll('[data-mb-action]').forEach((mb_cell) => {
    mb_cell.addEventListener('click', () => {
      mb_toast(`${mb_cell.querySelector('.mb_cell_title').textContent}为界面演示`);
    });
  });
  mb_bind_scroll_effects(document.getElementById('mb_header'), null);
  mb_load_profile();
});
