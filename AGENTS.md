# AGENTS.md

> AI 代理协作本仓库时的指引。目标：让任何接手的 Agent 快速理解项目结构、约定与"代码在哪"，避免重复踩坑。

---

## 1. 项目是什么

《高级网页设计》课程的**课堂实践导航站** + Swiper 练习合集。面向授课教师查看成果与学生现场演示。

- **作者**：马奔
- **技术栈**：原生 HTML5 + CSS3 + 原生 JavaScript，**无框架、无构建工具、无 npm**
- **第三方库**：Swiper（本地 `swiper/` 目录 + CDN 两种引入方式并存）
- **运行**：直接用浏览器打开任意 `.html` 即可，无需启动服务
- **部署**：Netlify / GitHub Pages，纯静态

---

## 2. 目录结构（重要：有两套副本）

本仓库存在**根目录**与 `web-design-class/` **两套内容**，修改时务必同步：

```
d:\.trae1\                      ← 工作区根（主力，先改这里）
├── index.html                  站点首页 / 导航入口
├── task1.html                  任务一：提示词对比验证（cube 轮播）
├── task2.html                  任务二：Swiper creative 电影墙
├── task3.html                  任务三：加展品 + parallax 视差
├── swiper-task.html            Swiper 综合练习页（演示一~四，含任务二/三的真实运行代码）
├── news-tabs.html              旧版新闻标签页（参考/遗留）
├── prompt.md                   任务一提示词原文（从 task1.html 抽取）
├── swiper-imgs\                任务演示用图（6 张 AI 生成展品图）
│   ├── c919_1.jpg  fast_1.jpg  fendouzhe_1.jpg
│   ├── fuxing_1.jpg  tiangong_1.jpg  modu_1.jpg(爱达·魔都号)
├── images\                     旧站点素材（a/b/c 系列图、gif）
├── js\tabs.js                  旧标签页脚本
├── db\db.json                  遗留数据（一般不动）
├── swiper\                     Swiper 库源码 + 官方 demo（学习参考，勿改库源码）
│   ├── demo\257-effect-creative.html   ← 任务二参考
│   └── demo\360-parallax.html          ← 任务三参考
├── rules\superpowers.md        第三方 superpowers 系统的引导（与本项目无关，勿动）
└── web-design-class\           ← 第二套副本（结构同上，含 5 个基础子页 + spec.md）
    ├── index.html / html-basic.html / self-intro.html
    ├── box-model.html / image-text.html / catch-ball.html
    ├── task1.html / task2.html / task3.html
    ├── swiper-imgs\            ← 与根目录 swiper-imgs 内容一致，需同步
    └── spec.md                 ← 完整需求规格说明书（项目真相源）
```

> ⚠️ `task1/2/3.html` 和 `swiper-imgs\` 在根目录与 `web-design-class\` 各有一份。**改了其中一处，另一处必须同步**，否则部署出来会不一致。

---

## 3. 关键约定

1. **单文件结构**：CSS 与 JS 内联在各自 HTML 的 `<style>` / `<script>` 中，不拆外部 `.css`/`.js`（便于直接打开与部署）。
2. **语言**：页面文案、注释、提交信息均使用**中文**。
3. **Swiper 引入**：`swiper-task.html` 用本地 `swiper/swiper-bundle.min.js`；`task1/2/3.html` 用 CDN（如 `https://cdn.jsdelivr.net/npm/swiper@11/...`）。
4. **图片**：任务演示图统一放 `swiper-imgs\`，HTML 用**相对路径**引用（`swiper-imgs/xxx.jpg`），不要用远程生成接口 URL 做长期图源（不稳定）。
5. **不要改 `swiper\` 库源码**：那是第三方库 + 官方 demo，只作学习参考。
6. **视觉风格**：简约白底，主色 `#1d5bbf` / `#3b82f6`，字体 `"Microsoft YaHei", "PingFang SC", system-ui, sans-serif`，圆角 8–16px，hover 动效克制。

---

## 4. 代码位置速查（反复被问，固化在此）

### 任务二（creative 电影墙）

| 内容 | 位置 |
|------|------|
| 演示四"creative"按钮 HTML | `swiper-task.html` 约 L283 |
| 切换时注入 `creativeEffect`（prev/next transform，**真正运行的代码**） | `swiper-task.html` 约 L416–L423 |
| 任务二页 Live 演示 JS（`buildCreativeConfig`、8°/20° 切换） | `task2.html` 底部 `<script>` 约 L208–L236 |
| 页面里展示给读者看的代码片段（非运行） | `task2.html` 约 L124–L133 |

### 任务三（加展品 + parallax 视差）

| 内容 | 位置 |
|------|------|
| 光影展 `#wySw1` 6 张 slide + `data-swiper-parallax` 标记（**真正运行的代码**） | `swiper-task.html` 约 L179–L187 |
| 初始化开启 `parallax: true` | `swiper-task.html` 约 L375–L376 |
| 任务三页 Live 演示（`buildParallaxConfig`、delay 切换 1500/3000/5000） | `task3.html` 底部 `<script>` 约 L264–L291 |
| 展品图 | `swiper-imgs/modu_1.jpg`（爱达·魔都号，AI 生成） |

> 行号可能因编辑微调，以实际文件为准；用关键词 `creativeEffect`、`data-swiper-parallax`、`buildCreativeConfig`、`buildParallaxConfig` 搜索最可靠。

---

## 5. 常见任务操作

- **新增/替换展品图**：用 AI 生成横版 16:9 图 → 保存为 `swiper-imgs/<name>.jpg` → 根目录与 `web-design-class/swiper-imgs/` 各放一份（同名覆盖），HTML 引用不用改。
- **调整视差强度**：改 `data-swiper-parallax` 的值（图片负值=远景慢移，标题正值=近景快移，幅度越大视差越强）。两处 `task3.html` + `swiper-task.html` 都要改，并同步页面里的说明文字。
- **本地预览**：直接双击打开 `.html`；若涉及相对路径资源，建议用 `python -m http.server` 起个静态服务再访问。
- **推送到 GitHub**：仓库 `git@github.com:Maben621/maben911.git`，默认分支 `main`。

---

## 6. 注意事项 / 避坑

- **验证 AI 给的代码**：不要无脑照搬。任务二、任务三都踩过坑——AI 首答常漏关键项（如 `disableOnInteraction: false`、`data-swiper-parallax` 属性），必须本地打开验证生效，不生效就追问 AI。
- **改副本要成对**：根目录 ≠ `web-design-class/`，漏改一处就会出现"我改了但页面没变"。
- **`rules/superpowers.md` 不是本项目规则**：它是外部 superpowers 工具的引导文件，与本课程项目无关，不要把它当作项目规范去修改。
- 提交信息用中文，描述清楚改了什么（例：`feat: 加强任务三视差幅度 -25%/70%`）。
