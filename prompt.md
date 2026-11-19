# 任务一 · 提示词工程师：让 AI 听懂需求

> 本任务不写代码，写提示词。把需求"翻译"给 AI，让它生成 `new Swiper('#wySw4', {...})` 配置。
> 硬性要求：至少迭代 **2 轮**提示词，保留每轮提示词与 AI 回答，亲自粘进页面验证每项需求。

## 原始需求

让 AI 生成 `new Swiper('#wySw4', {...})` 配置，满足：

1. **无缝循环**（loop）
2. **3.2 秒自动翻页，且手动操作后不停止**（autoplay）
3. **圆点分页器可点击**（pagination）
4. **初始效果为 cube**（effect）

---

## 第 1 轮

### 我的提示词（第 1 轮）

```
帮我生成一个 Swiper 初始化代码，挂载到 #wySw4 上。需求：循环播放；每 3.2 秒自动翻页；底部有圆点分页器，并且可以点击圆点跳转；初始切换效果用 cube（3D 立方体）。请只给我 new Swiper('#wySw4', {...}) 这段代码。
```

### AI 回答（第 1 轮）

```js
new Swiper('#wySw4', {
  loop: true,
  effect: 'cube',
  speed: 800,
  autoplay: { delay: 3200 },
  pagination: { el: '#wyPag4', clickable: true }
});
```

### 第 1 轮的遗漏（验证后发现）

需求②要求"手动操作后自动播放不停止"，但 AI 的 `autoplay` 里只写了 `delay`，**没写 `disableOnInteraction: false`**。Swiper 默认该值为 true —— 只要用户手动拖一下或点一下，自动播放就停了，不满足需求②。

### 验证结果（第 1 轮，粘进页面实测）

| 需求 | 结果 | 一句话结论 |
|------|------|------------|
| ① 无缝循环 loop | ✅ 通过 | 最后一张继续翻能回到第一张 |
| ② 3.2s 自动翻页 & 手动后不停止 | ❌ 未通过 | 自动翻页正常，但鼠标拖一下之后就不再自动翻了 |
| ③ 圆点可点击 | ✅ 通过 | 点圆点能跳转到对应图片 |
| ④ 初始效果 cube | ✅ 通过 | 切换时是 3D 立方体翻转效果 |

> 浏览器实测证据：第 1 轮 activeIndex 自动从 0 走到 2，手动 slideNext 后再等 5 秒，index 停在 2 不再前进 → 自动播放已停止。

---

## 第 2 轮

### 我的提示词（第 2 轮，明确指出遗漏）

```
你给的代码漏了一个需求：手动操作之后自动播放不能停止。请在 autoplay 里加上 disableOnInteraction: false，其余配置（loop、delay:3200、pagination 可点击、effect:'cube'）保持不变，重新给出完整的 new Swiper('#wySw4', {...}) 代码。
```

### AI 回答（第 2 轮，已修正）

```js
new Swiper('#wySw4', {
  loop: true,
  effect: 'cube',
  speed: 800,
  autoplay: { delay: 3200, disableOnInteraction: false },
  pagination: { el: '#wyPag4', clickable: true }
});
```

### 修正点

在 `autoplay` 中增加 `disableOnInteraction: false`，使用户拖动 / 点击圆点后自动播放仍继续，满足需求②。

### 验证结果（第 2 轮，粘进页面实测）

| 需求 | 结果 | 一句话结论 |
|------|------|------------|
| ① 无缝循环 loop | ✅ 通过 | 循环不断，到头自动回第一张 |
| ② 3.2s 自动翻页 & 手动后不停止 | ✅ 通过 | 拖动 / 点圆点松手后，等几秒仍继续自动翻 |
| ③ 圆点可点击 | ✅ 通过 | 点哪个圆点跳哪张 |
| ④ 初始效果 cube | ✅ 通过 | 3D 立方体翻转，效果正确 |

> 浏览器实测证据：第 2 轮手动 slideNext 后再等 5 秒，activeIndex 继续从 3 推进到 4 → 自动播放恢复并继续运行。

---

## 答辩抽问准备

**Q1：你的第一版提示词漏掉了哪个需求？**
A：漏掉了需求②"手动操作后自动播放不停止"。AI 第一版的 autoplay 只写了 delay:3200，没有 disableOnInteraction: false。

**Q2：你是怎么在第二轮里"说清楚"的？**
A：明确指出具体缺哪一项（"手动操作之后自动播放不能停止"），并点名要加的参数 disableOnInteraction: false；同时强调"其余配置保持不变"，避免 AI 把原本正确的 loop / effect / pagination 改坏。

**Q3：AI 第一次给的代码错在哪？**
A：autoplay 里缺少 disableOnInteraction: false。Swiper 中该参数默认为 true（用户一交互就停），所以虽然自动翻页本身能跑，但只要手动拖一下或点一下圆点，自动播放就停了，不满足"手动操作后不停止"。
