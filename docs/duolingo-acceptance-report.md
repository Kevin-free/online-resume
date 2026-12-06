# #DuoToMove 实现与验收报告

验收日期：2026-12-07（Asia/Shanghai）。本报告记录最初的本地实现验收。后续 main 合并、生产部署与线上实测结果见 [生产验收报告](duolingo-production-acceptance-report.md)。

专题已在现有 Hugo/Wowchemy 简历站中实现。默认英文，支持中文；新增 20 个实际页面，复用现有 About、在线简历、邮箱和社交账号。完成了页面、真实视频、结构化案例、Strategy、AI Lab、响应式、SEO 与事件埋点。不存在待修复的已知本地功能失败。外部账号的登录限制、有效 GA4 属性以及尚未发生的营销发布不作为已通过的验收结果。

状态含义：**PASS** = 有实际检查证据；**FAIL** = 实测不符合要求；**BLOCKED** = 缺少外部条件，无法完成该项验证；**NOT APPLICABLE** = 当前项目或作品状态不适用。

## 1. 实际页面与功能

| 页面 | 英文路由 | 中文路由 | 实现 |
| --- | --- | --- | --- |
| Campaign 首页 | `/duolingo/` | `/zh/duolingo/` | 大标题、真实精选视频、Challenge / Insight / Idea / Goal、Upcoming Moves、Strategy / Lab 入口、个人联系 |
| 产品营销策略 | `/duolingo/strategy/` | `/zh/duolingo/strategy/` | 官方产品事实、桌面研究、竞争比较、拟议受众、定位、渠道、GTM、实验与指标边界 |
| AI Marketing Lab | `/duolingo/lab/` | `/zh/duolingo/lab/` | 七阶段流程、实际生产证据、真实 Prompt 摘录、人工审核、尚待完成的发布与分析 |
| 通用案例 | `/duolingo/work/<slug>/` | `/zh/duolingo/work/<slug>/` | 项目元数据、视频或 Concept 说明、编号执行、结果与学习、来源、Next Move |

七个案例均有双语独立页面：

| MOVE | 标题 | slug | 实际状态 |
| --- | --- | --- | --- |
| 01 | iPhone Duo × Duolingo Duo | `iphone-duo` | **In Production**：有真实制作版本，未发布 |
| 02 | Your First Checkmate | `your-first-checkmate` | **Concept** |
| 03 | Beat Oscar | `beat-oscar` | **Concept** |
| 04 | Duo's Worst Move | `duos-worst-move` | **Concept** |
| 05 | Chess IRL | `chess-irl` | **Concept** |
| 06 | 7 Days to Make a Move | `7-days-to-make-a-move` | **Concept** |
| 07 | Duo vs. AI | `duo-vs-ai` | **Concept** |

六个 Concept 在首页仅作文字展示，没有虚假封面或播放入口。MOVE 01 展示真实生产导出，并未标作 Ready to Publish。所有案例共享模板、语言切换及循环 Next Move；首页在多部真实视频加入后可自动采用两列或三列布局。

播放器采用原生 HTML5 Video，固定 9:16、`object-fit: contain`、`playsinline`，默认只加载真实封面。点击或键盘激活后才请求 MP4；支持双语字幕、暂停、音量、静音与全屏；播放另一视频、隐藏页面或离开页面时暂停。无 JavaScript 时提供直接打开媒体的入口。

## 2. 真实素材与内容边界

MOVE 01 来自 Kevin 现有制作档案，未在本任务中伪造或重新制作“已完成案例”。详见 [媒体来源记录](duolingo-media-provenance.json)。

| 属性 | 实测 |
| --- | --- |
| 时长 / 帧数 | 6.807 秒 / 204 帧 |
| 尺寸 / 帧率 | 1080 × 1920 / 30000÷1001 fps |
| 编码 / 大小 | H.264 + AAC / 2,660,044 bytes |
| 文件一致性 | 站点文件与原文件 SHA-256 相同，未重新编码 |
| SHA-256 | `8e4b7454277d5975723c4c4040446014a00c988770d037c03f78ae28c61cdd0c` |
| 封面 / 执行图片 | 实际第 0 帧；实际 0.8、3.2、4.7 秒画面 |
| 字幕 | 原片中文字保留；新增英文、中文 VTT 各 7 条提示及可展开文字稿 |

“iPhone Duo”明确是创意中的折叠手机概念，未描述为苹果已发布产品或官方合作。棋盘为合成画面；剧情是皇后吃车，未误写成将死。角色音频来源在案例中署明；最终发布审核与第三方素材许可仍待完成。保留原片，不添加会改变作品历史的片尾或伪造发布时间。

策略页的受众、渠道、转化路径和实验均标为待验证假设。AI Lab 标为 **In Development**，明确区分真实 Remotion / FFmpeg / 合成与字幕产物，以及计划中的热点监测、发布、分析和迭代。总制作时间与成本未完整记录，没有推算虚假效率收益，也没有把单次 Kling 实验凭证当作整个视频的成本。

没有真实发布链接、播放量、互动量、安装或留存数据，因此隐藏对应发布入口和指标，不展示空仪表盘。

## 3. 参考网站的实际检查

开发前用实际 headed Chrome 检查了下列页面的桌面版与移动视口版，截图位于 `output/playwright/reference-*-{desktop,mobile}.png`：

- [Woojung Lee / #SaveDuo](https://www.woojung-lee.com/duolingo)：系列大标题、Challenge / Idea、编号和纵向案例叙事。
- [Woojung Lee / Portfolio](https://www.woojung-lee.com/)：作品优先、简短导航与大留白。
- [Kevin 的原简历](https://me.ifree.love/)：核对原有结构、联系方式与复用入口。
- [Duolingo / Chess 官方介绍](https://blog.duolingo.com/chess-course/)：核对零基础、互动练习、Oscar 与短时游戏化学习的产品描述。
- [Duolingo Design](https://design.duolingo.com/)：实际跳转至官方 [Design 文章集合](https://blog.duolingo.com/hub/design/)。

#SaveDuo 实测标题使用 Montserrat、正文使用 Helvetica，大标题、细线、充足留白与大号编号形成层级。本站使用系统无衬线字族，保持作品导向的编辑式设计，没有复制参考源码、原创媒体或个人资料。首次访问参考案例时，桌面版有一个 Wix 封面资源未完整加载；移动版及正文可读，未将该资源问题掩盖为本站截图。

策略公开信息另核对了 [Chess.com Lessons](https://www.chess.com/lessons) 与 [Lichess Learn](https://lichess.org/learn)。音频溯源核对了 [Ambrose Yu](https://ambroseyu.com/work/duolingo-sonic-identity) 及 [Natalie Glance 原帖](https://www.linkedin.com/posts/nglance_duolingo-activity-7261812100803571712-iGLo)。产品事实与策略解释在页面中分开表述。

## 4. 本地启动与构建

环境：Hugo Extended **0.159.0**、Node **22.22.2**、Python **3.12.12**；Lighthouse **13.7.0** 使用 Chrome **158**。Netlify 编译版本同步为实际验证的 Hugo 版本。

```sh
hugo server --bind 127.0.0.1 --port 1313 --disableFastRender --noHTTPCache
# 英文：http://127.0.0.1:1313/duolingo/
# 中文：http://127.0.0.1:1313/zh/duolingo/

hugo --gc --minify
```

生产目录为 `public/`。验证使用独立输出，避免把临时测试内容写入实际站点：

```sh
hugo --gc --minify --destination /tmp/duotomove-build
python3 -m http.server 1327 --bind 127.0.0.1 --directory /tmp/duotomove-build
```

基础版本与最终版本均能构建。原主题存在 `.Site.Data` 弃用警告，基础构建已经出现；专题使用 `hugo.Data`，没有为此进行无关主题重构。未新增后端、数据库、登录系统或应用框架。

## 5. 实际测试命令与结果

完整的机器可读证据见 [duolingo-test-results.json](duolingo-test-results.json)。原始 Playwright 日志和四份 Lighthouse HTML / JSON 报告保存在本地 `output/playwright/`，不混入部署输出。

### 构建、静态检查与格式

```sh
hugo --gc --minify --destination /tmp/duotomove-build
python3 scripts/check-duolingo.py /tmp/duotomove-build
node --check assets/duolingo/portfolio.js
npx --yes prettier@3.10.2 --check assets/duolingo/portfolio.css assets/duolingo/portfolio.js data/duolingo/en.json data/duolingo/zh.json
git diff --check
ffmpeg -v error -i static/duolingo/media/move-01.mp4 -f null -
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,avg_frame_rate,nb_frames -of json static/duolingo/media/move-01.mp4
```

结果：**PASS**。静态检查 **1,198 项 / 20 页 / 0 失败**，覆盖内容状态、翻译、真实媒体、链接与锚点、SEO、原生视频属性及源文件哈希。JS 语法、格式、差异空白检查通过，完整视频解码无错误。

| 项目原有工程命令 | 状态 | 说明 |
| --- | --- | --- |
| Hugo Build | PASS | 实际基础与最终生产构建成功 |
| 项目 Lint | NOT APPLICABLE | 原项目无 npm / ESLint 等 Lint 配置；没有伪造 `npm run lint` |
| Type Check | NOT APPLICABLE | 项目未使用 TypeScript，无该命令 |
| 原有单元测试 | NOT APPLICABLE | 原项目无已配置单元测试套件 |
| 本次静态、语法、格式与浏览器检查 | PASS | 使用上述实际可执行检查 |

### 实际浏览器：五种尺寸与交互

使用已安装的 Playwright CLI 包装器，生产静态服务器须先运行：

```sh
DUOTOMOVE_PWCLI="/Users/freeman/.codex/skills/playwright/scripts/playwright_cli.sh"
"$DUOTOMOVE_PWCLI" -s=duotomove-qa open http://127.0.0.1:1327/duolingo/ --browser chrome --headed
"$DUOTOMOVE_PWCLI" -s=duotomove-qa run-code --filename=scripts/duolingo-layout-checks.js
"$DUOTOMOVE_PWCLI" -s=duotomove-qa run-code --filename=scripts/duolingo-interaction-checks.js

# 使用新的原生窗口单独检查全屏。
"$DUOTOMOVE_PWCLI" -s=duotomove-fullscreen open http://127.0.0.1:1327/duolingo/work/iphone-duo/ --browser chrome --headed
"$DUOTOMOVE_PWCLI" -s=duotomove-fullscreen run-code --filename=scripts/duolingo-fullscreen-check.js
```

| 检查 | 结果与证据 |
| --- | --- |
| 1440×900、1280×800、768×1024、390×844、375×667 | PASS：首页、真实案例、Concept 案例、Strategy、Lab × 双语，共 **50 组** |
| 横向溢出 / 导航重叠 / 文字截断 | PASS：50 组均未检测到；实际截图另作人工视觉复核 |
| 桌面首页首屏 | PASS：1440 下视频约 71% 可见；1280 下约 57.9% 可见；播放入口均在首屏 |
| 手机观看顺序 | PASS：标题后直接进入原比例视频，自然纵向滚动；小屏无需强行缩小完整视频塞入首屏 |
| 媒体延迟加载 | PASS：初始 MP4 请求数为 0，点击后真实解码播放 |
| 交互检查 | PASS：**70 项**，包括键盘与跳转焦点、播放状态、字幕、双语路由刷新、Next Move、邮箱、在线简历与回到专题 |
| 字幕 | PASS：英文和中文各加载 7 条实际 cues |
| 后台与跳页暂停 | PASS：真实新标签页切换及页面跳转验证 |
| 多视频互斥 | PASS：通过仅存在于测试响应的双播放器夹具验证；结束后夹具移除，实际内容仍为一部真实视频 |
| 原生全屏 | PASS：真实点击触发 `requestFullscreen()`，确认 `document.fullscreenElement` 是该视频，再退出 |
| 浏览器异常 | PASS：布局检查无 pageerror、无失败的本地资源；交互无未处理异常。原简历仅有主题初始化 INFO |

最初在设备尺寸模拟窗口中测试全屏，Chrome 返回未授权，已保留原始失败记录；在新的 headed 原生窗口清除设备尺寸模拟后，重新实测成功。没有把模拟窗口的失败删除，也没有据此修改浏览器安全设置。最终截图为真实全屏状态。

以上手机结果来自实际 Chrome 的移动视口检查，不等同于 iPhone / Android 实机测试。当前没有可用物理设备，实机 Safari 兼容回归记为 **BLOCKED**，没有声称已经通过。

### Lighthouse 性能、可访问性与 SEO

实际执行以下命令，分别测首页与案例；桌面检测在相同命令中增加 `--preset=desktop`：

```sh
npx --yes lighthouse@13.7.0 http://127.0.0.1:1327/duolingo/ --chrome-flags='--headless --disable-gpu' --only-categories=performance,accessibility,best-practices,seo --output=json --output=html --output-path=output/playwright/lighthouse-home-mobile --quiet
npx --yes lighthouse@13.7.0 http://127.0.0.1:1327/duolingo/work/iphone-duo/ --chrome-flags='--headless --disable-gpu' --only-categories=performance,accessibility,best-practices,seo --output=json --output=html --output-path=output/playwright/lighthouse-case-mobile --quiet
```

| 页面 / 模式 | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 首页 / Mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.4 s | 0 | 0 ms |
| 首页 / Desktop | 100 | 100 | 100 | 100 | 0.2 s | 0.3 s | 0 | 0 ms |
| 案例 / Mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 0 ms |
| 案例 / Desktop | 100 | 100 | 100 | 100 | 0.2 s | 0.4 s | 0 | 0 ms |

检测发现并修复了语言/播放入口的可见文字与可访问名称不一致，以及原 `baseurl = "/"` 导致 robots Sitemap 非绝对 URL 的问题，然后重新检测。结果来自本地实验室环境；不代表部署后所有地区、设备和网络条件都会得到同样分数。

### 原简历回归

**PASS**：对基础构建与最终构建执行 Python 文件集合和 HTML 文字比较，原 **235 条 HTML 路径全部保留**，双语 `#about` 的个人介绍文字一致。浏览器点击 Online résumé 能进入原页面，原移动菜单能返回 #DuoToMove。只增加专题菜单入口，没有改写个人履历。详细结果见 `resume_regression` 证据。

### 内容扩展验证

**PASS**：在隔离的临时项目副本中，仅新增 MOVE 08 的英文、中文内容文件，执行 Hugo 构建；验证新路由、首页自动列出、07→08、08→01、Concept 无媒体。未修改模板，验证后删除临时副本；实际网站没有测试用的 MOVE 08。详细结果见 `content_extension` 证据。

## 6. A–G 逐项验收

### A. 系列品牌

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| A01 | #DuoToMove 为核心系列标题 | PASS | 双语首页大标题、导航、案例、分享图与页面元数据 |
| A02 | Slogan、Big Idea、Marketing Goal 一致 | PASS | 双语首页和内容文件，实际浏览器复核 |
| A03 | 所有作品统一 MOVE 编号 | PASS | 01–07 双语案例及静态检查 |
| A04 | 可持续扩展的系列结构 | PASS | 隔离 MOVE 08 扩展实测 |
| A05 | 无旧系列名或冲突定位 | PASS | 专题内容和截图检查；#SaveDuo 仅作为报告的参考来源 |
| A06 | 明确独立身份 | PASS | 全部专题页页脚声明，案例说明概念产品与非官方合作 |

### B. UI/UX

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| B01 | 作品优先与编辑式设计 | PASS | 实际访问参考，首页/案例截图人工复核 |
| B02 | 简洁、具有创意作品集品质 | PASS | 白底、大字、细线、纵向作品叙事；属设计判断 |
| B03 | 白底深字、少量 #58CC02 | PASS | CSS 与实际渲染截图 |
| B04 | 首页首屏看到营销视频 | PASS | 桌面两种尺寸可见比例及播放按钮检测 |
| B05 | 视频为主要视觉焦点 | PASS | 首页大尺寸精选作品；案例右侧完整竖屏视频 |
| B06 | 无 SaaS / 后台视觉 | PASS | 无 Dashboard、Bento、重卡片或无关 Hero 插画 |
| B07 | 统一字体、间距、留白与对齐 | PASS | 共用 CSS；五尺寸视觉与几何检查 |
| B08 | 案例纵向叙事自然 | PASS | Header → Video / Thinking → Execution → Results → Next，长页截图 |
| B09 | 无冗余装饰与填充内容 | PASS | 首页精简，未来作品只作文字列表，无假作品媒体 |

### C. 视频

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| C01 | 正确 9:16 | PASS | ffprobe 为 1080×1920；浏览器比值约 0.5625 |
| C02 | 完整显示，无错误裁切或变形 | PASS | `object-fit: contain`、实际帧与播放截图 |
| C03 | 播放、暂停、静音、全屏 | PASS | 交互测试与单独原生窗口全屏实测；音量设为 0.35 后验证 |
| C04 | 移动端内联播放 | PASS | Chrome 移动视口实际播放，`playsInline` 与原生 controls 为真；实机范围另记限制 |
| C05 | 同时只播放一个视频 | PASS | 双播放器夹具实测第一部暂停、第二部播放 |
| C06 | 离页时停止 | PASS | 真实跳页及后台标签切换检查 |
| C07 | 首页不提前加载完整视频 | PASS | 初始 src 为空、MP4 请求 0、preload none |
| C08 | 媒体加载无明显布局偏移 | PASS | 激活前后容器宽高一致；四次 Lighthouse CLS 为 0 |

### D. 响应式

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| D01 | 无横向溢出 | PASS | 规定五尺寸 × 五类页 × 双语，50 组 overflow 为 0 |
| D02 | 无重叠或遮挡 | PASS | 导航几何检测与实际截图人工复核 |
| D03 | 无文字截断 | PASS | 50 组文本几何检测与视觉复核 |
| D04 | 手机播放与阅读良好 | PASS | 390×844、375×667 实际页面，竖屏单列自然滚动与移动播放 |
| D05 | 导航和交互易操作 | PASS | 简洁双行手机导航，真实点击、键盘与清晰焦点 |

### E. 功能与工程

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| E01 | 导航与路由正常 | PASS | 20 页静态链接与锚点检查，实际浏览器跳转 |
| E02 | 真实作品进入独立详情 | PASS | 首页真实点击进入 MOVE 01；Concept 也有独立说明页 |
| E03 | 详情直达和刷新 | PASS | 双语 14 个案例逐一访问并刷新，HTTP 200 |
| E04 | Next Move | PASS | 两种语言完整 01→07→01；新增 08 的临时验证 |
| E05 | 中英文切换 | PASS | 当前案例地址保留；20 页翻译映射检查 |
| E06 | Resume、Contact | PASS | 实际原简历页面打开；mailto 与既有邮箱一致，事件触发；未代用户发送邮件 |
| E07 | 新作品不改模板 | PASS | 只添加双语内容的隔离扩展验证 |
| E08 | 无未处理 Console 错误 | PASS | pageerror 记录为空；原简历 INFO 不属于错误 |
| E09 | 无失效资源和无效链接 | BLOCKED | 所有本地资源/锚点通过，公开来源与 GitHub 可访问；既有个人 LinkedIn 链接在未登录浏览器进入登录墙，无法核验墙后完整个人页，未伪称全量外链通过 |
| E10 | 实际配置的工程检查 | PASS | Hugo、静态 1,198 项、JS 语法、Prettier、diff check 通过；不存在的 Lint / TS / 单测命令为 NOT APPLICABLE |
| E11 | 原简历未被破坏 | PASS | 235 条旧路径保留、双语 About 文字一致、移动导航往返 |

### F. 性能与可访问性

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| F01 | 合理优化图片与视频 | PASS | 约 53 KiB 封面、约 34–38 KiB 静帧、2.54 MiB 原片；无多份转码负担 |
| F02 | 合理加载策略 | PASS | 封面尺寸预留；执行静帧 lazy；全部 MP4 点击加载；CSS/JS 压缩指纹化 |
| F03 | 键盘导航 | PASS | Tab、Space 播放与 Skip link 聚焦 main 实测 |
| F04 | 可见焦点 | PASS | 实际键盘焦点与 2px outline 检测 |
| F05 | 基本文本对比度 | PASS | 深色文本，不用亮绿作正文；四次 Lighthouse A11y 100，无对比度失败 |
| F06 | 语义 HTML | PASS | header/nav/main/article/section/footer、层级标题、原生按钮、图片 alt、字幕 |
| F07 | SEO / Open Graph 正确 | PASS | 20 页 title/description/canonical/语言 alternates；实际 1200×630 分享图；Lighthouse SEO 100 |
| F08 | 实际 Lighthouse | PASS | 首页与案例 Mobile / Desktop 四次真实检测，四项均 100 |

### G. 应聘内容

| 编号 | 验收项 | 状态 | 实际证据 |
| --- | --- | --- | --- |
| G01 | 明确体现 Product Marketing | PASS | 营销目标、定位、GTM、创意、实验和指标边界 |
| G02 | 产品理解、洞察、策略与执行 | PASS | 有来源的产品事实、显式假设、Strategy 页面及真实制作案例 |
| G03 | AI 内容生产差异化 | PASS | 真实 Prompt、分层合成、Remotion/FFmpeg 产物与人工判断；完整自动化明确尚在规划 |
| G04 | 真实案例与发布数据可追溯 | PASS | 本地来源路径、哈希、元数据、实际静帧及公开音频来源；发布数据不存在，不展示 |
| G05 | 未完成状态明确 | PASS | 01 In Production，02–07 Concept，Lab In Development |
| G06 | 不虚构合作、结果或履历 | PASS | 明确非官方；无虚假数据；沿用原个人资料 |
| G07 | 不混同社媒与产品指标 | PASS | 全部结果区和 Strategy 明确区分网站、社媒、内部产品数据 |
| G08 | 核心竞争力易理解 | PASS | 首页 Strategy × Creativity × AI × Growth，真实作品优先 |
| G09 | 简历与联系方式易访问 | PASS | 共享页脚和 About，在线简历、真实邮箱与既有社交链接 |

## 7. Analytics 与外部依赖

| 项目 | 状态 | 实际情况 |
| --- | --- | --- |
| 七个要求的事件埋点 | PASS | `campaign_view`、`video_play`、`video_complete`、`move_detail_click`、`social_link_click`、`resume_click`、`contact_click` 均经实际操作验证；另有 `video_open` |
| GA4 实际采集 | BLOCKED | 原站只有旧 Universal Analytics 配置，没有有效 GA4 属性；本地 dataLayer / 自定义事件不等于服务器已收集 |
| LinkedIn 个人页完整核验 | BLOCKED | 未登录浏览器进入登录墙；保留原站真实链接，不擅改账号或要求登录 |
| 物理 iPhone / Android、Safari 测试 | BLOCKED | 当前无设备环境，仅完成实际 Chrome 的规定视口和原生窗口检查 |
| 社媒发布和传播指标 | NOT APPLICABLE | 作品未发布，无真实帖子 URL 和指标，入口隐藏 |
| 产品安装、激活与留存 | NOT APPLICABLE | 独立作品集无 Duolingo 内部授权数据；未声称产品增长 |
| PDF 简历下载 | NOT APPLICABLE | 未提供 PDF，Resume 明确链接至已有在线简历 |
| 线上部署验收 | NOT APPLICABLE | 本次目标为现有项目实现、运行和验收；未执行生产发布 |

如需实际收集网站事件，在已有 `config/_default/params.toml` 的 `marketing.google_analytics` 中配置有效 `G-...` 属性；模板才会加载相应服务。当前未配置，不发送到第三方。埋点字段不含邮箱地址或用户身份信息。

## 8. 实际截图

这些是最终生产构建在真实浏览器中的截图，未做设计稿替代或后期拼接。桌面为 **1440×900**，移动为 **390×844**。完整长页截图同时保留，方便检查后续叙事。

### 首页桌面

![首页桌面实际截图](duolingo-screenshots/home-desktop.png)

[完整长页](duolingo-screenshots/home-desktop-full.png)

### 首页移动

![首页移动实际截图](duolingo-screenshots/home-mobile.png)

[完整长页](duolingo-screenshots/home-mobile-full.png)

### 案例桌面

![MOVE 01 桌面实际截图](duolingo-screenshots/case-desktop.png)

[完整长页](duolingo-screenshots/case-desktop-full.png)

### 案例移动

![MOVE 01 移动实际截图](duolingo-screenshots/case-mobile.png)

[完整长页](duolingo-screenshots/case-mobile-full.png)

其余五尺寸、Strategy、Lab、实际播放与全屏截图在本地 `output/playwright/`。关键八张图片与汇总证据已复制进 `docs/`，随项目保留；不会因忽略临时输出目录而丢失。

## 9. 缺失素材、未完成事项与后续建议

1. **实际发布**：MOVE 01 还需完成发布审核、素材许可核对、准确产品 CTA 和独立创作者标识；随后才标为 Ready to Publish / Published 并添加真实发布 URL。
2. **营销验证**：六个 Concept 尚无成片。先完成一个可比的开头 / CTA 实验，记录平台、发布时间、统计窗口和原始数据；再更新 Results，不以流量推断产品增长。
3. **AI 工作流**：持续热点监测、自动发布和数据分析没有实现。当前可复用的是内容结构和实际制作流程，Lab 保持 In Development。
4. **时间与成本**：下一次生产开始记录人工时间、生成费用、版本与审核结论，才能可靠讨论效率。
5. **网站分析**：补充有效 GA4 属性后，在实际站点验证服务器端实时事件，再开始报告访问统计。
6. **发布前回归**：在可用手机上补测 Safari / Android 原生控制条和全屏；部署后检查真实域名、CDN、缓存与分享预览。

维护和新增 MOVE 的操作见 [duolingo-maintenance.md](duolingo-maintenance.md)。没有为了填满未来内容而扩建后台、杜撰研究结论或发布数据。

## 10. 新增及修改文件清单

修改 **5 个已有文件**，新增 **58 个文件**（含内容、媒体、检查脚本和验收证据）。完整路径如下。

### 修改

- [.gitignore](../.gitignore)
- [config/_default/config.toml](../config/_default/config.toml)
- [config/_default/menus.toml](../config/_default/menus.toml)
- [config/_default/menus.zh.toml](../config/_default/menus.zh.toml)
- [netlify.toml](../netlify.toml)

### 新增

- [assets/duolingo/portfolio.css](../assets/duolingo/portfolio.css)
- [assets/duolingo/portfolio.js](../assets/duolingo/portfolio.js)
- [content/en/duolingo/_index.md](../content/en/duolingo/_index.md)
- [content/en/duolingo/lab/index.md](../content/en/duolingo/lab/index.md)
- [content/en/duolingo/strategy/index.md](../content/en/duolingo/strategy/index.md)
- [content/en/duolingo/work/7-days-to-make-a-move/index.md](../content/en/duolingo/work/7-days-to-make-a-move/index.md)
- [content/en/duolingo/work/_index.md](../content/en/duolingo/work/_index.md)
- [content/en/duolingo/work/beat-oscar/index.md](../content/en/duolingo/work/beat-oscar/index.md)
- [content/en/duolingo/work/chess-irl/index.md](../content/en/duolingo/work/chess-irl/index.md)
- [content/en/duolingo/work/duo-vs-ai/index.md](../content/en/duolingo/work/duo-vs-ai/index.md)
- [content/en/duolingo/work/duos-worst-move/index.md](../content/en/duolingo/work/duos-worst-move/index.md)
- [content/en/duolingo/work/iphone-duo/index.md](../content/en/duolingo/work/iphone-duo/index.md)
- [content/en/duolingo/work/your-first-checkmate/index.md](../content/en/duolingo/work/your-first-checkmate/index.md)
- [content/zh/duolingo/_index.md](../content/zh/duolingo/_index.md)
- [content/zh/duolingo/lab/index.md](../content/zh/duolingo/lab/index.md)
- [content/zh/duolingo/strategy/index.md](../content/zh/duolingo/strategy/index.md)
- [content/zh/duolingo/work/7-days-to-make-a-move/index.md](../content/zh/duolingo/work/7-days-to-make-a-move/index.md)
- [content/zh/duolingo/work/_index.md](../content/zh/duolingo/work/_index.md)
- [content/zh/duolingo/work/beat-oscar/index.md](../content/zh/duolingo/work/beat-oscar/index.md)
- [content/zh/duolingo/work/chess-irl/index.md](../content/zh/duolingo/work/chess-irl/index.md)
- [content/zh/duolingo/work/duo-vs-ai/index.md](../content/zh/duolingo/work/duo-vs-ai/index.md)
- [content/zh/duolingo/work/duos-worst-move/index.md](../content/zh/duolingo/work/duos-worst-move/index.md)
- [content/zh/duolingo/work/iphone-duo/index.md](../content/zh/duolingo/work/iphone-duo/index.md)
- [content/zh/duolingo/work/your-first-checkmate/index.md](../content/zh/duolingo/work/your-first-checkmate/index.md)
- [data/duolingo/en.json](../data/duolingo/en.json)
- [data/duolingo/zh.json](../data/duolingo/zh.json)
- [docs/duolingo-acceptance-report.md](../docs/duolingo-acceptance-report.md)
- [docs/duolingo-maintenance.md](../docs/duolingo-maintenance.md)
- [docs/duolingo-media-provenance.json](../docs/duolingo-media-provenance.json)
- [docs/duolingo-screenshots/case-desktop-full.png](../docs/duolingo-screenshots/case-desktop-full.png)
- [docs/duolingo-screenshots/case-desktop.png](../docs/duolingo-screenshots/case-desktop.png)
- [docs/duolingo-screenshots/case-mobile-full.png](../docs/duolingo-screenshots/case-mobile-full.png)
- [docs/duolingo-screenshots/case-mobile.png](../docs/duolingo-screenshots/case-mobile.png)
- [docs/duolingo-screenshots/home-desktop-full.png](../docs/duolingo-screenshots/home-desktop-full.png)
- [docs/duolingo-screenshots/home-desktop.png](../docs/duolingo-screenshots/home-desktop.png)
- [docs/duolingo-screenshots/home-mobile-full.png](../docs/duolingo-screenshots/home-mobile-full.png)
- [docs/duolingo-screenshots/home-mobile.png](../docs/duolingo-screenshots/home-mobile.png)
- [docs/duolingo-test-results.json](../docs/duolingo-test-results.json)
- [layouts/duolingo/baseof.html](../layouts/duolingo/baseof.html)
- [layouts/duolingo/list.html](../layouts/duolingo/list.html)
- [layouts/duolingo/single.html](../layouts/duolingo/single.html)
- [layouts/partials/duolingo/lab.html](../layouts/partials/duolingo/lab.html)
- [layouts/partials/duolingo/move.html](../layouts/partials/duolingo/move.html)
- [layouts/partials/duolingo/strategy.html](../layouts/partials/duolingo/strategy.html)
- [layouts/partials/duolingo/video.html](../layouts/partials/duolingo/video.html)
- [scripts/check-duolingo.py](../scripts/check-duolingo.py)
- [scripts/duolingo-fullscreen-check.js](../scripts/duolingo-fullscreen-check.js)
- [scripts/duolingo-interaction-checks.js](../scripts/duolingo-interaction-checks.js)
- [scripts/duolingo-layout-checks.js](../scripts/duolingo-layout-checks.js)
- [static/duolingo/favicon.svg](../static/duolingo/favicon.svg)
- [static/duolingo/media/move-01-cover.jpg](../static/duolingo/media/move-01-cover.jpg)
- [static/duolingo/media/move-01-en.vtt](../static/duolingo/media/move-01-en.vtt)
- [static/duolingo/media/move-01-frame-1.jpg](../static/duolingo/media/move-01-frame-1.jpg)
- [static/duolingo/media/move-01-frame-2.jpg](../static/duolingo/media/move-01-frame-2.jpg)
- [static/duolingo/media/move-01-frame-3.jpg](../static/duolingo/media/move-01-frame-3.jpg)
- [static/duolingo/media/move-01-zh.vtt](../static/duolingo/media/move-01-zh.vtt)
- [static/duolingo/media/move-01.mp4](../static/duolingo/media/move-01.mp4)
- [static/duolingo/media/social-share.png](../static/duolingo/media/social-share.png)
