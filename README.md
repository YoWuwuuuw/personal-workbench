# Personal Workbench · 个人办公工作台

一个**单文件、本地优先**的个人办公工作台：把待办、灵感速记、项目跟进、每周复盘和待办抽卡收进同一个页面。用 Chrome 或 Edge 打开 `index.html`，选定一个本地文件夹，所有数据自动存为磁盘上的 JSON 与 CSV，无需安装、不联服务器、断网可用。

> **v1.1 下载**：直接获取单文件版 [personal-workbench.html](https://github.com/YoWuwuuuw/personal-workbench/releases/download/v1.1/personal-workbench.html)；也可以双击打开后点击「体验示例抽卡」，或在地址末尾加 `?gacha-demo` 免授权目录直接试玩。

| 今日焦点 · 琉璃晴 Glassy | 待办看板 · 杏仁看板 | 待办抽卡（v1.1）· 星穹 |
| :---: | :---: | :---: |
| ![今日焦点（琉璃晴 Glassy）](docs/screenshots/readme/skin-glassy.jpg) | ![待办项目看板（杏仁看板）](docs/screenshots/readme/hero-tasks.jpg) | ![待办抽卡展卡（星穹外观）](docs/screenshots/readme/hero-gacha.jpg) |
| 逾期与卡点优先置顶，一屏掌握当日节奏 | 按项目分列的任务看板，底部常驻详情栏 | 把未完成待办开成卡包，翻牌决定下一件事 |

> 本文所有截图均使用虚构示例数据生成。

> **持续性任务必须用新版页面。** 下载本分支的 `index.html`，再用 Chrome 或 Edge 打开。上面的 v1.1 下载版不支持重复规则。旧版虽然会保留未知字段，但勾选完成会中断循环。

---

## 主要页面

工作台左侧提供 7 个常用入口，覆盖「早上定焦 → 白天推进 → 随时记灵感 → 跟进项目 → 周末复盘 → 数据备份 → 抽卡破冰」的完整个人办公闭环。

### 1. 今日焦点

打开工作台后的默认首页，顶部根据时段给出动态问候与当日概览，并支持一行快速记入今日待办。焦点条会自动汇总所有已逾期任务与卡住的项目，可逐项处理，也可点「全部顺延 1 天」批量处理逾期的一次性任务。下方并排呈现今日清单、接下来几天的安排以及进行中的项目进展，帮你先把最紧要的事理清楚。

![今日焦点页面](docs/screenshots/readme/tab-focus.jpg)

### 2. 待办事项

用来集中录入与管理全部日常任务，支持按「今日 / 已逾期 / 即将到来 / 全部 / 已完成」切换，也能叠加按所属项目筛选。每条任务可设置 P1–P4 轻重缓急与截止日期，双击标题即可行内编辑，删除及批量顺延后提供短时撤销窗口。在不同皮肤下会自动适配经典筛选列表、按项目分列的看板（杏仁看板）或可收纳展开的文件夹视图（琉璃晴）。

一次性任务每次顺延都从原截止日期往后推 1 天。昨天到期的推到今天，今天到期的推到明天，未来到期的也只往后推 1 天。截止日期为空或无效时设为明天。批量顺延按各自的截止日期推进，逾期 3 天的任务顺延一次后仍逾期 2 天，可继续逐天顺延。

| 经典筛选列表（石印 Litho） | 按项目分列看板（杏仁看板） |
| :---: | :---: |
| ![待办事项列表视图](docs/screenshots/readme/tab-tasks.jpg) | ![待办事项看板视图](docs/screenshots/readme/hero-tasks.jpg) |

#### 持续性任务

新建或编辑时可把「重复」从「一次性」改为每天、每 N 天或每周。日期指定第一次执行日，留空从今天开始。每周默认沿用首次日期的星期，可另选。结束日期可留空，下一次超过结束日期时结束。

- 「完成本次」生成一条完成记录，「跳过本次」不生成记录。两者都从当前计划日推进一期，都可撤销。每天加一天，每 N 天加 N 天，每周排到计划日之后第一个指定星期。昨天的每日任务处理后，今天这次仍可做。若逾期多期，可逐次完成或跳过，始终只有一条当前待办。
- 逾期完成按原计划日计入统计，一次性任务也适用。今天、提前完成或没有截止日期的任务按操作日记。一次性任务可以取消完成或顺延，没有「跳过本次」。
- 批量顺延只处理一次性任务。已完成的持续记录可删除，不能改为未完成。删除当前待办或改回一次性都会保留原有历史。
- 每周复盘单列持续性任务，按完成日期统计次数，旁边显示当前状态。其他周指标只统计一次性任务。抽卡仍可抽到当前待办，项目进度包含定义和全部历史。
- 旧任务标题含「【persist】」时，可在「数据说明」点「预览补录」。核对推断的周期和日期后确认。页面按顺延次数从计划日前一天逐日往回补，最早到创建日。已完成任务不变，补录完成后入口隐藏。建议先导出 JSON 备份。

### 3. 灵感速记

随手记录会议要点、工作想法与临时备忘，不用纠结标题或排版，写完即可打上多个标签保存。下方按时间倒序以卡片网格呈现全部速记，顶部提供标签计数筛选与关键词实时搜索，回头翻找旧点子一目了然。

![灵感速记页面](docs/screenshots/readme/tab-notes.jpg)

### 4. 项目跟进

把跨天推进的工作收拢成独立项目卡片，重点记录「现在到哪一步」「下一步做什么」以及「卡在哪儿」三项核心状态。状态标记为「卡住」的项目会自动置顶并同步到今日焦点提醒；每张卡片内嵌关联待办的进度条与最近未完成项，可直接在项目卡里勾选完成或补充新待办。

![项目跟进页面](docs/screenshots/readme/tab-projects.jpg)

### 5. 每周复盘

按自然周自动汇总本周完成的任务数、新建任务数、记下的灵感以及当前仍存在的逾期与卡住项目，并支持切换上一周对照节奏。页面自动绘制已完成任务的「优先级分布」与「项目精力投入」，底部汇总全部卡点与逾期原因，方便周五快速复盘、调整下周重点。

![每周复盘页面](docs/screenshots/readme/tab-review.jpg)

### 6. 数据说明

清晰展示当前工作台的本地存储状态与数据管理入口：所有更改会自动写入所选目录的 `workbench.json`，并同步导出 3 份 CSV 表格方便用 Excel 打开。页面提供一键导出 JSON 备份、从备份文件导入（支持覆盖或合并）以及数据清理，并在累计新增较多记录时主动提醒备份。

![数据说明页面](docs/screenshots/readme/tab-backup.jpg)

### 7. 抽卡（v1.1）

当待办太多、不知道先动手哪一件时，可以从未完成任务里抽出一包（最多 5 张），按范围和优先级筛选后撕开封条、翻牌选出「就做这张」并直接定位到待办页。内置 **山川志、星穹、朱砂、琉璃** 四套卡包外观，卡面随 **R → SR → SSR → UR** 逐级丰盛——拖延得越久的任务等级越高，帮你用轻松的方式优先清掉老账；每次开包会自动记入本地卡册，方便回看完成进度。

![待办抽卡主舞台（山川志 R–UR 递进）](docs/screenshots/readme/tab-gacha.jpg)

| 封包 · 琉璃 | 扇形展卡 · 星穹 | UR 放大检视 · 朱砂 |
| :---: | :---: | :---: |
| ![待办抽卡封包（琉璃外观）](docs/screenshots/readme/gacha-pack.jpg) | ![待办抽卡扇形卡背（星穹外观）](docs/screenshots/readme/gacha-fan.jpg) | ![待办抽卡 UR 放大检视（朱砂外观）](docs/screenshots/readme/gacha-ur.jpg) |

> 开包交互参考了 [prism-holo-pack](https://github.com/Lone3m-tech/prism-holo-pack)，封包、卡面与动效均为独立实现。

---

## 六套皮肤

右上角主题菜单支持随时切换 6 套风格迥异的皮肤与浅色 / 深色 / 自动模式，所有截图均为同一「今日焦点」页面对比：

| Notion | Claude | 石印 Litho |
| :---: | :---: | :---: |
| ![Notion 皮肤浅色](docs/screenshots/readme/skin-notion.jpg) | ![Claude 皮肤浅色](docs/screenshots/readme/skin-claude.jpg) | ![石印 Litho 皮肤浅色](docs/screenshots/readme/tab-focus.jpg) |
| 灰白克制、几乎无装饰，专注内容本身 | 暖纸底色与柔和暖棕强调，阅读轻松 | 矿物灰纸配松墨青与建筑细线，信息密度均衡 |

| 杏仁看板 | 朱墨头版 | 琉璃晴 Glassy |
| :---: | :---: | :---: |
| ![杏仁看板皮肤浅色](docs/screenshots/readme/skin-almond.jpg) | ![朱墨头版皮肤浅色](docs/screenshots/readme/skin-vermilion.jpg) | ![琉璃晴 Glassy 皮肤浅色](docs/screenshots/readme/skin-glassy.jpg) |
| 深咖图标侧栏配暖杏卡片，待办页切换为项目看板 | 宋体大字报头版布局，把今日首要任务放大居中 | 晴空薄荷渐变配完成率圆环、时间线与磨砂文件夹 |

### 深色模式示例

每套皮肤均内置对应的深色配色，可在主题菜单中手动指定或跟随系统自动切换：

| 石印 Litho · 深色 | 琉璃晴 Glassy · 深色 |
| :---: | :---: |
| ![石印 Litho 皮肤深色](docs/screenshots/readme/skin-litho-dark.jpg) | ![琉璃晴 Glassy 皮肤深色](docs/screenshots/readme/skin-glassy-dark.jpg) |

---

## 快速开始

1. **打开页面**：下载 [personal-workbench.html](https://github.com/YoWuwuuuw/personal-workbench/releases/download/v1.1/personal-workbench.html) 或克隆仓库后，用 Chrome / Edge 直接打开 `index.html`。
2. **选定目录**：首次启动时按提示选择一个本地文件夹（建议新建空目录）作为数据目录；想先试玩抽卡也可直接点「体验示例抽卡」。
3. **开始使用**：页面会自动创建 `workbench.json`，此后每次修改自动保存，并同步更新 `exports/` 下的三个 CSV 文件。

---

## 数据格式与脚本

数据全部以明文保存在你选定的本地目录中，随时可备份、同步或用表格软件查看：

```text
选定的目录/
├─ workbench.json        # 主数据文件（tasks / notes / projects / meta）
└─ exports/
   ├─ 办公任务.csv        # UTF-8 BOM，可直接用 Excel 打开
   ├─ 灵感速记表.csv
   └─ 项目表.csv
```

页面本身零依赖、无需 Node。仓库另附可选维护脚本用于数据校验与导入导出：

```bash
node scripts/verify.mjs          # 校验数据结构与项目引用完整性
node scripts/test-repeat.mjs     # 用隔离的 Chrome 和合成数据回归持续任务，可追加浏览器路径
node scripts/export-csv.mjs      # 从 workbench.json 重新生成三个 CSV
node scripts/import.mjs          # 从导出的 JSON 备份恢复数据
```

---

## 兼容性、已知限制与许可证

- **兼容性**：已在桌面版 Chrome / Edge 验证（依赖 File System Access API 读写本地目录）；移动端与窄屏不是目标场景。
- **已知限制**：详见 [docs/KNOWN-LIMITATIONS.md](docs/KNOWN-LIMITATIONS.md)。
- **许可证**：基于 [Apache License 2.0](LICENSE) 开源。
