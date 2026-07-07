# 第一板斧 · 结构图（讲清「关系」）

> 结构图专治一句话：「这些东西之间到底是什么关系？」——步骤先后、谁包含谁、A 和 B 差在哪、谁触发谁。
> 有两把趁手的斧子：**mermaid-visualizer**（写代码出图，最快）和 **excalidraw-diagram**（手绘风白板，最好看）。下面逐一拆解，全部依据两个 skill 的真实定义。

---

## 一、mermaid-visualizer

用「写文字代码」的方式画图。你写几行 Mermaid 代码，Obsidian / GitHub 就能自动渲染成图。核心卖点：**内置语法防错**，专门帮你绕开最容易踩的坑。

### 1. 什么时候用它

来自 SKILL.md 的 description 原文：

> Use when users ask to **visualize concepts, create flowcharts, or make diagrams from text**. Supports process flows, system architectures, comparisons, mindmaps, and more with built-in syntax error prevention.

一句话记忆：**想把一段文字变成流程图 / 架构图 / 对比图 / 思维导图，而且希望它能在 Obsidian、GitHub 里直接渲染**，就用它。

它默认帮你做的假设（Default assumptions）：
- 竖版布局（TB），除非你要求横版
- 中等细节（simple 和 detailed 之间的平衡）
- 专业语义化配色
- Obsidian / GitHub 兼容语法

### 2. 支持的图类型清单

SKILL.md「Diagram Types」一节明确列出 **6 种**图类型：

| # | 图类型（原文） | 适合表达什么 | 触发场景（Use when） |
|---|---|---|---|
| 1 | **Process Flow**（`graph TB/LR`）流程图 | 工作流、决策树、顺序流程、AI Agent 架构 | 内容在描述「步骤 / 阶段 / 一连串动作」 |
| 2 | **Circular Flow**（`graph TD` 环形布局）循环图 | 循环过程、持续改进闭环、Agent 反馈系统 | 内容强调「迭代 / 反馈 / 循环关系」 |
| 3 | **Comparison Diagram**（`graph TB` 并列路径）对比图 | 前后对比、A vs B、传统 vs 现代系统 | 内容在「对比两种或多种方案 / 系统」 |
| 4 | **Mindmap** 思维导图 | 层级概念、知识整理、主题拆解 | 内容是「有清晰父子关系的层级结构」 |
| 5 | **Sequence Diagram** 时序图 | 组件间交互、API 调用、消息流 | 内容涉及「角色 / 系统之间随时间通信」 |
| 6 | **State Diagram** 状态图 | 系统状态、状态流转、生命周期阶段 | 内容在描述「状态 + 状态之间的转移」 |

> 补充：各类型下 SKILL.md 还给了「Key features」，例如流程图支持 subgraph 泳道、箭头标签、反馈回路、颜色分阶段；时序图有 activation boxes；状态图有 start / end 状态等。

### 3. 核心语法速查（易错点 + 强制规则）

这是这个 skill 最值钱的部分——SKILL.md 的「Critical Syntax Rules」+ references/syntax-rules.md 的「Critical Error Prevention」。**逐字符照抄，正例反例都来自文件。**

#### 规则表

| 规则 | 反例 ❌ | 正例 ✅ | 为什么 / 报什么错 |
|---|---|---|---|
| **规则1：避开列表语法冲突**（最常见错误） | `[1. Perception]` | `[1.Perception]`（去掉句点后空格）／`[① Perception]`（圈号）／`[(1) Perception]`（括号）／`[Step 1: Perception]`（前缀）／`[Step 1 - Perception]`（破折号） | `number.` + 空格会被解析成 Markdown 有序列表，报错 `Parse error: Unsupported markdown: list` |
| **规则2：subgraph 命名** | `subgraph AI Agent Core`（名字带空格没引号） | `subgraph agent["AI Agent Core"]`（ID + 显示名）／`subgraph agent`（纯 ID，无空格） | 带空格的 subgraph 必须用 `ID["显示名"]` 格式 |
| **规则3：节点引用** | `Title --> AI Agent Core`（直接引用显示名） | `Title --> agent`（引用 subgraph 的 ID） | 只能用 ID 引用节点/子图，不能用显示文字 |
| **规则4：节点文字里的特殊字符** | 直接写 `"` 引号、`()` 括号 | 空格文字加引号 `["Text with spaces"]`；引号用 `『』` 代替；括号用 `「」` 代替 | 未转义的特殊字符导致 `unexpected character` |
| **规则4附：换行** | 在方块节点里写 `<br/>` | `<br/>` 只在圆形节点里生效：`((Text<br/>Break))` | 其他形状节点不支持 `<br/>`，Obsidian 尤其严格 |
| **规则：禁 Emoji**（质量清单硬性项） | 节点里放 😺🧠 等 Emoji | 用文字标签或颜色编码代替 | 原文：**No Emoji in any node text** |

#### 箭头类型（规则5 / Arrow Types）

| 写法 | 含义 |
|---|---|
| `-->` | 实线箭头（solid） |
| `-.->` | 虚线箭头（dashed，用于辅助系统、可选路径） |
| `==>` | 粗箭头（thick，用于强调） |
| `~~~` | 隐形连线（invisible，仅用于排版布局，不渲染） |

带标签箭头：`A -->|Label Text| B`。
多目标：一对多 `A --> B & C & D`；多对一 `A & B & C --> D`；链式 `A --> B --> C --> D`。
双向：`A <--> B`（实线双向）、`A <-.-> B`（虚线双向）。

#### 节点形状速查（来自 syntax-rules.md「Basic Node Types」）

| 写法 | 形状 |
|---|---|
| `A[Rectangle Text]` | 矩形（默认） |
| `B(Rounded Text)` | 圆角矩形 |
| `C([Stadium Text])` | 体育场形 |
| `D((Circle<br/>Text))` | 圆形（唯一能用 `<br/>` 换行） |
| `F{Decision?}` | 菱形（决策） |
| `G{{Hexagon}}` | 六边形 |
| `H[/Parallelogram/]` | 平行四边形 |
| `I[(Database)]` | 数据库柱形 |

#### 方向代码（Direction Codes）

`graph TB`（上→下，等同 TD）｜`graph BT`（下→上）｜`graph LR`（左→右）｜`graph RL`（右→左）。
子图内可单独设方向：`direction TB` / `direction LR`。**规则：嵌套 subgraph 最多 2 层。**

#### 内联配色语法

```
style NodeID fill:#颜色,stroke:#颜色,stroke-width:2px
```
支持多节点一起设：`style A,B,C fill:#d3f9d8,stroke:#2f9e44,stroke-width:2px`。

### 4. 配色 / 风格约定

#### 语义化配色（Color Scheme Defaults，照抄 SKILL.md）

| 颜色 | 色值（浅底/深线） | 语义 |
|---|---|---|
| 绿 Green | `#d3f9d8` / `#2f9e44` | 输入、感知、起始状态 |
| 红 Red | `#ffe3e3` / `#c92a2a` | 规划、决策点 |
| 紫 Purple | `#e5dbff` / `#5f3dc4` | 处理、推理 |
| 橙 Orange | `#ffe8cc` / `#d9480f` | 动作、工具调用 |
| 青 Cyan | `#c5f6fa` / `#0c8599` | 输出、执行、结果 |
| 黄 Yellow | `#fff4e6` / `#e67700` | 存储、记忆、数据 |
| 粉 Pink | `#f3d9fa` / `#862e9c` | 学习、优化 |
| 蓝 Blue | `#e7f5ff` / `#1971c2` | 元数据、定义、标题 |
| 灰 Gray | `#f8f9fa` / `#868e96` | 中性元素、传统系统 |

#### 风格 / 细节参数（Configuration Options）

- **Detail Level**：`simple`（只保留核心）／`standard`（默认，均衡）／`detailed`（全注释）／`presentation`（**为投影/幻灯片优化：字更大、细节更少**）
- **Style**：`minimal`（单色）／`professional`（默认，语义色）／`colorful`（高对比鲜艳）／`academic`（论文正式风）
- **Layout**：`direction` 竖/横/RL/BT；`aspect` portrait/landscape/square
- **其他**：`show_legend`（图例）、`numbered`（步骤编号）、`title`（标题）

#### 质量检查清单（Quality Checklist，出图前逐条核对）

- [ ] 任何节点文字里没有「数字. 空格」模式
- [ ] 所有 subgraph 用了正确的 ID 语法
- [ ] 所有箭头语法正确（`-->`、`-.->`）
- [ ] 颜色应用一致
- [ ] 指定了布局方向
- [ ] 有 style 声明
- [ ] 没有含糊的节点引用
- [ ] 与 Obsidian / GitHub 渲染器兼容
- [ ] **任何节点文字里没有 Emoji**——用文字标签或颜色编码代替

### 5. 产出物

一段 ```` ```mermaid ```` 代码块（wrap in proper code fence），可直接在 **Obsidian / GitHub** 及其他 Mermaid 兼容平台渲染，并附一句简短的结构说明。

### 6. 完整可用示例：「神经网络怎么认猫」流程图

按上面所有规则手写，逐行标注作用（青少年选题）：

```mermaid
graph TB
    A[输入图片] --> B[卷积层 提取边缘]
    B --> C[池化层 缩小图像]
    C --> D[更多卷积 提取纹理]
    D --> E{像猫吗?}
    E -->|是| F([判定 猫])
    E -->|否| G([判定 不是猫])
    F -.->|反馈调整权重| A

    style A fill:#d3f9d8,stroke:#2f9e44,stroke-width:2px
    style E fill:#ffe3e3,stroke:#c92a2a,stroke-width:2px
    style B fill:#e5dbff,stroke:#5f3dc4,stroke-width:2px
    style C fill:#e5dbff,stroke:#5f3dc4,stroke-width:2px
    style D fill:#e5dbff,stroke:#5f3dc4,stroke-width:2px
    style F fill:#c5f6fa,stroke:#0c8599,stroke-width:2px
    style G fill:#c5f6fa,stroke:#0c8599,stroke-width:2px
```

**逐行讲解：**
- `graph TB` — 声明流程图，方向从上到下（Top-Bottom）。
- `A[输入图片] --> B[...]` — 定义矩形节点 A、B，用实线箭头连接；**注意没写「1. 」这种数字加空格**，避开规则1。
- `E{像猫吗?}` — 菱形决策节点（规则4：问号安全，中文安全）。
- `E -->|是| F(...)` / `E -->|否| G(...)` — 带标签的分支箭头，两条路走向体育场形结果节点。
- `F -.->|反馈调整权重| A` — 虚线箭头做反馈回路（对应「Circular / Feedback Loop」思想，虚线=辅助/反馈路径）。
- `style ...` — 按语义配色：输入=绿、决策=红、处理层=紫、结果=青；全部 `stroke-width:2px` 保持一致。
- 全程无 Emoji、所有引用都用 ID（A/B/E/F/G），符合质量清单。

---

## 二、excalidraw-diagram

生成 **Excalidraw 手绘风白板图**。它不是渲染代码，而是直接生成 Excalidraw 的 JSON 数据并存成文件，打开就是那种「手画草图」质感，适合做讲解 / 汇报的好看图。

### 1. 什么时候用它

来自 SKILL.md 的 description，触发词包括：`Excalidraw`、`画图`、`流程图`、`思维导图`、`可视化`、`diagram`、`标准Excalidraw`、`standard excalidraw`、`Excalidraw动画`、`动画图`、`animate`。

它有**三种输出模式**，由触发词决定（Output Modes 表）：

| 触发词 | 输出模式 | 文件格式 | 用途 |
|---|---|---|---|
| `Excalidraw`、`画图`、`流程图`、`思维导图` | **Obsidian**（默认） | `.md` | 在 Obsidian 中直接打开 |
| `标准Excalidraw`、`standard excalidraw` | **Standard** | `.excalidraw` | 在 excalidraw.com 打开 / 编辑 / 分享 |
| `Excalidraw动画`、`动画图`、`animate` | **Animated** | `.excalidraw` | 拖到 excalidraw-animate 生成动画 |

三种模式的 JSON 差别（关键）：
- **Obsidian 模式**：`source` = `https://github.com/zsviczian/obsidian-excalidraw-plugin`，且 JSON 要被特定 Markdown 结构（frontmatter + `%%` 分隔）包裹。
- **Standard 模式**：`source` = `https://excalidraw.com`，纯 JSON，无 Markdown 包装。
- **Animated 模式**：与 Standard 相同，但每个元素多一个 `customData.animate` 字段控制动画。

### 2. 工作流程（Workflow）

SKILL.md 的 7 步流程：

1. **识别输出模式** — 从触发词判断是 Obsidian / Standard / Animated（对照上面的表）。
2. **分析内容** — 找出概念、关系、层级。
3. **选图型** — 从下面「8 种布局」里挑最合适的。
4. **生成 Excalidraw JSON** — 若是 Animated 模式，加上动画 order。
5. **按模式输出正确格式** — Obsidian 要 Markdown 壳，Standard/Animated 是纯 JSON。
6. **自动存盘** — 用 Write 工具存到当前工作目录（`{current_directory}/[文件名]`）。
7. **告知用户** — 报告文件路径 + 使用说明 + 设计选择说明。

### 3. 支持的 8 种布局 / 图型清单

来自「Diagram Types & Selection Guide」表，**共 8 种**：

| 类型（中/英） | 使用场景 | 做法 |
|---|---|---|
| **流程图 Flowchart** | 步骤说明、工作流程、任务执行顺序 | 用箭头连接各步骤，表达流程走向 |
| **思维导图 Mind Map** | 概念发散、主题分类、灵感捕捉 | 以中心为核心向外发散，放射状结构 |
| **层级图 Hierarchy** | 组织结构、内容分级、系统拆解 | 自上而下或自左至右构建层级节点 |
| **关系图 Relationship** | 要素之间的影响、依赖、互动 | 图形间用连线表示关联，配箭头与说明 |
| **对比图 Comparison** | 两种以上方案或观点的对照分析 | 左右两栏或表格形式，标明比较维度 |
| **时间线图 Timeline** | 事件发展、项目进度、模型演化 | 以时间为轴，标出关键时间点与事件 |
| **矩阵图 Matrix** | 双维度分类、任务优先级、定位 | 建立 X 与 Y 两维，坐标平面安置 |
| **自由布局 Freeform** | 内容零散、灵感记录、初步信息收集 | 无结构限制，自由放置图块与箭头 |

### 4. 设计规范（Design Rules，硬性）

**字体与文字：**
- **所有文本元素必须用** `fontFamily: 5`（Excalifont 手写字体）。
- 文本中双引号 `"` → 替换为 `『』`。
- 文本中圆括号 `()` → 替换为 `「」`。
- **行高**：所有文本 `lineHeight: 1.25`。

**字号硬性下限**（低于此值正常缩放下不可读）：

| 用途 | 字号 |
|---|---|
| 标题 | 20-28px（最小 20） |
| 副标题 | 18-20px |
| 正文 / 标签 | 16-18px（最小 16） |
| 次要注释 | 14px（慎用） |
| **绝对禁止** | **低于 14px** |

**文字居中估算**（独立 text 元素没有自动居中，x 是左边缘，要手算）：
- 估算宽度：`estimatedWidth = text.length * fontSize * 0.5`（CJK 字符用 `* 1.0`）
- 居中公式：`x = centerX - estimatedWidth / 2`
- 例：`Hello`（5 字符, fontSize 20）居中于 x=300 → `estimatedWidth = 5*20*0.5 = 50` → `x = 300 - 25 = 275`

**布局：**
- 画布范围建议 `0-1200 × 0-800`，四周留 50-80px padding。
- 带文字的矩形 / 椭圆不小于 `120×60px`。
- 元素间距最小 20-30px 防重叠。
- **禁止 Emoji**：需要视觉标记就用简单图形（圆 / 方 / 箭头）或颜色区分。

**配色（节选）：**
- 文字色：标题 `#1e40af`（深蓝）、副标题/连接线 `#3b82f6`（亮蓝）、正文 `#374151`（深灰）、强调 `#f59e0b`（金）。
- 形状填充（`fillStyle: "solid"`）：浅蓝 `#a5d8ff`=输入/主节点、浅绿 `#b2f2bb`=成功/输出、浅橙 `#ffd8a8`=警告、浅紫 `#d0bfff`=处理中、浅红 `#ffc9c9`=错误、浅黄 `#fff3bf`=决策/备注、浅青 `#c3fae8`=存储、浅粉 `#eebefa`=分析。
- 区域背景（大矩形 + `opacity: 30`，用于分层）：前端层 `#dbe4ff`、逻辑层 `#e5dbff`、数据层 `#d3f9d8`。
- **对比度铁律**：白底文字最浅不低于 `#757575`；浅色底用深色变体文字（如浅绿底用 `#15803d` 而非 `#22c55e`）。

**元素模板要点**（避免在 excalidraw.com 出问题）：不要加 `frameId` / `index` / `versionNonce` / `rawText`；`boundElements` 必须是 `null` 不是 `[]`；`updated` 必须是 `1` 不是时间戳。`strokeStyle` 可选 `solid`（默认）/ `dashed`（虚线，表可选路径/异步/弱关联）/ `dotted`。

### 5. 动画模式（Animated）

给每个元素加 `customData.animate` 字段：

```json
{
  "id": "element-1",
  "type": "rectangle",
  "customData": {
    "animate": {
      "order": 1,
      "duration": 500
    }
  }
}
```

**规则：**
- `order`：动画播放顺序（1, 2, 3…），**数字越小越先出现**；相同 `order` 的元素同时出现。
- `duration`：该元素绘制时长（毫秒），默认 500。
- **建议动画顺序：标题 → 主要框架 → 连接线 → 细节文字**（如 `标题(1) → 主框架(2-4) → 连接线(5-7) → 说明文字(8-10)`）。

**如何导出动画：**
1. 生成 `.excalidraw` 文件。
2. 拖到 `https://dai-shi.github.io/excalidraw-animate/`。
3. 点击 Animate 预览。
4. 点击 Export **导出 SVG 或 WebM**。

### 6. 产出物 + 在哪打开

文件名格式（`[主题].[类型].扩展名`）：
- Obsidian：`商业模式.relationship.md` → 在 Obsidian 打开，右上角 MORE OPTIONS → Switch to EXCALIDRAW VIEW。
- Standard：`商业模式.relationship.excalidraw` → 打开 `https://excalidraw.com`，菜单 Open 或直接拖文件进页面。
- Animated：`商业模式.relationship.animate.excalidraw` → 拖到 `https://dai-shi.github.io/excalidraw-animate/` 生成动画。

文件默认自动存到**当前工作目录**。

---

## 三、选斧建议（一句话）

**要快、要能在 Obsidian/GitHub 里直接渲染、图有标准结构（流程/时序/状态/对比/思维导图）→ 用 mermaid-visualizer；要手绘白板质感、要自由排版、要做逐步出现的动画讲解 → 用 excalidraw-diagram。**

---

## 附：提取自 3 个文件的真实图型对照速记

| 需求 | mermaid（6 种） | excalidraw（8 种） |
|---|---|---|
| 讲步骤流程 | Process Flow | 流程图 Flowchart |
| 讲循环/反馈 | Circular Flow | （用带箭头的关系图/流程图表达） |
| 讲对比 | Comparison | 对比图 Comparison |
| 讲层级/发散 | Mindmap | 思维导图 Mind Map / 层级图 Hierarchy |
| 讲组件通信 | Sequence Diagram | 关系图 Relationship |
| 讲状态流转 | State Diagram | （无专门状态图；用流程图表达） |
| 讲时间发展 | （无专门时间线；用 LR 流程图） | 时间线图 Timeline |
| 讲双维度定位 | （无） | 矩阵图 Matrix |
| 零散灵感 | （无） | 自由布局 Freeform |
