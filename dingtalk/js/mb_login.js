// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 登录页：手机号分步登录、表单校验、密码显示切换、canvas 背景动画

const mb_login_phone_reg = /^1[3-9]\d{9}$/;
let mb_login_phone = '';

function mb_show_phone_error(mb_message) {
  const mb_tip = document.getElementById('mb_phone_tip');
  if (!mb_message) {
    mb_tip.style.display = 'none';
    return;
  }
  mb_tip.textContent = mb_message;
  mb_tip.style.display = 'block';
}

function mb_update_next_button() {
  const mb_phone = document.getElementById('mb_phone_input').value.trim();
  const mb_agreed = document.getElementById('mb_login_agree_label').classList.contains('mb_checkbox_checked');
  document.getElementById('mb_phone_next').disabled = !(mb_login_phone_reg.test(mb_phone) && mb_agreed);
}

function mb_go_password_step() {
  const mb_phone = document.getElementById('mb_phone_input').value.trim();
  if (!mb_login_phone_reg.test(mb_phone)) {
    mb_show_phone_error('请输入 11 位有效手机号');
    return;
  }
  if (!document.getElementById('mb_login_agree_label').classList.contains('mb_checkbox_checked')) {
    mb_show_phone_error('请先阅读并同意服务协议与隐私权政策');
    return;
  }
  mb_login_phone = mb_phone;
  document.getElementById('mb_step_phone').style.display = 'none';
  document.getElementById('mb_step_password').style.display = 'block';
  document.getElementById('mb_login_phone_label').textContent = `手机号 ${mb_phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}`;
  document.getElementById('mb_password_input').focus();
}

async function mb_submit_login() {
  const mb_password = document.getElementById('mb_password_input').value;
  const mb_tip = document.getElementById('mb_password_tip');
  if (mb_password.length < 6) {
    mb_tip.textContent = '密码至少 6 位';
    mb_tip.style.display = 'block';
    return;
  }
  mb_tip.style.display = 'none';
  const mb_result = await mb_post('/api/user/login', {
    mb_phone: mb_login_phone,
    mb_password
  });
  if (mb_result.code !== 0 || !mb_result.data) {
    mb_tip.textContent = mb_result.msg || '登录失败';
    mb_tip.style.display = 'block';
    return;
  }
  mb_save_login(mb_result.data.mb_token, mb_result.data.mb_user);
  console.log('[mb_login] 登录成功', mb_result.data.mb_user);
  mb_toast('登录成功');
  setTimeout(() => {
    let mb_target = mb_redirect_target();
    if (mb_target.indexOf('admin.html') === 0 && mb_result.data.mb_user.mb_role !== 'admin') {
      mb_target = 'index.html';
    }
    window.location.href = mb_target;
  }, 500);
}

window.addEventListener('DOMContentLoaded', () => {
  mb_start_canvas(document.getElementById('mb_login_canvas'));

  const mb_phone_input = document.getElementById('mb_phone_input');
  mb_phone_input.addEventListener('input', () => {
    mb_show_phone_error('');
    mb_update_next_button();
  });

  document.getElementById('mb_login_agree_label').addEventListener('click', (mb_event) => {
    if (mb_event.target.tagName === 'A') return;
    const mb_label = document.getElementById('mb_login_agree_label');
    mb_label.classList.toggle('mb_checkbox_checked');
    mb_update_next_button();
  });

  document.getElementById('mb_phone_next').addEventListener('click', mb_go_password_step);

  document.getElementById('mb_back_phone').addEventListener('click', () => {
    document.getElementById('mb_step_password').style.display = 'none';
    document.getElementById('mb_step_phone').style.display = 'block';
  });

  document.getElementById('mb_password_eye').addEventListener('click', () => {
    const mb_password_input = document.getElementById('mb_password_input');
    const mb_is_password = mb_password_input.type === 'password';
    mb_password_input.type = mb_is_password ? 'text' : 'password';
    document.querySelector('#mb_password_eye use')
      .setAttribute('href', `fonts/mb_iconfont.svg#${mb_is_password ? 'mb_icon_eye_off' : 'mb_icon_eye'}`);
  });

  document.getElementById('mb_fill_demo').addEventListener('click', () => {
    document.getElementById('mb_password_input').value = '123456';
    mb_toast('已填入演示密码，点击登录即可');
  });

  document.getElementById('mb_login_form').addEventListener('submit', (mb_event) => {
    mb_event.preventDefault();
    mb_submit_login();
  });

  mb_update_next_button();
});
