/**
 * Tabs —— 可复用的选项卡组件
 * ------------------------------------------------------------------
 * 用法一（自动初始化）：在容器上加 data-tabs，页面加载后自动生效。
 *   <div class="tabs" data-tabs>
 *     <ul class="tab-nav">
 *       <li class="tab-nav__item active" data-target="#pane-1">选项一</li>
 *       <li class="tab-nav__item" data-target="#pane-2">选项二</li>
 *     </ul>
 *     <div class="tab-panes">
 *       <div class="tab-pane active" id="pane-1">内容一</div>
 *       <div class="tab-pane" id="pane-2">内容二</div>
 *     </div>
 *   </div>
 *
 * 用法二（手动初始化，可复用到任意多个选项卡组）：
 *   new Tabs('.my-tabs', { trigger: 'mouseover' });
 *
 * 核心逻辑：点击时先清除「所有」选项卡的选中状态，再给当前项加选中态。
 * 面板通过导航项的 data-target（选择器）映射显示。
 */
(function (window) {
  'use strict';

  /**
   * @param {HTMLElement|string} container 选项卡容器或其选择器
   * @param {Object} [options]
   * @param {string} [options.activeClass='active'] 选中态类名
   * @param {string} [options.nav='.tab-nav__item']  导航项选择器
   * @param {string} [options.pane='.tab-pane']      面板选择器
   * @param {string} [options.trigger='click']       触发事件：click / mouseover
   */
  function Tabs(container, options) {
    if (typeof container === 'string') {
      container = document.querySelector(container);
    }
    if (!container || !container.nodeType) {
      return;
    }
    // 防止重复初始化（外部脚本与页面内联防御调用可能各执行一次），避免重复绑定事件
    if (container.getAttribute('data-tabs-init')) { return; }
    container.setAttribute('data-tabs-init', '1');

    options = options || {};
    var activeClass = options.activeClass || 'active';
    var navSelector = options.nav || '.tab-nav__item';
    var paneSelector = options.pane || '.tab-pane';
    var trigger = options.trigger || 'click';

    var navItems = toArray(container.querySelectorAll(navSelector));
    var panes = toArray(container.querySelectorAll(paneSelector));

    /**
     * 切换选中状态：
     * 1. 清除所有选项卡（导航 + 面板）的选中状态
     * 2. 设置当前导航项及其对应面板为选中状态
     * @param {HTMLElement} navEl 当前点击的导航项
     */
    function setActive(navEl) {
      if (!navEl) { return; }

      // 1. 清除所有选项卡的选中状态
      navItems.forEach(function (item) {
        item.classList.remove(activeClass);
      });
      panes.forEach(function (pane) {
        pane.classList.remove(activeClass);
      });

      // 2. 设置当前元素的选中状态
      navEl.classList.add(activeClass);
      var target = navEl.getAttribute('data-target');
      if (target) {
        var pane = container.querySelector(target);
        if (pane) {
          pane.classList.add(activeClass);
        }
      }
    }

    /**
     * 事件监听：在容器上做事件委托，兼容动态新增的导航项。
     * 触发后调用 setActive，执行「清除所有 -> 设当前」。
     */
    container.addEventListener(trigger, function (e) {
      var navEl = closest(e.target, navSelector, container);
      if (!navEl) { return; }
      if (e.cancelable) { e.preventDefault(); }
      setActive(navEl);
    });

    // 初始化：优先激活已带 active 的导航项；否则默认激活第一个。
    var defaultActive = container.querySelector(navSelector + '.' + activeClass);
    setActive(defaultActive || navItems[0]);

    // 暴露实例方法，便于外部主动切换
    this.container = container;
    this.setActive = setActive;
    this.navItems = navItems;
  }

  // —— 工具函数 —— //
  function toArray(nodeList) {
    return Array.prototype.slice.call(nodeList);
  }

  // 兼容旧浏览器的 closest 实现（向上找到匹配选择器的祖先，直到 container）
  function closest(el, selector, root) {
    while (el && el !== root) {
      if (el.nodeType === 1 && matches(el, selector)) {
        return el;
      }
      el = el.parentNode;
    }
    return null;
  }

  function matches(el, selector) {
    var fn = el.matches || el.webkitMatchesSelector || el.msMatchesSelector;
    return fn ? fn.call(el, selector) : false;
  }

  /**
   * 自动初始化：扫描所有带 [data-tabs] 的容器并实例化。
   * 可传 root 限定范围（默认 document）。
   */
  Tabs.autoInit = function (root) {
    root = root || document;
    var list = root.querySelectorAll('[data-tabs]');
    toArray(list).forEach(function (el) {
      new Tabs(el);
    });
  };

  // DOM 就绪后自动初始化（兼容两种加载方式）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      Tabs.autoInit();
    });
  } else {
    Tabs.autoInit();
  }

  window.Tabs = Tabs;
})(window);
