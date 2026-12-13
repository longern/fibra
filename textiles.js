// UI, panel springs and shell parameters share the same material index.
// panel = [transverse, longitudinal] relative spring constants. warp is
// the shell tension ratio. bend is sqrt(D/T) in mm at reference tension.
// Illustrative presets, not measurements of a particular sheet or fabric.
export const textiles=[
 {name:'油光莱卡',gloss:86,tension:72,panel:[1.16,.94],stretch:1.16,warp:1.66,bend:.31},
 {name:'哑光弹力布',gloss:9,tension:60,panel:[.95,1.06],stretch:.84,warp:1.83,bend:.43},
 {name:'丝光缎面',gloss:51,tension:47,panel:[1.03,.76],stretch:.98,warp:1.42,bend:.36},
 {name:'透气网布',gloss:16,tension:54,panel:[.83,.92],stretch:.68,warp:1.72,bend:.25},
 // A homogeneous rubber sheet has no preferential yarn direction.
 {name:'亮油乳胶',gloss:96,tension:67,panel:[1.08,1.08],stretch:1.08,warp:1,bend:.38}
]
