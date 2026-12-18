# Komari Bento Glass

极光渐变底 + Bento 不规则网格 + 毛玻璃面板的 Komari Monitor 主题。

## 设计要点

- 背景：蓝 `#4F7CFF` / 紫 `#8B5CF6` / 粉 `#EC4899` / 青 `#22D3EE` 雾化极光渐变，深蓝底 `#0B1238`
- 文字：白色 `#FFFFFF`，次级 `#EEF2FF`，弱化 `#D9E2FF`
- 玻璃卡：`blur(20px) saturate(160%)`、白色半透明底与 `rgba(255,255,255,.26)` 高光边，极光渐变描边
- 环形仪表：CPU 青蓝 / 内存紫 / 磁盘粉 / 流量蓝青，四色高亮

- Bento 栅格：CPU 占 2×2 大瓷砖，内存与磁盘为 1×1 小瓷砖，总流量为 2×1 宽瓷砖；节点为紧凑小瓷砖，桌面 4 列
- 玻璃材质：导航栏、状态条、KPI、节点卡、详情面板、弹层统一使用极光玻璃底、白色高光边与 `backdrop-filter`
- 节点卡：国旗、名称、价格/到期/运行天数、系统行、CPU/内存/磁盘三环与进度条、总流量/配额、网络速率、运行时间、在线状态
- 详情页：四个资源环、终端风格信息格、图表时间范围/采样/EWMA 控件与三列图表卡

## 功能

- 统一数据层：节点卡包含 CPU、内存、磁盘、流量、在线状态、价格/到期信息；离线节点降饱和并显示最后上报时间
- 支持搜索、分组、卡片/表格视图切换；图表标题、工具栏、图例随界面语言本地化（简体中文/繁體中文/English/日本語/Bahasa Indonesia）
- UUID 短显、流量配额按 `traffic_limit_type` 聚合、访客设置 8 项后台主题项（标题/默认外观/默认视图/内容宽度/IP 标签/详情侧栏/离线排序/自定义页脚）
- 移动端状态条与节点列表单列排布，桌面自动多列；`prefers-reduced-motion` 下关闭过渡动效
- 页面图标使用 Nekomini 品牌 favicon / apple-touch-icon / PWA 图标
- 桌面/移动/详情/404/表格全页截图与参考图同屏对比见交付包

## 安装与切换

1. 将 `komari-theme-BentoGlass-v1.0.0.zip` 解压到 Komari 的 `data/theme/BentoGlass/`，使该目录包含 `komari-theme.json` 与 `dist/`。
2. 在 Komari 后台的主题设置中选择 **Bento Glass** 并保存；重启 `komari-komari-1` 容器后以 `/api/public` 的 `theme` 字段确认。
3. 切换其他主题只需在后台选择对应主题；主题只替换前端资源与主题设置，不修改节点数据，切回默认主题只需要变更主题选项。

SQL 方式（等价）：

```bash
sqlite3 /data/apps/komari/data/komari.db "UPDATE configs SET value='\"BentoGlass\"' WHERE key='theme';"
docker restart komari-komari-1
```

## 构建与测试

```bash
npm install
npm run test:bento
npm run build
```

- 数据聚合单元测试：7 组通过
- 主题构建：Vite 生产构建通过
- 对比度证据：`docs/contrast-evidence-v1.0.0-20261218.json`（0 违规 / 10 次全页扫描，最低通过对比度 6.48:1（bento-node-gauge-sub））

## 源码导览

- `src/bento-tokens.css`：主题色板令牌
- `src/bento.css`：主题样式与响应式规则
- `src/components/BentoUI.tsx`：环形仪表与 KPI 组件
- `src/components/BentoThemeBridge.tsx`：后台默认外观应用
- `src/utils/bentoMetrics.ts`：KPI/流量配额聚合
- `komari-theme.json`：主题元数据与 8 项 managed 设置
- `scripts/contrast-probe.js`：对比度扫描探针
- `docs/交付说明-BentoGlass-v1.0.0.md`：交付说明
- `docs/contrast-evidence-v1.0.0-20261218.json`：对比度证据

## 作者

Nekomini · https://github.com/nekomini88/komari-theme-bento-glass
