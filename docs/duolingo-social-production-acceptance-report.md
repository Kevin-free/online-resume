# MOVE 01 社交平台入口生产验收

日期：2026-12-08（Asia/Shanghai）。结果：**PASS，已部署并在生产域名实际验收。**

## 部署

通过现有 `resume-ifree` 项目的 `main` Git 自动部署发布。功能提交为 `7caf6d40f11c41ad38a84710b2da432d7b645736`。Netlify 控制台显示 **Published**，构建耗时 20 秒，部署 ID 为 `6b1822a0878c4be4f332c28d`。

- [英文首页](https://me.kevintao1024.com/duolingo/)
- [中文首页](https://me.kevintao1024.com/zh/duolingo/)
- [MOVE 01 英文详情](https://me.kevintao1024.com/duolingo/work/iphone-duo/)
- [MOVE 01 中文详情](https://me.kevintao1024.com/zh/duolingo/work/iphone-duo/)
- [Netlify 发布记录](https://app.netlify.com/projects/resume-ifree/deploys/6b1822a0878c4be4f332c28d)

本报告、JSON 和截图在验收后单独提交，使用 `[skip netlify]`；该提交只保存验收证据，生产功能版本仍为以上提交。

## 生产验收

完整结果见 [生产验收 JSON](duolingo-social-production-test-results.json)。浏览器检查直接复用本地 42 项检查函数，仅替换生产 origin 和截图前缀。

| 检查 | 实际结果 |
| --- | --- |
| 主域名中英文首页、MOVE 01 详情 | 4 个页面均 HTTP 200，每页四个平台链接、四个内联 SVG 正确 |
| 旧域名 `me.ifree.love` | 中英文首页均 HTTP 200，显示新增入口，canonical 指向主域名 |
| CSS 与站点 JS | 路径和 SRI 与发布构建一致，资源均 HTTP 200，实际内容哈希通过 |
| 响应式布局 | 7 种尺寸 × 4 页，共 28 组通过，无横向溢出、按钮越界或重叠 |
| 四个平台链接 | 真实点击与 Enter 激活均打开完整原始 URL；小红书分享参数保留，新标签页无 opener |
| 图标、键盘与触控 | 四个图标可见；Tab 顺序、2px 可见焦点、至少 44px 点击高度均通过 |
| 点击统计 | 四次外链点击均保留 MOVE 01 及 external 事件字段 |
| 原有功能 | 线上视频实际播放通过；语言切换、禁用 JavaScript 展示、概念作品入口隐藏通过 |
| 浏览器检查总计 | 42 项通过，无页面异常、控制台错误或失败的站内资源 |
| 发布前构建与静态检查 | Hugo Extended 0.159.0 构建通过；1,198 项静态检查通过 |

尺寸为 1440×1000、1280×900、1024×768、768×1024、620×900、390×844、320×740。线上桌面和手机截图已人工复核。

主域名会注入既有 Cloudflare 统计脚本。资源对比检查按同源站点脚本核验构建指纹，并独立验证 CSS、JS 的实际内容 SRI。

外链检查在新标签页实际发起目标请求后拦截并核对 URL，未测试第三方平台的登录、审核或视频播放状态。

## 生产截图

| 页面 | 桌面 | 手机 |
| --- | --- | --- |
| 英文首页 | [截图](duolingo-social-production-screenshots/en-home-desktop.png) | [截图](duolingo-social-production-screenshots/en-home-mobile.png) |
| 中文 MOVE 01 详情 | [截图](duolingo-social-production-screenshots/zh-case-desktop.png) | [截图](duolingo-social-production-screenshots/zh-case-mobile.png) |
