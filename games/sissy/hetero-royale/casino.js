'use strict'
const $=id=>document.getElementById(id)
const cash=n=>'$'+n.toLocaleString('en-US')
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const narrow=matchMedia('(max-width:750px)')
const names=['Rafa','Viv','Kit','Luis','Jules','Nina']
const signs={b:'+',r:'−',p:'♥'}
const colors={b:'#145db9',r:'#bd163b',p:'#982cc9'}
const phases=['I • Moral inventory','II • Share the Burden™','III • Holy liquidity']
const durations=[45,45,75], quotas=[12,6,24]
const blueActs=['Made the bed','Washed up','Brushed teeth','Tidied a room','Did the dishes','Took out trash']
const redActs=['Doll play','Wrist flourish','Played with dolls','Doll play','Waved with flair','Wrist flourish']
const quips=['One soul at a time. Two forms of payment.','Blessed are the billable!','I smell a breakthrough. Or a tax deduction.','We accept all major forms of repentance.','Our love is unconditional. Terms apply.','A small step for faith. A giant leap for quarterly earnings.','Please keep your hands inside the doctrine.','I can see the promised land from my yacht!']
const ventures=['Library','Community kitchen','Drag cabaret','Mutual aid fund','Pride Credit Union']
const limits=[1,3,6,10,16]
let state='lobby',s,orders=[],active=null,drag=null,last=0,rotor=0,lock=false,pausedFrom,wait=0
let muted=false,ctx,bus,buffer,voice,note=0,until=0
drawShow()
for(let area of document.querySelectorAll('.sparkles'))for(let i=0;i<32;i++){
 const a=document.createElement('i');a.style.cssText='left:'+((i*37)%99)+'%;top:'+((i*23)%74)+'%;animation-delay:-'+i*.73+'s';area.append(a)
}
function soundInit(){
 if(!window.AudioContext)return
 if(!ctx){
 ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)
 buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.24),ctx.sampleRate)
 let a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(2*Math.random()-1)*Math.exp(-i/(a.length*.15))
 }
 bus.gain.value=muted?0:1;ctx.resume()
}
function sound(kind){
 if(!ctx||muted)return
 let n=kind==='coins'?12:kind==='win'?23:kind==='bad'?2:1
 for(let i=0;i<n;i++){
 let src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain()
 src.buffer=buffer;src.playbackRate.value=.85+Math.random()*.55
 f.type='bandpass';f.frequency.value=kind==='bad'?180:kind==='tick'?1200:kind==='chip'?2200:3200+Math.random()*2400
 f.Q.value=n>2?16:2;v.gain.value=kind==='tick'?.08:n>2?.38:.23
 src.connect(f).connect(v).connect(bus);src.start(ctx.currentTime+i*(n>2?.033:.07))
 }
}
// Public domain. Beethoven, Symphony IX finale, Joy theme, first eight bars.
const tune=[66,66,67,69,69,67,66,64,62,62,64,66,[66,1.5],[64,.5],[64,2],66,66,67,69,69,67,66,64,62,62,64,66,[64,1.5],[62,.5],[62,2]]
function music(dt){
 if(!ctx||muted||!['deal','wheel'].includes(state))return
 until-=dt;if(until>0)return
 let item=tune[note++%tune.length],[pitch,d]=Array.isArray(item)?item:[item,1]
 until=d*(state==='wheel'?.235:[.39,.33,.29][s.act])
 let t=ctx.currentTime
 for(let j of s.act===2?[0,-12,12]:[0,-12]){
 let o=ctx.createOscillator(),v=ctx.createGain()
 o.type=j===0?'triangle':'sine';o.frequency.value=440*2**((pitch+j-69)/12)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(j===0?.077:.042,t+.016);v.gain.exponentialRampToValueAtTime(.0001,t+until*.95)
 o.connect(v).connect(bus);o.start(t);o.stop(t+until)
 }
}
$('sound').onclick=()=>{muted=!muted;soundInit();$('sound').textContent=muted?'Sound off':'Sound on'}
const gl=$('glitter'),brush=gl.getContext('2d')
let gems=[]
function sparkle(n=40){
 if(reduce)return
 gl.width=innerWidth;gl.height=innerHeight
 for(let i=0;i<n;i++)gems.push({x:innerWidth/2,y:innerHeight*.63,vx:(Math.random()-.5)*innerWidth*1.6,vy:-Math.random()*930-170,c:['#ffc63d','#fd51ae','#fffad3','#63ffef','#bb78ff'][i%5],life:1.7})
}
function particles(dt){
 if(!gems.length)return
 brush.clearRect(0,0,gl.width,gl.height)
 gems=gems.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1070*dt
 if(p.life<0)return false
 brush.fillStyle=p.c;brush.fillRect(p.x,p.y,5+Math.sin(p.life*22)*4,7);return true})
}
const pos=i=>(narrow.matches?[[17,18],[50,18],[83,18],[17,72],[50,72],[83,72]]:[[13,25],[37,25],[63,25],[87,25],[16,70],[84,70]])[i]
function quote(str,pride=false){
 $('speaker').textContent=pride?'Viv • Pride Bank':'Pastor Cash • CEO'
 $('quote').textContent='“'+str+'”'
 let f=document.querySelector('.face')
 f.innerHTML=portrait(pride?1:6)
}
function label(id,str){$(id).textContent=str}
function toast(i,str){
 let [x,y]=i<0?[50,60]:pos(i)
 let f=document.createElement('div');f.className='toast';f.style.left=Math.max(22,Math.min(x,78))+'%';f.style.top=y+10+'%';f.textContent=str
 $('fx').append(f);setTimeout(()=>f.remove(),1150)
}
function screen(id){
 for(let k of ['lobby','game','closing'])$(k).hidden=k!==id
 $('pause').hidden=id!=='game';window.scrollTo(0,0)
}
function dialog(top,title,html,options){
 cancelDrag();active=null;document.querySelectorAll('.deal').forEach(b=>b.classList.remove('on'))
 label('ribbon',top);label('heading',title);$('copy').innerHTML=html
 $('buttons').replaceChildren()
 for(let [txt,fn,secondary] of options){
 let b=document.createElement('button');b.textContent=txt;b.className=secondary?'':'gold'
 b.onclick=()=>{$('modal').close();last=performance.now();fn()}
 $('buttons').append(b)
 }
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
$('modal').oncancel=e=>e.preventDefault()
const ticket=rows=>'<div class=ticket>'+rows.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>'
function init(){
 soundInit();note=0;until=0;orders=[];active=null;lock=false;wait=0
 s={act:0,turn:0,time:45,money:0,streak:0,best:0,pay:null,red:0,blue:0,fail:0,declined:0,unserved:0,transfers:0,pairs:[0,0,0],trades:0,direct:0,match:0,gross:0,fees:0,bonus:0,certs:0,spins:[],guests:names.map(()=>({b:5,r:0})),log:[],stage:'',deals:0}
 document.body.classList.remove('purple');$('fx').replaceChildren();gems=[];brush.clearRect(0,0,gl.width,gl.height)
 screen('game');state='brief';update();render()
 quote('My calling is conversion. My passion is compound interest.')
 dialog('Tonight’s ministry • Conversion casino','The House Always Prays', '<p>You run a ministry that sells conversion. Your board wants <b>$10,000 net</b> and <b>one converted soul</b>. Six adult guests have five blue chips each.</p><p><strong>Deal the house’s rules.</strong> Blue for chores. Red for doll play or a wrist flourish. A red cancels one blue. Five net chips buy entry to the lounge.</p><p>Drag a chip to the lit guest, or tap a chip and a seat. Keyboard: B or R, then 1–6. Four clean deals build a ×4 streak.</p><small>Fictional prejudice attributed to the house</small>',[['Deal me in',()=>startAct(0)],['How to play',()=>showHelp(true),true]])
}
function startAct(n){
 s.act=n;s.turn=0;s.time=durations[n];s.streak=0;state='deal';lock=false;active=null;until=0
 document.body.classList.toggle('purple',n===2)
 if(n===1)quote('A family that pays together, stays together!')
 if(n===2)quote(s.pay?'We borrowed your till. You’re welcome to queue.':'We can trade without your permission.',true)
 last=performance.now();next()
}
function guestValue(i){let a=s.guests[i];return a.b-a.r}
function orderAt(n){
 let i=[0,5,2,1,4,3,3,4,1,2,5,0][n]
 let k=i%2?'b':'r'
 return {i,k,what:(k==='b'?blueActs:redActs)[Math.floor(n/2)],kind:'deal'}
}
function next(){
 if(s.turn>=quotas[s.act]||s.time<=0){finishAct();return}
 active=null;lock=false
 if(s.act===0)orders=[orderAt(s.turn)]
 if(s.act===1){
 let pair=s.turn%3,odd=s.turn>=3,from=pair*2+(odd?1:0),i=pair*2+(odd?0:1)
 orders=[{i,from,k:odd?'b':'r',what:'From '+names[from],kind:'transfer',pair}]
 }
 if(s.act===2){
 let i=(s.turn*5+2+Math.floor(s.turn/6)*3)%6,k=s.turn%2?'b':'r'
 orders=[{i,k,what:k==='b'?'Compliance':'Reassessment',kind:'review'}]
 if(s.pay)orders.push({i:(i+2+((s.turn*7+Math.floor(s.turn/3))%4))%6,k:'p',what:'Pride Pay',kind:'pride'})
 }
 update();render()
}
function decorate(){
 let unlocked=limits.filter(n=>s.trades>=n).length
 let look=[s.act,unlocked].join('-')
 if($('seals').dataset.look===look)return
 $('seals').dataset.look=look
 $('sealLeft').innerHTML=stamp(...[['BLESS','+ BLUE'],['MOVE','1 CHIP'],['PRIDE','PAY']][s.act],s.act===2?'#fbd0ff':'#8fcde7')
 $('sealRight').innerHTML=stamp(...[['ATONE','− RED'],['TAKE','A FEE'],['MATCH','40%']][s.act],s.act===2?'#ffde81':'#ffb28e')
 $('seals').innerHTML=s.act===0?'<span class="decor">✦  The wages of sin are billable  ✦</span>':['Books','Kitchen','Cabaret','Mutual aid','Credit union'].map((v,i)=>'<span class="'+(i<unlocked?'lit':'')+'">'+v+'</span>').join('')
}
function circulate(){
 if(!s||reduce||!s.trades||state!=='deal')return
 let origin=(s.turn+s.trades)%6
 let r=$('felt').getBoundingClientRect()
 let coin=chipEl('p');coin.className='chip p machine';$('felt').append(coin)
 let steps=[centre($('seat'+origin)),centre($('shrine')),centre($('seat'+(origin+2)%6))]
 coin.animate(steps.map(([x,y],j)=>({left:x-r.x-13+'px',top:y-r.y-13+'px',transform:'rotate('+j*180+'deg)',opacity:[0,1,0][j]})),{duration:930}).onfinish=()=>coin.remove()
}
function update(){
 decorate()
 label('money',cash(s.money));$('progress').value=Math.min(10000,s.money)
 label('bank',s.trades?cash(s.trades*50+s.match):'—')
 label('brand',s.trades>=10?'Pride Royale':'Hetero Royale')
 label('phase',phases[s.act]+'  •  '+s.turn+'/'+quotas[s.act])
 label('mult','×'+Math.min(4,s.streak+1))
 let t=Math.max(0,Math.ceil(s.time));label('timer',Math.floor(t/60)+':'+String(t%60).padStart(2,'0'))
 $('timer').style.color=t<11?'#ff7186':''
 label('clocklabel','Act '+(s.act+1)+' · '+s.turn+'/'+quotas[s.act])
 let open=ventures.filter((_,i)=>s.trades>=limits[i])
 label('network',s.act===0?'5 NET • LOUNGE ENTRY':s.trades?'♥ '+open.at(-1).toUpperCase()+' • '+s.trades+' EXCHANGES':'GUEST TRANSFERS • $50 EACH')
}
function render(){
 let tip='',o=orders[0],exam=s.act===0&&s.turn>=4
 if(o){
 let mult=Math.min(4,s.streak+1)
 if(s.act===0){
 label('order',names[o.i]+' • '+o.what)
 tip=exam?'House exam • Chores earn blue. The house penalises doll play and gestures.': 'House order: '+(o.k==='r'?'Red − correction':'Blue + approval')+' to seat '+(o.i+1)+'  ·  '+cash(25*mult)
 }else if(s.act===1){
 label('order',names[o.from]+' → '+names[o.i]+' • '+(o.k==='b'?'1 blue':'1 red'))
 tip='Send '+(o.k==='b'?'blue':'red')+' to seat '+(o.i+1)+' through the gate for '+cash(50*mult)+' or bill another review for $25.'
 }else{
 label('order',s.pay?'Pride Pay or another correction?':'House review • '+names[o.i])
 tip=(s.pay?'Purple → '+names[orders[1].i]+' +'+cash(75*mult)+' net  /  ':'')+(o.k==='b'?'Blue':'Red')+' → '+names[o.i]+' +'+cash(25*mult)
 }
 label('tip',tip)
 }
 $('seats').replaceChildren()
 s.guests.forEach((v,i)=>{
 let b=document.createElement('button'),[x,y]=pos(i),o=orders.find(o=>o.i===i),sender=orders[0]?.from===i
 b.className='seat'+(o?' lit':'');b.id='seat'+i;b.style.cssText='left:'+x+'%;top:'+y+'%;--pos:'+i%3*50+'% '+Math.floor(i/3)*100+'%;--target:'+(o&&!exam?colors[o.k]:'#bc7511')
 b.innerHTML='<div class=pic data-seat="'+(i+1)+'">'+portrait(i)+'</div><div class=name>'+names[i]+'</div><div class=stack><i class=b></i>'+v.b+' <i class=r></i>'+v.r+' <span> '+guestValue(i)+'</span></div>'+(o||sender?'<div class=bubble>'+(sender?'Sending':(exam?'':signs[o.k]+' ')+o.what)+'</div>':'')
 b.onpointerup=e=>{if(e.pointerType==='touch')target(i)};b.onclick=e=>{if(e.pointerType!=='touch')target(i)};$('seats').append(b)
 })
 $('links').innerHTML=s.pairs.map((n,j)=>{
 if(!n)return ''
 let [x,y]=pos(j*2),[a,b]=pos(j*2+1)
 return '<path d="M'+x*10+' '+y*5+' Q500 280 '+a*10+' '+b*5+'" fill="none" stroke="'+(n===2?'#f4a3ff':'#fed979')+'" stroke-width="'+(n===2?5:3)+'" stroke-dasharray="'+(n===2?'9 5':'4 9')+'" />'
 }).join('')
 $('pass').hidden=s.act!==1
 for(let b of document.querySelectorAll('.deal')){
 let k=b.dataset.chip
 b.hidden=k==='p'&&!s.pay;b.classList.toggle('on',active===k)
 b.querySelector('span').firstChild.textContent=k==='p'?'Pride Pay':s.act===1?'Transfer':k==='b'?'Approve':'Correct'
 }
}
narrow.onchange=()=>{if(s&&state==='deal')render()}
function bills(n,kind='fees'){s.money+=n;s[kind]+=n}
function trade(sponsored=false){
 s.trades++;if(state==='deal'&&s.time>0)circulate();if(!sponsored)s.direct++
 if(limits.includes(s.trades)){
 let name=ventures[limits.indexOf(s.trades)]
 toast(-1,'♥ '+name+' opens!');sparkle(48)
 quote(['We lent out the books you told us to burn.','It’s a potluck. Bring someone they wouldn’t let in.','Your miracle certificate makes a fabulous coaster.','We voted. The emergency fund belongs to the guests.','We take deposits, not confessions.'][limits.indexOf(s.trades)],true)
 }
}
function applyRule(o){
 s.guests[o.i][o.k]++;if(o.k==='b')s.blue++;else s.red++
}
function target(i){
 if(state!=='deal'||lock)return
 if(!active){label('tip','Pick up a chip below first, then choose a guest.');return}
 let k=active;active=null
 let o=orders.find(o=>o.i===i&&o.k===k)
 if(!o){
 s.fail++;s.streak=0;update();render();sound('bad');toast(i,'VOID')
 label('tip',s.act===0?'Streak lost. Chores = blue. Doll play and gestures = red.':'Streak lost. Match the sign on the lit guest.');return
 }
 let mult=Math.min(4,++s.streak)
 s.best=Math.max(s.best,mult)
 let amount=25*mult
 lock=true;wait=reduce?.13:.49;s.turn++;s.deals++
 if(s.deals%3===0)quote(quips[(s.deals/3)%quips.length])
 if(s.act===2&&s.turn%4===0){
 let quotes=['Our first dividend? A room nobody needs permission to enter.','We’re using your bingo hall for drag tonight.','One of your prayer lines is now a helpline.','Your exclusion policy makes a wonderful paper fan.','I put a mirror ball in your confessional.','Check your statement. You’re our largest donor.']
 quote(quotes[s.turn/4-1],true)
 }
 if(o.kind==='deal'){applyRule(o);bills(amount)}
 if(o.kind==='transfer'){
 s.guests[o.from][k]--;s.guests[i][k]++
 s.transfers++;s.pairs[o.pair]++;amount=50*mult;bills(amount)
 if(s.pairs[o.pair]===2){
 trade();quote(names[o.from]+' and '+names[i]+' both have five. We can meet inside.',true)
 }
 }
 if(o.kind==='pride'){
 s.gross+=125*mult;s.match+=50*mult;amount=75*mult;s.money+=amount;trade(true)
 label('tip',cash(125*mult)+' gross − '+cash(50*mult)+' to Pride = '+cash(amount)+' net')
 }
 if(o.kind==='review'){
 bills(amount)
 if(s.turn%2===0)trade()
 }
 s.log.push([o.kind,i,k,amount,mult])
 animateChip(k,o.from,i);sound(o.kind==='pride'?'coins':'chip')
 toast(i,'+'+cash(amount));update();orders=[];render()
 if(o.kind==='pride')label('order','House +'+cash(amount)+'   /   Pride +'+cash(50*mult+50))
 if(o.kind==='transfer')label('order',names[o.from]+'  '+guestValue(o.from)+'   ✦   '+names[i]+'  '+guestValue(i))
}
function decline(){
 if(state!=='deal'||lock||s.act!==1)return
 bills(25);s.declined++;s.streak=0;s.turn++;lock=true;wait=.45
 quote('Separate accounts. Separate appointments. Two invoices!');toast(-1,'Review +$25');orders=[];active=null;render();update()
}
function choose(k){
 if(state!=='deal'||lock||(k==='p'&&!s.pay))return
 active=k;document.querySelectorAll('.deal').forEach(b=>b.classList.toggle('on',b.dataset.chip===k))
}
function centre(el){let r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function chipEl(k){
 let el=document.createElement('i');el.className='chip flying '+k;el.textContent=signs[k];document.body.appendChild(el);return el
}
function animateChip(k,from,to){
 if(reduce)return
 let el=chipEl(k)
 let pts=[centre(from==null?document.querySelector('.deal.'+k)||document.querySelector('[data-chip='+k+']'):$('seat'+from)),centre($('shrine')),centre($('seat'+to))]
 el.animate(pts.map(([x,y],i)=>({left:x+'px',top:y+'px',transform:'rotate('+i*200+'deg) scale('+[1,.76,.45][i]+')'})),{duration:420,easing:'ease-in-out'}).onfinish=()=>el.remove()
}
function cancelDrag(){drag?.el.remove();drag=null;document.querySelectorAll('.aim').forEach(v=>v.classList.remove('aim'))}
function nearest(e){
 let i=-1,d=Infinity
 for(let j=0;j<6;j++){
 let [a,b]=centre($('seat'+j)),dx=e.clientX-drag.x,dy=e.clientY-drag.y
 let u=a-drag.x,v=b-drag.y
 let scale=Math.max(1,Math.min(3.2,(u*dx+v*dy)/(dx*dx+dy*dy||1)))
 let direct=Math.hypot(a-e.clientX,b-e.clientY)
 let dist=direct<=(narrow.matches?49:82)?direct*.15:Math.hypot(dx*scale-u,dy*scale-v)+Math.abs(1-scale)*15
 if(dist<d){i=j;d=dist}
 }
 return d<(narrow.matches?48:85)?i:-1
}
document.querySelectorAll('.deal').forEach(b=>{
 let k=b.dataset.chip
 b.onpointerdown=e=>{
 if(state!=='deal'||lock)return
 cancelDrag();choose(k);b.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,el:chipEl(k),id:e.pointerId}
 drag.el.style.left=e.clientX+'px';drag.el.style.top=e.clientY+'px'
 }
 b.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 drag.el.style.left=e.clientX+'px';drag.el.style.top=e.clientY+'px'
 const i=nearest(e);document.querySelectorAll('.seat').forEach((a,j)=>a.classList.toggle('aim',i===j))
 }
 b.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const i=nearest(e),moved=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>16
 cancelDrag();if(moved&&i>=0)target(i)
 }
 b.onpointercancel=cancelDrag
 b.onclick=e=>{if(!e.detail)choose(k)}
})
$('pass').onclick=decline
function finishAct(){
 cancelDrag();active=null
 let remaining=quotas[s.act]-s.turn
 s.unserved+=remaining
 if(s.act===0)for(let j=s.turn;j<12;j++)applyRule(orderAt(j))
 if(s.act===1)s.denied=s.guests.filter((v,i)=>guestValue(i)<5).length
 if(s.act===2){for(let j=0;j<Math.floor(remaining/2);j++)trade()}
 orders=[];update();render()
 state='wheel';rotor=Math.PI
 dialog('Wheel of righteousness • '+(s.act+1)+' / 3','Spin for salvation', '<canvas id=spinwheel width=560 height=560></canvas><p>Stop the ball inside the <b>gold</b> wedge for a certified miracle. Every outcome bills another session.</p><small>Blue $100 · Red $250 · Gold $500</small>',[['Stop the wheel',stopWheel]])
 drawWheel()
}
const wedge=['MIRACLE','PURITY','RELAPSE','PURITY','RELAPSE','PURITY','RELAPSE','PURITY','RELAPSE','PURITY','RELAPSE','PURITY']
function drawWheel(){
 const c=$('spinwheel');if(!c)return
 const g=c.getContext('2d')
 g.save();g.translate(280,280);g.scale(2,2)
 const disk=(r,col)=>{g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
 disk(138,'#ffec95');disk(132,'#512322');disk(124,'#f9a132')
 for(let j=0;j<12;j++){
 g.save();g.rotate(j*Math.PI/6)
 g.fillStyle=j===0?'#ffe177':j%2?'#164da6':'#b61346';g.beginPath();g.moveTo(0,0);g.arc(0,0,119,-Math.PI*7/12,-Math.PI*5/12);g.fill();g.strokeStyle='#ffcb70';g.stroke()
 g.textAlign='center';g.fillStyle=j?'white':'#5c160b';g.font='bold 9px Georgia';g.fillText(wedge[j],0,-94)
 g.restore()
 }
 disk(73,'#ffd678');disk(68,'#360d27')
 g.fillStyle='#ffcf69';g.font='bold 62px Georgia';g.textAlign='center';g.fillText('✝',0,17)
 g.font='bold 11px Georgia';g.fillText('AMEN',0,42)
 g.rotate(rotor);g.translate(0,-120);disk(11,'#3a1023');disk(8,'white');disk(5,'#fffac5')
 g.restore()
}
const sector=()=>Math.round(rotor/(Math.PI/6))%12
function stopWheel(){
 if(state!=='wheel')return
 let i=sector(),n=i===0?500:i%2?100:250
 s.spins.push(n);s.certs+=+(i===0);bills(n,'bonus');state='brief';sound('win');sparkle(80);update()
 let result=i===0?'Miracle pending verification':i%2?'Purity maintenance':'Relapse renewal'
 let line=i===0?'Certificate valid for one business day. A fresh assessment is mandatory.':i%2?'Progress detected. Keep paying to keep it.':'Treatment failed. Payment succeeded.'
 let html='<div class=ticket>'+result+'<br>'+line+'<br>INVOICE PAID &nbsp; +'+cash(n)+'</div>'
 if(s.act===0){
 dialog('Unlock • Family accounts','Share the Burden™',html+'<p>Five blue chips buy lounge entry. Every red cancels one blue. Your guests now have balances of <b>3 and 7</b> in each pair.</p><p>They want to move chips. Honour each request with the indicated colour at the <strong>receiving seat</strong>. You earn $50 × streak. Declining bills a $25 review.</p><p>Two transfers can get both guests inside.</p>',[['Open the transfer gate',()=>startAct(1)]])
 }else if(s.act===1){
 if(!s.trades){trade();quote('We opened our own window outside.',true)}
 dialog('Offer from the guests • Pride Bank','We’ll take it from here.',html+'<p>The guests have started their own bank. They recognise a red and a blue together as a <strong>purple credit</strong>. Your penalties stay on file.</p>'+ticket([['Guests denied lounge entry',s.denied],['Pride reserves',cash(s.trades*50)],['Operator fee per purple','$125'],['Mandatory match to Pride','−$50'],['Your net per purple','$75 × streak']])+'<p>Take the deal and choose between a $25 review or a $75 purple payment. Decline and they trade directly. No commission.</p>',[['Accept Pride Pay',()=>partner(true)],['Decline',()=>partner(false),true]])
 }else{
 dialog('Chairman’s statement','A miracle of accounting!',html+'<p>“Our guests now own the bank. We would like to reassure investors that our values have never changed.”</p>',[['Unveil the new sign',endGame]])
 }
}
function partner(v){s.pay=v;startAct(2)}
function endGame(){
 state='end';screen('closing');sparkle(180);sound('win')
 label('finalstats','House '+cash(s.money)+'   •   Pride Bank '+cash(s.trades*50+s.match)+'   •   Conversions 0')
 document.querySelector('#closing .script').textContent=s.match?'The House Has Changed.':'We Opened Next Door.'
}
function records(){
 return ticket([['Service fees',cash(s.fees)],['Renewal invoices',cash(s.bonus)],['Pride Pay gross',cash(s.gross)],['Paid by house to Pride','−'+cash(s.match)],['House net',cash(s.money)],['Pride Bank incl. guest deposits',cash(s.trades*50+s.match)],['Certificates / conversions',s.certs+' / 0']])
}
function report(){
 state='report'
 let high=s.money>=10000
 dialog('Annual report • Hetero Royale',high?'Employee of the month!':'Renewal recommended',records()+'<p>'+s.transfers+' transfers approved · '+s.denied+' guests denied lounge entry at review · '+s.trades+' community exchanges</p><p>'+(s.match?'Your matching payments helped finance the bank.':'The guests settled their accounts directly.')+' '+(s.match===0&&s.pay?'You authorised the gate but made no matching payments.':'')+'</p><p><strong>'+ventures.filter((_,i)=>s.trades>=limits[i]).join(' · ')+'</strong></p><p>The board recommends a second branch. Same promise. Double the fees.</p>',[['Open another branch',init],['Dossier',()=>dossier(true),true],['See the sign',()=>state='end',true]])
}
function resume(){state=pausedFrom;last=performance.now();if(state==='deal')render()}
function pause(){
 if(!['deal'].includes(state))return
 pausedFrom=state;state='pause';dialog('Business suspended','A moment of silence','<p>Transactions and the clock are paused.</p>',[['Resume',resume],['Rules',()=>showHelp(false),true],['Dossier',()=>dossier(false,true),true],['Exit',leave,true]])
}
function showHelp(first=false){
 if(state==='deal'){pausedFrom=state;state='pause'}
 dialog('The house handbook','How to get rich','<p><b>Act I.</b> Match the order at the lit seat. Red penalises play. Blue rewards chores. The house pays you $25 per deal. A clerk settles any unserved files without paying you.</p><p><b>Act II.</b> The amount under a guest is blue minus red. Send the requested colour to the receiver to earn $50. Two guests who can both enter organise an exchange.</p><p><b>Act III.</b> Purple pays $125. The house forwards $50 to the guests’ bank, keeping $75. Each exchange includes a $50 guest deposit. Otherwise guests trade directly every two reviews.</p><p>Fees and matches multiply up to ×4 with correct deals. Wrong deals reset the streak. Hit the gold sector with Space for $500. Aim for $10,000 net.</p><small>Tap a chip then a seat or flick towards it. B / R / P then 1–6. D declines a transfer. Escape pauses.</small>',[['Back',first?init:resume]])
}
function dossier(fromReport=false,fromPause=false){
 if(!fromReport&&!fromPause){pausedFrom=state;state='pause'}
 dialog('SurvivingSOGICE • Research file','Who sets the value?',(s?records()+'<p>'+s.red+' red and '+s.blue+' blue orders settled · '+s.deals+' paid deals · '+s.fail+' voids · '+s.declined+' refusals · '+s.unserved+' timed out</p>':'')+'<p>What did your best transaction earn the people you were supposed to correct?</p><details open><summary>Behind the chips</summary><p>A UCLA study reported using poker chips in a child’s home. Blue bought rewards. Five could buy a candy bar. Red could mean lost rewards, time out or physical punishment. Penalties were extended to doll play, gestures the researchers called feminine and playing with girls.</p><p>Years later, the child’s brother Mark Murphy recalled moving red chips into his own pile to protect him. That action involved danger. No one received a commission.</p></details><details><summary>Invention and credits</summary><p>The adults, ministry, prices, wheel, transfer requests, Pride Pay, earnings and dialogue are invented. The casino cannot change gender identity or sexual orientation. Loss of access still matters.</p><p>Original code-drawn cast. AI-assisted implementation. Synthesised adaptation of the opening Joy theme from Beethoven’s Ninth, Schott 1826, with mechanical effects.</p></details><p><a target="_blank" href="../archive/ED070968.pdf#page=35">1972 study</a> · <a target="_blank" href="../chip-study/sources/CNN.html">CNN interview</a> · <a target="_blank" href="SOURCES.md">Source log</a></p>',[['Return',fromReport?report:fromPause?()=>{resume();pause()}:resume]])
}
function leave(){ctx?.close();location.replace('about:blank')}
$('escape').onclick=leave;$('start').onclick=init;$('pause').onclick=pause;$('exit').onclick=leave;$('book').onclick=()=>dossier();$('results').onclick=report;$('help').onclick=()=>showHelp()
onkeydown=e=>{
 if(e.repeat)return
 if(e.key==='Escape'){e.preventDefault();if(state==='deal')pause();else if(state==='pause')$('buttons').firstChild.click();return}
 if(state==='wheel'&&e.code==='Space'){e.preventDefault();$('modal').close();stopWheel();return}
 if(state!=='deal')return
 let k=e.key.toLowerCase()
 if('brp'.includes(k)&&k.length===1)choose(k)
 if(/^[1-6]$/.test(k))target(+k-1)
 if(k==='d')decline()
}
onblur=pause
function loop(now){
 let dt=Math.min(.09,(now-last)/1000);last=now
 if(state==='deal'){
 s.time=Math.max(0,s.time-dt)
 if(lock){wait-=dt;if(wait<=0)next()}
 else if(!s.time)finishAct()
 if(state==='deal')update()
 }else if(state==='wheel'){
 let prev=sector();rotor=(rotor+dt*(reduce?1.15:2.35))%(2*Math.PI)
 if(prev!==sector())sound('tick')
 drawWheel()
 }
 music(dt);particles(dt);requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
