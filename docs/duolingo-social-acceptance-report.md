# MOVE 01 社交平台入口本地验收

日期：2026-12-08（Asia/Shanghai）。结果：**通过**。

生产上线后的实测另见 [生产验收记录](duolingo-social-production-acceptance-report.md)。

## 实现

- `/duolingo/` 与 `/zh/duolingo/`：入口位于 MOVE 01 的案例按钮下方，按国内、海外分组。
- MOVE 01 中英文详情页：入口位于作品信息下方。
- 微信视频号、小红书、X / Twitter、TikTok 均使用本地 SVG 图标、平台名称和外链箭头；保留用户提供的完整 URL，包括小红书分享参数。
- 链接使用新标签页、`noopener noreferrer`、可读的新标签页提示和至少 44px 高的点击区域；支持键盘操作与原有点击统计。
- 中英文内容更新为制作版本已在社媒分享。作品创意仍处于制作和后续测试阶段。

## 验收结果

| 检查 | 结果 |
| --- | --- |
| Hugo Extended 0.159.0 压缩构建 | 通过 |
| 现有静态检查 | 1,198 项通过，覆盖 20 页 |
| Playwright 浏览器检查 | 42 项通过 |
| 响应式布局 | 7 种尺寸 × 中英文首页、详情页，共 28 组通过 |
| 四个平台链接 | 原始 URL、分享参数、新标签页与无 opener 均通过 |
| 图标与交互 | 四个图标可见，无横向溢出、按钮越界或重叠，点击区域 ≥ 44px |
| 键盘与渐进增强 | Tab 顺序、可见焦点、Enter 打开、禁用 JavaScript 展示均通过 |
| 原有功能 | 视频播放、语言切换、点击统计通过；概念作品不显示社媒入口 |
| 浏览器异常与本地资源失败 | 0 |

尺寸为 1440×1000、1280×900、1024×768、768×1024、620×900、390×844、320×740。

外链验收通过拦截目标请求检查实际点击发起的新标签页 URL，未验证平台端的登录、审核或视频播放状态。构建保留原主题已有的 `.Site.Data` 弃用提示。

## 本地证据

本地开发服务为 `http://127.0.0.1:1313/duolingo/`。运行产物位于被 Git 忽略的 `output/playwright/`：

- [浏览器验收结果](../output/playwright/duolingo-social-browser-results.json)
- [静态检查结果](../output/playwright/duolingo-social-static-results.json)
- [中文桌面截图](../output/playwright/duolingo-social-zh-home-desktop.png) · [中文手机截图](../output/playwright/duolingo-social-zh-home-mobile.png)
- [英文桌面截图](../output/playwright/duolingo-social-en-home-desktop.png) · [英文手机截图](../output/playwright/duolingo-social-en-home-mobile.png)
- [中文详情手机截图](../output/playwright/duolingo-social-zh-case-mobile.png) · [英文详情手机截图](../output/playwright/duolingo-social-en-case-mobile.png)
