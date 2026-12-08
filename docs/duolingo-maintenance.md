# #DuoToMove 维护说明

这是现有 Hugo/Wowchemy 简历站的独立专题。首页和原有文章、项目页面继续使用原主题；专题只加载自己的 CSS 和原生 JavaScript，不引入应用框架、后端或数据库。

## 启动与构建

使用 **Hugo Extended 0.159.0**，与 `netlify.toml` 中的部署版本一致。

```sh
hugo server --bind 127.0.0.1 --port 1313 --disableFastRender --noHTTPCache
# http://127.0.0.1:1313/duolingo/
# http://127.0.0.1:1313/zh/duolingo/

hugo --gc --minify
```

生产构建输出至 `public/`。现有 Netlify 项目 `resume-ifree` 从 `main` 自动构建与发布，[me.kevintao1024.com](https://me.kevintao1024.com/) 为主域名，[me.ifree.love](https://me.ifree.love/) 为已有别名。专题 canonical、语言 alternates 与分享图地址根据 Hugo 的构建 BaseURL 生成。发布与线上实测见 `duolingo-production-acceptance-report.md`。

旧主题会产生 `.Site.Data` 弃用警告，基础构建时已存在；新专题使用 `hugo.Data`。

MOVE 01 社媒入口的上线版本、线上截图与实测结果见 [社媒入口生产验收记录](duolingo-social-production-acceptance-report.md)。

## 页面与内容

- `content/{en,zh}/duolingo/_index.md`：专题首页元数据。
- `content/{en,zh}/duolingo/work/<slug>/index.md`：每个 MOVE 的独立内容与元数据，使用 Hugo JSON front matter。
- `content/{en,zh}/duolingo/{strategy,lab}/index.md`：策略与实验室页面元数据。
- `data/duolingo/{en,zh}.json`：界面文案、首页叙事、策略与 AI Lab 内容。
- `layouts/duolingo/` 和 `layouts/partials/duolingo/`：共用模板。
- `assets/duolingo/`：专题样式与播放器/事件逻辑，由 Hugo 压缩并加内容指纹。
- `static/duolingo/media/`：本地媒体、双语字幕和分享图。

英文默认路由 `/duolingo/`；中文为 `/zh/duolingo/`。`translationKey` 将同一页面的语言版本连接起来，切换语言会保留当前案例。

## 添加 MOVE 08

1. 复制两种语言中一个 MOVE 的内容目录，改为新的相同 slug。
2. 设置相同的 `translationKey`，如 `duolingo-move-08`；将 `move_number` 和 `weight` 设为 8。
3. 修改标题、简介、目标和案例内容。`status` 只能为 `Concept`、`In Production`、`Ready to Publish` 或 `Published`。
4. 没有视频时，`video`、`cover`、`duration` 设为空字符串。首页会自动将其列入文字版 Upcoming Moves，不显示虚假封面。
5. 有真实视频时，加入本地媒体，填写 `video`、`cover`、`cover_alt`、`duration`、`captions`；9:16 视频完整显示。非首个作品封面延迟加载；所有 MP4 均点击后才加载。
6. 更新实际 `execution`、`stills`、`transcript`、`results_summary`、`learnings`、`next_experiment`、`sources` 和 `source_note`。没有发生的操作应明确写成拟议步骤。
7. 有实际社媒链接时，加入 `distribution: [{platform, region, label, url}]`。`platform` 对应 `assets/duolingo/icons/` 下的 SVG 文件名；`region` 为 `china` 或 `global`，`label` 随语言翻译，`url` 保留平台提供的完整分享参数。入口自动显示在首页作品介绍和详情页头部。确认正式发布与日期后再更新状态和 `published_at`。有真实统计时再加 `measured_at` 与 `results: [{label, value}]`，同时在正文注明平台与统计口径。

首页、详情模板、状态标签与 Next Move 均自动适配，不需要修改模板。最后一个 MOVE 会链接回第一个。不要用社媒播放量代替产品安装、激活或留存。

## 媒体与来源

MOVE 01 复用 Kevin 本地制作档案中的真实 6.807 秒成片，MP4 未重新编码；封面与三张执行过程图均直接抽取实际帧。路径、来源与 SHA-256 见 `duolingo-media-provenance.json`。制作版本现提供微信视频号、小红书、X / Twitter 和 TikTok 四个平台的观看入口；创意状态仍为 In Production。

社媒入口使用本地内联 SVG，不请求图标 CDN。微信视频号图标来自 [Remix Icon](https://github.com/Remix-Design/RemixIcon/blob/master/icons/Logos/wechat-channels-fill.svg)，小红书、X、TikTok 图标来自 [Simple Icons](https://github.com/simple-icons/simple-icons/tree/develop/icons)。图标作为装饰隐藏于辅助技术，链接保留可读的平台名称、新标签页提示和现有 `social_link_click` 事件。

`captions` 的每个元素使用 `{src, lang, label}`，按页面语言选择默认字幕。新增视频应附准确字幕或文字稿，不要沿用 MOVE 01 的字幕。

播放器使用原生控制条，支持播放、暂停、音量、静音、字幕和全屏。页面隐藏、离开页面或播放另一作品时暂停当前视频。无 JavaScript 时仍有直接打开 MP4 的入口。

分享图为本专题自己排版的 1200 × 630 品牌文字图，不是未完成作品的封面。

## Analytics

已埋点：`campaign_view`、`video_play`、`video_complete`、`move_detail_click`、`social_link_click`、`resume_click`、`contact_click`，另有直接打开视频的 `video_open`。默认进入 `window.dataLayer`，也派发 `duotomove:analytics` 自定义事件，不包含邮件地址等个人信息。

现有网站只有已停用体系的 Universal Analytics ID。专题没有把它当作有效数据收集器。需要在现有 `config/_default/params.toml` 的 `marketing.google_analytics` 中填入有效 `G-...` GA4 属性后，才会加载对应服务。未配置时不发送到第三方；不能把本地事件当作已采集的访问统计。

## 验证

没有现成的 npm Lint、TypeScript 或单元测试配置。使用实际构建、静态内容/链接检查、JavaScript 语法检查和浏览器验收。

```sh
hugo --gc --minify --destination /tmp/duotomove-build
python3 scripts/check-duolingo.py /tmp/duotomove-build
node --check assets/duolingo/portfolio.js
git diff --check
python3 -m http.server 1327 --bind 127.0.0.1 --directory /tmp/duotomove-build
```

`scripts/duolingo-layout-checks.js` 和 `scripts/duolingo-interaction-checks.js` 是 Playwright CLI 的 `run-code --filename` 检查函数，不是网站资源。先以会话 `duotomove-qa` 打开 `http://127.0.0.1:1327/duolingo/`，再执行它们。

`scripts/duolingo-fullscreen-check.js` 应在新的 headed Chrome 会话中单独运行。Chrome 的设备视口模拟可能拒绝全屏；该检查清除设备模拟，再通过真实点击触发全屏并确认当前全屏元素。

实际截图、命令输出和 Lighthouse 原始文件位于忽略提交的 `output/playwright/`。便于随项目保留的八张首页/案例截图在 `docs/duolingo-screenshots/`，汇总的实际测试证据在 `duolingo-test-results.json`。全部命令、逐项状态和限制见 `duolingo-acceptance-report.md`。复测必须保留新的证据，不能直接沿用旧 PASS。
