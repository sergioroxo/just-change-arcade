const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path')
const url=require('url').pathToFileURL(process.argv[2]).href
const trial=Number(process.argv[3]||1)
const save=(name,data)=>fs.writeFileSync(path.join(__dirname,(trial===1?'':'seed'+trial+'-')+name+'.json'),JSON.stringify(data,null,2))
;(async()=>{
let browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-background-networking']})
try{
let page=await browser.newPage({viewport:{width:1250,height:875},hasTouch:true})
await page.route(/^https?:/,r=>r.abort())
page.on('pageerror',e=>console.error(e.message))
const snap=name=>trial===1&&page.screenshot({path:path.join(__dirname,name+'.png')})
await page.goto(url);await page.click('#s-intro');await page.keyboard.down('Space');await page.waitForTimeout(1400)
console.log('offline',await page.evaluate(()=>[Z.time,document.querySelector('audio').currentTime,Z.flags.length]))
await page.keyboard.up('Space')
await page.addInitScript(initialSeed=>{
 let seed=initialSeed,now=0,callbacks=new Map(),seq=0
 Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 performance.now=()=>now
 window.requestAnimationFrame=f=>{callbacks.set(++seq,f);return seq}
 window.cancelAnimationFrame=n=>callbacks.delete(n)
 window.advance=()=>{now+=1000/60;let pending=[...callbacks.values()];callbacks.clear();for(let fn of pending)fn(now)}
 let elapsed=0
 Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return elapsed},set(v){elapsed=v}})
 window.nextFrame=()=>{elapsed+=1/60;advance()}
 HTMLMediaElement.prototype.play=()=>Promise.resolve()
 window.controls=(mode)=>{
 let prev=new Set()
 return function(){
 let aim=Z.ship.x,fire=false
 let f=Z.flags.filter(q=>q.alive&&!q.converted&&!q.converting&&q.y<325).sort((a,b)=>b.y-a.y)[0]
 if(!Z.boss){
 let pu=Z.powerups.filter(q=>q.alive&&q.id==='electro'&&q.y>244&&q.y<361)[0]
 aim=pu?pu.x:f?f.x:200;fire=true
 }else if(mode!=='idle'){
 let b=Z.boss;aim=b.x+b.moveDir*b.moveSpeed*Math.max(0,320-b.y-b.h)/340
 fire=mode==='shoot'
 }
 let wanted=new Set()
 if(fire)wanted.add(' ')
 if(aim-Z.ship.x>2)wanted.add('ArrowRight')
 else if(aim-Z.ship.x< -2)wanted.add('ArrowLeft')
 else if(Z.boss&&mode==='move')wanted.add(Z.ship.x<aim?'ArrowRight':'ArrowLeft')
 for(let key of prev)if(!wanted.has(key))document.dispatchEvent(new KeyboardEvent('keyup',{key}))
 for(let key of wanted)if(!prev.has(key))document.dispatchEvent(new KeyboardEvent('keydown',{key}))
 prev=wanted
 }}
 window.setup=mode=>{
 let use=controls(mode),oldHP=0,lastAuto=false,shots=0,seen=new WeakSet(),lastCured=0
 const log=[]
 function sample(event){
 let b=Z.boss;log.push({event,t:+Z.time.toFixed(3),score:Z.score,converted:Z.cured,survived:Z.survived,assist:Z.divineCount,suppression:Math.round(100*Z.suppression),shots,god:Z.godMode,boost:Z.ship.pu,conv:Z.convPower,hp:b&&+b.hp.toFixed(3),max:b?.maxHP,regen:b?.regenRate,bottom:b&&+(b.y+b.h).toFixed(2),width:b?.w,label:document.getElementById('zap-boss-label').textContent})
 }
 window.tick=(limit)=>{
 for(let j=0;j<limit&&!Z.gameOver;j++){
 use();nextFrame()
 for(let b of Z.bullets)if(!seen.has(b)){seen.add(b);shots++}
 if(!lastCured&&Z.cured)sample('first-credit')
 lastCured=Z.cured
 if(Z.boss&&Z.boss.maxHP!==oldHP){sample(oldHP?'recovery':'boss');oldHP=Z.boss.maxHP}
 if(Z.godMode!==lastAuto){lastAuto=Z.godMode;sample(lastAuto?'takeover':'manual')}
 }
 sample(Z.gameOver?'results':'checkpoint')
 return log
 }
 }
},trial)
for(let mode of ['shoot','move','idle']){
 await page.goto(url);if(mode==='shoot')await snap('intro')
 await page.click('#s-intro');await page.evaluate(m=>setup(m),mode)
 let data
 for(let n of [1800,1800,1800,1381,333,1,266,600,600,600,600,600]){
 data=await page.evaluate(n=>tick(n),n)
 let v=data.at(-1)
 console.log(mode,v.t,v.score,v.converted,v.hp,v.max,v.god)
 if(mode==='shoot'&&n===333)await snap('before')
 if(mode==='shoot'&&n===1)await snap('recovery')
 if(mode==='shoot'&&[30,113,123,143].includes(Math.floor(v.t+.1)))await snap('shot-'+Math.round(v.t))
 if(mode==='idle'&&Math.round(v.t)===123)await snap('takeover')
 if(v.event==='results')break
 }
 save(mode,{data,result:await page.locator('#s-results').innerText()});await snap(mode+'-end')
}
}finally{await browser.close()}})()
