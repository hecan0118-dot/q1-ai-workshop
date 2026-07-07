# Q1 AI Workshop · 青少年 Claude Code 三天训练营

一套面向青少年（12–18 岁）的 **Claude Code 三天教学训练营**完整课程包：三天详案、双版课程表、评分 Agent、互动竞技场、逐日学生板书与随身速查，以及一份可视化技能详解。

> 设计主线：**工具手感日 → 学了就用日 → 产出作品日**。每天以可展示产出物收尾；教学节奏用「12 分钟讲授 + 15 分钟动手 + 3 分钟分享」微循环；全程队伍积分制游戏化。

---

## 三天弧线

| | 主题 | 核心 | 当日产出物 |
|---|---|---|---|
| **DAY 1** | 召唤你的 AI 分身 | 认识 Claude Code · 七大功能 · Superpowers 范式 · office-hours 构思 | 第一个跑通的任务 + 个人创意设计文档 |
| **DAY 2** | 用 AI 学任何东西 | `/study` 六步学习法 · 可视化三板斧（mermaid / GSAP / Three.js） | 可视化演讲作品 + 首次 Agent 评分 |
| **DAY 3** | 像工程师一样出货 | Agent Engineering · Git 工作流 · plan · 互审 PR · Demo Day | 合并进 main 的 MVP + Demo Day 终评 |

---

## 目录结构

```
课程内容/            三天逐环节详案（32 篇 md，教师授课稿）
  DAY1/ DAY2/ DAY3/
docs/plans/          课程设计总计划
schedule/            两版 HTML 课程表（霓虹游戏风 / 清爽杂志风）
q1-judge/            作品评分 Agent（skill + 终端加载动画 + 五维 rubric）
竞技场/              比赛竞技场单文件网页（泰拉瑞亚像素风 · 转盘抽签 · 积分榜 · Day3 终评仪式 · 课堂计时器）
板书/                逐日学生板书、随身速查、可视化三板斧详解
  DAY1/2/3板书-学生版.html   学生投屏板书（活力卡片风）
  DAY1板书PPT.html           完整版板书（黑板风，含全部教师内容）
  DAY2/3-随身速查.html       A4 打印课堂 takeaway
  可视化三板斧-板书.html      可视化技能板书
  可视化三板斧-技能详解清单.docx  可视化技能详解（Word）
  _src/                      板书构建脚本与中间数据（可复现）
复利为什么吓人.html   GSAP 动画演示样例
claude 基础/         参考资料（Anthropic 官方文档 PDF，版权归原作者）
```

## 在线 Artifact（可交互 / 可打印）

课程各交付物均已发布为在线 Artifact，可直接打开使用：

- **比赛竞技场**（泰拉瑞亚像素风题目板 · 转盘抽签分组 · 积分榜 · Day3 终评仪式 · 课堂计时器）：源码 [竞技场/q1-arena.html](竞技场/q1-arena.html) ｜ 在线体验 <https://claude.ai/code/artifact/d14ea760-c7ea-4210-a256-a2378fd959bd>
- 课程表：[霓虹版](schedule/q1-schedule-neon.html) · [杂志版](schedule/q1-schedule-magazine.html)
- 学生板书：[DAY1](板书/DAY1板书-学生版.html) · [DAY2](板书/DAY2板书-学生版.html) · [DAY3](板书/DAY3板书-学生版.html)
- 随身速查：[DAY2](板书/DAY2-随身速查.html) · [DAY3](板书/DAY3-随身速查.html)
- 可视化三板斧：[板书](板书/可视化三板斧-板书.html) · [详解清单 docx](板书/可视化三板斧-技能详解清单.docx)

> HTML 均为自包含单文件（内联 CSS/JS，无外部依赖），双击即可在浏览器打开；板书支持 ← → 翻页、O 目录、F 全屏；随身速查为 A4 打印优化。

## 评分系统 `/q1-judge`

作品拖入终端 → Q1 AI WORKSHOP 霓虹加载动画 → 五维打分（选题贴合 20 / 学习掌握 20 / 完成度 25 / 审美 15 / 技术力 20）→ ANSI 评分卡 + 雷达图报告。综合分 = Agent 五维 ×70% + 教师演讲分 ×30% + 队伍积分折算（封顶 +5）。见 [`q1-judge/`](q1-judge/)。

---

## 说明

- 本仓库仅含**课程包与参考资料**；训练营用到的第三方技能库（`skills/`、`办公AI-skills/`）体量大且含二进制依赖，已通过 `.gitignore` 排除。
- 竞技场单文件源码（`竞技场/q1-arena.html`）已收入本仓库，与线上 Artifact 功能一致并在其基础上做了增强（存档导出/导入、课堂计时器、抢答一键加分、加分撤销、健壮性与仪式感优化）。上方在线链接为原始版本，不随本仓库更新覆盖。

🤖 课程包由 [Claude Code](https://claude.com/claude-code) 协助生成。
