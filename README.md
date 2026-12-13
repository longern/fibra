# FIBRA 面料实验室

![FIBRA 面料实验室预览](preview.png)

使用 Node.js 22.12 或更高版本，在项目目录运行 `npm ci` 和 `npm run dev`。访问 http://localhost:3000 。`npm run build` 生成 dist，可部署到 HTTPS 站点根目录或项目子目录。WebGPU 需要安全上下文，浏览器无可用适配器时使用 WebGL 2。

单指拖动旋转，双指捏合缩放，双指同向移动平移，滚轮或加减按钮缩放，顶部选全身、上身、手部或足部。手部和足部特写以模特左侧为中心。保存图片会导出当前相机画面，使用纯色背景。

## 数据与算法

tools/source 包含 MakeHuman 官方仓库的 CC0 资源，版权信息保留在文件头中。

- [hm08 基础网格](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj)
- [成年亚洲男性体型和肌肉形变](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/macrodetails)

网页直接使用预计算的 public/form.bin 和 public/light.bin，无需 Python。需要重新生成时安装 NumPy、SciPy、Pillow，在根目录运行 python tools/model.py 和 python tools/swatches.py。

## 弹力模拟

浏览器在 Web Worker 中按面料和张力重新求解固定站姿的平衡形状。张力滑块控制预缩比例，百分数不对应实测力值。切换设置后从相同初始状态起算。

- 前片有 55 × 105 个独立节点。按平面版型计算经向、纬向和对角弹簧的原长，固定裁片边缘，内部节点可沿身体滑动。用人体正面深度场近似碰撞，计算 480 步后将布片映射到显示网格。
- 头套按四片收窄的平面版型估算弹簧原长。其余衣身从贴身网格预缩，采用三维阻尼弹簧和局部接触平面。指端和趾端减小位移，裆底单独求解固定边缘的张力曲面。主网格运行 120 步。
- 打开「查看离体间隙」观察显示网格相对初始接触面的法向投影，色标在 10 毫米饱和。模型单位约为 10 厘米。该图不能用于推算衣服压力。运行 `node check.mjs` 检查拓扑、数值、张力切换和重复性。
- 两个面光源的可见度在模型生成时预计算，实时着色叠加方向性织物反射、轮廓光和解析足底阴影。

该演示没有模拟动作、全衣自碰撞或各裁片通过缝线传力。领口和头顶有固定点，肢体和后背没有独立平面版型。光照及材料参数未用实测样布校准，适合外观对比，不用于打版或压力预测。

## 视觉参考

油光面料的方向性反射和细小亮点参考了以下商品样图。网页中的预览图由程序生成。

- [Blue Moon Fabrics · Venom Shiny Look Spandex](https://bluemoonfabrics.com/products/venom-shiny-look-spandex-fabric-blue-moon-fabrics)
- [Blue Moon Fabrics · Shiny Nylon Spandex](https://bluemoonfabrics.com/products/shiny-nylon-spandex-fabric-blue-moon-fabrics)
- [Fabric Wholesale Direct · Shiny Milliskin Tricot](https://fabricwholesaledirect.com/products/shiny-spandex-milliskin-tricot-fabric)

## GitHub Pages

发布分支为 `gh-pages`，使用根目录 `/`。构建产物采用相对路径，支持 `/fibra/` 子目录。维护时执行 `npm run build`，将 dist 中的文件和空的 .nojekyll 文件一起更新到发布分支根目录。
