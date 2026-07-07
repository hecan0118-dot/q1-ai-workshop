# 第二板斧 · 动效（讲清「过程与节奏」）

> 静态图告诉观众「是什么」，动效告诉观众「怎么变的、按什么节奏变」。
> 这一板斧我们用 **GSAP**（GreenSock Animation Platform）——框架无关的 JavaScript 动画库，能在 React / Vue / Svelte / 原生 JS 里跑，还驱动着 Webflow 的交互系统。
>
> 本清单全部依据官方 GSAP skill 文件，API / 参数 / 插件名逐字符照抄，可当速查手册用。

---

## 一、GSAP 核心（gsap-core）

### 什么时候用它
> 「Apply when writing or reviewing GSAP animations that use the core engine: single tweens, eases, staggers, or when explaining how GSAP tweens work.」
> 需要 JS 动画库、或要在 React / Vue / Svelte / 原生 JS 里做动画又没指定库时，默认推荐 GSAP。

什么时候优先用 GSAP 而不是 CSS 动画（照原文）：需要 **timeline sequencing**（时间轴编排）、**runtime control**（运行时暂停/反转/跳转）、**complex easing**（复杂缓动）、**scroll-based animation**（滚动驱动）、**dynamic values calculated in JavaScript**（用 JS 计算的动态值）。

**一句话本质：`gsap.to(目标, {变成什么})` = 把元素「变到」某个状态。**

### 四个核心方法

| 方法 | 一句话 | 一行示例 |
|------|--------|----------|
| `gsap.to(targets, vars)` | 从当前状态**变到** vars（最常用） | `gsap.to(".box", { x: 100, duration: 1 })` |
| `gsap.from(targets, vars)` | 从 vars **变到**当前状态（适合入场） | `gsap.from(".box", { opacity: 0, y: 20 })` |
| `gsap.fromTo(targets, fromVars, toVars)` | 明确指定**起点和终点**，不读当前值 | `gsap.fromTo(".box", { x: 0 }, { x: 100 })` |
| `gsap.set(targets, vars)` | 立即应用（duration 为 0） | `gsap.set(".box", { autoAlpha: 0 })` |

> 铁律：vars 里的属性名一律用 **camelCase 驼峰**（如 `backgroundColor`、`marginTop`、`rotationX`、`scaleY`）。

### 常用 vars 参数速查

| 参数名 | 作用 | 取值示例 |
|--------|------|----------|
| `duration` | 时长（秒），默认 0.5 | `duration: 1` |
| `delay` | 开始前延迟（秒） | `delay: 0.3` |
| `ease` | 缓动曲线（字符串或函数） | `ease: "power3.inOut"` |
| `stagger` | 群体错峰：数字 = 每个间隔秒数，或对象 | `stagger: 0.1` / `{ amount: 0.3, from: "center" }` |
| `repeat` | 重复次数，`-1` 为无限 | `repeat: -1` |
| `yoyo` | 布尔；配合 repeat 来回往返 | `yoyo: true` |
| `overwrite` | `false`（默认）/ `true`（立即杀掉同目标所有动画）/ `"auto"`（只杀重叠属性） | `overwrite: "auto"` |
| `onComplete` | 动画结束回调（作用域为该 Tween/Timeline 实例） | `onComplete: () => {}` |
| `onStart` | 动画开始回调 | `onStart: () => {}` |
| `onUpdate` | 每帧更新回调 | `onUpdate: () => {}` |
| `immediateRender` | `from()`/`fromTo()` 默认 `true`（立即应用起点）；同属性叠多个 from 时，后面的要设 `false` | `immediateRender: false` |
| `clearProps` | 动画结束后从 inline style 移除的属性（逗号分隔 / `"all"` / `true`） | `clearProps: "visibility"` |

> 关于 `overwrite: "auto"` 的准确含义（照原文）：when the tween renders for the first time, only kill individual overlapping properties in other **active** tweens of the same targets.
> 关于 `immediateRender`（照原文注意点）：当**多个 from() 或 fromTo()** 作用在同一元素的同一属性上，把后面的设成 `immediateRender: false`，否则第二个动画可能看不见。

### transform 别名（优于原生 transform 字符串）

GSAP 的 transform 别名按固定顺序（translation → scale → rotationX/Y → skew → rotation）应用，更高性能、跨浏览器可靠：

| GSAP 属性 | 等价 CSS / 说明 |
|-----------|-----------------|
| `x`, `y`, `z` | translateX/Y/Z（默认单位 px） |
| `xPercent`, `yPercent` | 百分比位移；SVG 也可用 |
| `scale`, `scaleX`, `scaleY` | 缩放；`scale` 同时设 X 和 Y |
| `rotation` | 旋转（默认 deg，也可 `"1.25rad"`） |
| `rotationX`, `rotationY` | 3D 旋转（rotationZ = rotation） |
| `skewX`, `skewY` | 斜切（deg 或 rad 字符串） |
| `transformOrigin` | 变换原点（如 `"left top"`、`"50% 50%"`） |
| `autoAlpha` | **优于 `opacity`**：值为 0 时同时设 `visibility: hidden`（不挡点击），非 0 时设 `visibility: inherit` |

补充别名 / 用法：
- **相对值**：`x: "+=20"`、`rotation: "-=30"`（默认单位 x/y 为 px，rotation 为 deg）。
- **CSS 变量**：可动画自定义属性，如 `"--hue": 180`、`"--size": 100`。
- **svgOrigin**（仅 SVG）：SVG 全局坐标系里的原点，如 `svgOrigin: "250 100"`；不能和 `transformOrigin` 同用。
- **方向旋转后缀**（字符串）：`_short`（最短路径）、`_cw`（顺时针）、`_ccw`（逆时针），如 `rotation: "-170_short"`、`rotationX: "+=30_cw"`。

### stagger 群体错峰

最简单——每个元素错开 0.1 秒：
```javascript
gsap.to(".item", {
  y: -20,
  stagger: 0.1
});
```
对象语法（高级）——`from` 控制错峰从哪里开始：
```javascript
gsap.to(".item", {
  y: -20,
  stagger: { amount: 0.3, from: "center" }   // 也可 { each: 0.1, from: "random" }
});
```
`from` 可取值（照原文）：`"random" | "start" | "center" | "end" | "edges" | (index)`。
- `amount`：总时长在所有元素间分摊；`each`：每个元素之间固定间隔。

### easing 缓动

用字符串缓动即可，除非要自定义曲线：
```javascript
ease: "power1.out"      // 默认手感
ease: "power3.inOut"
ease: "back.out(1.7)"   // 回弹（overshoot）
ease: "elastic.out(1, 0.3)"
ease: "none"            // 线性
```
内置缓动族（power 数字越大曲线越陡，1 最缓、4 最陡）——每族都有 `.in` / `.out` / `.inOut`（base 等于 `.out`）：

`none` · `power1`~`power4` · `back` · `bounce` · `circ` · `elastic` · `expo` · `sine`

> 需要自定义曲线时用 **CustomEase 插件**（见第四节），如 `CustomEase.create("my-ease", ".17,.67,.83,.67")`。

### 其它高频用法（core 内置）
- **函数值**：vars 值可传函数，首次渲染时对每个目标各调一次，返回值即动画值：
  ```javascript
  gsap.to(".item", { x: (i, target, arr) => i * 50, stagger: 0.1 });
  ```
- **接住并控制 Tween**：所有 to/from/fromTo 都返回 **Tween 实例**，存起来可控播放：
  ```javascript
  const tween = gsap.to(".box", { x: 100, duration: 1, repeat: 1, yoyo: true });
  tween.pause();  tween.play();  tween.reverse();  tween.kill();
  tween.progress(0.5);  tween.time(0.2);
  ```
- **项目级默认值**：`gsap.defaults({ duration: 0.6, ease: "power2.out" });`
- **响应式 / 无障碍**：`gsap.matchMedia()` 只在媒体查询匹配时跑，不匹配时自动回退；配合 `prefers-reduced-motion` 让偏好减少动效的用户拿到 `duration: 0` 或跳过动画。

---

## 二、时间轴（gsap-timeline）

> 多步动画**永远用 timeline，不要用 delay 链**——这是官方最佳实践（❌ Chain animations with **delay** when a **timeline** can sequence them）。

### 创建与链式追加
默认后一个 tween **接在前一个之后**（append）：
```javascript
const tl = gsap.timeline();
tl.to(".a", { x: 100, duration: 1 })
  .to(".b", { y: 50, duration: 0.5 })
  .to(".c", { opacity: 0, duration: 0.3 });
```

### position 参数（第三个参数，控制放在时间轴哪里）

| 写法 | 含义 | 示例 |
|------|------|------|
| 绝对时间 | 在第 N 秒开始 | `tl.to(".a", { x: 100 }, 0)` |
| 相对（默认） | 上一个结束后 / 前若干秒 | `tl.to(".b", { y: 50 }, "+=0.5")` / `"-=0.2"` |
| label 标签 | 在某标签处 / 标签后若干秒 | `tl.to(".b", {}, "outro")` / `"outro+=0.3"` |
| `"<"` | 与刚加入的动画**同时开始** | `tl.to(".c", { opacity: 0 }, "<")` |
| `">"` | 刚加入的动画**结束时**开始（默认） | `tl.to(".d", {}, ">")` |
| `"<0.2"` | 刚加入动画开始后 0.2 秒 | `tl.to(".d", { scale: 2 }, "<0.2")` |

### defaults 继承
传入的 defaults 会合并进每个子 tween：
```javascript
const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power2.out" } });
tl.to(".a", { x: 100 }).to(".b", { y: 50 });   // 两个都用 0.5s + power2.out
```

### label 命名（可读、好维护）
```javascript
tl.addLabel("intro", 0);
tl.to(".a", { x: 100 }, "intro");
tl.addLabel("outro", "+=0.5");
tl.to(".b", { opacity: 0 }, "outro");
tl.play("outro");                  // 从 "outro" 播放
tl.tweenFromTo("intro", "outro");  // 暂停时间轴，返回一个把播放头从 intro 动到 outro 的新 Tween（无缓动）
```

### 嵌套（timeline 里放 timeline）
```javascript
const master = gsap.timeline();
const child = gsap.timeline();
child.to(".a", { x: 100 }).to(".b", { y: 50 });
master.add(child, 0);
master.to(".c", { opacity: 0 }, "+=0.2");
```

### 构造器选项 & 播放控制
- 构造器选项：`paused: true`（创建即暂停，需 `.play()`）、`repeat`、`yoyo`、`onComplete` / `onStart` / `onUpdate`、`defaults`。
- 播放控制：`tl.play()` / `tl.pause()` / `tl.reverse()` / `tl.restart()`、`tl.time(2)`（跳到 2 秒）、`tl.progress(0.5)`（跳到 50%）、`tl.kill()`（默认连子级一起杀）。

> 注意：timeline 构造器里的 duration ≠ tween 的 duration；时间轴「时长」由子级决定。

---

## 三、滚动驱动（gsap-scrolltrigger）

> ScrollTrigger 是**插件**，用前必须先注册一次：`gsap.registerPlugin(ScrollTrigger);`

### 触发场景（照原文）
> 「implementing scroll-driven animations: triggering tweens/timelines on scroll, pinning elements, scrubbing animation to scroll position」——滚动触发动画、钉住元素、把动画进度绑到滚动位置、视差、pinned sections。没指定库时做滚动动画/视差就推荐 GSAP + ScrollTrigger。

### 核心配置（scrollTrigger 对象）

| 属性 | 类型 | 作用 |
|------|------|------|
| `trigger` | String \| Element | 定义起点位置的元素，必填（或用简写 `scrollTrigger: ".sel"`） |
| `start` | String \| Number \| Function | 何时激活，默认 `"top bottom"`（pin 时为 `"top top"`） |
| `end` | String \| Number \| Function | 何时结束，默认 `"bottom top"`；不同元素时配 `endTrigger` |
| `scrub` | Boolean \| Number | 把动画进度绑到滚动；`true` 直接跟随，数字 = 追上滚动的秒数（平滑滞后） |
| `toggleActions` | String | 四个动作依次 **onEnter onLeave onEnterBack onLeaveBack**，默认 `"play none none none"` |
| `pin` | Boolean \| String \| Element | 激活期间钉住元素；`true` 钉 trigger 本身（别动被钉的元素，动它的子元素） |
| `pinSpacing` | Boolean \| String | 默认 `true`（加占位符防塌陷），可 `false` 或 `"margin"` |
| `markers` | Boolean \| Object | `true` 显示开发标记；生产环境要移除 |
| `once` | Boolean | `true` 时到达 end 一次后就销毁该 ScrollTrigger |
| `id` | String | 唯一 id，供 `ScrollTrigger.getById(id)` 用 |
| `snap` | Number \| Array \| Function \| "labels" \| Object | 吸附到进度值，如 `0.25`、`"labels"`、`{ snapTo: 0.25, duration: 0.3 }` |
| `horizontal` | Boolean | `true` 横向滚动 |
| `scroller` | String \| Element | 滚动容器，默认视口 |
| `onEnter` / `onLeave` / `onEnterBack` / `onLeaveBack` | Function | 跨越 start/end 的回调，收到 ScrollTrigger 实例 |
| `onUpdate` / `onToggle` / `onRefresh` / `onScrubComplete` | Function | 进度变化 / 激活翻转 / 重算后 / 数字 scrub 完成 |

> `toggleActions` 每个动作可取：`"play"`、`"pause"`、`"resume"`、`"reset"`、`"restart"`、`"complete"`、`"reverse"`、`"none"`。
> `start` / `end` 格式：`"触发点 视口点"`，如 `"top center"`、`"bottom 80%"`；数字表示滚动总像素；相对值 `"+=300"`、`"+=100%"`、`"max"`；v3.12+ 可用 `clamp()` 保持在页面范围内，如 `start: "clamp(top bottom)"`。

### 一个滚动动画示例
```javascript
gsap.registerPlugin(ScrollTrigger);

gsap.to(".box", {
  x: 500,
  duration: 1,
  scrollTrigger: {
    trigger: ".box",
    start: "top center",    // trigger 顶部碰到视口中线时
    end: "bottom center",   // trigger 底部碰到视口中线时
    toggleActions: "play reverse play reverse" // 进入播放 / 离开反转 / 回来播放 / 反向离开反转
  }
});
```

Timeline + ScrollTrigger（用滚动驱动整条时间轴，可 scrub、可 pin）：
```javascript
const tl = gsap.timeline({
  scrollTrigger: { trigger: ".container", start: "top top", end: "+=2000", scrub: 1, pin: true }
});
tl.to(".a", { x: 100 }).to(".b", { y: 50 }).to(".c", { opacity: 0 });
```

> 关键最佳实践：
> - ScrollTrigger 放在 **timeline 或顶层 tween** 上，**不要**放在 timeline 内部的子 tween 上。
> - `scrub` 和 `toggleActions` **不要同时**用在同一个 trigger（同时存在时 scrub 胜出）。
> - DOM/图片/字体变化后调 `ScrollTrigger.refresh()`（视口 resize 会自动防抖 200ms 触发）。
> - 还有批处理 `ScrollTrigger.batch()`（每个目标建一个 trigger 并合批回调，替代 IntersectionObserver）与 `ScrollTrigger.create()`（独立、无绑定 tween，用回调驱动）。

---

## 四、常用插件（gsap-plugins）

> 好消息（照原文）：自 Webflow 收购 GSAP 后，**所有插件全部免费**，包括曾经 Club 专属的 SplitText、MorphSVG 等，`npm install gsap` 即可全部拿到，无需 license key / auth token。
> 用任何插件前先 `gsap.registerPlugin(插件名)` 注册一次。

| 插件名 | 能做什么 |
|--------|----------|
| `ScrollToPlugin` | 动画滚动位置（window 或可滚动元素），「滚到某元素 / 某位置」，如 `gsap.to(window, { scrollTo: { y: "#section" } })` |
| `ScrollSmoother` | 平滑滚动包裹层（惯性动量式滚动），需 ScrollTrigger + 特定 DOM 结构，注册在 ScrollTrigger 之后 |
| `Flip` | 记录状态→改 DOM→动画：`Flip.getState()` → 改布局/类名 → `Flip.from()`，做两种布局状态间的过渡（列表、网格、展开/收起） |
| `Draggable` | 让元素可拖拽/旋转/抛掷，`type` 支持 `"x"`/`"y"`/`"x,y"`/`"rotation"`/`"scroll"`，可配 `bounds`、`inertia` |
| `InertiaPlugin`（Inertia） | 配合 Draggable 做释放后惯性动量，或追踪任意属性速度让其顺滑滑停 |
| `Observer` | 归一化指针与滚动输入，做 swipe / 滚动方向 / 自定义手势（`onUp`/`onDown`/`onLeft`/`onRight`），不绑死滚动位置 |
| `SplitText` | 把文字拆成 **chars / words / lines**（各自独立元素）做逐字/逐词/逐行动画，实例含 `chars`/`words`/`lines`，`SplitText.create(target, vars)` |
| `ScrambleTextPlugin`（ScrambleText） | 文字乱码/故障（scramble/glitch）效果切换，如 `scrambleText: { text: "New message", chars: "01" }` |
| `DrawSVGPlugin`（DrawSVG） | 通过动画 `stroke-dashoffset`/`stroke-dasharray` 来「画出/擦除」SVG 描边，值描述可见段 `"0% 100%"` |
| `MorphSVGPlugin`（MorphSVG） | 把一个 SVG 形状**变形**成另一个（动画 `d` 属性），图标互变、形状过渡；起止点数可不同 |
| `MotionPathPlugin`（MotionPath） | 让元素沿 SVG 路径运动，配 `path`/`align`/`alignOrigin`/`autoRotate`/`curviness` |
| `MotionPathHelperPlugin`（MotionPathHelper） | MotionPath 的可视化编辑器，开发期调对齐/偏移用 |
| `CustomEase` | 自定义缓动曲线（cubic-bezier 或 SVG 路径），内置 ease 不够用时 |
| `EasePack` | 补充命名缓动（SlowMo、RoughEase、ExpoScaleEase 等） |
| `CustomWiggle` | 抖动/摇摆缓动（多次振荡） |
| `CustomBounce` | 可配强度的弹跳缓动 |
| `Physics2DPlugin`（Physics2D） | 2D 物理（velocity / angle / gravity），做抛射、弹跳 |
| `PhysicsPropsPlugin`（PhysicsProps） | 给属性值施加物理（velocity / acceleration / end） |
| `GSDevTools` | 时间轴调试 UI（拖拽播放头、开关动画），**仅开发用，勿上线** |
| `PixiPlugin`（Pixi） | 让 GSAP 动画 PixiJS 显示对象，如 `gsap.to(sprite, { pixi: { x: 200, scale: 1.5 } })` |

SplitText 一个典型用法（逐字入场）：
```javascript
gsap.registerPlugin(SplitText);
const split = SplitText.create(".heading", { type: "words, chars" });
gsap.from(split.chars, { opacity: 0, y: 20, stagger: 0.03, duration: 0.4 });
// 收尾：split.revert() 或交给 gsap.context() 清理
```

---

## 五、实用工具（gsap.utils / gsap-utils）

> 都是纯函数，**无需注册**，全挂在 `gsap.utils` 上（如 `gsap.utils.clamp()`）。
> **函数形态技巧**：多数 util 把「待处理的值」作为**最后一个参数**；省略它就返回一个稍后接收值的**函数**（适合同一配置处理很多值）。**例外 `random()`**：要最后传 `true` 才拿到可复用函数。

| 工具 | 用途 | 示例 |
|------|------|------|
| `clamp(min, max, value?)` | 把值限制在 min~max 之间 | `gsap.utils.clamp(0, 100, 150) // 100` |
| `mapRange(inMin, inMax, outMin, outMax, value?)` | 把值从一个区间映射到另一个区间（滚动/进度→动画值） | `mapRange(0, 1, 0, 360, 0.5) // 180` |
| `normalize(min, max, value?)` | 把值归一化到 0~1 | `normalize(0, 100, 50) // 0.5` |
| `interpolate(start, end, progress?)` | 在两值间插值，支持数字/颜色/对象 | `interpolate("#ff0000", "#0000ff", 0.5)` |
| `random(min, max[, snap, returnFn]) / random(array)` | 区间随机数或数组随机取一个；可选吸附增量；传 `true` 得可复用函数 | `random(0, 500, 5)` / `random(["red","blue"])` |
| `snap(snapTo, value?)` | 吸附到最近的倍数，或数组里最近的允许值 | `snap(10, 23) // 20` |
| `shuffle(array)` | 返回元素随机重排的新数组 | `shuffle([1,2,3,4])` |
| `distribute(config)` | **返回函数**，按元素在数组/网格中的位置分配值（高级 stagger 的底层） | `distribute({ base: 0.5, amount: 2.5, from: "center" })` |
| `getUnit(value)` | 返回值的单位字符串 | `getUnit("100px") // "px"` |
| `unitize(value, unit)` | 给数字加单位（已有单位则原样返回） | `unitize(100, "px") // "100px"` |
| `splitColor(color, returnHSL?)` | 颜色字符串拆成 `[r,g,b]`（或含 alpha），传 `true` 得 HSL | `splitColor("red") // [255,0,0]` |
| `selector(scope)` | 返回**限定作用域**的选择器函数（只找某容器/ref 内部） | `const q = gsap.utils.selector(ref); q(".box")` |
| `toArray(value, scope?)` | 把选择器/NodeList/单元素转成真数组 | `gsap.utils.toArray(".item")` |
| `pipe(...functions)` | 组合函数：`pipe(f1,f2,f3)(v)` = `f3(f2(f1(v)))` | 见下 |
| `wrap(min, max, value?)` | 把值环绕进 min~max（含头不含尾），无限滚动/循环值 | `wrap(0, 360, 370) // 10` |
| `wrapYoyo(min, max, value?)` | 环绕但到端点回弹（来回） | `wrapYoyo(0, 100, 150) // 50` |

在 tween 里也能直接用字符串随机（GSAP 逐目标求值）：
```javascript
gsap.to(".box", { x: "random(-100, 100, 5)", duration: 1 });
gsap.to(".item", { backgroundColor: "random([red, blue, green])" });
```
pipe 组合示例：
```javascript
const fn = gsap.utils.pipe(
  (v) => gsap.utils.normalize(0, 100, v),
  (v) => gsap.utils.snap(0.1, v)
);
fn(50);  // 先归一化再吸附
```

---

## 六、一个完整可运行示例：「复利增长」盒子群

> 选题贴近青少年数学：一排柱子代表复利逐年增长，逐个错峰「长起来」，再整体轻微呼吸。
> 用到 `gsap.to` + `stagger` + `gsap.timeline`，全部符合 skill 文件 API 规范。

```html
<!DOCTYPE html>
<html lang="zh">
<head>
  <meta charset="UTF-8" />
  <style>
    body { margin: 0; background: #0f1226; display: grid; place-items: center; height: 100vh; }
    .row  { display: flex; align-items: flex-end; gap: 12px; height: 260px; }
    .bar  {
      width: 40px;
      background: linear-gradient(#5eead4, #22d3ee);
      border-radius: 8px 8px 0 0;
      /* 起始高度用 transform 缩放（性能好），初始不可见 */
    }
  </style>
</head>
<body>
  <div class="row">
    <!-- 8 根柱子 = 复利第 1~8 年 -->
    <div class="bar" style="height: 40px"></div>
    <div class="bar" style="height: 56px"></div>
    <div class="bar" style="height: 78px"></div>
    <div class="bar" style="height: 108px"></div>
    <div class="bar" style="height: 150px"></div>
    <div class="bar" style="height: 208px"></div>
    <div class="bar" style="height: 240px"></div>
    <div class="bar" style="height: 260px"></div>
  </div>

  <!-- 生产项目请用本地 npm 包；这里用 CDN 只为课堂演示 -->
  <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
  <script>
    // 1) 项目级默认值：所有 tween 默认 0.6s + power2.out 手感
    gsap.defaults({ duration: 0.6, ease: "power2.out" });

    // 2) 用 timeline 编排「先逐年长高 → 再整体呼吸」，多步动画不要用 delay 链
    const tl = gsap.timeline();

    // 第一步：柱子从底部「长」出来。
    // 用 transformOrigin 让缩放从底部开始；scaleY 从 0 到 1；autoAlpha 处理淡入。
    // stagger 0.12s 逐根错峰，from:"start" 从左到右依次冒出。
    tl.from(".bar", {
      scaleY: 0,                    // transform 缩放，性能优于动画 height
      autoAlpha: 0,                 // 优于 opacity：0 时同时 visibility:hidden
      transformOrigin: "50% 100%",  // 从底部中点开始缩放
      duration: 0.8,
      ease: "back.out(1.7)",        // 轻微回弹（overshoot）
      stagger: { each: 0.12, from: "start" }
    });

    // 第二步：整排轻微「呼吸」——position 参数 "-=0.2" 让它在上一段结束前 0.2s 就接上。
    // repeat:-1 无限循环，yoyo:true 来回，stagger 用对象 + from:"center" 从中间扩散。
    tl.to(".bar", {
      y: -10,                       // transform 位移，不触发布局
      duration: 1.2,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      stagger: { amount: 0.6, from: "center" }
    }, "-=0.2");
  </script>
</body>
</html>
```

**这段代码用到的知识点回收**：`gsap.defaults`（项目默认）、`gsap.timeline`（编排）、`gsap.from`（入场）、`gsap.to`（循环）、`stagger` 的数字与对象两种语法（`each`/`amount` + `from`）、transform 别名 `scaleY`/`y` + `transformOrigin`、`autoAlpha`（优于 opacity）、ease 家族 `back.out(1.7)`/`sine.inOut`、position 参数 `"-=0.2"`、`repeat: -1` + `yoyo`。

---

## 七、进阶（各一句话指路）

- **React（useGSAP）**：在 React / Next.js 里做动画，装 `@gsap/react` 用 `useGSAP()` 钩子（配合 refs、`gsap.context()`）自动在卸载时回退清理——见 skill `gsap-react`。
- **Vue / Svelte（gsap-frameworks）**：在 onMounted/onMount 里创建动画、在 unmount 清理（kill/revert）、并把选择器限定到组件根，避免误伤全页——见 skill `gsap-frameworks`。
- **性能 60fps（gsap-performance）**：优先只动 **transform（x/y/scale/rotation/skew）和 opacity**（走合成层，不触发 layout），避开 width/height/top/left/margin/padding——见 skill `gsap-performance`。
