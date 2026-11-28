# YoYoScore 架构地图

YoYoScore 是一个浏览器端悠悠球比赛计分器。裁判可以用按键或触屏计分，按比赛记录成绩和备注，查看排名并下载 Excel。同一浏览器可在离线时继续工作。其他分支中的 React Native、服务端和账号方案尚未进入这条发布线。

## 从哪里改

| 需求 | 权威实现与公开入口 | 消费方 |
| --- | --- | --- |
| 加分、扣分、清零 | `stores/score.js` 的 `countPoint`、`pressToZero` 和 `computedScore` | 首页输入和记录页 |
| 键盘、点击反馈与计时 | `composables/useScoreInput.js` 管理按键、音频和振动。`useStopwatch.js` 用墙钟计算经过的秒数。`utils/methodForPress.js` 负责长短按与取消 | HomeView，离开页面时释放资源 |
| 保存和删除成绩 | `stores/record.js` 的 `saveScore`、`removeRecord`、`removeGame` 和 `clearRecords` | RecordView 组织保存、清零和导航，ResultView 组织删除确认 |
| 分组、同分、重名、三种得分显示 | `domain/results.js` 的 `rankGames(records, sortOrder)` 返回每场比赛及其行，每行保留原记录引用 | 成绩表和 Excel 读取同一份投影 |
| 展开比赛和查看备注 | `stores/result.js` 保存有效的展开项。`ResultView.vue` 持有编辑、备注弹窗和分数显示状态 | RecordView 选中刚保存的比赛，ResultView 渲染与编辑 |
| 工作簿格式与下载 | `utils/exportToXlsx.js` 接收已分组排名和主色。用户点导出时才导入执行 ExcelJS，service worker 会预缓存导出代码 | ResultView |
| 设置与设计 | `stores/setting.js` 定义默认设置和三种布局。`theme.js` 提供页面和 PWA 的默认主色。SettingView 从当前设置复制草稿，提交才写回 | App、页头、设置页及各功能页面 |
| 全屏、安装与设备能力 | `platform/browserSession.js` 在应用建立时监听，在销毁时解绑。安装按钮消费一次当前浏览器提供的事件 | App、InstallButton、开始页、页头、设置页、成绩页 |
| 路由与入口 | `router/paths.js` 定义公开路径，`router/routes.js` 绑定按需加载的页面，`router/session.js` 负责开始标记 | Vue Router 和 service worker |
| 离线资源与发布 | `service-worker.js` 定义请求策略，`vite.config.js` 定义构建清单，`.github/workflows/deploy.yaml` 验证和上传同一份 dist | 浏览器和生产静态站 |

表内的应用路径以 `src/` 为根。Vite 配置和 workflow 位于仓库根目录。

## 依赖方向与页面所有权

```text
入口 main.js → Vue、Pinia 持久化插件、路由、App
App → 偏好 + 浏览器会话 → 页头、当前页面
/        StartPage   → 会话标记、安装按钮、剪贴板、二维码
/home    HomeView    → 输入反馈、长短按、秒表、计分、用户偏好
/record  RecordView  → 计分、记录写入、结果展开项、用户偏好
/result  ResultView  → 记录、展开项、用户偏好、浏览器会话
                     → rankGames → ResultTable
                                 → Excel 导出 → ExcelJS、浏览器下载
/setting SettingView → 偏好草稿、设备能力
service-worker       → 公开路径、Workbox
```

新增页面先声明路径和路由。更改竞赛排名时，从 `rankGames` 和成绩契约测试入手。更改列宽、表头和单元格样式时，只需调整导出模块及工作簿回读测试。业务代码、持久化状态、浏览器能力和展示组件各自有独立的改动入口。

## 数据与兼容契约

| 数据位置 | 所有者 | 字段和生命周期 |
| --- | --- | --- |
| localStorage.score | score store | pointadd、pointmin 保存过夜。computedScore 实时相减。旧快照里的 Audio 和废弃选手字段在读取时过滤 |
| localStorage.record | record store | recordedGames、game、name、tips 和录入面板 activeNames。历史行可缺 tips。保存时沿用 pointadd、pointmin、sumScore、name、game、tips |
| localStorage.result | result store | activeNames 保存用户展开的比赛，空字符串也是合法比赛名 |
| localStorage.setting | setting store | settingForm、btnOrder、darkTheme、primaryColor。旧存档的个性化颜色和部分表单覆盖仍可恢复 |
| sessionStorage.isRegUser | router/session | 开始后写入字符串 true。旧版任意非空标记仍可进入当前标签页的功能页面 |
| 浏览器与页面内存 | browserSession 和各页面 | 安装事件、全屏状态由浏览器提供。秒表、键盘按下集合、编辑模式和未提交的设置草稿随页面释放 |
| Workbox | service-worker | 构建时预缓存页面资源、导出代码和计分音效。已有导航优先请求网络，失败后使用页面缓存。已知路径还可回退到预缓存入口。脚本、样式和图片继续使用静态缓存 |

持久化插件 3.2.1 的 paths 仅筛选写入字段。`stores/persistFields.js` 也筛选读入的旧快照，再由 Pinia 合并当前默认值。已有名次按行的位置计算。降序从 1 开始，升序反向编号，同分保持输入顺序。百分比按组内最高总分计算，零分各模式固定显示 0.00。测试包含最高分为零和全负的已有输出。

## 外部系统与故障处理

本发布线没有业务服务器、远端成绩缓存或用户账号。开始标记用于本地引导。构建使用 Vite 的 BASE_URL，生产发布凭据只由 GitHub Actions 的部署步骤读取。预缓存隔离在当前站点，本地历史成绩存放在同源 localStorage。

浏览器拒绝播放声音时，计分已经生效。剪贴板、二维码、安装和导出失败时由入口提示，用户可以再次触发。删除整场或全部成绩会先弹确认。图标由 Iconify 按需获取，首次断网时部分图标可能缺失。没有应用端遥测服务，构建和部署使用 Actions 步骤日志。

## 历史依据

e531572 是本次隔离治理的起点。0be5f7d 删除聚合 store 入口，4d3b19c 引入导出，7d40b23 引入音效预加载，e3fd26c 引入 service worker。6dbe701 更新 Vite 和 Node 构建要求。本机 main 另有迁移计划文档，其 Vue 源码、锁文件和生产 workflow 与该起点一致。
