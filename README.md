# Personal Workbench · 个人办公工作台

A single-file, offline-first workbench for tasks, notes and projects — open `index.html` in Chrome, pick a folder, and everything is saved as plain JSON + CSV on your own disk.

一个**单文件**的个人办公工作台：任务、灵感速记、项目跟踪都在一个页面里；v1.1 起还能把待办开成卡包，抽出下一件要做的事。双击 `index.html` 打开，数据存成本地 JSON 与 CSV，不联服务器、不需要安装。

![杏仁看板](docs/screenshots/almond-light.png)

> **v1.1 · 待办抽卡**：山川志 / 星穹 / 朱砂 / 琉璃 四套卡包外观，卡面随 R → UR 递进。下载 [personal-workbench.html](https://github.com/YoWuwuuuw/personal-workbench/releases/download/v1.1/personal-workbench.html)，或直接双击 `index.html` 用 `?gacha-demo` 试玩。

## 特性

- **待办抽卡（v1.1 主推）**：从未完成任务里抽一包，翻牌选出下一件要做的事。山川志、星穹、朱砂、琉璃四套外观，封包 / 卡背 / 光效 / 粒子随外观变化；卡面随 R → SR → SSR → UR 递进，开包后也能随时切换。
- **单文件页面**：`index.html` 一个文件搞定界面与逻辑，双击即可用，断网也能用。
- **本地优先**：数据通过 File System Access API 写入你选择的目录，`workbench.json` 是唯一真相，另自动生成三个 CSV 便于 Excel 处理。
- **导出备份只读**：导出不会改写 `workbench.json`；过期标签页下载磁盘已保存版，本页有草稿时可选「磁盘已保存版 / 本页草稿」，不静默覆盖。
- **六套皮肤 × 明暗**：Notion、Claude、石印 Litho、杏仁看板、朱墨头版、琉璃晴 Glassy；其中杏仁看板是项目看板版式，朱墨头版把当天最重要的事放大成头版，琉璃晴 Glassy 采用晴空薄荷渐变、磨砂琉璃文件夹收纳展开、多列任务卡片、交互式完成率饼图与治愈时间线。
- **手感细节**：litho 皮肤支持把任务拖到「今天 / 明天」或另一行，直接改日期和顺序，带吸附回弹；所有动效尊重 `prefers-reduced-motion`。
- **行内编辑与撤销**：双击标题直接改；删除、清空、批量顺延后有 6 秒撤销窗口。
- **零依赖**：没有 npm 包、没有构建步骤、没有后台进程。

## 快速开始

1. 用 Chrome 或 Edge 打开 `index.html`（`file://` 直接打开即可）。
2. 首次启动会让你选一个目录作为数据目录，建议新建一个空文件夹。
3. 页面会写入 `workbench.json`，之后每次改动自动保存，并同步重写 `data/exports/*.csv`。

> 首次打开看到的是内置的示例数据；选了目录并保存后，就以你自己的数据为准。
> 目录被移动或权限失效时，页面会提示重新选择；数据仍在磁盘上，不会丢。

## 待办抽卡

**先试一包**。双击打开 `index.html`，在目录选择提示中点「体验示例抽卡」。也可以在本地文件地址末尾加 `?gacha-demo` 直接进入。示例模式使用内置虚构任务，截止日期按当天调整，无需授权目录。示例卡册、音效和外观仅在当前标签页保留，和正式记录分开。选「已逾期」可体验含 UR 的示例包。要定位真实任务，请退出示例并打开自己的工作台。

点击第七个导航项「抽卡」或按 `7`。默认从全部未完成任务中等概率、不放回地抽取最多 5 张。可按已逾期、今日、近 7 天（含今天）或全部（含无截止）筛选，并多选 P1–P4。更改条件会重新封包。

按住卡包左右摇动，从任一侧横向撕开顶部封条，或直接点「开一包」。点卡背翻面、按住横扫连翻，或点「全部翻开」。再点卡面可放大检视。「就做这张」会在待办页定位并高亮该任务，任务内容与状态保持不变。键盘可用 Tab、方向键、Enter 和空格操作，Esc 逐层返回。

档位由**拖延程度**决定，不是抽卡概率——**等级越高 = 这件事拖得越久**。计算公式为 `score = 逾期天数 + 顺延次数 × 0.5`（未逾期或无截止时逾期天数计 0）：`score = 0` 为 R，`(0, 2)` 为 SR，`[2, 5)` 为 SSR，`≥ 5` 为 UR。舞台右上角「?」可随时打开「等级说明」弹层。每张另有独立 3% 的概率带虹彩烫金。档位、闪膜和优先级都不影响抽中概率。

卡册按时间倒序保存最近 200 包的卡面快照，包括任务名、项目名与截止日期。完成戳以当前任务状态为准。卡册、今日包数与音效偏好只存于当前页面的浏览器本地存储 `personal_workbench_draw_v1`，不会随数据目录导出或切换。共用设备时可在卡册中清空记录。音效默认关闭。

「山川志」卡面把天光、远山和近景松林分层绘制。移动指针可看画窗和烫金边缘的光色变化，标题与日期始终留在哑光纸面。松手时，没撕完的封条会弹回原位。开启系统的「减少动态效果」后，可直接开包、翻牌和选任务，跳过摇晃、粒子与视差。

舞台顶部的「卡包外观」默认选中「山川志」，封包和卡背配色随页面皮肤变化。山川志保留日月、远山和松林，星穹将月相星盘与星座悬在山影上方，朱砂以日轮、飞鹤、云纹和篆印组成画面，琉璃用棱镜切面拼出水波与气泡间的游鱼。四套外观的卡面底图均随 R → SR → SSR → UR 递进：R 保持素雅简净，SR 渐入云水星点与微光，SSR 放大主景与光晕，UR 展开多层景致、强光环、星芒与金箔；下方任务信息区始终保持哑光可读。

撕封前切换会重绘当前封包。开包后切换会立即更新本包所有卡的正反面，已翻开的卡保持翻开，任务、顺序、档位和闪膜都不变。卡册保留开包时的外观。若要更换整个页面的皮肤，先退出抽卡，再打开工作台的「主题外观」菜单。

浏览器在 `personal_workbench_gacha_theme` 中记住选择，在 `personal_workbench_gacha_theme_history` 中按开包时间记录外观。清空卡册会同时清除外观记录，保留当前选择。没有外观记录的旧卡仍显示山川志。

| 卡包外观 | 琉璃晴 Glassy | Notion |
| --- | --- | --- |
| 山川志 | [R–UR 递进](docs/screenshots/gacha-themes/glassy-auto-tiers.jpg) · [等级说明](docs/screenshots/gacha-themes/glassy-ranks-guide.jpg) | [展卡](docs/screenshots/gacha/17-notion-fan.png) |
| 星穹 | [封包](docs/screenshots/gacha-themes/glassy-stars-pack.jpg) · [扇形](docs/screenshots/gacha-themes/glassy-stars-fan.jpg) · [R–UR 递进](docs/screenshots/gacha-themes/glassy-stars-tiers.jpg) · [UR](docs/screenshots/gacha-themes/glassy-stars-ur.jpg) · [卡册](docs/screenshots/gacha-themes/glassy-stars-album.jpg) | [封包](docs/screenshots/gacha-themes/notion-stars-pack.jpg) · [扇形](docs/screenshots/gacha-themes/notion-stars-fan.jpg) · [UR](docs/screenshots/gacha-themes/notion-stars-ur.jpg) · [卡册](docs/screenshots/gacha-themes/notion-stars-album.jpg) |
| 朱砂 | [封包](docs/screenshots/gacha-themes/glassy-cinnabar-pack.jpg) · [扇形](docs/screenshots/gacha-themes/glassy-cinnabar-fan.jpg) · [R–UR 递进](docs/screenshots/gacha-themes/glassy-cinnabar-tiers.jpg) · [UR](docs/screenshots/gacha-themes/glassy-cinnabar-ur.jpg) · [卡册](docs/screenshots/gacha-themes/glassy-cinnabar-album.jpg) | [封包](docs/screenshots/gacha-themes/notion-cinnabar-pack.jpg) · [扇形](docs/screenshots/gacha-themes/notion-cinnabar-fan.jpg) · [UR](docs/screenshots/gacha-themes/notion-cinnabar-ur.jpg) · [卡册](docs/screenshots/gacha-themes/notion-cinnabar-album.jpg) |
| 琉璃 | [封包](docs/screenshots/gacha-themes/glassy-glass-pack.jpg) · [扇形](docs/screenshots/gacha-themes/glassy-glass-fan.jpg) · [R–UR 递进](docs/screenshots/gacha-themes/glassy-glass-tiers.jpg) · [UR](docs/screenshots/gacha-themes/glassy-glass-ur.jpg) · [卡册](docs/screenshots/gacha-themes/glassy-glass-album.jpg) | [封包](docs/screenshots/gacha-themes/notion-glass-pack.jpg) · [扇形](docs/screenshots/gacha-themes/notion-glass-fan.jpg) · [UR](docs/screenshots/gacha-themes/notion-glass-ur.jpg) · [卡册](docs/screenshots/gacha-themes/notion-glass-album.jpg) |

![琉璃晴 · 扇形展卡](docs/screenshots/gacha/05-fan.png)

[撕封瞬间](docs/screenshots/gacha/14-jet.png) · [翻牌波纹](docs/screenshots/gacha/15-wave.png) · [UR 欧气闪](docs/screenshots/gacha/16-ur-holo.png) · [Notion 展卡](docs/screenshots/gacha/17-notion-fan.png) · [UR 放大检视](docs/screenshots/gacha/18-ur-inspect.png)

[查看六套皮肤、撕封、翻牌、放大与卡册截图](docs/screenshots/gacha/)

开包交互参考了 [prism-holo-pack](https://github.com/Lone3m-tech/prism-holo-pack)。这里的封包、卡面、动效与合成音效均为独立实现。

## 数据格式

```
选定的目录/
├─ workbench.json        # 唯一真相：tasks / notes / projects / meta
└─ exports/
   ├─ 办公任务.csv
   ├─ 灵感速记表.csv
   └─ 项目表.csv
```

- JSON 使用 2 空格缩进，方便 git diff 与人工查看。
- CSV：UTF-8 BOM、CRLF 换行、布尔用 `TRUE/FALSE`、日期用 `YYYY-MM-DDT00:00:00Z`；`_id` 列取 `remoteId || id`。
- 字段结构由页面的 `normalize()` 约束；不要手改出未知字段，会被清洗掉。

## 脚本（可选）

页面本身不需要 Node。仓库里的脚本用于数据维护与自检：

```bash
node scripts/verify.mjs            # 结构校验，检查三张表能否正常读回
node scripts/export-csv.mjs        # 由 workbench.json 重新生成 CSV
node scripts/import.mjs            # 从备份 JSON 导入
```

`scripts/maintain.ps1` 是作者自用的小工具：`-Mode snapshot` 打包数据、`-Mode publish` 提交并推送（配合定时任务）。它默认指向仓库根目录，可以按需改。

## 皮肤

| 皮肤 | 气质 |
|---|---|
| Notion | 灰白、克制、几乎无装饰 |
| Claude | 暖纸感、衬线标题、暖棕强调 |
| 石印 Litho | 矿物灰纸 + 松墨青 + 建筑细线，带景深与拖拽手感 |
| 杏仁看板 | 图标栏 + 按项目分列的看板，底栏出详情 |
| 朱墨头版 | 宋体大标题、报纸头版式，把今日焦点放大 |
| 琉璃晴 Glassy | 晴空浅蓝渐变 + 清新薄荷绿强调 + 磨砂琉璃文件夹收纳展开 + 多列任务卡片 + 交互式饼图与治愈时间线 |

![石印 Litho](docs/screenshots/litho-light.png)

![朱墨头版](docs/screenshots/vermilion-light.png)

切换在右上角主题菜单里，选择记在浏览器本地，不写进数据文件。

## 兼容性

- 只在桌面版 Chromium（Chrome / Edge）验证过；File System Access API 需要较新版本。
- 移动端与窄屏不是目标场景。

## 已知限制

见 [docs/KNOWN-LIMITATIONS.md](docs/KNOWN-LIMITATIONS.md)。

## 许可证

[Apache License 2.0](LICENSE)。
