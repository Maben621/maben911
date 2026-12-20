/**
 * 可复用的 Tab 选项卡组件（原生 JS · 无依赖）
 *
 * 用法：
 *   <div data-tabs>
 *     <button data-tab="domestic" class="tab is-active">国内新闻</button>
 *     <button data-tab="provincial" class="tab">省内新闻</button>
 *     ...
 *     <div data-panel="domestic" class="panel is-active">...</div>
 *     <div data-panel="provincial" class="panel">...</div>
 *   </div>
 *   <script src="js/news-tabs.js"></script>
 *
 * 说明：
 *   - 页面加载后自动初始化所有带 data-tabs 属性的容器；
 *   - 选项卡通过 data-tab 与面板的 data-panel 按名称一一对应；
 *   - 选中态统一使用 is-active 类，样式由使用者自己的 CSS 决定；
 *   - 也可以手动调用 window.initTabs(容器元素) 初始化动态插入的容器。
 */
(function (window, document) {
  'use strict';

  /**
   * 初始化一个选项卡容器
   * @param {HTMLElement} root 带 data-tabs 属性的容器元素
   */
  function initTabs(root) {
    var tabs = root.querySelectorAll('[data-tab]');
    var panels = root.querySelectorAll('[data-panel]');
    if (!tabs.length || !panels.length) return;

    // 给每个选项卡绑定事件监听
    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.getAttribute('data-tab');

        // 第一步：清除所有选项卡的选中状态（面板也一并隐藏）
        Array.prototype.forEach.call(tabs, function (item) {
          item.classList.remove('is-active');
          item.setAttribute('aria-selected', 'false');
        });
        Array.prototype.forEach.call(panels, function (panel) {
          panel.classList.remove('is-active');
        });

        // 第二步：设置当前元素的选中状态，并显示对应的内容面板
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        Array.prototype.forEach.call(panels, function (panel) {
          if (panel.getAttribute('data-panel') === name) {
            panel.classList.add('is-active');
          }
        });
      });
    });
  }

  // 自动初始化页面上所有 [data-tabs] 容器
  function autoInit() {
    var roots = document.querySelectorAll('[data-tabs]');
    Array.prototype.forEach.call(roots, function (root) {
      initTabs(root);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }

  // 暴露到全局，便于复用时手动调用
  window.initTabs = initTabs;
})(window, document);
