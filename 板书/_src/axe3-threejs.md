# 第三板斧 · 3D 数学（讲清「公式与空间」）

> 前两板斧把二维平面玩透了（SVG 画形状、Canvas/GSAP 让它动）。
> 第三板斧升到**三维空间**：屏幕上那颗上下浮动的立方体，本质就是
> `cube.position.y = Math.sin(t)` —— **三角函数被你亲眼看见了**。
> Three.js 就是把「坐标 / 向量 / 矩阵 / 正弦波」这些数学，翻译成看得见的画面。

本清单严格依据 `skills/threejs-*` 六个 SKILL.md 的真实内容，类名 / 方法 / 参数逐字符照抄，可直接运行。

---

## 一、地基三件套（threejs-fundamentals）

### 什么时候用它
只要你想在网页里放一个能转、能动、有光影的 3D 物体，就从这里开始。
**一句话本质**：`mesh.position.y = Math.sin(t)` —— 让一个数学公式驱动物体在空间里的位置，
你写的是三角函数，观众看到的是「上下浮动」。

3D 世界永远由三个角色搭台：
- **Scene（舞台）** —— 装下所有物体、灯光、相机的容器
- **Camera（眼睛）** —— 决定从哪个角度、用什么方式看
- **Renderer（画笔）** —— 把「舞台 + 眼睛」算成一张真正的画面，画到 `<canvas>` 上

### 最小场景模板（来自 fundamentals Quick Start，逐段注释）

```javascript
import * as THREE from "three";

// ① 舞台：所有 3D 内容都要 add 进这个 Scene
const scene = new THREE.Scene();

// ② 眼睛：透视相机 PerspectiveCamera(fov, aspect, near, far)
const camera = new THREE.PerspectiveCamera(
  75,                                     // 视野角度 fov（度）
  window.innerWidth / window.innerHeight, // 画面宽高比 aspect
  0.1,                                    // 近裁剪面 near（比它近的不画）
  1000,                                   // 远裁剪面 far（比它远的不画）
);

// ③ 画笔：WebGL 渲染器，antialias 抗锯齿让边缘更平滑
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 高清屏最多 2 倍，防性能爆炸
document.body.appendChild(renderer.domElement);               // 把画布塞进页面

// ④ 一个立方体 = 几何体(形状) + 材质(外观)，两者合成 Mesh 网格
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// ⑤ 灯光：MeshStandardMaterial 需要光才能被看见
scene.add(new THREE.AmbientLight(0xffffff, 0.5));         // 环境光：整体打亮
const dirLight = new THREE.DirectionalLight(0xffffff, 1); // 平行光：像太阳，有方向
dirLight.position.set(5, 5, 5);
scene.add(dirLight);

// 把相机往后拉，否则和立方体重叠什么都看不到
camera.position.z = 5;

// ⑥ 动画循环：每一帧都重画一次（约每秒 60 次）
function animate() {
  requestAnimationFrame(animate); // 预约下一帧
  cube.rotation.x += 0.01;        // 每帧转一点点 → 看起来在旋转
  cube.rotation.y += 0.01;
  renderer.render(scene, camera); // 用相机拍下舞台，输出到画布
}
animate();

// ⑦ 窗口缩放：改了宽高比必须更新相机投影矩阵，否则画面会拉伸变形
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix(); // 关键！改 fov/aspect/near/far 后都要调用
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

### 三大件速查

| 角色 | 类名 | 作用 | 关键点 |
| --- | --- | --- | --- |
| 舞台 | `THREE.Scene` | 装物体 / 灯 / 相机 | `scene.background`（纯色/天空盒/立方图）、`scene.environment`（PBR 环境光）、`scene.fog`（雾） |
| 眼睛 | `THREE.PerspectiveCamera` | 透视相机（模拟人眼，近大远小） | `PerspectiveCamera(fov, aspect, near, far)`；改参数后调 `camera.updateProjectionMatrix()` |
| 眼睛 | `THREE.OrthographicCamera` | 正交相机（无近大远小，适合 2D / 等距） | `OrthographicCamera(left, right, top, bottom, near, far)` |
| 画笔 | `THREE.WebGLRenderer` | 把场景渲染到画布 | `setSize()`、`setPixelRatio()`、`render(scene, camera)` |

**透视 vs 正交（一句话记忆）**：
- **PerspectiveCamera** = 近大远小，像照片、像真实世界，**最常用**。
- **OrthographicCamera** = 平行投影，远近一样大，适合工程图、像素风、等距 2.5D 游戏。

**WebGLRenderer 还能这么调**（均来自文件）：
```javascript
renderer.toneMapping = THREE.ACESFilmicToneMapping;   // 色调映射（电影感）
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;     // 颜色空间（r152+）
renderer.shadowMap.enabled = true;                    // 开阴影总开关
renderer.shadowMap.type = THREE.PCFSoftShadowMap;     // 柔和阴影
```

补充相机（文件里出现的，进阶了解即可）：`ArrayCamera`（多视口子相机）、`CubeCamera`（渲染环境贴图做反射，配合 `WebGLCubeRenderTarget`）。

### Object3D 层级与坐标系

**Object3D 是万物之父** —— Mesh、Group、Light、Camera 全都继承它，所以它们都有 position / rotation / scale。

```javascript
// 三大变换（每个物体都有）
obj.position.set(x, y, z);       // 平移
obj.rotation.set(x, y, z);       // 旋转：欧拉角，单位是弧度（不是度！）
obj.quaternion.set(x, y, z, w);  // 旋转：四元数（避免万向锁）
obj.scale.set(x, y, z);          // 缩放

// 父子层级：子物体的坐标相对父物体
obj.add(child);      // 挂上子物体
obj.remove(child);
obj.parent;          // 父物体
obj.children;        // 子物体数组

// 遍历整棵树
obj.traverse((child) => {
  if (child.isMesh) child.material.color.set(0xff0000);
});

// 世界坐标（父物体动了之后的真实位置）
obj.getWorldPosition(targetVector);
```

**Group（空容器）**：把多个物体打包，一起平移 / 旋转 —— 像 SVG 的 `<g>`。
```javascript
const group = new THREE.Group();
group.add(mesh1); group.add(mesh2); scene.add(group);
group.rotation.y = Math.PI / 4; // 整组一起转
```

**坐标系约定（右手坐标系）** —— 记牢三个方向，摆物体不会晕：
- **+X** 朝右
- **+Y** 朝上
- **+Z** 朝向观察者（从屏幕里射出来）

```javascript
const axesHelper = new THREE.AxesHelper(5); // 红=X 绿=Y 蓝=Z
scene.add(axesHelper);
```

> 数学工具箱（文件 Math Utilities 一节）：`THREE.Vector3` / `Matrix4` / `Quaternion` / `Euler` / `Color` / `THREE.MathUtils`。
> 其中最实用的两个：`THREE.MathUtils.degToRad(度)` 把角度转弧度，`THREE.MathUtils.lerp(a, b, t)` 线性插值。

---

## 二、几何体（threejs-geometry）—— 形状

几何体只管**形状**（顶点在哪），不管颜色。它和材质合成 `THREE.Mesh` 才能显示。

### 内置几何体清单（均出自 geometry SKILL.md）

**基础形状 Basic Shapes**

| 类名 | 形状 | 主要参数（按文件顺序） |
| --- | --- | --- |
| `THREE.BoxGeometry` | 立方体 / 长方体 | `(width, height, depth, widthSegments, heightSegments, depthSegments)` |
| `THREE.SphereGeometry` | 球 | `(radius, widthSegments, heightSegments, phiStart, phiLength, thetaStart, thetaLength)` |
| `THREE.PlaneGeometry` | 平面 | `(width, height, widthSegments, heightSegments)` |
| `THREE.CircleGeometry` | 圆面 | `(radius, segments, thetaStart, thetaLength)` |
| `THREE.CylinderGeometry` | 圆柱（也能做圆锥/棱柱） | `(radiusTop, radiusBottom, height, radialSegments, heightSegments, openEnded)` |
| `THREE.ConeGeometry` | 圆锥 | `(radius, height, radialSegments, heightSegments, openEnded)` |
| `THREE.TorusGeometry` | 圆环（甜甜圈） | `(radius, tube, radialSegments, tubularSegments, arc)` |
| `THREE.TorusKnotGeometry` | 环面纽结 | `(radius, tube, tubularSegments, radialSegments, p, q)` |
| `THREE.RingGeometry` | 圆环片（空心圆） | `(innerRadius, outerRadius, thetaSegments, phiSegments)` |

**进阶 / 多面体 Advanced Shapes**

| 类名 | 形状 | 主要参数 |
| --- | --- | --- |
| `THREE.CapsuleGeometry` | 胶囊 | `(radius, length, capSegments, radialSegments)` |
| `THREE.DodecahedronGeometry` | 十二面体 | `(radius, detail)` |
| `THREE.IcosahedronGeometry` | 二十面体（detail 越大越圆） | `(radius, detail)` |
| `THREE.OctahedronGeometry` | 八面体 | `(radius, detail)` |
| `THREE.TetrahedronGeometry` | 四面体 | `(radius, detail)` |
| `THREE.PolyhedronGeometry` | 自定义多面体 | `(vertices, indices, radius, detail)` |

**路径 / 曲线类 Path-Based**

| 类名 | 形状 | 主要参数 |
| --- | --- | --- |
| `THREE.LatheGeometry` | 车削（绕轴旋转出瓶子形） | `(points[], segments, phiStart, phiLength)` |
| `THREE.ExtrudeGeometry` | 拉伸（2D 轮廓拉成 3D） | `(shape, extrudeSettings)` |
| `THREE.TubeGeometry` | 沿曲线的管 | `(path, tubularSegments, radius, radialSegments, closed)` |

**文字**：`TextGeometry`（`three/examples/jsm/geometries/TextGeometry.js`），配 `FontLoader` 加载字体后生成 3D 文字。

> 常用「精细度 segments」经验值（文件 Performance）：`SphereGeometry(1, 32, 32)` 质量好、`(1,64,64)` 高质量、`(1,16,16)` 性能优先。段数越多越圆滑但越慢。

### 自定义顶点 & 实例化（各一句话）
- **BufferGeometry**：所有几何体的基类；用 `geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3))` 手写顶点数组，能造出任意形状（配 `setIndex` 索引复用顶点、`computeVertexNormals()` 重算法线）。
- **InstancedMesh**：`new THREE.InstancedMesh(geometry, material, count)` —— 一次绘制成千上万个相同物体（森林、星空），靠 `setMatrixAt(i, matrix)` 给每个实例单独设位置，性能远胜循环建 mesh。
- 相关：`THREE.Points`（点云）、`THREE.Line` / `LineSegments`（线）、`EdgesGeometry` / `WireframeGeometry`（描边 / 线框）。

---

## 三、材质（threejs-materials）—— 外观

材质决定物体**长什么样**：颜色、光泽、透明、金属感。核心分水岭是**需不需要灯光**。

### 材质类型清单（照抄 materials SKILL.md 的对照表）

| 类名 | 特点 / 用途 | 是否需要光照 |
| --- | --- | --- |
| `MeshBasicMaterial` | 不受光，纯平色 / 线框，永远可见、最快 | 否 |
| `MeshLambertMaterial` | 哑光表面，只算漫反射，性能好 | 是（仅漫反射） |
| `MeshPhongMaterial` | 有高光，塑料 / 光滑质感 | 是 |
| `MeshStandardMaterial` | **PBR 物理渲染**，真实材质，推荐默认用 | 是（PBR） |
| `MeshPhysicalMaterial` | 进阶 PBR：清漆 clearcoat、透射 transmission（玻璃） | 是（PBR+） |
| `MeshToonMaterial` | 卡通 / 赛璐璐分层着色 | 是（toon） |
| `MeshNormalMaterial` | 把法线可视化成彩色，调试用（也很好看） | 否 |
| `MeshDepthMaterial` | 深度可视化，用于阴影 / 景深 | 否 |
| `ShaderMaterial` | 自定义 GLSL 着色器（带 Three.js 内置 uniforms） | 自定义 |
| `RawShaderMaterial` | 完全手写着色器，无内置变量 | 自定义 |

（另有 `PointsMaterial` 点云、`LineBasicMaterial` / `LineDashedMaterial` 线材质。）

### 常用属性速查

**所有材质通用**（来自 Common Material Properties）：
```javascript
material.color;                  // 颜色（十六进制 0xff0000 或 THREE.Color）
material.wireframe = false;      // 线框模式
material.transparent = true;     // 开启透明（必须先开，opacity 才生效）
material.opacity = 0.5;          // 不透明度 0~1
material.side = THREE.DoubleSide;// 渲染面：FrontSide / BackSide / DoubleSide
material.visible = true;
```

**MeshStandardMaterial 的 PBR 灵魂两参数**：
```javascript
const material = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.5, // 粗糙度：0=镜面反光，1=完全漫反射哑光
  metalness: 0.0, // 金属度：0=非金属(塑料/木头)，1=金属
});
```
> 记忆法：调 `roughness` 控制「多光滑」，调 `metalness` 控制「像不像金属」，两个滑块就能从橡皮球调到钢球。

**玻璃**（MeshPhysicalMaterial）需要 `transmission: 1` + `ior: 1.5`（折射率）+ `thickness`。

**贴图属性**（材质上挂纹理，详见第六节）：`map`（颜色贴图）、`normalMap`（法线/凹凸细节）、`roughnessMap`、`metalnessMap`、`aoMap`（环境光遮蔽，需第二套 UV）、`emissiveMap`（自发光）、`envMap`（环境反射）。

---

## 四、灯光（threejs-lighting）—— 照明

除了 `MeshBasicMaterial` / `MeshNormalMaterial`，其它材质**没有灯就是一片黑**。

### 光源类型清单（照抄 lighting SKILL.md 对照表）

| 类名 | 效果 | 是否支持阴影 | 关键参数（构造函数） |
| --- | --- | --- | --- |
| `AmbientLight` | 均匀照亮全场，无方向无阴影 | 否 | `(color, intensity)` |
| `HemisphereLight` | 天空色→地面色渐变，适合户外 | 否 | `(skyColor, groundColor, intensity)` |
| `DirectionalLight` | 平行光，模拟太阳（远处光源） | 是 | `(color, intensity)`；靠 `position` 定方向，`target` 定朝向 |
| `PointLight` | 点光源，向四周发光（灯泡） | 是 | `(color, intensity, distance, decay)` |
| `SpotLight` | 锥形光（手电 / 舞台灯） | 是 | `(color, intensity, distance, angle, penumbra, decay)` |
| `RectAreaLight` | 矩形面光源（窗户 / 柔光箱） | 否\* | `(color, intensity, width, height)` |

\* `RectAreaLight` 只对 `MeshStandardMaterial` / `MeshPhysicalMaterial` 生效，需先 `RectAreaLightUniformsLib.init()`，且不原生投影。

**新手黄金组合**：一盏 `AmbientLight`（打底，别全黑）+ 一盏 `DirectionalLight`（造方向和立体感）。
进阶可用文件里的**三点布光**：Key（主光）+ Fill（补光）+ Back（轮廓光）+ 环境光。

### 阴影开启要点（三步都做齐才有影子）

```javascript
// 第 1 步：渲染器总开关
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 柔和边缘

// 第 2 步：让灯投射阴影
light.castShadow = true;
// 可调质量：light.shadow.mapSize.width = 2048; （越大越清晰越慢）

// 第 3 步：物体和地面
mesh.castShadow = true;     // 这个物体会投下影子
mesh.receiveShadow = true;  // 这个物体会接收别人的影子
floor.receiveShadow = true; // 地面通常只接收
floor.castShadow = false;   // 地面不投影
```
> 出现「阴影痤疮」（表面黑斑）时，用 `light.shadow.bias = -0.0001` 和 `light.shadow.normalBias = 0.02` 修正。

**环境光照 IBL**（真实感神器）：用 `RGBELoader` 加载 `.hdr` 全景图，设 `texture.mapping = THREE.EquirectangularReflectionMapping` 后赋给 `scene.environment`，所有 PBR 材质立刻有真实反射；配 `THREE.PMREMGenerator` 反射更干净。

---

## 五、动画（threejs-animation）★ 重点：让公式动起来

Three.js 做动画有**两条路线**，青少年从第一条入门最直观。

### 路线① 程序化动画（推荐入门）—— 几行代码看见数学
核心工具：`THREE.Clock`（计时器）。每一帧读出时间，用数学公式算出新位置。

```javascript
const clock = new THREE.Clock();

function animate() {
  const delta = clock.getDelta();       // 距上一帧的秒数（用它让速度不受帧率影响）
  const elapsed = clock.getElapsedTime();// 从开始到现在的总秒数

  mesh.rotation.y += delta;             // 匀速旋转
  mesh.position.y = Math.sin(elapsed) * 0.5; // 上下浮动 ← 三角函数！

  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
```

### 路线② 关键帧系统（播放做好的动画，如 GLTF 模型的走路）
三个核心组件（文件原文）：
1. **`AnimationClip`** —— 装关键帧数据的容器（一段动画，如 "Walk"）
2. **`AnimationMixer`** —— 在某个物体上播放动画的播放器
3. **`AnimationAction`** —— 控制某段 clip 的播放（play / stop / 速度 / 循环）

```javascript
const mixer = new THREE.AnimationMixer(model);
const action = mixer.clipAction(clip);
action.play();

function animate() {
  const delta = clock.getDelta();
  mixer.update(delta); // 必须每帧调用，动画才会推进！
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
```
播放控制：`action.play()` / `stop()` / `reset()`；`action.timeScale`（负值倒放）；
循环模式 `THREE.LoopRepeat`（默认循环）/ `THREE.LoopOnce`（播一次）/ `THREE.LoopPingPong`（来回）。

### ★ 看得见的三角函数（本板斧的招牌片段）

通用公式：**`position.y = 振幅 × Math.sin(频率 × t + 相位)`**

```javascript
const clock = new THREE.Clock();

const amplitude = 0.5; // 振幅：上下摆动的幅度
const frequency = 2;   // 频率：每秒摆动多快
const phase = 0;       // 相位：起始偏移

function animate() {
  const t = clock.getElapsedTime();
  mesh.position.y = amplitude * Math.sin(frequency * t + phase);

  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
```

**改一个参数，看到什么变化**：
- 改 **振幅 `amplitude`** → 摆动**幅度**变大/变小（跳得高不高）。
- 改 **频率 `frequency`** → 摆动**快慢**变化（每秒来回几次）。
- 改 **相位 `phase`** → **起始时刻错开**（多个物体给不同相位 → 波浪 / 麦浪效果）。
- 把 `Math.sin` 换成 `Math.cos` → 起点从波峰变到零点。
- `Math.abs(Math.sin(t*3)) * 2` → **弹跳**（永远 ≥ 0，像小球落地）。

文件里其它现成振荡公式（Oscillation 一节）：
```javascript
// 圆周运动：x、z 用 cos/sin 组合 → 物体绕圈
mesh.position.x = Math.cos(t) * 2;
mesh.position.z = Math.sin(t) * 2;

// 8 字形轨迹
mesh.position.x = Math.sin(t) * 2;
mesh.position.z = Math.sin(t * 2) * 1;
```
> 这就是「3D 数学」最好的第一课：正弦 = 上下波，正弦+余弦 = 转圈，改系数 = 改动作。

### KeyframeTrack 类型（做自定义关键帧动画时选轨道，均出自文件）

| 类名 | 用途 | 例子 |
| --- | --- | --- |
| `THREE.NumberKeyframeTrack` | 单个数值 | `".opacity"`、`".material.opacity"` |
| `THREE.VectorKeyframeTrack` | 向量（位置 / 缩放） | `".position"`、`".scale"` |
| `THREE.QuaternionKeyframeTrack` | 四元数（旋转） | `".quaternion"` |
| `THREE.ColorKeyframeTrack` | 颜色 | `".material.color"` |
| `THREE.BooleanKeyframeTrack` | 布尔 | `".visible"` |
| `THREE.StringKeyframeTrack` | 字符串（形变目标名） | `".morphTargetInfluences[smile]"` |

插值模式：`THREE.InterpolateLinear`（默认线性）/ `InterpolateSmooth`（三次样条平滑）/ `InterpolateDiscrete`（阶梯跳变）。

> 进阶（文件也覆盖）：骨骼动画 `Skeleton` / `Bone`、形变目标 `morphTargetInfluences`、
> 动画混合 `crossFadeTo` / `setEffectiveWeight`、`THREE.AnimationClip.findByName(clips, "Walk")` 按名找动画。

---

## 六、贴图（threejs-textures，简要）

- **加载**：`const loader = new THREE.TextureLoader();` → `const texture = loader.load("texture.jpg");`，再挂到材质 `material.map = texture`。颜色贴图记得设 `texture.colorSpace = THREE.SRGBColorSpace`（数据贴图如法线/粗糙度不要设）。
- **平铺 / 变换**：`texture.wrapS = texture.wrapT = THREE.RepeatWrapping` 配 `texture.repeat.set(4, 4)` 让纹理重复铺满。
- **UV**：几何体的 `geometry.attributes.uv` 决定「图片怎么贴到形状上」；AO 贴图需要第二套 `geometry.setAttribute("uv2", geometry.attributes.uv)`。
- **环境贴图 / HDR**：`THREE.CubeTextureLoader`（六面天空盒）或 `RGBELoader` 加载 `.hdr` 全景图赋给 `scene.environment` / `scene.background`，一步得到反射与背景。
- 其它纹理来源（文件有）：`CanvasTexture`（把 canvas 画的东西当贴图）、`VideoTexture`（视频贴图，自动更新）、`DataTexture`（代码生成的程序化纹理）。

---

## 七、进阶各一句话指路

- **shaders（着色器）** → `threejs-shaders`：用 `ShaderMaterial` 写 GLSL 顶点/片元着色器，直接在 GPU 上按公式改顶点和每个像素颜色，实现波浪、溶解、能量护盾等自定义特效（内置 uniforms：`projectionMatrix` / `modelViewMatrix` / `cameraPosition`，attributes：`position` / `normal` / `uv`）。
- **postprocessing（后处理）** → `threejs-postprocessing`：用 `EffectComposer` 给整个画面叠加屏幕特效，如 bloom（辉光）、DOF（景深虚化）、色彩分级。
- **interaction（交互）** → `threejs-interaction`：用 `Raycaster`（射线投射）把鼠标位置射进 3D 场景，实现点选、悬停、拖拽物体。
- **loaders（模型加载）** → `threejs-loaders`：用 `GLTFLoader` 加载 `.glb` / `.gltf` 3D 模型（含网格、材质、动画），`gltf.scene` 加进场景、`gltf.animations` 交给 `AnimationMixer` 播放。

---

### 一句话收束
> **SVG 教会你「坐标画形状」，Canvas/GSAP 教会你「时间驱动变化」，Three.js 把这两件事升到三维：**
> 顶点是空间里的坐标，材质与光决定它长什么样，而 `Math.sin(t)` 一出手，
> 抽象的三角函数就变成了眼前会呼吸、会转圈、会弹跳的立方体。这就是第三板斧——**看得见的数学**。
