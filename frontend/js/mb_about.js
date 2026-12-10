// 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
// 关于与帮助页：手风琴问答

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mb_back_btn').addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  });

  document.querySelectorAll('.mb_faq_question').forEach((mb_question) => {
    mb_question.addEventListener('click', () => {
      const mb_item = mb_question.closest('.mb_faq_item');
      const mb_was_open = mb_item.classList.contains('mb_faq_item_open');
      document.querySelectorAll('.mb_faq_item').forEach((mb_other) => {
        mb_other.classList.remove('mb_faq_item_open');
      });
      if (!mb_was_open) mb_item.classList.add('mb_faq_item_open');
    });
  });

  mb_bind_scroll_effects(document.getElementById('mb_header'), null);
});
