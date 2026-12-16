// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 注册页：姓名 / 手机号 / 密码校验，注册成功后自动登录

const mb_register_phone_reg = /^1[3-9]\d{9}$/;

function mb_register_tip(mb_id, mb_message) {
  const mb_el = document.getElementById(mb_id);
  if (!mb_message) {
    mb_el.style.display = 'none';
    return false;
  }
  mb_el.textContent = mb_message;
  mb_el.style.display = 'block';
  return true;
}

async function mb_submit_register() {
  const mb_name = document.getElementById('mb_register_name').value.trim();
  const mb_phone = document.getElementById('mb_register_phone').value.trim();
  const mb_password = document.getElementById('mb_register_password').value;
  const mb_agreed = document.getElementById('mb_register_agree_label').classList.contains('mb_checkbox_checked');

  if (mb_name.length < 2 || mb_name.length > 10) {
    mb_register_tip('mb_name_tip', '姓名长度需为 2-10 个字符');
    return;
  }
  mb_register_tip('mb_name_tip', '');
  if (!mb_register_phone_reg.test(mb_phone)) {
    mb_register_tip('mb_register_phone_tip', '请输入 11 位有效手机号');
    return;
  }
  mb_register_tip('mb_register_phone_tip', '');
  if (mb_password.length < 6 || mb_password.length > 20) {
    mb_register_tip('mb_password_tip', '密码长度需为 6-20 位');
    return;
  }
  mb_register_tip('mb_password_tip', '');
  if (!mb_agreed) {
    mb_toast('请先阅读并同意服务协议与隐私权政策');
    return;
  }

  const mb_result = await mb_post('/api/user/register', {
    mb_name,
    mb_phone,
    mb_password
  });
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_toast(mb_result.msg || '注册失败');
    return;
  }
  mb_save_login(mb_result.data.mb_token, mb_result.data.mb_user);
  console.log('[mb_register] 注册成功', mb_result.data.mb_user);
  mb_toast('注册成功，正在进入钉钉');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 600);
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mb_register_agree_label').addEventListener('click', (mb_event) => {
    if (mb_event.target.tagName === 'A') return;
    document.getElementById('mb_register_agree_label').classList.toggle('mb_checkbox_checked');
  });

  document.getElementById('mb_register_eye').addEventListener('click', () => {
    const mb_input = document.getElementById('mb_register_password');
    const mb_is_password = mb_input.type === 'password';
    mb_input.type = mb_is_password ? 'text' : 'password';
    document.querySelector('#mb_register_eye use')
      .setAttribute('href', `fonts/mb_iconfont.svg#${mb_is_password ? 'mb_icon_eye_off' : 'mb_icon_eye'}`);
  });

  document.getElementById('mb_register_form').addEventListener('submit', (mb_event) => {
    mb_event.preventDefault();
    mb_submit_register();
  });
});
