# 紫卡计算数据

`riven` 截图分析和 `riven-stat`（别名 `rivenstat`、`紫卡数值`）共用
`src/warframe/assets/riven-public-export.json`。这是随插件版本发布的官方
Public Export 快照，查询时不联网，也不依赖 Warframe Market 的词条接口。
不再维护 `rivenAttrValues.json` 或 `rivencalc.json` 数值表。

## 更新快照

同步脚本使用 Node.js，`lzma` 仅作为开发依赖解压官方索引。运行插件不需要该依赖。
从包目录执行：

```sh
yarn riven:update --upgrades-only
yarn riven:test-sync
yarn build
yarn dtsc
yarn lint
yarn test
```

更新脚本从 `https://content.warframe.com/PublicExport/` 下载中英文
`index_*.txt.lzma`，解压后读取索引指定版本的 `ExportUpgrades`。
快照记录下载时间、每个源 URL、SHA256 和字节数。
只保留紫卡定义、武器名称和倾向等计算相关字段，原始浮点数和所有
`upgradeValues` 均保留。所有下载和验证成功后原子替换指定文件，失败不覆盖旧文件。
普通构建不会自动刷新数据。

新版 `ExportWeapons` 已将大部分倾向统一为 1.2。`--upgrades-only` 保留插件快照中
2026-10-09 的武器、中文名称和来源记录，供旧卡匹配。省略这个选项会同时下载
新版 `ExportWeapons` 并覆盖历史倾向。可追加 `--output <path>` 将结果写到临时文件供比较。

数值来源：官方 `upgradeEntries[].upgradeValues[].value`；倾向来源：官方
`omegaAttenuation`。组合枪主武器使用 `primeOmegaAttenuation`，副武器使用
`omegaAttenuation`。这些历史倾向保留用于兼容旧卡数据。

根据[官方倾向调整公告](https://forums.warframe.com/topic/1529475-dev-workshop-ammo-efficiency-changes-riven-disposition-retirement/)，
所有紫卡的数值范围统一为原系统的 1.2 倾向。截图分析与 `wmr` 依次尝试
当前词条和 1.2 倾向、45.0 前的物理词条和 1.2 倾向、旧物理词条和历史倾向。
每轮须整张卡匹配，同一张卡不会混用新旧物理数值。
两者都会按全部词条的数值自动检测武器版本，
包括组合枪主副武器。仍可用 `riven -v primary`、`riven -v secondary` 或
`riven -v "Boltor Prime"` 显式指定版本；指定后不会自动切换到其他版本。

版本候选使用 `warframe-public-export-plus` 的 `parentName` 关联，只沿快照中实际存在
的武器追溯，不把共用的泛型武器父类当成同系列。候选仍须属于同一紫卡类别。
所有词条均落在参考范围内（包含显示舍入容差）才算匹配。唯一匹配显示“自动识别”；
优先使用 1.2 下的匹配，即使历史倾向的偏差更小也不会取代它。
同一轮多个匹配按各词条相对基准的绝对偏差均值排序，选择最小者并显示“推测”。相同分数
按英文版本名稳定排序，因此相同倾向的版本不能解释为确定识别。

无匹配或不支持的词条不会强行评分：`wmr` 保留报价及词条，浮动显示 `—`；
截图分析返回明确提示。融合词条仍使用参考模型，其检测和评分同样只是参考。
截图默认按满级分析，不会同时猜测强化等级；`wmr` 使用每张卡的 `mod_rank`。

官方精简导出没有武器与紫卡类别的完整兼容关系，也没有传统词条正负资格。
这两项元数据继续由现有 `warframe-public-export-plus` 适配提供，其数值不参与计算。
明确可判断的武器大类可回退到官方 `productCategory`；无法判断的武器不猜测类别。
中文导出当前仍返回英文紫卡显示模板，所以适配器保留中文名称映射；武器中文名
使用官方中文导出。新增属性需确认单位和资格后再开放计算，不会仅凭导出中出现
一个新字段就猜测其用途。

## 计算及限制

静态范围按满级 Rank 8 计算：原始值乘 `10 × 9`，百分比再乘 `100`，
反转标记调整显示符号，再乘具体武器倾向和布局系数。支持 `2`、`3`、`21`、`31`
四种布局和 Rifle、Shotgun、Pistol、Archgun、Melee、Kitgun、Zaw 七类。
市场订单按 `(mod_rank + 1) / 9` 缩放加成部分，派系倍率的中性值 `1` 不参与缩放。
浮动正值代表更优：正词条越强越高，负词条惩罚越轻越高。市场数值按 `positive`
和 `positiveIsNegative` 恢复效果方向，倍率直接使用接口给出的实际倍率。
多 value 传统词条使用首个正常攻击值；其余条件值保留在原始快照中，不混作独立词条。

根据 [45.0 更新说明](https://www.warframe.com/en/patch-notes/pc/45-0-0)，
冲击、穿刺和切割的紫卡加成上调。2026-12-16 中英文导出中，七类紫卡的这三项
普通攻击原始值均为 `0.02`，满级基础值为 180%，不再额外乘 1.5。旧版多数类别约为
120%，Archgun 约为 90%。默认三正一负、倾向 1.2 时，新版正面范围为
182.25% 至 222.75%，负面范围为 -178.2% 至 -145.8%。

融合属性标记为“融合”，只列入正面范围。派系属性显示 `1 + bonus` 倍率。
45.0 导出的弹药效率仍为负值，缺少 `reverseValueSymbol` 时按正面效率加成显示。
OCR 按完整名称优先匹配，随后依据每条效果的方向区分正负布局；无法识别的
数值行会使分析失败，避免丢掉一条属性后错误评分。

2026-12-16 词条快照包含 18 种融合属性、97 条类别与属性记录。格挡角度有原始值，
但显示换算仍待确认，所以只提示、不计算；Archgun 收枪装填缺少官方值，不补零、
不借用其他类别。融合范围沿用现有社区范围模型，并在输出中标为参考；官方导出
没有提供融合数值继承算法，不能将评分解释为已验证的客户端随机品级。

规则依据：[44.1.0 官方更新说明](https://www.warframe.com/en/patch-notes/pc/44-1-0)。
初始英文导出 SHA256 为
`20d3da857b4b5bd6770464eb1acd772b7f21a079ea19bd61c0db2aa61f47e012`；
后续版本以快照内的来源记录为准。
