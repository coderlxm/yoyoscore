# YoYoScore 架构地图

## 产品和上线边界

当前工作树源自 e531572。这个版本是一个浏览器端离线计分器。选手数据保存在当前浏览器，用户可以按比赛查看成绩或下载 Excel。分支中的 React Native、服务端和账号系统方案仍需单独立项。

| 入口 | 职责 | 数据和外部边界 |
| --- | --- | --- |
| / | 开始使用、分享当前地址、安装 PWA | 会话标记、剪贴板、二维码、安装事件 |
| /home | 点按或键盘加扣分、清零、计时 | 当前计分、声音、振动、页面生命周期 |
| /record | 录入选手、比赛和备注，保存后清空草稿和计数 | 录入草稿、比赛档案、当前展开比赛 |
| /result | 按组展示名次、查看备注、删除、导出 | 成绩投影、面板状态、用户确认、ExcelJS |
| /setting | 编辑声音、振动、触发方式、排序和键盘设置 | 页面编辑草稿，保存时写入用户偏好 |

## 基线依赖和状态所有权

```text
main.js → Vue、Pinia 持久化插件、router、根组件、长按指令
router → sessionStorage → 五个懒加载页面
App、页头、开始页 → setting → 浏览器能力、用户偏好
Home → score → setting、音频、振动
Record → score、record、result、setting
Result → record、result、setting → 成绩表格
Excel 导出 → record、result、setting、ExcelJS、浏览器下载
service-worker → Workbox 预缓存和运行时缓存
```

| 存储键或资源 | 基线写入方 | 读取方及兼容要求 |
| --- | --- | --- |
| localStorage.score | score、首页 | 加分 pointadd、扣分 pointmin；老存档还含音频对象和未使用的选手字段 |
| localStorage.record | 记录页、结果页、record | 保留 recordedGames、game、name、tips 和表单 activeNames，旧记录可缺备注 |
| localStorage.result | 记录页、结果页 | 按比赛名展开的 activeNames，包含空比赛名 |
| localStorage.setting | 设置页、App、页头、开始页 | 保留 settingForm、btnOrder、darkTheme 和已有 primaryColor；浏览器对象需重新获取 |
| sessionStorage.isRegUser | 开始页 | 路由守卫检查当前会话是否已进入应用 |
| 页面内存 | 首页、设置页、结果页 | 秒表、按键状态、编辑草稿、分数显示模式、删除确认和备注弹窗 |
| PWA 缓存 | VitePWA、Workbox | 注入构建预缓存；导航使用 NetworkFirst，脚本、样式和图片使用 CacheFirst |

前端没有业务 API、后端鉴权或远端成绩缓存。唯一会话门槛是开始页。构建读取 Vite 的 BASE_URL，生产发布凭据由 GitHub Actions 提供，应用代码无需这些凭据。生产流程构建静态 dist，通过 SSH 上传版本目录并更新 current。排查发布问题时从 workflow 的步骤日志入手。

## 迭代依据

历史提交 0be5f7d 删除聚合 store 入口，避免依赖初始化顺序问题；4d3b19c 引入导出，7d40b23 引入音效预加载，e3fd26c 加入 service worker。6dbe701 更新 Vite 和 Node 构建约束。模块调整应保留离线、触屏、键盘和已有本地数据入口。
