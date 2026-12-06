# #DuoToMove 生产部署与验收

日期：2026-12-07（Asia/Shanghai）。结果：**PASS，已通过现有 Netlify Git 自动部署上线，并实际检查生产域名。**

## 1. 合并与部署

| 检查 | 状态 | 证据 |
| --- | --- | --- |
| 合并 feature 到 main | PASS | 干净工作区；fetch 后确认远端 main 为祖先；通过 fast-forward 合入 `feat/duolingo-v2` |
| 推送 main | PASS | `a06ebe6 → d5b0ae0`，GitHub 远端确认一致 |
| 初次生产部署 | PASS | Netlify 自动发布 `d5b0ae0`，部署 ID `6b159b0a71dc23f53b76d065`，35 秒完成 |
| 生产发现问题并修正 | PASS | canonical、hreflang 与 OG 分享图原指向旧别名；改为依据 Hugo BaseURL 生成，默认配置使用现有主域名 |
| 修正版本发布 | PASS | `3fd2ef929f68ed1242805963850b18a125042e5a`；Netlify UI 明确显示 Published，部署 ID `6b159ca238f3aae374ef063f`，16 秒完成 |
| 持续部署 | PASS | 现有项目 `resume-ifree`，生产分支 `main`，Auto publishing is on；没有创建重复项目或改动 DNS |

功能验收版本为 `3fd2ef9`。其后的报告、JSON 证据及截图提交只更新文档，不改动网站代码。文档提交沿用同一条 main 自动发布链路，交付时另外核对最新 main 提交与 Netlify Published 状态。

- [生产英文首页](https://me.kevintao1024.com/duolingo/)
- [生产中文首页](https://me.kevintao1024.com/zh/duolingo/)
- [MOVE 01 案例](https://me.kevintao1024.com/duolingo/work/iphone-duo/)
- [原域名别名](https://me.ifree.love/duolingo/)
- [已验收功能版本的 Netlify 部署记录](https://app.netlify.com/projects/resume-ifree/deploys/6b159ca238f3aae374ef063f)
- [Netlify 最新部署列表](https://app.netlify.com/projects/resume-ifree/deploys)

## 2. 生产实测结果

完整证据保存在 [duolingo-production-test-results.json](duolingo-production-test-results.json)。以下均为真实生产域名结果，没有沿用本地 PASS。

| 验收项 | 状态 | 实际结果 |
| --- | --- | --- |
| 双语 20 个专题路由 | PASS | HTTP 200；单一 h1；canonical 与 OG 地址正确 |
| 页面及媒体资源 | PASS | 12 项 CSS、JS、封面、静帧、字幕、视频、favicon、分享图与邮件解码资源均可访问 |
| 新邮箱 | PASS | 20 个专题页的 Contact 指向 `mailto:taokevin1024@gmail.com`；中英文原简历也核验通过 |
| 生产主域名与别名 | PASS | 主站与既有别名均显示新版；canonical 指向现有主域名 `me.kevintao1024.com` |
| 五种规定视口 | PASS | 1440×900、1280×800、768×1024、390×844、375×667；五类页面 × 双语，共 50 组 |
| 溢出、截断与导航重叠 | PASS | 50 组未检测到问题；首页与案例的桌面/移动截图人工复核 |
| 实际交互 | PASS | 70 项；包括路由刷新、全部 Next Move、当前案例语言切换、键盘焦点、在线简历与联系事件 |
| 视频播放与字幕 | PASS | 线上 MP4 真实解码；双语字幕各 7 条；暂停、音量、静音、完成事件正常 |
| 视频加载策略 | PASS | 激活前 MP4 请求为 0；9:16、contain、inline 与原生 controls 正确 |
| 多视频与生命周期 | PASS | 测试响应中的双播放器互斥；后台和离页暂停；夹具未写入站点内容 |
| 原生全屏 | PASS | 新 headed Chrome 窗口真实点击进入全屏；`document.fullscreenElement` 确认为视频，再退出 |
| 视频文件一致性 | PASS | 线上完整文件 SHA-256 与真实制作源相同，2,660,044 bytes |
| 视频分段请求 | PASS | `Range: bytes=0-1023` 返回 HTTP 206，`Content-Range: bytes 0-1023/2660044` |
| Console 与资源错误 | PASS | 50 组浏览器检查无错误、无失败响应；70 项交互无未处理异常 |
| 原简历入口 | PASS | `/`、`/zh/` 均 HTTP 200，邮箱正确；手机菜单能回到专题 |
| 修正后本地构建 | PASS | Hugo 构建、1,198 项静态检查、JS 语法与差异空白检查通过 |

主域名经过现有 Cloudflare 代理，其邮件保护会把 HTML 中的邮箱链接编码为 `/cdn-cgi/l/email-protection#...`。HTTP 检查按现有编码解码后核对地址，真实浏览器另确认最终 `mailto:` 正确；没有关闭邮件保护。未登录的原生 Python User-Agent 曾收到 403，使用标明用途的验收 User-Agent 和实际 Chrome 均能正常访问，未将该响应误报为站点不存在。

## 3. 生产 Lighthouse

在实际生产主域名运行 Lighthouse 13.7.0 的移动模式，原始 HTML / JSON 报告位于本地 `output/playwright/lighthouse-production-*.report.*`。

| 页面 | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 首页 / Mobile | 99 | 100 | 100 | 100 | 1.2 s | 1.5 s | 0 | 0 ms |
| MOVE 01 / Mobile | 99 | 100 | 100 | 100 | 1.2 s | 1.5 s | 0 | 0 ms |

这两份结果来自生产网络，区别于最初本地四份 100 分报告。分数不是对所有地区、设备与网络的承诺。本次没有重复声称生产桌面 Lighthouse 已测；桌面视觉由 1440、1280 的真实浏览器检查覆盖。

## 4. 实际执行命令

```sh
git fetch origin --prune
git switch main
git merge --ff-only origin/main
git merge --ff-only feat/duolingo-v2
git push origin main

hugo --gc --minify --destination /tmp/duotomove-build
python3 scripts/check-duolingo.py /tmp/duotomove-build
node --check assets/duolingo/portfolio.js
git diff --check

python3 output/playwright/production-http-checks.py

DUOTOMOVE_PWCLI="/Users/freeman/.codex/skills/playwright/scripts/playwright_cli.sh"
"$DUOTOMOVE_PWCLI" -s=duotomove-production open https://me.kevintao1024.com/duolingo/ --browser chrome --headed
"$DUOTOMOVE_PWCLI" -s=duotomove-production run-code --filename=output/playwright/production-layout-checks.js
"$DUOTOMOVE_PWCLI" -s=duotomove-production run-code --filename=output/playwright/production-interaction-checks.js
"$DUOTOMOVE_PWCLI" -s=duotomove-production-fullscreen open https://me.kevintao1024.com/duolingo/work/iphone-duo/ --browser chrome --headed
"$DUOTOMOVE_PWCLI" -s=duotomove-production-fullscreen run-code --filename=output/playwright/production-fullscreen-check.js

npx --yes lighthouse@13.7.0 https://me.kevintao1024.com/duolingo/ --chrome-flags='--headless --disable-gpu' --only-categories=performance,accessibility,best-practices,seo --output=json --output=html --output-path=output/playwright/lighthouse-production-home-mobile --quiet
npx --yes lighthouse@13.7.0 https://me.kevintao1024.com/duolingo/work/iphone-duo/ --chrome-flags='--headless --disable-gpu' --only-categories=performance,accessibility,best-practices,seo --output=json --output=html --output-path=output/playwright/lighthouse-production-case-mobile --quiet
```

生产浏览器检查直接使用已保留的三个本地检查函数，只在忽略提交的 `output/playwright/` 副本中替换 origin 和截图文件名前缀，没有为生产设置更宽松的通过条件。

Netlify App 连接最初返回需重新认证；本次通过用户现有 Chrome 的 GitHub 登录进入原 Netlify 账号，并从实际 UI 核对项目、主域名、生产分支和 Published 状态。没有在仓库保存访问凭据，没有手工覆盖 Git 部署。

## 5. 实际生产截图

以下四张均来自生产主域名，桌面 1440×900，移动 390×844：

| 页面 | 桌面 | 移动 |
| --- | --- | --- |
| 首页 | [桌面截图](duolingo-production-screenshots/home-desktop.png) | [移动截图](duolingo-production-screenshots/home-mobile.png) |
| MOVE 01 | [桌面截图](duolingo-production-screenshots/case-desktop.png) | [移动截图](duolingo-production-screenshots/case-mobile.png) |

其余五尺寸、长页、Strategy、Lab、视频播放和真实全屏截图保存在 `output/playwright/production-duotomove-*.png`。

## 6. 仍然适用的内容限制

| 项目 | 状态 | 说明 |
| --- | --- | --- |
| GA4 服务器端实际收集 | BLOCKED | 缺少有效 GA4 属性；本次只验证网站本地事件，没有声称已收集线上访客数据 |
| iOS / Android 物理设备测试 | BLOCKED | 当前只有实际 Chrome 的移动视口及原生窗口，没有实机环境 |
| LinkedIn 登录墙后的个人页 | BLOCKED | 保留原站账号链接，未登录无法完成墙后内容核验 |
| 社媒发布、播放量与产品增长 | NOT APPLICABLE | 本次发布的是作品集网站；MOVE 01 仍为 In Production，其余六项 Concept，没有虚构营销结果 |

以上是已有内容和验证边界，不影响本次网站合并、自动部署及可执行生产验收的完成。最初 A–G 的详细内容验收见 [原验收报告](duolingo-acceptance-report.md)。
