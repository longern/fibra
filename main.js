import {setup} from './render.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 shirt:'M14.5 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M3 8l6 1v5L7 22m14-14-6 1v5l2 8M9 9h6',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 palette:'M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6h2c6 0 3-12-6-12z M7 12h.5M10 8h.5M15 8h.5M17 11h.5',
 sliders:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 focus:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 spin:'M10 17c-5-.5-8-2.5-8-5 0-3 4-5 10-5s10 2 10 5c0 2-2 4-5 4.5M7 13l4 4-4 3'
}
all('[data-icon]').forEach(el=>el.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[el.dataset.icon]+'"/></svg>')
const fabrics=[['油光莱卡',86,72],['哑光弹力布',9,60],['丝光缎面',51,47],['透气网布',16,54]]
const colors=[['竞速蓝','#103ab2'],['曜石黑','#202229'],['银灰','#9096a0'],['珍珠白','#ebeced'],['烈焰红','#cf263d'],['松石绿','#078077'],['紫罗兰','#804ac8']]
const views=[[0,.73,.45,1,.29,.03],[0,4.6,.42,2.75,.28,.02],[3,.87,.91,6,1,.16],[1.88,-6.23,1.28,7.8,.32,.62]]
const state={}
let draw,part=0,spin=false,frame
const render=()=>{
 draw?.(state)
 $('.shadow').hidden=part!==0||state.zoom!==1
}
function select(selector,i,cls='active'){all(selector).forEach((b,j)=>{b.classList.toggle(cls,i===j);b.setAttribute('aria-pressed',i===j)})}
function setPart(i){
 part=i
 const [cx,height,cz,zoom,angle,tilt]=views[i]
 Object.assign(state,{cx,height,cz,zoom,angle,tilt})
 select('.parts button',i,'selected');select('.view',0);stop();render()
}
function setFabric(i){
 const [,gloss,tension]=fabrics[i]
 state.type=i;select('#fabrics button',i)
 for(const [key,value] of Object.entries({gloss,tension})){
  const slider=$('#'+key);slider.value=value
  slider.oninput=()=>{state[key]=slider.value/100;slider.previousElementSibling.value=slider.value+'%';slider.style.setProperty('--v',slider.value+'%');render()}
  slider.oninput()
 }
}
function setColor(i,name,c){
 select('#colors>*',i)
 $('#colorname').textContent=name
 state.color=c.slice(1).match(/../g).map(h=>parseInt(h,16)/255)
 render()
}
fabrics.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.style.backgroundImage='linear-gradient(transparent 35%,#080c16ba),url(./f'+i+'.webp)'
 b.onclick=()=>setFabric(i);$('#fabrics').append(b)
})
colors.forEach(([name,c],i)=>{
 const b=document.createElement('button');b.title=name;b.style.background=c;b.onclick=()=>setColor(i,name,c);$('#colors').append(b)
})
$('#colors').insertAdjacentHTML('beforeend','<span><input aria-label="自定义颜色" type="color" value="#103ab2"></span>')
$('#colors input').oninput=e=>setColor(7,e.target.value.toUpperCase(),e.target.value)
all('.parts button').forEach((b,i)=>b.onclick=()=>setPart(i))
all('.view').forEach((b,i)=>b.onclick=()=>{stop();select('.view',i);state.angle=i*Math.PI/2;state.tilt=part===3?.49:.02;render()})
function stop(){spin=false;cancelAnimationFrame(frame);$('#spin').classList.remove('active')}
$('#spin').onclick=()=>{
 if(spin)return stop()
 spin=true;select('.view',-1);$('#spin').classList.add('active')
 let last=performance.now()
 function animate(t){state.angle+=(t-last)*.00052;last=t;render();frame=requestAnimationFrame(animate)}
 frame=requestAnimationFrame(animate)
}
$('#gap').onclick=()=>{state.gaps=!state.gaps;$("#scale").hidden=!state.gaps;$("#gap").textContent=state.gaps?'返回面料视图':'查看离体间隙';$("#gap").setAttribute('aria-pressed',state.gaps);render()}
$('#reset').onclick=()=>{if(state.gaps)$("#gap").click();setFabric(0);setColor(0,...colors[0])}
$('#reset').click();setPart(0)
$('#home').onclick=()=>setPart(part)
const stage=$('#stage')
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen()
function zoom(r){state.zoom=Math.max(views[part][3]*.91,Math.min(10,state.zoom*r));render()}
$('#plus').onclick=()=>zoom(1.15);$('#minus').onclick=()=>zoom(1/1.15)
stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001)) }
let drag
stage.onpointerdown=e=>{
 if(e.target.tagName!=='CANVAS')return
 stage.setPointerCapture(e.pointerId);stop();drag=e
}
stage.onpointermove=e=>{
 if(!drag)return
 select('.view',-1);state.angle-=(e.clientX-drag.clientX)*.009
 state.tilt=Math.max(-.75,Math.min(1.15,state.tilt+(e.clientY-drag.clientY)*.005))
 drag=e;render()
}
stage.onlostpointercapture=()=>drag=null
$('#save').onclick=()=>{
 render()
 const src=$('canvas'),out=document.createElement('canvas');out.width=src.width;out.height=src.height
 const ctx=out.getContext('2d');ctx.fillStyle='#e8eaee';ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(src,0,0)
 const a=document.createElement('a');a.href=out.toDataURL();a.download='FIBRA.png';a.click()
}
try{
 draw=await setup();render();$('#loading').hidden=true
 new ResizeObserver(render).observe(stage)
}catch(err){console.error(err);$('#loading').textContent='无法初始化 3D 渲染，请启用硬件加速'}
