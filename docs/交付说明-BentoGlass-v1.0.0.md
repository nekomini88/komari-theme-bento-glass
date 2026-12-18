# Bento Glass 主题交付说明（v1.0.0）

- 主题名：Bento Glass
- 短名 / 主题目录：`BentoGlass`
- 版本：`1.0.0`
- 作者：Nekomini
- 仓库：https://github.com/nekomini88/komari-theme-bento-glass
- 适用：Komari Monitor（`komari-web` 主题包，包含 `komari-theme.json` + `dist/`）

## 定位与设计

极光渐变底 + Bento 不规则网格 + 毛玻璃面板的 Komari Monitor 主题。

- 背景：蓝 `#4F7CFF` / 紫 `#8B5CF6` / 粉 `#EC4899` / 青 `#22D3EE` 雾化极光渐变，深蓝底 `#0B1238`
- 文字：白色 `#FFFFFF`，次级 `#EEF2FF`，弱化 `#D9E2FF`
- 玻璃卡：`blur(20px) saturate(160%)`、白色半透明底与 `rgba(255,255,255,.26)` 高光边，极光渐变描边
- 环形仪表：CPU 青蓝 / 内存紫 / 磁盘粉 / 流量蓝青，四色高亮

- Bento 栅格：CPU 占 2×2 大瓷砖，内存与磁盘为 1×1 小瓷砖，总流量为 2×1 宽瓷砖；节点为紧凑小瓷砖，桌面 4 列
- 玻璃材质：导航栏、状态条、KPI、节点卡、详情面板、弹层统一使用极光玻璃底、白色高光边与 `backdrop-filter`
- 节点卡：国旗、名称、价格/到期/运行天数、系统行、CPU/内存/磁盘三环与进度条、总流量/配额、网络速率、运行时间、在线状态
- 详情页：四个资源环、终端风格信息格、图表时间范围/采样/EWMA 控件与三列图表卡

## 交付内容

- `komari-theme-BentoGlass-v1.0.0.zip`：主题安装包（根目录 `komari-theme.json` + `dist/`）
- `BentoGlass-v1.0.0-screenshots-20261218.zip`：验收截图包
- 本说明：`BentoGlass-v1.0.0-delivery-20261218.md`
- 截图：BentoGlass-desktop-1600x1000.png、BentoGlass-mobile-full.png、BentoGlass-detail-full.png、BentoGlass-table.png、BentoGlass-404.png、BentoGlass-compare-reference.png
- 对比度证据：`docs/contrast-evidence-v1.0.0-20261218.json`（0 违规 / 10 次全页扫描，最低通过对比度 6.48:1（bento-node-gauge-sub）；扫描视口 1600×1000，语言 zh-CN）

## 验收覆盖

- 桌面 1600×1000 首屏、移动 390 宽全页、详情页全页（含图表）、表格视图、404 页面
- 参考图同屏对比（左参考图 / 右主题桌面截图）
- 功能：统一数据层、离线降饱和与最后上报、中文图表标题、UUID 短显、搜索/分组/视图切换、移动单列、`prefers-reduced-motion` 关闭动效
- 后台 managed 设置：品牌标题、默认外观、默认视图、主要内容宽度、卡片 IP 标签、详情侧栏服务器列表、离线节点位置、自定义页脚

## 验证结果

- `npm run test:bento`：7 组通过
- `npm run build`：通过
- 对比度：10 次全页扫描 0 违规；0 违规 / 10 次全页扫描，最低通过对比度 6.48:1（bento-node-gauge-sub）

## 切换方式

1. 解压主题包到 `/data/apps/komari/data/theme/BentoGlass/`（目录内直接为 `komari-theme.json` 与 `dist/`）。
2. 在 Komari 后台选择主题 **Bento Glass**；或执行：

```bash
sqlite3 /data/apps/komari/data/komari.db "UPDATE configs SET value='\"BentoGlass\"' WHERE key='theme';"
docker restart komari-komari-1
```

3. 访问 `http://127.0.0.1:25774/api/public` 核对 `theme` 字段；切回默认主题（SoftUI / NekoVPS 等）仅修改主题配置，不涉及数据迁移。

## 兼容性与约束

- 不改后端接口、不改数据库结构；仅提供前端主题资源
- 节点数据来自统一 `/api/nodes` 与实时推送；离线节点使用现有数据降饱和显示并展示最后上报时间
- Node 版本：Vite 构建使用本机 Node 22 / 项目现有依赖
