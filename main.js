import {setup} from './render.js'
import {initWorkspace} from './workspace.js'
import {textiles} from './textiles.js'
import {colors,defaultColor} from './palette.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10',
 down:'M6 9l6 6 6-6',
 exit:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
 light:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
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
const views=[[0,.73,.45,1,.16,.022],[0,4.6,.42,2.75,.16,.02],[2.13,.82,1.57,6,.84,.16],[1.89,-6.23,.84,7.8,.55,.62]]
const state={studio:0}
let draw,part=0,spin=false,frame
let gestureFrame,settleTimer
function gestureRender(){
 clearTimeout(settleTimer)
 if(gestureFrame)return
 gestureFrame=requestAnimationFrame(()=>{
  gestureFrame=0
  render(true)
  // A slow animation frame can arrive after the idle delay. Only start
  // that delay once this preview frame has actually been submitted.
  settleTimer=setTimeout(()=>{if(!spin)render()},150)
 })
}
const render=(moving=false)=>{
 draw?.({...state,moving:moving===true})
}
function select(selector,i,cls='active'){all(selector).forEach((b,j)=>{b.classList.toggle(cls,i===j);b.setAttribute('aria-pressed',i===j)})}
function setPart(i){
 part=i
 const [cx,height,cz,zoom,angle,tilt]=views[i]
 Object.assign(state,{cx,height,cz,zoom,angle,tilt,baseZoom:zoom,panX:0,panY:0})
 select('.parts button',i,'selected');select('.view',0);stop();render()
}
function setFabric(i){
 const {gloss,tension}=textiles[i]
 $('#sample').style.backgroundImage='url(./f'+i+'.webp)'
 state.type=i;select('#fabrics button',i)
 for(const [key,value] of Object.entries({gloss,tension})){
  const slider=$('#'+key);slider.value=value
  slider.oninput=event=>{state[key]=slider.value/100;slider.previousElementSibling.value=slider.value+'%';slider.style.setProperty('--v',slider.value+'%');if(event)render()}
  slider.oninput()
 }
}
function setColor(i){
 const custom=$('#colors input')
 const [name,c]=colors[i]??[custom.value.toUpperCase(),custom.value]
 $('#chip').style.backgroundColor=c
 select('#colors button',i)
 custom.parentElement.classList.toggle('active',i===-1)
 $('#colorname').textContent=name
 state.color=c.slice(1).match(/../g).map(h=>parseInt(h,16)/255)
 render()
}
textiles.forEach(({name},i)=>{
 const b=document.createElement('button');b.textContent=name;b.style.backgroundImage='linear-gradient(transparent 35%,#080c16ba),url(./f'+i+'.webp)'
 b.onclick=()=>{setFabric(i);render()};$('#fabrics').append(b)
})
colors.forEach(([name,c],i)=>{
 const b=document.createElement('button')
 b.title=name;b.setAttribute('aria-label',name)
 b.style.setProperty('--swatch',c)
 const [r,g,blue]=c.slice(1).match(/../g).map(h=>parseInt(h,16))
 if(.299*r+.587*g+.114*blue>145)b.style.setProperty('--check','#191c23')
 b.onclick=()=>setColor(i)
 $('#colors').append(b)
})
$('#colors').insertAdjacentHTML('beforeend','<span title="自定义颜色"><input aria-label="自定义颜色" type="color"></span>')
$('#colors input').oninput=()=>setColor(-1)
all('.parts button').forEach((b,i)=>b.onclick=()=>setPart(i))
all('.view').forEach((b,i)=>b.onclick=()=>{stop();select('.view',i);state.angle=i*Math.PI/2;state.tilt=part===3?.49:.02;render()})
function stop(){const wasSpinning=spin;spin=false;cancelAnimationFrame(frame);$('#spin').classList.remove('active');$('#spin').setAttribute('aria-pressed','false');if(wasSpinning)render()}
$('#spin').onclick=()=>{
 if(spin)return stop()
 spin=true;select('.view',-1);$('#spin').classList.add('active')
 $('#spin').setAttribute('aria-pressed','true')
 let last=performance.now()
 function animate(t){state.angle+=(t-last)*.00052;last=t;render(true);frame=requestAnimationFrame(animate)}
 frame=requestAnimationFrame(animate)
}
$('#gap').onclick=()=>{state.gaps=!state.gaps;$("#scale").hidden=!state.gaps;$("#gap").textContent=state.gaps?'返回面料视图':'查看离体间隙';$("#gap").setAttribute('aria-pressed',state.gaps);render()}
function setStudio(i){
 state.studio=i
 select('.lighting button',i)
}
all('.lighting button').forEach((b,i)=>b.onclick=()=>{setStudio(i);render()})
$('#reset').onclick=()=>{
 setStudio(0);if(state.gaps)$("#gap").click()
 setFabric(0);$('#colors input').value=defaultColor[1];setColor(colors.indexOf(defaultColor))
}
$('#reset').click();setPart(0)
$('#home').onclick=()=>setPart(part)
const stage=$('#stage')
initWorkspace(stage,state)
function zoom(r,from=[0,0],to=from){
 const old=state.zoom
 state.zoom=Math.max(views[part][3]*.8,Math.min(22,old*r))
 const factor=state.zoom/old
 state.panX=to[0]-(from[0]-state.panX)*factor
 state.panY=to[1]-(from[1]-state.panY)*factor
 gestureRender()
}
$('#plus').onclick=()=>zoom(1.15);$('#minus').onclick=()=>zoom(1/1.15)
function point(e){
 const rect=stage.getBoundingClientRect()
 return [e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2]
}
stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001),point(e))}
const pointers=new Map()
function pair(){
 const [[x,y],[u,v]]=pointers.values()
 return {center:[(x+u)/2,(y+v)/2],span:Math.max(5,Math.hypot(x-u,y-v))}
}
stage.onpointerdown=e=>{
 if(e.target.tagName!=='CANVAS'||pointers.size>=2)return
 stage.setPointerCapture(e.pointerId);stop();pointers.set(e.pointerId,point(e))
}
stage.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const prev=pointers.get(e.pointerId),next=point(e)
 const before=pointers.size===2?pair():null
 pointers.set(e.pointerId,next)
 if(before){
  const after=pair()
  zoom(after.span/before.span,before.center,after.center)
  return
 }
 select('.view',-1);state.angle-=(next[0]-prev[0])*.009
 state.tilt=Math.max(-.75,Math.min(1.15,state.tilt+(next[1]-prev[1])*.005))
 gestureRender()
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId)
$('#save').onclick=()=>{
 render()
 const src=$('canvas'),out=document.createElement('canvas');out.width=src.width;out.height=src.height
 const ctx=out.getContext('2d');ctx.fillStyle='#fcfcfd';ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(src,0,0)
 const a=document.createElement('a');a.href=out.toDataURL();a.download='FIBRA.png';a.click()
}
try{
 draw=await setup();render();$('#loading').textContent='正在计算布料形状…'
 let lastWidth=0,lastHeight=0
 new ResizeObserver(()=>{
  // Keep the same part of the garment at the centre after a tray resize.
  const width=stage.clientWidth,height=stage.clientHeight
  if(!width||!height)return
  const aspect=state.compact&&part===0 ? .43 : .56
  if(lastWidth){
   const ratio=Math.min(height,width/aspect)/Math.min(lastHeight,lastWidth/aspect)
   state.panX*=ratio;state.panY*=ratio
  }
  lastWidth=width;lastHeight=height
  render()
 }).observe(stage)
}catch(err){console.error(err);$('#loading').textContent='无法初始化 3D 渲染，请启用硬件加速'}
