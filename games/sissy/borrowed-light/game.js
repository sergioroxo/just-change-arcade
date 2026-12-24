'use strict'
const $=s=>document.getElementById(s),cv=document.querySelector('canvas'),g=cv.getContext('2d'),modal=$('modal')
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],names={H:'Lantern Court',W:'West • Moss Cloister',E:'East • The Old Cistern',N:'Hall of Proof',S:'Festival Hollow'}
const gold='#ffda78',pink='#ff8ba6',mint='#8fffd4',night='#0b2025',rainbow=['#fa697c','#ff9b55','#ffdc6b','#72dc96','#62bdf6','#b193ff']
let entered=0,rooms,room,player,started=false,lantern,ending,turns,visits,held=-1,delay=0,time=0,last=0,muted=false,audio,voice,beat=0,next=0
function shrine(src,wheel,kite,mirrors,rocks){
 return {src,wheel,kite,mirrors:mirrors.map(([x,y,a])=>({x,y,a})),rocks,seal:false,mode:'none',trail:[],changes:0}
}
function reset(){
 rooms={W:shrine([1,6,1],[13,6],[10,9],[[4,6,0],[4,3,1],[9,3,0],[9,6,0],[4,9,0]],[[2,4],[12,4],[7,7],[8,7]]),
 E:shrine([13,7,3],[2,3],[12,3],[[10,7,0],[10,4,0],[6,4,1],[6,8,0],[2,8,1],[6,3,1]],[[3,6],[4,6],[8,6],[11,8]])}
 room='H';player={x:7,y:7,dx:7,dy:7,face:0};lantern=false;turns=visits=0;ending='';next=beat=0
 for(let r of Object.values(rooms))trace(r)
 say('The Order’s lantern waits on the central plinth.');hud()
}
const count=fn=>Object.values(rooms).filter(fn).length,seals=()=>count(r=>r.seal),blooms=()=>count(r=>room!=='N'&&r.mode==='kite')
function trace(r){
 let [x,y,d]=r.src,seen=new Set(),mode='none';r.trail=[[x,y]]
 for(let n=0;n<150;n++){
 x+=dirs[d][0];y+=dirs[d][1];r.trail.push([x,y])
 if(x<=0||x>=14||y<=2||y>=10||seen.has(x+','+y+','+d))break
 seen.add(x+','+y+','+d)
 if(at(r.wheel,x,y)){mode='wheel';break}
 if(at(r.kite,x,y)){mode='kite';break}
 let m=r.mirrors.find(m=>m.x===x&&m.y===y)
 if(m)d=d^(m.a?3:1)
 }
 if(r.mode!==mode)r.changes++
 r.mode=mode
}
function at(p,x,y){return p[0]===x&&p[1]===y}
function say(s){$('place').textContent=names[room];$('text').textContent=s}
function hud(){
 $('seals').textContent='◆ Seals '+seals()+'/2';$('blooms').textContent='✿ Kites '+blooms()+'/2'
 $('use').textContent=target()?.label||'Look around';map($('map'))
}
function pauseMusic(){if(voice)voice.stop();held=-1}
function show(html){
 pauseMusic();$('body').innerHTML=html;modal.showModal()
}
$('close').onclick=()=>modal.close()
$('pause').onclick=()=>show('<h2>Journey paused</h2><p>Your mirrors and seals are in place.</p>')
$('exit').onclick=()=>{audio?.close();location.replace('about:blank')}
function enable(){if(!muted&&window.AudioContext){audio??=new AudioContext();audio.resume()}}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'Sound off':'Sound on';if(muted)pauseMusic();else enable()}
// Beethoven IX, final movement, first eight bars of the Joy theme.
const theme=[66,66,67,69,69,67,66,64,62,62,64,66,[66,1.5],[64,.5],[64,2],66,66,67,69,69,67,66,64,62,62,64,66,[64,1.5],[62,.5],[62,2]]
function music(dt){
 if(!audio||muted||!lantern||ending||room==='N')return
 if((next-=dt)>0)return
 let n=theme[beat++%theme.length],[k,len]=Array.isArray(n)?n:[n,1],t=audio.currentTime
 let mode=rooms[room]?.mode,fast=mode==='wheel',soft=mode==='kite'||room==='S'
 next=len*(fast?.32:soft?.65:.5)
 let v=audio.createGain(),o=voice=audio.createOscillator()
 o.type=fast?'triangle':'sine';o.frequency.value=440*2**((k-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.065,t+.025);v.gain.exponentialRampToValueAtTime(.0001,t+next*(fast?.45:.98));o.connect(v).connect(audio.destination);o.start();o.stop(t+next)
}
function objects(){
 if(room==='H')return [[7,4,lantern?'read':'take',lantern?'Read plinth':'Take lantern'],[3,3,'sign','Read sign'],[11,7,'garden','Read stone']]
 if(room==='N'||room==='S')return [[7,3,'finish',room==='N'?'File seals':'Raise flags']]
 let r=rooms[room]
 return [...r.mirrors.map(m=>[m.x,m.y,'turn','Turn mirror',m]),[7,1,'chest',r.seal?'Read seal':'Take seal'],[...r.wheel,'wheel','Inspect wheel'],[...r.kite,'kite','Inspect kite'],[...r.src.slice(0,2),'source','Read lamp']]
}
function target(){
 let a=objects().filter(([x,y])=>Math.abs(player.x-x)+Math.abs(player.y-y)===1)
 let d=dirs[player.face],t=a.find(([x,y])=>x===player.x+d[0]&&y===player.y+d[1])||a[0]
 if(t)return {kind:t[2],label:t[3],obj:t[4],x:t[0],y:t[1]}
}
function interact(){
 if(!started||ending||modal.open)return
 let t=target(),r=rooms[room]
 if(!t){say(r?'Stand one step beside a mirror, wheel or kite. Face it if two are close.':room==='H'?'West and east lead to shrines. Follow the stones north or south to the gates.':'Approach the central stone and interact.');return}
 switch(t.kind){
 case 'take':lantern=true;enable();say('You found the keeper’s lantern! Turn silver mirrors in the west and east shrines.');break
 case 'read':case 'sign':say('West and east • Light the wheel, cross the water, claim a seal. North • Present two seals.');break
 case 'garden':say('A faded carving shows two kites aloft at once. Roots curl around the southern gate.');break
 case 'turn':
 if(!lantern){say('A lantern-shaped hollow. Return to the courtyard plinth.');break}
 t.obj.a^=1;turns++;trace(r);next=0
 say(r.mode==='wheel'?'The fox leaves its kite for the lit wheel. A bridge unfolds to the northern chest.':r.mode==='kite'?'The kite lifts! A vine unfurls at the southern gate. Leave this light here to keep it growing.':r.seal?'The fox goes back to its kite. Your seal still says “corrected”.':'The fox plays with its kite. Follow the beam from the amber lamp to the brass wheel.');break
 case 'chest':r.seal=true;say('Seal engraved “Permanently corrected”. Try turning the light away from the wheel.');break
 case 'wheel':say('The Order approves of wheels. A lit wheel opens the bridge to the chest.');break
 case 'kite':say('The fox stitched this kite. Send light to both shrines’ kites to open the southern path.');break
 case 'source':say('The Order sends instructions through this lamp. Mirrors decide which toy receives attention.');break
 case 'finish':entered=time-2;ending=room==='N'?'Certified':'Festival';pauseMusic();say(room==='N'?'Two permanent seals filed. Both foxes are flying kites.':'The foxes launch their own festival. Nobody takes attendance.');$('use').textContent='Replay';$('use').onclick=start;$('file').textContent='Run dossier';return
 }
 hud()
}
function portals(){
 if(room==='H')return [[0,5,'W'],[14,5,'E'],[7,0,'N'],[7,10,'S']]
 return [({W:[14,5,'H'],E:[0,5,'H'],N:[7,10,'H'],S:[7,0,'H']})[room]]
}
function gate(dest){return dest==='N'?seals()===2:dest==='S'?blooms()===2:true}
function enter(dest){
 let old=room;room=dest;visits++;entered=time
 let [x,y]=portals().find(p=>p[2]===old)
 player.x=player.dx=clamp(x,1,13);player.y=player.dy=clamp(y,1,9)
 if(dest==='N'){
 next=0;pauseMusic()
 say('Court rules require the lamps off. Both foxes return to their kites. Your seals remain valid. Approach the desk.')
 }else if(dest==='S')say('Both kites lift the gate. Walk to the flagstone to open the festival.')
 else if(dest==='H')say(seals()===2?'Two seals fit the north gate. Two lit kites open the south.':blooms()===2?'The southern roots have flowered. The festival path is open.':'The court keeps every seal, even when the light moves.')
 else say('Turn mirrors beside the beam. Light the wheel for the bridge or the kite for the garden.')
 hud()
}
function clamp(n,a,b){return Math.max(a,Math.min(n,b))}
function walk(d){
 if(!started||modal.open||ending)return
 player.face=d
 let x=player.x+dirs[d][0],y=player.y+dirs[d][1],r=rooms[room],door=portals().find(p=>at(p,x,y))
 if(door){
 let dest=door[2]
 if(!gate(dest)){say(dest==='N'?'The court demands two seals from the shrine chests.':'Two roots hold this gate. Shine light on a kite in each shrine.');return}
 if(room==='H'&&!lantern){say('Collect the lantern at the courtyard plinth first.');return}
 enter(dest);return
 }
 if(room==='H'&&[2,12].includes(x)&&[2,8].includes(y))return
 if(x<1||x>13||y<1||y>9||objects().some(p=>at(p,x,y))||r?.rocks.some(p=>at(p,x,y))){hud();return}
 if(r&&y===2&&(x!==7||r.mode!=='wheel')){say('Deep water. The wheel powers a bridge straight below the chest.');return}
 player.x=x;player.y=y;hud()
}
function start(){held=-1;reset();started=true;document.body.classList.add('active');$('intro').hidden=true;$('game').hidden=false;$('use').onclick=interact;$('file').textContent='Dossier';window.scrollTo(0,0)}
$('start').onclick=start
const keymap={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}
function press(d){held=d;delay=.23;walk(d)}
onkeydown=e=>{
 if(modal.open||e.repeat)return
 if(e.code in keymap){e.preventDefault();press(keymap[e.code])}
 if(['Space','KeyE'].includes(e.code)){e.preventDefault();if(!started||ending)start();else interact()}
 if(e.code==='KeyM')$('help').click()
 if(e.code==='Escape'||e.code==='KeyP')$('pause').click()
}
onkeyup=e=>{if(keymap[e.code]===held)held=-1}
for(let b of document.querySelectorAll('[data-d]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(+b.dataset.d)}
 b.onlostpointercapture=()=>held=-1
}
onblur=()=>{held=-1;if(started&&!modal.open&&!ending)$('pause').click()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x,y,a,b,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function label(s,x,y,c=gold){g.fillStyle=c;g.font='bold 9px monospace';g.textAlign='center';g.fillText(s,x,y)}
function diamond(x,y,r,c){for(let j=-r;j<=r;j++)rect(x-r+Math.abs(j),y+j,2*(r-Math.abs(j))+1,1,c)}
function twinkle(x,y,c){rect(x-2,y,5,1,c);rect(x,y-2,1,5,c)}
function halo(x,y,r,c){
 let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#ffb32a00');rect(x-r,y-r,r*2,r*2,a)
}
function sprite(rows,pal,x,y,s=2){
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(pal[v])rect(x+i*s,y+j*s,s,s,pal[v])}))
}
function tree(x,y,k){
 rect(x-9,y+5,18,8,'#0c2828');rect(x-4,y,8,11,'#664738')
 for(let j=0;j<3;j++){
 let a=x+[0,-5,5][j],b=y+[-7,0,1][j]
 diamond(a,b,10,'#092024');diamond(a,b-2,9,['#174a40','#1a5449','#215b49'][k%3]);diamond(a-1,b-5,6,['#377854','#387e66','#49825d'][k%3]);rect(a-3,b-9,3,2,'#83ad64')
 }
}
function tile(i,j){
 let x=i*24,y=j*24,k=(i*89+j*23+i*j*17)%47,r=rooms[room]
 if(r&&j===2&&i>0&&i<14){
 rect(x,y,24,24,'#165362');rect(x,y,24,4,'#0b394a')
 for(let n=0;n<3;n++)rect(x+3+(k+n*7+Math.floor(time*3))%13,y+6+n*6,5,1,'#4e9b9e')
 if(i===7&&r.mode==='wheel'){for(let a=0;a<4;a++){rect(x,y+a*6,24,5,'#c18245');rect(x+1,y+a*6,21,1,gold)}}
 return
 }
 let path=!r&&(i===7||j===5)
 rect(x,y,24,24,path?'#68745e':r?'#2a4948':'#295943')
 if(path||r){
 rect(x+1,y+1,22,22,path?'#98946a':['#355552','#365957','#31504f'][k%3]);rect(x+2,y+2,19,1,path?'#c2af7a':'#466762')
 rect(x+4+k%8,y+5+k%12,4,2,path?'#7e825d':'#2a4948')
 }else{
 for(let z=0;z<3;z++){let h=x+(k*7+z*13)%21,l=y+(k+z*7)%21;rect(h,l,2,3,'#48815b');rect(h+2,l+1,2,2,'#346e4d')}
 if(k%4===0)twinkle(x+12,y+12,k%3?pink:gold)
 }
 if(!i||!j||i===14||j===10){
 if(portals().some(p=>at(p,i,j)))return
 if(!r)tree(x+12,y+12,k)
 else{rect(x,y,24,24,'#122d31');rect(x+1,y+1,22,15,'#48605b');rect(x+2,y+2,20,3,'#72846e');rect(x+1,y+17,22,4,'#293f42');if(k%2===0)rect(x+3,y+1,4,10,'#4d885a')}
 }
}
function arch(x,y,open,title){
 rect(x-12,y-11,24,24,night);rect(x-11,y-11,22,3,open?gold:'#8b8772')
 for(let a of [-11,8])rect(x+a,y-8,3,19,'#9b926c')
 if(!open){for(let j=-6;j<=6;j+=4)rect(x+j,y-7,2,19,'#93754e');diamond(x,y,4,gold)}
 else{halo(x,y,16,'#ffdb7766');twinkle(x,y+3*Math.sin(time*3),gold)}
 if(title){let X=clamp(x,39,321),Y=y===12?34:y===252?232:y-17;rect(X-32,Y-9,64,12,night);label(title,X,Y,open?gold:'#bac5ac')}
}
function kite(x,y){
 let a=x+Math.sin(time*2)*2
 line(a,y+4,x+4,y+12,cream);diamond(a,y,7,night)
 for(let j=-5;j<=5;j++)rect(a-5+Math.abs(j),y+j,11-2*Math.abs(j),1,rainbow[Math.floor((j+5)/2)])
}
const cream='#fff2ca'
function fox(x,y,flip=false){
 g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1)
 rect(-11,7,20,4,'#122826')
 sprite(['....o...o.','....oo.oo.','w...ooooo.','wo..okook.','.ooooowwwk','..oooowww.','..ko..ko..'],{w:cream,o:'#ed8137',k:night},-12,-6+Math.round(Math.sin(time*4)),2)
 g.restore()
}
function stand(x,y){rect(x-10,y+5,20,7,night);rect(x-9,y+1,18,8,'#687b70');rect(x-10,y-4,20,9,'#a5ac8b');rect(x-8,y-3,16,6,'#526760')}
function wheel(x,y,lit){
 g.save();g.translate(x,y);if(lit)g.rotate(time*3)
 for(let j=0;j<8;j++){g.rotate(Math.PI/4);rect(-1,-9,3,9,'#bc7632');rect(-3,-8,6,3,gold)}
 diamond(0,0,3,cream);g.restore()
}
function renderRoom(r){
 for(let [i,j] of r.rocks){let x=i*24,y=j*24;rect(x+1,y+5,22,19,night);rect(x+2,y+2,20,16,'#627776');rect(x+4,y+2,16,4,'#8ca18d');rect(x+14,y+3,4,9,'#779a56')}
 let [sx,sy]=r.src;halo(sx*24+12,sy*24+12,34,'#ffd46eb0')
 for(let n=1;n<r.trail.length;n++){
 let [x,y]=r.trail[n-1],[a,b]=r.trail[n]
 for(let [w,c] of [[7,'#ffbc4c44'],[3,'#f8af42'],[1,cream]])line(x*24+12,y*24+12,a*24+12,b*24+12,c,w)
 let t=(time*3)%1;rect((x+(a-x)*t)*24+11,(y+(b-y)*t)*24+11,3,3,cream)
 }
 for(let [i,j,k,,m] of objects()){
 let x=i*24+12,y=j*24+12
 if(k==='turn'){
 rect(x-10,y-10,21,21,night);rect(x-8,y-8,17,17,'#38666e');let d=m.a?-7:7
 line(x-7,y+d,x+7,y-d,mint,4);line(x-7,y+d,x+7,y-d,cream,1)
 }else if(k==='chest'){
 rect(x-10,y-7,20,16,night);rect(x-9,y-6,18,13,'#ac5934');rect(x-9,y-2,18,2,gold);rect(x-2,y-2,4,5,gold)
 if(r.seal)rect(x-9,y-7,18,8,night);else twinkle(x+6,y-9,gold)
 }else{
 if(k===r.mode)halo(x,y,29,'#ffe77799')
 stand(x,y)
 if(k==='source'){diamond(x,y-5,8,'#94522d');diamond(x,y-5,6,gold);diamond(x,y-5,3,cream)}
 if(k==='wheel')wheel(x,y-4,r.mode==='wheel')
 if(k==='kite')kite(x,y-5-(r.mode==='kite'?8:0))
 }
 }
 let [i,j]=r.mode==='wheel'?r.wheel:r.kite
 fox(i*24+12+(room==='W'?-20:20),j*24+11,room==='E')
}
function garden(){
 if(room==='H'){
 stand(180,108)
 if(!lantern){halo(180,97,32,'#ffd264b0');diamond(180,95+Math.sin(time*3)*2,9,'#8d4a27');diamond(180,95+Math.sin(time*3)*2,6,gold);twinkle(180,94,cream)}
 for(let [x,y,v] of [[84,84,'?'],[276,180,'✿']]){rect(x-2,y,4,10,'#734d34');rect(x-9,y-9,18,14,'#975f37');label(v,x,y+1)}
 for(let x of [49,310])for(let y of [55,200])tree(x+10,y+5,2)
 for(let j=0;j<2;j++){diamond(163+j*34,38,5,j<seals()?gold:night);diamond(163+j*34,224,5,j<blooms()?pink:night)}
 }else{
 let festival=room==='S'
 for(let a of [0,1]){
 let x=a?265:95
 let hadWheel=rooms[a?'E':'W'].mode==='wheel'
 let progress=room==='N'&&hadWheel?clamp((time-entered-.45)/1.3,0,1):1
 let py=101+progress*52
 if(room==='N'){
 if(!progress)halo(x,101,28,'#ffde82d0')
 wheel(x+(a?22:-22),100,!progress)
 }
 fox(x,py,!!a)
 let ky=153-progress*(55+Math.sin(time*2+a)*8)
 line(x,155,x+12,ky,cream);kite(x+12,ky)
 if(room==='N'){stand(x,67);diamond(x,60,8,gold);label('SEALED',x,48)}
 }
 stand(180,84);diamond(180,78,8,room==='N'?gold:pink)
 if(festival)for(let i=0;i<24;i++){let x=i*14+12,y=38+Math.sin(i*.42+time)*7;diamond(x,y,5,rainbow[i%6]);twinkle(x,60+((i*71+time*24)%170),rainbow[i%6])}
 if(ending){rect(74,184,212,31,night);label(ending==='Certified'?'ORDER: PERMANENT CHANGE':'THE FESTIVAL IS OPEN',180,196);label('FOXES FLYING KITES: 2',180,208,mint)}
 }
}
function draw(){
 let r=rooms[room]
 for(let j=0;j<11;j++)for(let i=0;i<15;i++)tile(i,j)
 if(r)renderRoom(r);else garden()
 for(let [x,y,to] of portals())arch(x*24+12,y*24+12,gate(to),({N:'COURT',S:'GARDEN',E:'EAST',W:'WEST',H:'RETURN'})[to])
 let a=target()
 if(a&&started&&!ending){let x=a.x*24+12,y=a.y*24-2+Math.sin(time*4)*2;diamond(x,y,4,night);diamond(x,y,3,cream)}
 let x=player.dx*24+12,y=player.dy*24+12
 rect(x-9,y+7,18,5,night)
 g.save();g.translate(Math.round(x),Math.round(y));if(player.face===3)g.scale(-1,1)
 sprite(['...ggg...','..grrrg..','.rrrrrrr.','.rfffffr.','.rfkfkfr.','.rrfffrr.','..ggrgg..','.rbrbrbr.','frrrgrrrf','.rrrrrrr.','..kk.kk..'],{g:gold,r:'#bd4153',f:cream,k:night,b:'#7f2840'},-9,-12)
 if(lantern){halo(10,3,14,'#ffd65e88');rect(8,1,5,6,gold);rect(9,2,3,4,cream)}
 g.restore()
 for(let i=0;i<17;i++)rect(16+(i*53+Math.sin(time+i)*4)%324,22+((i*43+time*8)%215),1,2,'#ffed93aa')
}
function map(c){
 let a=c.getContext('2d');a.fillStyle=night;a.fillRect(0,0,180,92)
 a.fillStyle='#74877a';a.fillRect(30,45,120,2);a.fillRect(89,12,2,68)
 for(let [k,x,y,s] of [['N',90,14,'Court'],['S',90,78,'Garden'],['W',31,46,'West'],['E',149,46,'East'],['H',90,46,'Hall']]){
 a.fillStyle=room===k?gold:gate(k)?'#3a6457':'#4a4340';a.fillRect(x-25,y-10,50,20)
 a.fillStyle=room===k?night:cream;a.font='bold 10px monospace';a.textAlign='center';a.fillText(s,x,y+3)
 }
}
$('help').onclick=()=>{
 show('<h2>Keeper’s map</h2><canvas width="180" height="92" id="large"></canvas><p>Walk into a gateway at the edge of a room. Take the lantern one step from the plinth. Press Space, E or the action button beside a mirror. Face the one you want if two are close.</p><details><summary>Hint for the bridges</summary><p>Trace the light from the amber diamond. In the west go up, right, down, right. In the east go up, left, down, left, up. Cross at the centre and open the chest from the bridge.</p></details><details><summary>Hint for the roots</summary><p>In the west, go down then right. In the east, go up, left, up, right. The garden needs both kites lit together. The seals do not expire.</p></details>')
 map($('large'))
}
$('file').onclick=()=>{
 show('<small>Just Change • Borrowed Light</small><h2>'+(ending||'Keeper’s field record')+'</h2><p>'+turns+' mirror turns · '+visits+' passages · '+seals()+' permanent seals · '+blooms()+' lit kites</p><p>'+['W','E'].map(k=>{let r=rooms[k];return (k==='W'?'West':'East')+' — '+(r.seal?'certified':'unsealed')+', playing with a '+(room!=='N'&&r.mode==='wheel'?'wheel':'kite')}).join('<br>')+'</p><p><strong>Whose choice did the seal record?</strong> The Order rewards a visible action. The mirrors control where approval falls. Neither reveals orientation, identity or well-being.</p><details open><summary>Behind the lantern</summary><p>The 1972 UCLA report describes a mother coached through earphones to praise play the researchers classified as masculine and withdraw attention from play they classified as feminine. The researchers sought to shape a child’s gender expression.</p><p><a href="../archive/ED070968.pdf#page=23" target="_blank">Rekers, Lovaas, Lauck & Yates · PDF 21–24</a> · <a href="../archive/s40617-022-00683-y.pdf" target="_blank">Johnson’s ethical critique</a></p><p>The Order, toys, seals and foxes are fictional. No toy identifies a child’s gender or sexuality. The story is an interpretation, not a reconstruction of any participant’s experience.</p></details><p>AI-assisted design and code. Music adapted from Beethoven’s Ninth, finale, Schott 1826. <a href="../SOURCES.md" target="_blank">Sources</a></p>')
}
function frame(t){
 let dt=Math.min(.06,(t-last)/1000);last=t
 if(!modal.open){
 time+=dt
 if(held>=0&&(delay-=dt)<=0){delay=.145;walk(held)}
 for(let k of ['x','y'])player['d'+k]+=clamp(player[k]-player['d'+k],-dt*10,dt*10)
 if(started)music(dt)
 draw()
 }
 requestAnimationFrame(frame)
}
reset();requestAnimationFrame(frame)
