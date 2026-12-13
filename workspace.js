// Reuse the same form fields and camera buttons in both layouts. Moving a
// control preserves its value, listeners and the current simulation.
export function initWorkspace(stage,state){
 const $=s=>document.querySelector(s)
 const body=document.body,sheet=$('#sheet'),tools=$('#camera-tools')
 const compact=matchMedia('(max-width:760px), (max-width:1024px) and (max-height:560px) and (pointer:coarse)')
 const tabs=[...document.querySelectorAll('#dock button')]
 let current=null
 function show(tab){
  current=tab
  for(const button of tabs){
   const active=button===current
   button.setAttribute('aria-expanded',active)
   document.getElementById(button.getAttribute('aria-controls')).classList.toggle('open',active)
  }
  sheet.classList.toggle('open',!!tab)
  sheet.scrollTop=0
 }
 for(const button of tabs){
  button.onclick=()=>show(current===button?null:button)
 }
 function collapse(){
  current?.focus({preventScroll:true})
  show(null)
 }
 $('#collapse').onclick=collapse
 // The heading is a drag handle. Keep sliders and canvas gestures independent.
 let start
 sheet.addEventListener('pointerdown',e=>{
  if(!state.compact||!e.target.closest('h2')||e.target.closest('button'))return
  start={y:e.clientY,id:e.pointerId}
  sheet.setPointerCapture(e.pointerId)
 })
 sheet.addEventListener('pointerup',e=>{
  if(start?.id===e.pointerId&&e.clientY-start.y>32)collapse()
 })
 sheet.addEventListener('lostpointercapture',()=>{start=null})

 function layout(){
  state.compact=compact.matches
  body.classList.toggle('compact',state.compact)
  show(null)
  if(state.compact){
   $('#quick').append($('#spin'),$('#home'))
   $('#viewpoint').append(tools)
  }else{
   body.classList.remove('focus')
   stage.append(tools)
   $('nav').prepend($('#spin'))
   $('.zoom').append($('#home'))
  }
 }
 layout()
 compact.addEventListener('change',layout)

 // Keep the page-only mode on phones without element fullscreen (iOS).
 function leave(){
  body.classList.remove('focus')
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 }
 function expand(){
  if(document.fullscreenElement){leave();return}
  if(state.compact)body.classList.add('focus')
  if(document.fullscreenEnabled)stage.requestFullscreen().catch(()=>{})
 }
 $('#full').onclick=$('#expand').onclick=expand
 $('#leave').onclick=leave
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement)body.classList.remove('focus')
 })
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  if(body.classList.contains('focus'))leave()
  else if(current)collapse()
 })
 const status=$('#status'),progress=$('#progress')
 new MutationObserver(()=>{
  progress.hidden=!$('#loading').hidden||status.textContent==='已完成'
  progress.textContent=progress.hidden?'':status.textContent
 }).observe(status,{childList:true})
}
