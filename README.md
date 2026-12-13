# FIBRA 面料实验室

![FIBRA 面料实验室预览](preview.png)

使用 Node.js 22.12 或更高版本，在项目目录运行 `npm ci` 和 `npm run dev`。访问 http://localhost:3000 。`npm run build` 生成 dist，可部署到 HTTPS 站点根目录或项目子目录。WebGPU 需要安全上下文，浏览器无可用适配器时使用 WebGL 2。

拖动旋转，滚轮或加减按钮缩放，顶部选全身、上身、手部或足部。手部和足部特写以模特左侧为中心。保存图片会导出当前相机画面，使用纯色背景。

## 数据与算法

tools/source 包含 MakeHuman 官方仓库的 CC0 资源，版权信息保留在文件头中。

- [hm08 基础网格](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj)
- [成年亚洲男性体型和肌肉形变](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/macrodetails)

网页直接使用预计算的 public/form.bin，无需 Python。需要重新生成时安装 NumPy、SciPy、scikit-image、Pillow，在根目录运行 python tools/model.py 和 python tools/swatches.py。

## 弹力模拟

身体部分采用固定站姿。浏览器的 Web Worker 在每次改变面料或张力后重新计算。弹簧沿四边形边及两条对角线布置，预缩率由张力控制，各材质的拉伸刚度和相邻节点位移差惩罚不同。使用阻尼迭代和单侧法向接触。每次运行 120 步，分三次向渲染器提交形状。

选「上身」后打开「查看离体间隙」，分别将张力调至 0% 和 100%，等待「已完成」。颜色表示相对初始接触面的额外法向位移。长度按人体模型单位约 10 厘米换算。0% 仍有少量预张力。间隙图不代表衣服压力。执行 `node check.mjs` 可重复计算并查看原始模型单位的统计值。

这是固定姿势、高摩擦条件下的近似。法向约束限制了沿身体的滑动。头套用距离场包覆，领口、指尖和趾端固定或逐渐减弱运动。没有动态人体、自碰撞、真实裁片缝合或完整的起皱模型。面料色泽和力学参数未经实测样布标定，适合视觉比较，不用于打版或压力预测。

## 视觉参考

油光面料的方向性反射和细小亮点参考了以下商品样图。网页中的预览图由程序生成。

- [Blue Moon Fabrics · Venom Shiny Look Spandex](https://bluemoonfabrics.com/products/venom-shiny-look-spandex-fabric-blue-moon-fabrics)
- [Blue Moon Fabrics · Shiny Nylon Spandex](https://bluemoonfabrics.com/products/shiny-nylon-spandex-fabric-blue-moon-fabrics)
- [Fabric Wholesale Direct · Shiny Milliskin Tricot](https://fabricwholesaledirect.com/products/shiny-spandex-milliskin-tricot-fabric)

## GitHub Pages

发布分支为 `gh-pages`，使用根目录 `/`。构建产物采用相对路径，支持 `/fibra/` 子目录。维护时执行 `npm run build`，将 dist 中的文件和空的 .nojekyll 文件一起更新到发布分支根目录。
