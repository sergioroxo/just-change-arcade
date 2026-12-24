'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),g=canvas.getContext('2d'),modal=$('modal')
const rainbow=['#ff526c','#ff904f','#ffdf61','#6de69d','#57baff','#bc82ff'],ink='#170e2f',cream='#fff0c1',mint='#72ffdf'
let state='ready',previous,tiles,x,goal,ball,life,chain,best,holding,keys={},parts=[],time=0,last=0,ended='',muted=false,ac,noise,next=0,note=0,voice,drag=null
const hits=()=>30-tiles.length,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),speed=()=>165+hits()*2.2
const codes=Array.from('MFNNMFFNMNMFNMFNFMFMNMFNNMFFMN')
const flags=()=>tiles.filter(t=>codes[t.i]==='F').length
function tapeComparison(){
 const row=edited=>codes.map((v,i)=>{
 const removed=edited&&!tiles.some(t=>t.i===i)
 return '<span style="color:'+(removed?'#9889a1':v==='F'?'#ff8b93':'#9af0d2')+'">'+(removed?'·':v)+'</span>'
 }).join('')
 return '<div style="font:clamp(11px,3vw,16px)/1.7 monospace;white-space:nowrap">Original<br>'+row(false)+'<br>Edited · dots are cuts<br>'+row(true)+'</div>'
}
function ratio(){return tiles.length?Math.round(flags()/tiles.length*100)+'%':'no sample'}
function reset(){
 tiles=Array.from({length:30},(_,i)=>({x:13+i%6*52,y:43+Math.floor(i/6)*31,i}))
 life=5;chain=best=0;holding=false;parts=[];x=goal=168;ball={x,y:337,vx:0,vy:0};ended='';note=0;next=0
}
function status(msg){
 $('score').value=hits()+' / 30';$('flags').value=flags()+' / '+tiles.length;$('combo').value='10 / 30'
 $('verdict').textContent=ended||'FLAGGED RATE • '+ratio()+' (original 33%)'
 $('mini').textContent='ORIGINAL 10/30   →   KEPT '+flags()+'/'+tiles.length+' • '+ratio()
 $('evidence').innerHTML=codes.map((v,i)=>'<i class="'+(tiles.some(t=>t.i===i)?v==='F'?'flag':'':'cut')+'"></i>').join('')
  $('readout').textContent=msg
}
function change(s,msg){
 state=s;holding=false;keys={};drag=null
 let active=['flight','caught','serve'].includes(s)
 document.body.classList.toggle('running',active||s==='paused')
 $('pause').disabled=!active&&s!=='paused';$('pause').textContent=s==='paused'?'Resume':'Pause'
 $('action').textContent=({ready:'▶ Start shift',flight:'Hold to catch  ·  Space',caught:'Release to launch',serve:'▶ Serve again',paused:'▶ Resume',done:'↻ Replay shift'})[s]
 status(msg)
}
function aim(){return (x-168)/145*.92}
function serve(){
 let angle=state==='caught'?aim():.27
 ball={x,y:337,vx:Math.sin(angle)*speed(),vy:-Math.cos(angle)*speed()}
 change('flight','← → / drag to steer • Hold to catch')
}
function pause(){
 if(state==='paused'){change(previous,previous==='caught'?'OFF ◀ • Space fires • ▶ AUDIT':'Shift resumed');return}
 if(!['flight','caught','serve'].includes(state))return
 voice?.stop();previous=state;change('paused','Paused • P to resume')
}
function finish(reason){
 voice?.stop()
 ended=reason;change('done',reason==='EMPTY SAMPLE'?'No observations left • rate undefined':reason==='CURE CERTIFIED'?'Original 10/30 • Published 0/'+tiles.length:reason==='AUDIT FILED'?'The original and edited tapes are public':reason==='FEED OFF'?'Private show • No signal to the clinic':'Tape incomplete • The show goes on')
}
function action(){
 if(state==='paused')return pause()
 if(state==='flight')return
 if(state==='ready'||state==='done'){reset();soundInit();window.scrollTo(0,0)}
 serve()
}
function grab(){if(state==='flight')holding=true}
function release(){holding=false;if(state==='caught')serve()}
let caughtOnButton=false
$('action').onclick=e=>{if(caughtOnButton&&e.detail){caughtOnButton=false;return}if(state!=='flight'&&state!=='caught')action()}
$('action').onpointerdown=e=>{caughtOnButton=state==='flight'||state==='caught';if(state==='flight'||state==='caught'){$('action').setPointerCapture(e.pointerId);grab()}}
$('action').onpointerup=release
$('action').onpointercancel=release
$('pause').onclick=pause
$('exit').onclick=()=>{ac?.close();location.replace('about:blank')}
$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'Sound off':'Sound on';if(muted)voice?.stop();else soundInit()}
addEventListener('keydown',e=>{
 if(modal.open)return
 if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat)pause();return}
 if(!['ArrowLeft','ArrowRight','Space','KeyA','KeyD'].includes(e.code))return
 e.preventDefault();keys[e.code]=true
 if(e.code==='Space'&&!e.repeat){if(state==='flight')grab();else action()}
})
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')release()})
addEventListener('blur',()=>{if(state!=='paused')pause()})
function steer(e){let r=canvas.getBoundingClientRect();goal=clamp((e.clientX-r.left)*336/r.width,37,299)}
canvas.onpointerdown=e=>{
 if(state==='serve'){serve();return}
 if(!['flight','caught'].includes(state))return
 drag=e.pointerId;canvas.setPointerCapture(drag);steer(e);grab()
}
canvas.onpointermove=e=>{if(e.pointerId===drag||e.pointerType==='mouse'&&state==='flight')steer(e)}
canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===drag){drag=null;release()}}
function soundInit(){
 if(muted||!window.AudioContext)return
 if(!ac){ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*.065,ac.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3}
 ac.resume()
}
function click(volume){
 if(!ac||muted)return
 let n=ac.createBufferSource(),v=ac.createGain();v.gain.value=volume;n.buffer=noise;n.connect(v).connect(ac.destination);n.start()
}
// First eight bars of the Joy theme, Beethoven IX, IV. The machine repeats the phrase.
const tune=[66,66,67,69,69,67,66,64,62,62,64,66,[66,1.5],[64,.5],[64,2],66,66,67,69,69,67,66,64,62,62,64,66,[64,1.5],[62,.5],[62,2]]
function music(dt){
 if(state!=='flight'||!ac||muted)return
 next-=dt;if(next>0)return
 let item=tune[note++%tune.length],[pitch,length]=Array.isArray(item)?item:[item,1]
 next=length*(hits()<10?.55:hits()<20?.43:.34)
 let t=ac.currentTime,o=voice=ac.createOscillator(),v=ac.createGain()
 o.type='triangle';o.frequency.value=440*2**((pitch-69)/12)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.072,t+.01);v.gain.exponentialRampToValueAtTime(.0001,t+next*.9)
 o.connect(v).connect(ac.destination);o.start();o.stop(t+next)
}
function burst(a,b,c){for(let j=0;j<14;j++)parts.push({x:a,y:b,vx:Math.random()*130-65,vy:-Math.random()*100,c,t:.55})}
function punch(tile){
 const was=ratio()
 tiles.splice(tiles.indexOf(tile),1);best=Math.max(best,++chain);click(.24);burst(tile.x+24,tile.y+12,rainbow[tile.i%6])
 let factor=speed()/Math.hypot(ball.vx,ball.vy);ball.vx*=factor;ball.vy*=factor
 if(flags()===0)return finish(tiles.length?'CURE CERTIFIED':'EMPTY SAMPLE')
 status(codes[tile.i]+' cut • Flagged '+was+' → '+ratio()+' • '+chain+'× rally')
}
function update(dt){
 time+=dt
 for(let p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.t-=dt}parts=parts.filter(p=>p.t>0)
 if(!['flight','caught','serve'].includes(state))return
 let dir=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA))
 if(dir)goal=clamp(x+dir*285*dt,37,299)
 x+=clamp(goal-x,-620*dt,620*dt)
 if(state!=='flight'){
 ball.x=x;ball.y=337
 if(state==='caught'&&x>=296){click(.35);finish('AUDIT FILED')}
 if(state==='caught'&&x<=40){click(.35);finish('FEED OFF')}
 return
 }
 const b=ball,oldX=b.x,oldY=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt
 if(b.x<10||b.x>326){b.x=clamp(b.x,10,326);b.vx*=-1;click(.035)}
 if(b.y<30){b.y=30;b.vy=Math.abs(b.vy)}
 for(const tile of tiles){
 let a=tile.x,c=tile.y
 if(b.x<=a-5||b.x>=a+54||b.y<=c-5||b.y>=c+33)continue
 if(oldX<=a-5||oldX>=a+54){b.vx*=-1;b.x=oldX}
 else{b.vy*=-1;b.y=oldY}
 punch(tile);break
 }
 if(b.vy>0&&oldY<=339&&b.y>=339&&Math.abs(b.x-x)<=39){
 click(.12);chain=0;b.y=338
 if(holding){voice?.stop();let pointer=drag,pressed=keys;change('caught','Left OFF • Right AUDIT • Release to fire');drag=pointer;keys=pressed;return}
 let angle=clamp((b.x-x)/36,-1,1)*1.12
 if(Math.abs(angle)<.065)angle=b.vx>0?.065:-.065
 b.vx=speed()*Math.sin(angle);b.vy=-speed()*Math.cos(angle)
 }
 if(b.y>397){
 life--;chain=0;click(.25);b.x=x;b.y=337
 if(life===0)finish('SHIFT OVER');else change('serve','Ball lost • Move, then serve with Space')
 }
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
function label(s,x,y,c=cream,size=10,align='center'){g.fillStyle=c;g.textAlign=align;g.font='bold '+size+'px monospace';g.fillText(s,x,y)}
function star(x,y,c){rect(x-2,y,5,1,c);rect(x,y-2,1,5,c)}
function kid(x,y,skin,hair,shirt,flip,phase){
 let dance=Math.sin(time*5+phase)
 g.save();g.translate(x,y);g.scale(flip*2,2)
 rect(-10,0,20,2,'#221540')
 rect(-6,-8,4,8,'#332354');rect(3,-8,4,8,'#332354')
 rect(-7,-2,5,2,cream);rect(3,-2,6,2,cream)
 g.translate(0,Math.round(dance*1.6))
 rect(-6,-17,13,12,shirt);rect(-6,-8,13,2,cream)
 rect(-9,-16,4,6,shirt);rect(-10,-11,3,4,skin)
 rect(7,-17,4,4,shirt);rect(10,-19,3,5,skin);rect(12,-22,3,4,skin)
 rect(-7,-29,15,12,skin);rect(-8,-30,15,5,hair);rect(-6,-32,10,3,hair);rect(-9,-27,4,8,hair);rect(-5,-27,4,3,hair)
 rect(1,-24,1,2,ink);rect(6,-24,1,2,ink);rect(3,-20,3,1,ink)
 rect(-9,-29,4,4,shirt);rect(-12,-31,3,7,shirt)
 for(let j=0;j<6;j++)for(let k=0;k<16;k++)rect(14+k,-21+j*2+Math.sin(k*.35+time*4)*2,1,3,rainbow[j])
 g.restore()
}
function stage(){
 rect(0,0,336,392,ink)
 for(let j=0;j<17;j++)rect(5,25+j*15,326,15,'hsl('+(255+j*3)+' 50% '+(19+j*1.9)+'%)')
 for(let j=0;j<45;j++){let a=8+(j*97)%320,b=32+(j*79)%210
 if(Math.sin(time*2+j)>.6)star(a,b,cream);else rect(a,b,1,1,'#c39eff')}
 for(let j=0;j<6;j++){
 g.strokeStyle=rainbow[j];g.lineWidth=12;g.beginPath();g.arc(168,222,147-j*11,Math.PI,2*Math.PI);g.stroke()
 }
 for(let j=0;j<21;j++){let h=14+(j*17)%40;rect(j*17,259-h,17,h,'#332452');rect(j*17+3,265-h,4,4,'#ffb16d')}
 rect(5,259,326,22,'#674178');rect(5,260,326,3,'#ff94b1')
 for(let j=0;j<12;j++)rect(j*30,265,24,2,'#9b558f')
 kid(95,252,'#bb694c','#29182c','#ffbe3e',1,0);kid(242,252,'#ffbe88','#502353','#41d9d3',-1,2)
 for(let j=0;j<6;j++)rect(6+j*54,277,54,3,rainbow[j])
 label('BACKYARD PRIDE  •  SHOW IN PROGRESS',168,297,'#ffc2e4',11)
}
function render(){
 stage()
 let off=ended==='FEED OFF'
 if(off){
 for(let j=0;j<27;j++)rect(5+j*12,25,12,252,j%2?'#72254c':'#922e58')
 for(let j=0;j<6;j++)rect(5,263+j*3,326,3,rainbow[j])
 label('PRIVATE PERFORMANCE',168,123,cream,20);label('THE SHOW GOES ON',168,150,mint,13)
 for(let j=0;j<6;j++)star(65+j*40,186+Math.sin(time*5+j)*9,rainbow[j])
 }else{
 for(let t of tiles){
 let {x:a,y:b,i}=t
 rect(a,b,49,28,'#6a4381');rect(a,b,49,25,codes[i]==='F'?'#ff737d':'#a2efda')
 rect(a,b,49,2,'#fff9e2')
 for(let k=0;k<6;k++)rect(a+4+7*k,b+4,3,3,'#754756')
 label(codes[i],a+24,b+21,ink,14)
 rect(a+4,b+13,5,5,'#c03f55');rect(a+40,b+13,5,5,'#c03f55')
 }
 }
 for(let j=0;j<2;j++){rect(j*331,0,5,392,'#58406f');for(let k=0;k<24;k++)rect(j*331+1,k*16+3,3,7,'#b193c5')}
 rect(0,0,336,24,'#241738');label(off?'● OFFLINE':'● OBS 02',10,16,off?mint:'#ff7996',11,'left')
 label('FLAGS '+flags()+'/'+tiles.length+' • '+ratio(),168,16,cream,10)
 for(let j=0;j<5;j++)rect(265+12*j,9,7,7,j<life?'#ffde5d':'#5a405b')
 for(let p of parts)rect(p.x,p.y,4,4,p.c)
 if(state==='done'){
 rect(7,309,322,76,'#281e41');label(ended,168,336,'#ffdb54',20);label('ORIGINAL 10/30   EDITED '+flags()+'/'+tiles.length,168,357,mint,12)
 label('SAME PERFORMANCE • '+hits()+' SECONDS CUT',168,376,cream,10)
 }else{
 rect(278,315,52,26,state==='caught'?mint:'#46375d');label('AUDIT▶',304,332,state==='caught'?ink:cream,11)
 rect(6,315,38,26,state==='caught'?mint:'#46375d');label('◀OFF',25,332,state==='caught'?ink:cream,11)
 rect(x-33,344,66,10,'#267888');rect(x-33,344,66,6,holding?'#ffdb58':mint)
 for(let d of [-33,26])rect(x+d,344,7,10,'#fff3da')
 if(state==='caught'){
 let dx=Math.sin(aim()),dy=-Math.cos(aim())
 for(let j=12;j<500;j+=9){
 let a=10+316-Math.abs(((x-10+dx*j+632)%632)-316),b=337+dy*j
 if(b<30)break
 rect(a-2,b-2,5,5,ink);rect(a-1,b-1,3,3,mint)
 if(tiles.some(t=>a>t.x-5&&a<t.x+54&&b>t.y-5&&b<t.y+33))break
 }
 }
 rect(ball.x-6,ball.y-7,12,14,ink);rect(ball.x-7,ball.y-6,14,12,ink)
 rect(ball.x-5,ball.y-4,10,8,'#ff9646');rect(ball.x-4,ball.y-5,8,9,'#ffef7a');rect(ball.x-3,ball.y-4,4,4,'white')
 label(state==='caught'?'◀ PRIVATE    FIRE    AUDIT ▶':holding?'CATCH ARMED':'TARGET F   •   KEEP M AND N',168,378,holding?cream:mint,11)
 }
 if(state==='paused'){rect(5,24,326,365,'#150f28e8');label('PAUSED',168,202,mint,28)}
}
$('file').onclick=()=>{
 if(!['paused','ready','done'].includes(state))pause()
 $('report').innerHTML='<h2>'+(ended||'Observation record')+'</h2>'+tapeComparison()+'<p>Original tape · 10 flags in 30 seconds (33%).<br>Edited tape · '+flags()+' flags in '+tiles.length+' seconds ('+ratio()+').</p><p>'+hits()+' seconds cut · '+(10-flags())+' flags removed · '+(5-life)+' balls lost · longest rally '+best+'</p><p>'+(ended==='EMPTY SAMPLE'?'No observation remains. The flag rate is undefined.':ended==='AUDIT FILED'?'You published both counts. Anyone can see which observations were dropped.':ended==='FEED OFF'?'You stopped surveillance.':ended==='CURE CERTIFIED'?'The director certified a cure by deleting every flagged second.':'The percentage can rise when you cut an unflagged second.')+'</p><strong>Whose behaviour changed when you edited the tape?</strong><hr><h3>Behind the mirror</h3><p>In a UCLA study targeting a child’s gender expression, observers behind a one-way mirror pressed keys to classify behaviour. A punch recorded key positions each second. Researchers classified speech as masculine, feminine or neutral.</p><p><a href="../archive/ED070968.pdf#page=12" target="_blank">Rekers, Lovaas, Lauck & Yates, 1972 · PDF 12</a></p><p>M, F and N borrow those historical categories. The clinic’s flagging rule, 30-second sample, tape editing, cure claim and Pride show are inventions. This game does not claim that researchers deleted records. These performers are fictional. No child’s testimony is represented.</p><p>Music adapted from Beethoven’s Ninth, finale, Schott 1826. AI-assisted design and code. <a href="../SOURCES.md" target="_blank">Source log</a></p>'
 modal.showModal()
}
function animate(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(state!=='paused'){music(dt);while(dt>0){let s=Math.min(dt,1/180);update(s);dt-=s}}
 render();requestAnimationFrame(animate)
}
reset();change('ready','5 balls • Red F = flagged by clinic');requestAnimationFrame(animate)
