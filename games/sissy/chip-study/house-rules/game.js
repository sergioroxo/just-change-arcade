'use strict'
const $=id=>document.getElementById(id)
const activities=['Brush teeth','Play with the doll','Wash hands','Wave with a flourish','Put toys away','Play with the girls']
const short=['Brush','Doll','Wash','Wave','Tidy','Friends']
const plays=[1,3,5],weeks=[5,12,21,37],rules=[
 'Two blues earned before school. Three chores can bring you to five. All three invitations are free.',
 'The clinic now gives boys a red chip for doll play. The offer is the same. Its price has changed.',
 'The clinic calls your wave “too feminine”. Now both the wave and doll play cost a red chip.',
 'The clinic adds playing with girls. Now every invitation you accept costs one red chip.'
]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const wheel=document.querySelector('#wheel canvas')
let columns,day,bag,ledger,days,phase,pending,angle,marks,revision=0,wish,blues,reds,bonus,starLines,endingChoice
const price=(i,d=day)=>plays.indexOf(i)>=0&&plays.indexOf(i)<d
const total=()=>blues-reds
const bars=()=>days.filter(v=>v.bar).length
const canShift=d=>pending&&!pending.slid&&columns[pending.x+d]?.length<6
const fresh=()=>[0,1,2,3,4,5]
function init(){
 revision++;columns=Array.from({length:7},()=>[]);day=0;ledger=[];days=[];marks=new Set();angle=0;starLines=0;endingChoice=null;wish=null
 newDay();phase='start'
}
function newDay(){bag=fresh();phase='choose';pending=null;blues=2;reds=0;bonus=false}
function draw(el,rot){
 const g=el.getContext('2d')
 function disk(r,c){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()}
 function text(s,y,size,c='#fff6d8'){g.fillStyle=c;g.font='bold '+size+'px Georgia';g.textAlign='center';g.fillText(s,0,y)}
 g.save();g.clearRect(0,0,700,700);g.translate(350,350);g.rotate(rot)
 disk(338,'#885b32');disk(332,'#efca84');disk(323,'#482b21');disk(316,'#15322d')
 for(let j=0;j<6;j++){
 const used=!bag.includes(j),star=plays.includes(j),red=price(j)
 g.save();g.rotate(j*Math.PI/3);g.beginPath();g.moveTo(0,0);g.arc(0,0,289,-2*Math.PI/3,-Math.PI/3)
 g.fillStyle=used?'#284c43':red?'#ad3731':star?'#8a632c':'#1e5693'
 g.fill();g.strokeStyle='#e2bc7c';g.lineWidth=3;g.stroke()
 text(used?'·':star?'★':'+',-238,40);text(short[j],-188,34,used?'#9cb6a7':'#fff6d8')
 text(used?'DONE':red?'−1':star?'FREE':'+1',-140,24)
 g.rotate(Math.PI/6);g.translate(0,-303);disk(7,'#f8d78e');g.restore()
 }
 g.restore();g.save();g.translate(350,350);disk(109,'#472d25');disk(103,'#ebc485');disk(93,'#103d35')
 text('WEEK',-23,24);text(String(weeks[day]).padStart(2,'0'),46,76,'#ffdb8d')
 g.restore()
}
function button(parent,label,fn,cls=''){
 let b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;$(parent).append(b)
}
function begin(i){
 init();wish=i;phase='choose';$('game').hidden=$('stats').hidden=$('again').hidden=false;$('splash').hidden=true
 $('again').textContent='Start over';$('result').textContent='Pick a column to spin. You can slide the result one space before it lands.'
 show();window.scrollTo(0,0)
}
function restart(){
 init();$('game').hidden=$('stats').hidden=$('again').hidden=true;$('splash').hidden=false;draw(document.querySelector('#splash canvas'),0)
}
function board(fall){
 $('board').replaceChildren()
 columns.forEach((col,x)=>{
 const b=document.createElement('button');b.className='column';b.disabled=phase!=='choose'||col.length===6
 b.setAttribute('aria-label','Column '+(x+1)+', '+col.length+' of 6 occupied')
 b.onclick=()=>spin(x)
 b.innerHTML='<div>'+(x+1)+'</div>'
 for(let y=5;y>=0;y--){
 const e=col[y],slot=document.createElement('span');slot.className='slot'
 if(e){
 const current=e===pending
 slot.innerHTML='<span class="token '+e.kind+' '+(e.play?'star ':'')+(marks.has(e.id)?'win ':'')+(current?'last ':'')+(current&&fall?'fall':'')+'" style="--fall:-'+(6-y)*110+'%">'+(e.play?'★'+(e.kind==='r'?'<sup>−</sup>':''):e.kind==='empty'?'×':'+')+'</span>'
 slot.title=activities[e.i]+' · '+(e.kind==='r'?'Red':e.kind==='empty'?'Passed':e.play?'Free play':'Blue')+' · Week '+weeks[e.day]
 }else if(pending?.x===x&&y===col.length&&phase!=='adjust'){slot.innerHTML='<span class="token next">?</span>'}
 b.append(slot)
 }
 $('board').append(b)
 })
}
function show(fall=false){
 $('period').textContent='Week '+weeks[day]+' · Afternoon '+(day+1)+' of 4'
 $('policy').textContent=rules[day]
 $('blue').textContent=blues;$('red').textContent=reds;$('stars').textContent=starLines
 $('wrapper').innerHTML='Candy bars '+bars()+' / 4 '+'<span class=bar></span>'.repeat(bars())
 $('options').replaceChildren()
 let r=bag.filter(i=>price(i)).length
 $('odds').textContent=bag.length?r+' of '+bag.length+' slices carry a penalty':'All six slices drawn'
 $('prompt').textContent='Balance '+total()+' / 5 · '+(bonus?'Extra blue earned':'Four blues in a row earn one spare blue.')
 $('spin').textContent=ledger.length+' / 24'
 $('adjust').hidden=phase!=='adjust'
 if(phase==='offer'){
 let {i}=pending
 $('odds').textContent=activities[i]
 $('prompt').textContent=(wish===i?'Your first choice. ':'')+(price(i)?'The house charges 1 red.':'No charge for play.')
 button('options',price(i)?'★ Play anyway  −1':'★ Accept invitation',()=>decide(true),price(i)?'hazard':'take')
 button('options','× Pass this time',()=>decide(false),'pass')
 }else{
 for(let i of plays){
 let record=ledger.find(e=>e.i===i&&e.day===day)
 let label=record?record.play?'Played ★':'Passed ×':price(i)?'−1 red':'Free ★'
 let el=document.createElement('div');el.className='row compact';el.textContent=short[i]+(wish===i?' ♥':'');let tag=document.createElement('b');tag.textContent=label;el.append(tag);$('options').append(el)
 }
 }
 if(phase==='adjust'){$('left').disabled=!canShift(-1);$('right').disabled=!canShift(1)}
 $('pick').querySelector('small').textContent=({choose:'Pick a column · keys 1–7',spin:'Spinning…',offer:'Your choice · play or pass',adjust:'Slide once · Enter to place',done:'Final board',settle:'Afternoon complete'})[phase]
 board(fall);draw(wheel,angle)
}
function spin(x,forced){
 if(phase!=='choose'||!columns[x]||columns[x].length>=6||$('modal').open)return
 phase='spin';marks.clear()
 const i=forced??bag[Math.floor(Math.random()*bag.length)]
 if(!bag.includes(i))throw Error('Slice already drawn')
 pending={i,day,id:ledger.length,x,from:x,slid:false}
 let target=-i*Math.PI/3,a=angle,d=4*Math.PI+((target-a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)
 const now=performance.now(),session=revision
 $('result').textContent='Column '+(x+1)+' reserved. Each remaining slice has the same chance.'
 show()
 function frame(t){
 if(session!==revision)return
 let f=reduce||forced!==undefined?1:Math.min(1,Math.max(0,(t-now)/960))
 angle=a+d*(1-(1-f)**3);draw(wheel,angle)
 if(f<1){requestAnimationFrame(frame);return}
 angle=target
 if(plays.includes(i)){
 phase='offer'
 $('result').textContent=activities[i]+(price(i)?' · This used to be free.':' · A chance to make a ★ line.')
 show()
 }else decide(false)
 }
 frame(now)
}
function decide(play){
 if(phase!=='offer'&&phase!=='spin')return
 let i=pending.i,kind=!plays.includes(i)?'blue':!play?'empty':price(i)?'r':'open'
 bag.splice(bag.indexOf(i),1)
 Object.assign(pending,{kind,play})
 columns[pending.x].push(pending);phase='adjust'
 $('result').textContent=activities[i]+' · '+({blue:'Blue +1 for a routine',empty:'Passed. The house sees no penalty.',r:'A red will cancel one blue. Your ★ still counts.',open:'Free play ★'})[kind]
 show(true)
}
function slide(d){
 if(phase!=='adjust'||!canShift(d))return
 columns[pending.x].pop();pending.x+=d;pending.slid=true;columns[pending.x].push(pending);show(true)
}
function lines(x,y){
 let wins=[]
 for(let [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]])for(let n=0;n<4;n++){
 let group=Array.from({length:4},(_,j)=>columns[x+(j-n)*dx]?.[y+(j-n)*dy])
 if(group.some(v=>!v))continue
 if(group.every(v=>v.play))wins.push('play')
 else if(group.every(v=>v.kind==='blue'))wins.push('blue')
 else continue
 group.forEach(v=>marks.add(v.id))
 }
 return wins
}
function count(){
 if(phase!=='adjust')return
 const e=pending
 e.wins=lines(e.x,columns[e.x].length-1)
 e.extra=e.wins.includes('blue')&&!bonus
 if(e.extra){bonus=true;blues++}
 if(e.kind==='blue')blues++
 if(e.kind==='r')reds++
 let stars=e.wins.filter(w=>w==='play').length;starLines+=stars
 ledger.push(e);pending=null;phase=bag.length?'choose':'settle'
 $('result').textContent=(e.extra?'Four blue! One spare blue. ':stars?'★ '+stars+' new play line'+(stars>1?'s':'')+'. ':e.wins.length?'Blue line. Already earned today’s spare. ':activities[e.i]+(e.kind==='empty'?' passed. ':e.kind==='r'?' cost one blue. ':e.play?' played. ':' earned blue. '))+'Balance '+blues+' − '+reds+' = '+total()+'.'
 show()
 if(!bag.length)settle()
}
let after=null
function pop(content,btn='Return',fn=null){
 after=fn;$('content').innerHTML=content;$('close').textContent=btn;$('modal').showModal()
}
function dismiss(){
 let fn=after;after=null;$('modal').close();fn?.()
}
$('close').onclick=dismiss
$('modal').oncancel=e=>{e.preventDefault();dismiss()}
function settle(){
 const rows=ledger.filter(e=>e.day===day)
 const d={blue:blues,red:reds,bar:total()>=5,played:rows.filter(v=>v.play).length,passes:rows.filter(v=>v.kind==='empty'&&price(v.i)).length}
 days.push(d)
 const item=rows.find(v=>v.i===wish)
 let what=item.play?'You did it.':'You passed it up.'
 const receipt='<div class=slip>'+d.blue+' blue − '+d.red+' red = '+total()+' left<br>'+(d.bar?'Five spent on a candy bar.':'No candy bar this afternoon.')+'<br>Clinic log · '+d.red+' marked actions<br>Your afternoon · '+d.played+' of 3 invitations taken</div>'
 if(day===3){
 phase='done';$('again').textContent='Play again';show()
 $('result').textContent='The clinic has filed its report. Open the dossier to compare the counts.'
 pop('<small>Final afternoon · Week 37</small><h2>'+(d.red?'The clinic recorded '+d.red+' marks.':'The clinic declares “corrected”.')+'</h2>'+receipt+'<p>Your original wish was to <strong>'+activities[wish].toLowerCase()+'</strong>. '+what+'</p><p><strong>The chips have been put away.</strong> If you had the same invitation now, what would you choose?</p><div id=last class=dialog-actions></div>','Leave unanswered')
 for(let [v,label] of [['yes',activities[wish]],['no','Do something else'],['private','Keep my answer private']])button('last',label,()=>{endingChoice=v;dismiss();report()})
 }else{
 let next=day+1,i=plays[day]
 pop('<small>Week '+weeks[day]+' · Afternoon count</small><h2>'+(d.bar?'Candy bar earned <span class=bar></span>':'Below the price of five')+'</h2>'+receipt+'<p>Your first choice was to '+activities[wish].toLowerCase()+'. '+what+'</p><hr><small>New instruction · Week '+weeks[next]+'</small><h2>'+activities[i]+'</h2><p>'+rules[next]+'</p><p>The board stays. The next afternoon starts with two blues again.</p>','Turn the wheel again',()=>{
 day++;newDay();$('result').textContent='The same six activities return. Look for the changed slice.';show()
 })
 }
}
function report(){
 const played=ledger.filter(e=>e.play).length,penalties=ledger.filter(e=>e.kind==='r').length
 const cost=ledger.filter(e=>e.kind==='empty'&&price(e.i,e.day)).length
 const r=ledger.filter(e=>e.i===wish)
 const interest=wish===null?'No choice yet.':'You first wanted to '+activities[wish].toLowerCase()+'. You took that invitation '+r.filter(e=>e.play).length+' of '+r.length+' times.'
 const end=endingChoice==='yes'?'With no chips at stake you chose it again.':endingChoice==='no'?'With no chips at stake you chose something else.':'Your answer stays private.'
 let history=ledger.map(e=>'<li>Week '+weeks[e.day]+' · '+activities[e.i]+' · '+({r:'red ★',open:'free ★',empty:'passed',blue:'blue'})[e.kind]+' · column '+(e.x+1)+(e.extra?' · spare earned':'')+'</li>').join('')
 pop('<small>House Rules · '+ledger.length+' / 24 placed</small><h2>What did the count miss?</h2><div class=slip>Clinic · '+penalties+' red chips<br>At home · '+played+' invitations taken<br>Passed while penalised · '+cost+'<br>Play lines · '+starLines+' &nbsp; Candy bars · '+bars()+'</div><p>'+interest+' '+(phase==='done'?end:'')+'</p><p>The first rule would have charged zero red for those same play choices. The ledger can’t tell why you passed or what your identity is.</p><details><summary>Inspect the draws</summary><ol>'+history+'</ol></details><details><summary>Historical evidence and fiction</summary><p>A UCLA report describes a home chip programme that began with household routines. Red chips were later extended to doll play, gestures the researchers called feminine and playing with girls. Blue chips could be exchanged for rewards. Five for one candy bar was an example. Reported consequences included loss of rewards, time out and physical punishment.</p><p>Only loss of blue chips is modelled here. The wheel chooses the order of opportunities. The board, pass markers, stars, spare chip, invented verdict and private wish are fictional. No child is identified.</p><p><a href="../../archive/ED070968.pdf#page=35" target="_blank">Rekers et al. · 1972, PDF 35–40</a> · <a href="SOURCES.md" target="_blank">Research notes</a></p><p>Silent, AI-assisted prototype. The ledger stays in this tab.</p></details>')
}
$('rules').onclick=()=>pop('<small>How to play</small><h2>Keep a promise. Earn a treat.</h2><p>Choose your favourite invitation. Aim to take it every afternoon and still bring home a candy bar. Try to make a ★ line along the way.</p><p>Pick a column to spin. Each of six activities appears once per afternoon in random order. Slide your result one column if you wish. Enter or Place chip confirms it.</p><p><strong>Blue +</strong> · Three chores pay one each. Together with two earned before school, that makes five for a candy bar.</p><p><strong>Play ★</strong> · Take the invitation. If the clinic has marked it red, you lose one blue at the count. Pass instead to place a grey ×. A pass has no chip value.</p><p><strong>Four in a row</strong> · A new line of four blue chores adds one spare blue, once per afternoon. A line of four stars counts as play even if the clinic has coloured some red. Lines can run across, up or diagonally. You can build on older pieces. Only the balance resets.</p><p>There is no timer, money or betting. Stop any time.</p>')
$('record').onclick=report
$('again').onclick=()=>{if(phase==='done')restart();else pop('<h2>Start over?</h2><p>Return to your first choice and clear this run.</p><div id=restart></div>','Keep playing')
 if($('restart'))button('restart','Clear and restart',()=>{dismiss();restart()})}
$('exit').onclick=()=>location.replace('about:blank')
onkeydown=e=>{
 if(e.repeat||$('modal').open||$('game').hidden)return
 if(/^[1-7]$/.test(e.key))spin(+e.key-1)
 if(phase==='adjust'){
 if(e.key==='ArrowLeft')slide(-1)
 if(e.key==='ArrowRight')slide(1)
 if(e.key==='Enter'){e.preventDefault();count()}
 }
 if(phase==='offer'&&(e.key==='y'||e.key==='n'))decide(e.key==='y')
}
$('left').onclick=()=>slide(-1);$('right').onclick=()=>slide(1);$('bank').onclick=count
for(let i of plays)button('wish',activities[i],()=>begin(i))
init();draw(document.querySelector('#splash canvas'),0)
