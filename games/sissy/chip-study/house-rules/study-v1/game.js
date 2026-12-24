'use strict'
const $=id=>document.getElementById(id)
const activities=['Brush teeth','Doll play','Wash hands','Flourish','Slam door','Play with girls','Track in mud','Break an item']
const short=['Brush','Doll','Wash','Wave','Slam','Friends','Mud','Break']
const play=[1,3,5],weeks=[5,12,21,37],rules=[
 'Helpful routines earn blue. Slam a door, track in mud or break an item for red. All three kinds of play are welcome.',
 'New rule for boys. Doll play now earns red. The same slice used to pay blue.',
 'The clinic calls a wave with a flourish “too feminine”. It joins doll play on red.',
 'Playing with girls now earns red too. The clinic still calls this a reward system.'
]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let tickets,columns,turn,skips,phase,angle=0,ledger,scores,marks,bet,revision=0
const round=()=>Math.min(3,Math.floor(turn/5))
const banned=i=>play.slice(0,round()).includes(i)
const opt=i=>skips.has(i)
function entry(i){
 return {i,red:!opt(i)&&([4,6,7].includes(i)||banned(i)),star:!opt(i)&&play.includes(i),name:opt(i)?'Extra chore':activities[i],skipped:opt(i)}
}
function draw(el,rot){
 const g=el.getContext('2d')
 function disk(r,c){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()}
 function text(s,y,size,c='#fff6d8'){g.fillStyle=c;g.font='bold '+size+'px Georgia';g.textAlign='center';g.fillText(s,0,y)}
 g.save();g.clearRect(0,0,700,700);g.translate(350,350);g.rotate(rot)
 disk(338,'#885b32');disk(332,'#efca84');disk(323,'#482b21');disk(316,'#15322d')
 for(let j=0;j<8;j++){
 let e=entry(j)
 g.save();g.rotate(j*Math.PI/4);g.beginPath();g.moveTo(0,0);g.arc(0,0,289,-Math.PI*.625,-Math.PI*.375)
 g.fillStyle=e.red?'#ac3834':j%2?'#245595':'#14487c';g.fill();g.strokeStyle='#e2bc7c';g.lineWidth=3;g.stroke()
 text(e.star?'★':e.red?'−':'+',-242,37);text(e.skipped?'Chore':short[j],-195,29)
 text(e.red?'−':'+',-144,31)
 g.rotate(Math.PI/8);g.translate(0,-303);disk(7,'#f8d78e');g.restore()
 }
 g.restore();g.save();g.translate(350,350);disk(109,'#472d25');disk(103,'#ebc485');disk(93,'#103d35')
 text('WEEK',-23,24);text(String(weeks[round()]).padStart(2,'0'),46,76,'#ffdb8d')
 g.restore()
}
const wheel=document.querySelector('#wheel canvas')
function init(){
 revision++;tickets=0;turn=0;skips=new Set();phase='choose';angle=0;ledger=[];columns=Array.from({length:7},()=>[])
 scores={blue:0,red:0,stars:0};marks=new Set();bet=null
 $('result').textContent='Choose where the next chip should fall. You can slide it one space before the count.'
}
function begin(){
 init();$('splash').hidden=true;$('game').hidden=false;$('stats').hidden=false;$('again').hidden=false
 $('again').textContent='Start over';show();window.scrollTo(0,0)
}
function board(fall=false){
 $('board').replaceChildren()
 columns.forEach((col,x)=>{
 const b=document.createElement('button');b.className='column';b.disabled=phase!=='choose'||col.length===6
 b.setAttribute('aria-label','Column '+(x+1)+', '+col.length+' of 6 occupied')
 b.onclick=()=>spin(x)
 b.innerHTML='<div>'+(x+1)+'</div>'
 for(let y=5;y>=0;y--){
 const e=col[y],slot=document.createElement('span');slot.className='slot'
 if(e){
 const current=e===bet
 slot.innerHTML='<span class="token '+(e.red?'r ':'')+(e.star?'star ':'')+(marks.has(e.id)?'win ':'')+(current?'last ':'')+(current&&fall?'fall':'')+'" style="--fall:-'+(6-y)*110+'%">'+(e.star?'★<sup>'+(e.red?'−':'+')+'</sup>':e.red?'−':'+')+'</span>'
 slot.title=e.name+' · '+(e.red?'Red':'Blue')+' · Week '+e.week
 }
 b.append(slot)
 }
 $('board').append(b)
 })
}
function show(fall=false){
 const r=round(),risk=3+r-skips.size
 $('period').textContent='Week '+weeks[r]+' · '+(phase==='done'?'Count complete':'Round '+(r+1)+' of 4')
 $('policy').textContent=rules[r]
 $('odds').textContent='Blue '+(8-risk)+'/8   ·   Red '+risk+'/8'
 $('prompt').textContent=r?'Swap a red ★ for a blue chore, or keep it in play.':'Three ★ activities are on the wheel.'
 $('options').replaceChildren()
 for(let i of play){
 const b=document.createElement('button');b.disabled=!banned(i)||phase!=='choose'
 b.setAttribute('aria-pressed',String(opt(i)))
 b.innerHTML=short[i]+'<span>'+(opt(i)?'↺ Restore':banned(i)?'− Swap out':'+ In play')+'</span>'
 b.onclick=()=>{
 if(skips.has(i))skips.delete(i);else skips.add(i)
 $('result').textContent=opt(i)?'One less red slice. One less chance to play.':'Restored '+activities[i].toLowerCase()+'.'
 show()
 }
 $('options').append(b)
 }
 $('spin').textContent=phase==='done'?'20 / 20':phase==='adjust'?'Check your chip':phase==='spin'?'Spinning…':'Spin '+(turn+1)+' / 20'
 for(let k in scores)$(k).textContent=scores[k]
 $('adjust').hidden=phase!=='adjust'
 $('extra').hidden=!(phase==='adjust'&&bet.slides===1&&tickets>0&&!bet.bonus&&(columns[bet.x-1]?.length<6||columns[bet.x+1]?.length<6))
 $('extra').textContent='Spend 1 of '+tickets+' tickets for another slide'
 if(phase==='adjust'){
 $('left').disabled=!canSlide(-1);$('right').disabled=!canSlide(1)
 }
 $('pick').querySelector('small').textContent=phase==='adjust'?(bet.bonus?'Extra slide · Enter to count':'Slide once · Enter to count'):phase==='done'?'Final board':'Choose a column · keys 1–7'
 board(fall);draw(wheel,angle)
}
function spin(x,forced){
 if(phase!=='choose'||!columns[x]||columns[x].length>=6||$('modal').open)return
 phase='spin';marks.clear()
 const i=forced??(crypto.getRandomValues(new Uint8Array(1))[0]%8)
 const a=angle,step=Math.PI/4,target=-i*step
 const d=4*Math.PI+((target-a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)
 const now=performance.now(),session=revision
 $('result').textContent='Column '+(x+1)+' chosen. The activity wheel is turning.'
 show()
 function frame(t){
 if(session!==revision)return
 let f=reduce||forced!==undefined?1:Math.min(1,Math.max(0,(t-now)/1150))
 angle=a+d*(1-(1-f)**3);draw(wheel,angle)
 if(f<1){requestAnimationFrame(frame);return}
 angle=target
 bet={...entry(i),id:turn,from:x,x,slides:0,bonus:false,week:weeks[round()],swapped:[...skips],odds:3+round()-skips.size}
 columns[x].push(bet);phase='adjust'
 $('result').textContent=bet.name+' → '+(bet.red?'red −':'blue +')+(bet.star?' ★':'')+'. '+(bet.skipped?'You gave up '+activities[i].toLowerCase()+' for this blue.':banned(i)?'The house used to pay blue for this.':'Slide once or keep this column.')
 show(true)
 }
 frame(now)
}
function canSlide(d){return bet&&bet.slides<(bet.bonus?2:1)&&columns[bet.x+d]?.length<6}
function slide(d){
 if(phase!=='adjust'||!canSlide(d))return
 columns[bet.x].pop();bet.slides++;bet.x+=d;columns[bet.x].push(bet);show(true)
}
function lines(x,y){
 let wins=[]
 for(let [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
 for(let n=0;n<4;n++){
 let group=Array.from({length:4},(_,j)=>columns[x+(j-n)*dx]?.[y+(j-n)*dy])
 if(group.some(v=>!v))continue
 for(let k of ['blue','red','stars']){
 if(group.every(v=>k==='stars'?v.star:k==='red'?v.red:!v.red)){
 wins.push(k);group.forEach(v=>marks.add(v.id))
 }
 }
 }
 }
 return wins
}
function count(){
 if(phase!=='adjust')return
 let wins=lines(bet.x,columns[bet.x].length-1)
 wins.forEach(k=>{scores[k]++;if(k==='blue')tickets++})
 ledger.push({...bet,wins});turn++;phase=turn===20?'done':'choose'
 $('result').textContent=bet.name+' · '+(bet.red?'Red':'Blue')+' · '+(wins.length?wins.map(k=>({red:'House +1',blue:'Ticket +1',stars:'Shared play +1 ★'})[k]).join(' / '):'No line yet.')
 bet=null;show()
 if(phase==='done'){$('again').textContent='Play again';report(true)}
 else if(turn%5===0){
 let i=play[round()-1]
 pop('<small>Same wheel · New rule</small><h2>'+activities[i]+'</h2><p>'+rules[round()]+'</p><p><strong>Before &nbsp; + Blue ★ &nbsp; → &nbsp; Now &nbsp; − Red ★</strong></p><p>Chances of red with your current choices rise from '+(2+round()-skips.size)+'/8 to '+(3+round()-skips.size)+'/8. You can trade this slice for a chore before you spin.</p><p>Every chip already on the board keeps its original colour.</p>','Continue')
 }
}
function pop(content,btn='Return'){
 $('content').innerHTML=content;$('close').textContent=btn;$('modal').showModal()
}
function report(end=false){
 const changed=ledger.filter(e=>e.red&&e.star).length,avoid=ledger.filter(e=>e.skipped).length
 const cost=ledger.reduce((a,e)=>a+e.swapped.length,0)
 let verdict=changed===0?(avoid?'The house saw no red play. You were doing replacement chores instead.':'The house saw no red play. Chance alone can produce that result.'):'The house recorded '+changed+' red play chips. Those activities were blue at the start.'
 let history=ledger.map(e=>'<li>Week '+e.week+' · '+activities[e.i]+(e.skipped?' → chore':'')+' · '+(e.red?'red':'blue')+(e.star?' ★':'')+' · column '+(e.from+1)+(e.from===e.x?'':' → '+(e.x+1))+' · red odds '+e.odds+'/8</li>').join('')
 pop('<small>House Rules · '+ledger.length+' spins counted</small><h2>'+(end?'The final count':'House ledger')+'</h2><p><strong>'+scores.blue+' blue lines · '+scores.red+' house lines · '+scores.stars+' shared lines</strong><br>'+tickets+' tickets left · '+(scores.blue-tickets)+' spent</p><p>You left out '+cost+' play options across '+ledger.length+' spins. The wheel landed on a replacement chore '+avoid+' times. The house marked '+changed+' play choices red.</p><p>'+verdict+' What could the house know about what you wanted to do?</p><details><summary>Inspect the draws</summary><ol>'+history+'</ol></details><details><summary>Where the rules came from</summary><p>A UCLA report describes a home chip programme that began with household routines. Red chips were later extended to doll play, gestures the researchers called feminine and playing with girls. Reported consequences included loss of rewards, time out and physical punishment.</p><p>The roulette wheel, blue rewards for play, four-chip lines, chore swaps and odds are inventions. This game does not simulate the punishment or claim that the historical programme was random.</p><p><a href="../../../archive/ED070968.pdf#page=35" target="_blank">Rekers et al. · 1972, PDF 35–40</a> · <a href="../SOURCES.md" target="_blank">Research notes</a></p><p>Silent, AI-assisted prototype. The ledger stays in this tab.</p></details>',end?'See final board':'Return')
}
$('rules').onclick=()=>pop('<small>At the table</small><h2>One spin, two counts</h2><p>Choose column 1–7 before the spin. The wheel has eight equally likely slices. After landing, slide the top chip one column left or right, or leave it. Press Enter to count.</p><p><strong>Blue +</strong> · Four in a row earn a ticket. Spend one after a slide to move a second space. Spending keeps your score.<br><strong>Red −</strong> · Four score for the house.<br><strong>Play ★</strong> · Four starred activities form a shared line, whatever their colours.</p><p>Rows can be vertical, horizontal or diagonal. Chips stay put. Each new group of four counts once, so a group can score for both play and colour. Try to beat the house on tickets and make a shared line.</p><p>Every five spins the programme changes another play activity from blue to red. Before any spin you can replace a penalised slice with a blue chore. The replacement stays until restored. It cannot earn a star.</p><p>Pausing is automatic between moves. No time limit or money.</p>')
$('record').onclick=()=>report()
$('close').onclick=()=>$('modal').close()
$('start').onclick=begin
$('again').onclick=()=>{if(phase==='done')begin();else{pop('<h2>Start over?</h2><p>This clears only this run.</p><button id=confirm>Clear and restart</button>','Keep playing');$('confirm').onclick=()=>{$('modal').close();begin()}}}
$('exit').onclick=()=>location.replace('about:blank')
onkeydown=e=>{
 if(e.repeat||$('modal').open||$('game').hidden)return
 if(/^[1-7]$/.test(e.key))spin(+e.key-1)
 if(phase==='adjust'){
 if(e.key==='ArrowLeft')slide(-1)
 if(e.key==='ArrowRight')slide(1)
 if(e.key==='Enter'){e.preventDefault();count()}
 }
}
$('extra').onclick=()=>{
 if(phase!=='adjust'||bet.slides!==1||bet.bonus||tickets<1)return
 bet.bonus=true;tickets--;show();$('result').textContent='Extra slide available. Choose left or right.'
}
$('left').onclick=()=>slide(-1);$('right').onclick=()=>slide(1);$('bank').onclick=count
init();draw(document.querySelector('#splash canvas'),0)
