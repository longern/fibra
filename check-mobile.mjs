// Exercise real layout and input handlers without requiring a GPU or server.
// Rendered image quality is checked separately in the production build.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {colors,defaultColor} from './palette.js'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.route('**/*',route=>{
  const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
  if(file==='render.js')return route.fulfill({contentType:'text/javascript',
   body:'export async function setup(){return view=>{window.view=view}}'})
  if(['index.html','style.css','main.js','workspace.js','textiles.js','palette.js'].includes(file))
   return route.fulfill({path:file})
  return route.fulfill({status:204})
 })
 // Simulate browsers without element fullscreen support.
 await page.addInitScript(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false}))
 page.setDefaultTimeout(9000)
 await page.goto('https://fibra.test/')
 const controls=page.locator('#dock button')
 const box=()=>page.locator('canvas').boundingBox()
 const open=panel=>page.tap('[aria-controls="'+panel+'"]')
 for(const [width,height] of [[320,568],[360,640],[375,667],[430,932],[844,390],[667,375],[390,844]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  const closed=await box()
  assert(closed.height>height*.78,'small viewing area')
  for(const tab of await controls.all()){
   await tab.tap()
   assert.equal(await page.locator('.panel:visible').count(),1)
   assert.equal(await page.locator('#dock [aria-expanded=true]').count(),1)
   const panel=await page.locator('#sheet').boundingBox(),canvas=await box()
   assert(canvas.y+canvas.height<=panel.y+.1||canvas.x+canvas.width<=panel.x+.1)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth&&
    document.documentElement.scrollHeight===innerHeight&&
    document.querySelector('#sheet').scrollWidth<=document.querySelector('#sheet').clientWidth))
   if(await tab.getAttribute('aria-controls')==='tint'){
    const cells=await page.locator('#colors > *').evaluateAll(nodes=>nodes.map(node=>{
     const {x,y,width,height}=node.getBoundingClientRect()
     return {x,y,width,height}
    }))
    assert.equal(cells.length,16)
    assert.equal(new Set(cells.map(c=>c.y)).size,width>height&&width<=760?4:2)
    assert(cells.every(c=>c.width>=36&&c.height>=44&&c.x>=panel.x&&
     c.x+c.width<=panel.x+panel.width+.1&&c.y+c.height<=panel.y+panel.height+.1))
   }
  }
  await page.tap('#collapse')
  assert.deepEqual(await box(),closed)
  console.log(width,height,closed.width,closed.height)
 }
 await open('tint')
 assert.equal(await page.locator('#colorname').textContent(),'鸢尾蓝')
 for(const [name,hex] of colors){
  await page.getByRole('button',{name,exact:true}).tap()
  assert.equal(await page.locator('#colors [aria-pressed=true]').getAttribute('title'),name)
  assert.equal(await page.locator('#colorname').textContent(),name)
  assert.deepEqual(await page.evaluate(()=>view.color),hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255))
 }
 await page.fill('#colors input','#375ead')
 assert.equal(await page.locator('#colorname').textContent(),'#375EAD')
 assert.equal(await page.locator('#colors .active').count(),1)
 assert.equal(await page.locator('#colors span.active').count(),1)
 assert.deepEqual(await page.evaluate(()=>view.color),[55/255,94/255,173/255])
 await open('material')
 await page.tap('#reset')
 assert.equal(await page.locator('#colorname').textContent(),defaultColor[0])
 assert.equal(await page.locator('#colors input').inputValue(),defaultColor[1])
 assert.equal(await page.locator('#colors span.active').count(),0)
 await page.getByRole('button',{name:'亮油乳胶'}).tap()
 assert.deepEqual(await page.evaluate(()=>[view.type,view.gloss,view.tension]),[4,.96,.67])
 await open('surface')
 await page.fill('#gloss','61')
 assert.equal(await page.evaluate(()=>view.gloss),.61)
 await open('material')
 await page.locator('#fabrics button').nth(1).tap()
 await open('tint')
 await page.getByRole('button',{name:'亮银'}).tap()
 await open('surface')
 await page.fill('#tension','75')
 await open('studio')
 await page.locator('.lighting button').last().tap()
 await open('viewpoint')
 await page.locator('.view').last().tap()
 await open('viewpoint')
 assert.equal(await page.locator('#sheet').isVisible(),false)
 await page.tap('#expand')
 assert.equal((await box()).height,844)
 await page.tap('#leave')
 assert.equal((await box()).height,727)
 const read=()=>page.evaluate(()=>window.view)
 const session=await page.context().newCDPSession(page)
 const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{
  type:'touch'+type,touchPoints:points.map(([x,y],id)=>({id,x,y}))})
 await touch('Start',[[150,300],[240,300]])
 await touch('Move',[[125,330],[305,330]])
 await touch('End',[])
 await page.waitForFunction(()=>window.view.zoom===2)
 const before=await read()
 assert.equal(before.angle,Math.PI)
 assert.equal(before.panX,20)
 assert.equal(before.panY,52+727/2-300+30)
 await open('material')
 await page.waitForFunction(y=>window.view.panY<y,before.panY)
 const heading=await page.locator('#material h2').boundingBox()
 const y=heading.y+20
 await touch('Start',[[80,y]])
 await touch('Move',[[80,y+55]])
 await touch('End',[])
 await page.waitForFunction(y=>Math.abs(window.view.panY-y)<.01,before.panY)
 const after=await read()
 assert.equal(after.type,1)
 assert.equal(after.studio,2)
 assert.equal(after.tension,.75)
 assert.deepEqual(after.color,before.color)
 assert.equal(after.zoom,2)
 assert.equal(after.angle,Math.PI)
 // Reproduce a delayed animation frame on a busy device. A preview
 // submitted after the usual idle delay must still settle at full quality.
 await page.waitForFunction(()=>!window.view.moving)
 await page.evaluate(async()=>{
  const request=window.requestAnimationFrame
  let flush
  try{
   window.requestAnimationFrame=callback=>{flush=callback;return 1}
   document.querySelector('#plus').click()
  }finally{window.requestAnimationFrame=request}
  await new Promise(resolve=>setTimeout(resolve,210))
  flush(performance.now())
  if(!window.view.moving)throw Error('missing interactive frame')
 })
 await page.waitForFunction(()=>!window.view.moving)
 await page.setViewportSize({width:1120,height:780})
 await page.locator('#stage .parts').waitFor()
 assert.equal(await page.locator('#dock').isVisible(),false)
 assert.equal(await page.locator('aside .panel:visible').count(),4)
 assert.equal(await page.locator('#colors .active').getAttribute('title'),'亮银')
 assert.equal(await page.locator('#colors>*').evaluateAll(nodes=>new Set(nodes.map(n=>n.offsetTop)).size),2)
 assert.equal(await page.locator('nav #spin,.zoom #home').count(),2)
 assert.deepEqual(errors,[])
 console.log('Panel, gesture, fallback fullscreen and desktop checks passed')
}finally{await browser.close()}
