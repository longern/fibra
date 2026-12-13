# FIBRA 面料实验室

![FIBRA 面料实验室预览](preview.png)

使用 Node.js 22.12 或更高版本，在项目目录运行 `npm ci` 和 `npm run dev`。访问 http://localhost:3000 。`npm run build` 生成 dist，可部署到 HTTPS 站点根目录或项目子目录。WebGPU 需要安全上下文，浏览器无可用适配器时使用 WebGL 2。

单指拖动旋转，双指捏合缩放，双指同向移动平移，也可以用滚轮或加减按钮缩放。手部和足部特写以模特左侧为中心。在「摄影棚灯光」里切换标准棚拍、左侧主光或柔和正光，观察同一件衣服的亮带和投影。保存图片会导出当前相机画面，使用纯色背景。

手机上点底部工具栏的「视角」切换全身、上身、手部或足部。再点当前选项、点面板右上角的箭头或向下滑动标题都可以收起面板。横屏时工具栏位于右侧。点顶部的全屏按钮可隐藏工具栏，在不支持原生全屏的浏览器中仍保留浏览器界面。

运行 `node check-mobile.mjs` 可在 Chromium 中测试手机布局和触控操作。默认浏览器路径为 `/usr/bin/chromium`，可通过环境变量 `CHROMIUM` 修改。该测试记录传给渲染器的相机和材质参数，画面质量需在实际渲染时另行检查。

## 数据与算法

tools/source 包含 MakeHuman 官方仓库的 CC0 资源，版权信息保留在文件头中。

- [hm08 基础网格](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj)
- [成年亚洲男性体型和肌肉形变](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/macrodetails)

网页读取 public/form.bin 的人体和衣服初始数据、public/caster.bin 的投影三角形索引，无需 Python。需要重新生成时安装 NumPy、SciPy、Pillow，在根目录运行 python tools/model.py 和 python tools/swatches.py。

模型以长期训练的成年男性在放松站姿下的体型为参考。在建立布料接触面前，`tools/model.py` 调整肩、胸背、上臂和前臂的体积与过渡。双腿保留迈步前的局部坐标，分别塑造股四头肌、膝前的髌骨、胫骨和小腿的内外侧轮廓。形态由人工设定，未使用真人扫描或运动中的肌肉形变数据。

## 弹力模拟

浏览器在 Web Worker 中按面料和张力重新求解固定站姿的平衡形状。张力滑块控制预缩比例，百分数不对应实测力值。切换设置后从相同初始状态起算。

- 从后腰上方经过臀部、裆底到前胸的裁片共用 49 × 211 个节点。固定外围边界，内部可以沿人体滑动。裆底没有固定横边，前后的经向弹簧在此连续传力。后裆弧线留出额外长度。碰撞采样从背面经下方向前面连续转动，弹簧力按三维距离计算。经纬向与对角弹簧迭代 480 步后映射到显示网格，在裆底与大腿内侧交界再用局部弹簧松弛 80 步。
- 底模在原始站姿下区分手臂和躯干，避免放下手臂时带动髋部。按网格连通性分别调整脚趾和小指间距。手指、趾缝和腋下根据相对两侧表面的距离限制初始接触层厚度。双脚用脚跟与前掌对齐地面。
- 头套采用四片收窄的版型。衣身从前领窝向上绕至侧颈和后颈，头套通过一圈三角形连接衣身。领圈弹簧在环向额外预缩约 3.5%，纵向留出下巴到领口的长度。这是当前模型的试算值，需要根据面料拉伸率、回弹和试衣结果另行确定实际收量。
- 插肩线和头套分割线在领口错开。压线、线迹和后中拉链是程序化外观细节。领口连接和收量参与形状求解，未逐针模拟缝线、缝份厚度或拉链力学。
- 主网格采用三维阻尼弹簧和局部接触平面，运行 120 步，最后约束三角面的朝向。指端与趾端会限制滑移。打开「查看离体间隙」可观察布料相对初始接触面的法向投影。色标在 10 毫米饱和，模型单位约为 10 厘米。
- 运行 `node check.mjs` 检查全衣网格闭合、翻面、领口间隙、前后片多层截面、髋外侧连续性、后腰曲率变化、脚底接地、张力切换和求解重复性。输出的领口间隙取接缝顶点的最大值。前后片截面比较中点与左右各 4 厘米处的平均深度，向外为正。截面阈值用于当前站姿的回归测试。测试还检查不共享顶点的三角面是否相互穿过，跳过共面重叠及端点接触。
- 肩、膝测试对接触面和求解后的布料分别取水平截面，比较三角肌到上臂的外缘变化，以及膝前轮廓相对上下各 3.5 厘米处的突出距离。阈值仅用于检查当前模型的改动。

该演示针对固定站姿。未求解动作、全衣自碰撞或所有裁片之间的缝线传力。袖子和裤腿没有单独的平面纸样。模拟数据可供外观对比，不能直接用于生产打版或压力预测。

## 摄影棚光照

WebGPU 和 WebGL 2 共用一套实时物理着色模型。默认使用鸢尾蓝油光莱卡和白色背景。切换灯光只改变四盏矩形柔光箱的相对功率，灯的位置固定在场景中，转动相机可以观察反光随视角移动。

- `studio.js` 定义灯的中心、尺寸、方向、相对辐亮度和三个预设。按发光面积采样，用灯面和接收面的余弦因子以及距离平方反比计算直接光。所有光照在线性空间累加，输出前压缩高亮并转换到 sRGB。
- `shader.js` 使用各向异性 GGX 微表面分布、Smith 遮蔽和 Schlick 菲涅耳近似。不同面料改变经纬向粗糙度、纱线染色反射和纹理。纱线方向根据裁片位置估计。油光布的反射参数由照片估计，没有样布的实测反射分布。
- `render.js` 为每盏灯生成 6 张透视深度图。投影用的简化三角形直接引用弹力求解后的顶点。衣形改变后重建深度图，转动相机或改变灯功率时复用。拖动时降低分辨率并简化阴影过滤，静止和导出时恢复。WebGPU 在画面静止和导出时启用 4× MSAA 平滑几何轮廓，拖动、缩放和自动旋转时使用单采样。WebGL 2 使用浏览器提供的抗锯齿。
- `ground.js` 在工作线程中对同样的四盏灯分别采样 96 次，把当前衣服的投影光栅化到地面，按各盏灯被遮挡的辐照度比例合成白底软阴影。运行 `node check-light.mjs` 检查采样能量、投影方向和空场景。
- 环境反射使用与灯光功率关联的漫反射补光和预估环境遮蔽。地面用作投影接收面。此实现不计算多次间接反射，未进行路径追踪。有限采样和简化投影网格可能让特写中的阴影边缘出现误差。

## 视觉参考

油光面料的方向性反射和细小亮点参考了以下商品样图。网页中的预览图由程序生成。

- [Blue Moon Fabrics · Venom Shiny Look Spandex](https://bluemoonfabrics.com/products/venom-shiny-look-spandex-fabric-blue-moon-fabrics)
- [Blue Moon Fabrics · Shiny Nylon Spandex](https://bluemoonfabrics.com/products/shiny-nylon-spandex-fabric-blue-moon-fabrics)
- [Fabric Wholesale Direct · Shiny Milliskin Tricot](https://fabricwholesaledirect.com/products/shiny-spandex-milliskin-tricot-fabric)
- [Sportek · Nylon LYCRA® Flash Cire Tricot](https://sportek.com/products/f-cr32l-sportek-nylon-lycra-flash-cire-tricot)

## 静态部署

两个平台共用 `npm run build` 生成的 `dist/`。Vite 的 `base: './'` 让脚本、样式和浏览器中的布料计算线程适配根路径及子目录。模型和面料贴图也使用相对路径。部署时保留目录结构，使用 HTTPS。

### GitHub Pages

运行 `npm ci` 和 `npm run build`。将 `dist/` 里的内容发布到 `gh-pages` 分支根目录，保留空的 `.nojekyll`。Pages 的发布来源为该分支的 `/`，网站地址为 https://longern.github.io/fibra/ 。

### Cloudflare Workers 静态资源

Workers Builds 使用 `main` 分支的仓库根目录，Worker 名称为 `fibra`。构建命令留空，部署命令使用 `npx wrangler deploy`。`wrangler.jsonc` 会调用同一个 `npm run build`，只上传 `dist/`。无需 Cloudflare Vite 插件或服务端脚本。若控制台已单独设置 `npm run build`，可以清空该项以免重复构建。

本地安装项目依赖后，可用 `npx wrangler@4 deploy --dry-run` 检查构建和资源清单，或用 `npx wrangler@4 dev --local` 在根路径预览。两条命令都不会发布到线上。
