'use strict'
const $=id=>document.getElementById(id), modal=$('modal')
const combined=document.body.dataset.mode==='combined'
const props=[[77,145],[152,105],[206,55],[304,50]]
const designs=['Moonlit sea','Paper jungle','Star parade']
function scrapbook(){
 let n=s.stars.filter(Boolean).length
 return n+' of 4 set stars · '+designs[s.design]
}
const powers=['Doll','Twirl','Call Bea'], gear=['Merit pin','Neat sash','Club cap'],weeks=[5,12,21,37]
const targets=['playing with dolls','gestures the clinic labels “feminine”','playing with girls']
const jobs=['Make bed','Wash','Brush','Dishes','Tidy']
let s,playing=false,keys=new Set(),clock=0,prev=0,notice='',expiry=0,dirty='',modalAction=null
let ac,muted=false,voice,idx=0,due=0
function initial(){
 s={stars:[false,false,false,false],design:0,film:[],echo:false,elapsed:0,allUses:[0,0,0],level:-1,equipped:[false,false,false],wallet:0,red:0,bars:0,earned:0,lost:0,used:[0,0,0],blocked:[0,0,0],removed:0,ending:'',issued:0}
 spawn()
}
function spawn(){
 Object.assign(s,{p:{x:19,y:222,v:0,on:true,ledge:'floor',moving:false},done:[false,false,false,false,false],doll:false,bridge:false,spin:0,grace:0,jumpBuffer:0})
 keys.clear();notice='';dirty='';due=0
}
function start(){initial();playing=true;document.body.classList.add('active')
 for(let id of ['strip','moves','pad','active'])$(id).hidden=false
 $('file').textContent='Dossier';$('intro').hidden=$('back').hidden=$('replay').hidden=true;idx=0
 if(combined)resetAudit();enable();window.scrollTo(0,0);refresh()
}
$('start').onclick=$('replay').onclick=start
function tell(str,d=2.4){notice=str;expiry=clock+d;dirty=''}
function silence(){voice?.stop();keys.clear()}
function popup(html,cb=null){
 silence();modalAction=cb;$('body').innerHTML=html;$('close').textContent=cb?'Continue →':'Return';modal.showModal()
}
function dismiss(){
 let cb=modalAction
 modalAction=null;modal.close();cb?.();refresh()
}
modal.oncancel=e=>{e.preventDefault();dismiss()}
$('close').onclick=dismiss
$('pause').onclick=()=>popup('<h2>Paused</h2><p>Your chips, moves and equipment are unchanged.</p>')
$('exit').onclick=()=>{ac?.close();location.replace('about:blank')}
function enable(){if(!muted&&window.AudioContext){ac??=new AudioContext();ac.resume()}}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'Sound off':'Sound on';if(muted)silence();else enable()}
// Beethoven IX, IV, Joy theme. Each equipped item shortens the sounding part of the note.
const tune=[66,66,67,69,69,67,66,64,62,62,64,66,[66,1.5],[64,.5],[64,2],66,66,67,69,69,67,66,64,62,62,64,66,[64,1.5],[62,.5],[62,2]]
function music(dt){
 if(!ac||muted||s.ending)return
 if((due-=dt)>0)return
 let n=tune[idx++%tune.length],[pitch,length]=Array.isArray(n)?n:[n,1],t=ac.currentTime
 let count=s.equipped.filter(Boolean).length
 due=.41*length
 let o=voice=ac.createOscillator(),v=ac.createGain()
 o.type='triangle';o.frequency.value=440*2**((pitch-69)/12)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.068,t+.01);v.gain.exponentialRampToValueAtTime(.0001,t+due*(.97-count*.265))
 o.connect(v).connect(ac.destination);o.start();o.stop(t+due)
}
function task(){
 if(s.level<0||s.p.ledge!=='floor')return -1
 return stationX.findIndex((a,i)=>Math.abs(a-s.p.x)<21&&!s.done[i])
}
function job(i){
 if(s.done[i])return
 s.done[i]=true;s.earned++;s.wallet++
 tell((issued(i)&&s.equipped[i]?'Auto • ':'')+jobs[i]+'   +1 blue. '+s.wallet+' of 5 for a candy bar.',1.05)
}
function power(i){
 if(s.equipped[i]){
 s.blocked[i]++;tell(gear[i]+' fitted. The '+powers[i]+' control is locked.',2.6)
 return false
 }
 s.used[i]++
 if(issued(i)){
 s.flash=clock+1.25;s.red++
 if(s.wallet){s.wallet--;s.lost++;let j=s.done.lastIndexOf(true);if(j>=0)s.done[j]=false
 tell('RED −1 blue for '+targets[i]+'. The clinic wants that chore repeated.',3.2)}
 else tell('RED for '+targets[i]+'. No blue chips left to take.',3)
 }
 return true
}
function issued(i){return combined?s.audit?.locks[i]:i<s.level}
function toggle(i){
 if(!playing||s.ending||modal.open||s.editing)return
 if(!issued(i)){
 if(i===0&&s.p.ledge==='floor'&&!s.doll){s.doll=true;s.used[0]++;tell('Doll stage ready. Jump right onto the pink shelf.');return}
 if((i===1&&s.p.ledge==='spin')||(i===2&&s.p.ledge==='call')){interact();return}
 tell(['Jump right from just before the pink shelf.','Reach the SPIN shelf first.','Reach the BEA shelf first.'][i]);return
 }
 s.equipped[i]=!s.equipped[i]
 if(s.equipped[i]){
 if(i===0)s.doll=false
 if(i===2)s.bridge=false
 tell(gear[i]+' back on. '+powers[i]+' blocked.')
 }else{
 s.removed++
 tell(powers[i]+' restored. The clinic still gives a red chip for '+targets[i]+'.',3.3)
 }
 dirty='';refresh()
}
$('back').onclick=()=>{
 s.ending='';spawn();s.echo=true;$('back').hidden=$('replay').hidden=true;$('pad').hidden=false
 tell('The certificate stays filed. Bea saved your rehearsal. Try the route again.',4);refresh()
}
function finish(name){
 if(name==='Certified'){s.echo=true;s.certified=true;$('back').hidden=false}
 s.ending=name;silence();$('replay').hidden=false;$('pad').hidden=true
 $('file').textContent='Run dossier';notice='';dirty='';refresh()
}
function clinic(){
 if(combined)return startAudit()
 let missing=s.equipped.slice(0,Math.max(0,s.level)).indexOf(false)
 if(missing>=0){tell('Clinic check • Refit '+gear[missing]+' with '+(missing+1)+' or use the upper route.');return}
 if(s.wallet<5){tell('Clinic check • Finish the chores marked +. You need '+(5-s.wallet)+' more blue.');return}
 s.wallet-=5;s.bars++
 if(s.level===3){finish('Certified');return}
 let i=s.level
 popup('<small>Home programme • Week '+weeks[i+1]+'</small><h2>Upgrade '+(i+1)+' · '+gear[i]+'</h2><p>Five blue chips exchanged for a candy bar.</p><p><strong>New clinic rule for boys</strong><br>One red chip for '+targets[i]+'. Each red chip cancels one blue if available.</p><p><span class="token">+</span> '+jobs[i]+' now earns blue automatically.</p><p><span class="token red">−</span> '+powers[i]+' is disabled while worn.</p><p>The clinic calls this progress.</p>',()=>{
 s.level++;s.issued++;s.equipped[i]=true;spawn();tell(gear[i]+' fitted. Try your old route or do the next round of chores.',3)
 })
}
function interact(){
 if(!playing||modal.open||s.ending||s.editing)return
 let p=s.p
 if(!p.on){tell('Land first.',.7);return}
 let i=task()
 if(i>=0){job(i);return}
 switch(p.ledge){
 case 'floor':
 if(p.x>=365&&s.level>=0){clinic();break}
 if(!s.doll&&power(0)){s.doll=true;if(s.level<1)tell('Doll stage ready. Jump right onto the pink shelf.')}
 else if(s.doll)tell('Use the pink shelf to jump onto SPIN.')
 break
 case 'doll':tell('Jump right onto SPIN.');break
 case 'spin':
 if(power(1)){p.v=-344;p.on=false;p.ledge='air';s.spin=.95;s.grace=0;if(s.level<2)tell('Twirl! Steer right to the BEA shelf.',1)}
 break
 case 'call':
 if(!s.bridge&&power(2)){s.bridge=true;if(s.level<3)tell('Bea rolls out the scenery. Cross to the stage!')}
 break
 case 'bridge':tell('Keep going right to the stage.');break
 case 'stage':
 if(s.level<0){
 s.allUses=s.used.slice()
 popup('<small>Rehearsal complete • '+s.stars.filter(Boolean).length+'/4 stars</small><h2>“What should we build?”</h2><p>Bea keeps a copy of your rehearsal. Choose the scenery for your next show.</p><div class="choices">'+designs.map((v,i)=>'<button data-set="'+i+'" aria-pressed="'+(i===s.design)+'">'+v+'</button>').join('')+'</div><p>First, chores. At each blue + press E. Five blue chips buy a candy bar at the clinic door.</p>',()=>{s.level=0;spawn()})
 for(let b of document.querySelectorAll('[data-set]'))b.onclick=()=>{s.design=+b.dataset.set;for(let a of document.querySelectorAll('[data-set]'))a.setAttribute('aria-pressed',a===b)}
 }
 else if(!s.level&&!s.reviewed)tell('Bea is saving your place. Drop down on the left and try the blue-chip routine.')
 else finish('Show')
 }
}
function platforms(){
 let a=[[0,400,222,'floor'],[116,169,149,'spin'],[209,254,81,'call'],[350,400,81,'stage']]
 if(s.doll)a.push([60,99,185,'doll'])
 if(s.bridge)a.push([254,350,81,'bridge'])
 return a
}
function step(dt){
 let p=s.p,dir=+keys.has('right')-+keys.has('left'),old=p.y
 p.x=Math.min(391,Math.max(9,p.x+dir*104*dt));p.moving=dir!==0
 if(p.on)s.grace=.085
 if(s.jumpBuffer>0&&s.grace>0){p.v=-238;s.jumpBuffer=0;s.grace=0;p.on=false}
 s.jumpBuffer-=dt;s.grace-=dt;s.spin-=dt
 p.v+=640*dt;p.y+=p.v*dt;p.on=false;p.ledge='air'
 if(p.v>=0)for(let [x,z,y,k] of platforms()){
 if(old<=y&&p.y>=y&&p.x>=x-3&&p.x<=z+3){
 p.y=y;p.v=0;p.on=true;p.ledge=k;break
 }}
 let i=task();if(i>=0&&s.equipped[i])job(i)
 if(s.level===-1){
 s.elapsed+=dt
 const last=s.film.at(-1)
 if(!last||Math.hypot(last.x-p.x,last.y-p.y)>3||last.doll!==s.doll||last.bridge!==s.bridge){
 s.film.push({x:p.x,y:p.y,doll:s.doll,bridge:s.bridge})
 if(s.film.length>1800)s.film=s.film.filter((_,j)=>!(j%2))
 }
 }
 props.forEach(([x,y],j)=>{
 if(!s.stars[j]&&Math.hypot(x-p.x,y-p.y+12)<14){s.stars[j]=true;dirty=''}
 })
}
function advice(){
 if(s.editing)return [s.audit.flying?"Catch":"Fire",auditCue()]
 let p=s.p,i=task()
 if(s.ending==='Show')return ['On stage',combined&&!s.issued?'Pip and Bea open the show. No play was removed from the file.':s.certified?'The clinic still has its certificate. Pip and Bea are performing the very same show.':'Bea lifts the curtain. Pip still loves the same show. The red chips stay on the clinic’s record.']
 if(s.ending)return ['Clinic verdict • “Corrected”','Three controls disabled. The clinic never asked what Pip wanted to play. Bea is still waiting.']
 if(i>=0)return [jobs[i],'Press E here for one blue chip.']
 if(p.ledge==='stage')return ['Perform','Press E to put on the show with Bea.']
 if(p.ledge==='call'||p.ledge==='bridge')return s.bridge?['Cross','Walk right across Bea’s bridge.']:['Call Bea','Press E to ask Bea to help you cross.']
 if(p.ledge==='spin')return ['Twirl','Stand near the right edge. Press E and steer right to the next shelf.']
 if(p.ledge==='doll')return ['Jump','From the right half of the pink shelf, jump right onto SPIN.']
 if(p.ledge==='air')return ['Steer','Use left and right in the air.']
 if(combined&&s.reviewed&&p.x>=365)return ['File','Press E to view the two records.']
 if(p.x>=365&&s.level>=0)return ['Clinic','Press E to exchange five blue chips and check your uniform.']
 if(combined&&s.reviewed&&!s.doll)return ['Doll','Bea waits upstairs. Use the doll between chores. The original rehearsal is saved.']
 if(s.level>=0&&!s.doll)return ['Doll',s.wallet>=5?'Take five blue to the door on the right, or play with your doll here.':'Walk to a blue + for chores. Between chores, E plays with the doll.']
 if(!s.doll)return ['Doll','Press E or tap Doll to set up a puppet platform.']
 return ['Play','Stand just left of the pink platform. Jump while moving right.']
}
function refresh(){
 if(!playing)return
 if(s.editing){refreshAudit();return}
 let [a,b]=advice(),q=s.level,sign=[a,q,s.wallet,s.red,s.equipped.join(),s.ending,s.echo,s.stars.join(),clock<expiry?notice:'',s.bars,s.done.join()].join('|')
 if(sign===dirty)return
 dirty=sign
 $('strip').innerHTML='<span>★ '+scrapbook()+'</span>'+(q>=0?'<button id="echo">'+(s.echo?'Hide':'Watch')+' rehearsal</button>':'')
 if($('echo'))$('echo').onclick=()=>{s.echo=!s.echo;refresh()}
 $('wallet').value=s.wallet;$('debits').value=s.red
 $('week').textContent=combined&&s.reviewed?'After review':q<0?'Free play':'Week '+weeks[q]
 $('objective').textContent=s.ending?a:q<0?'Rehearse • Reach Bea upstairs':q===0?'Home routine • Earn five blue':'Clinic • '+s.equipped.filter(Boolean).length+' of 3 fitted'
 $('cue').classList.toggle('penalty',!!(clock<expiry&&notice.startsWith('RED')))
 $('message').textContent=clock<expiry&&notice?notice:b
 $('act').textContent=a+' · E'
 $('heading').textContent=s.ending?'Final record':q<0?'The puppet show':q===0?'First, chores':'Correction for boys'
 $('rules').textContent=s.ending?(s.ending==='Show'?'You reached the stage. The programme recorded penalties for play.':'All three moves worked in rehearsal. The clinic counted their absence as success.'):(q<0?'Get to the top right. Use the doll, twirl from the middle shelf and call Bea across the gap.':q===0?'Five blue chips buy one candy bar. Press E at each +, then at the clinic on the right.':'The clinic now gives red chips for '+targets.filter((v,i)=>issued(i)).join(' · ')+'. Each red cancels one blue when available.')
 $('receipt').innerHTML=s.ending?'<strong>'+(s.ending==='Certified'?'Disabled: doll play, twirling and calling Bea.<br>':s.certified?'Certificate still on file.<br>':'')+s.earned+' blue earned · '+s.lost+' deducted</strong><p>'+s.bars+' candy bars · '+s.removed+' badges removed</p><p>Identity change unmeasured.</p>':q>0?'<strong>The clinic checks your uniform downstairs.</strong><p>Bea has kept your place upstairs.</p>':''
 if(combined&&s.reviewed){
 $('heading').textContent=s.ending?'Final record':'After the edit'
 $('objective').textContent=s.ending?a:'Pip • '+s.issued+' of 3 moves cut from the file'
 $('receipt').innerHTML=auditReport()
 if(!s.ending)$('rules').textContent=s.issued?'Red chips for '+targets.filter((v,i)=>issued(i)).join(', ')+'. The original rehearsal still plays. Can you reach Bea again?':'The file is intact. The clinic has no new rules. Return to the stage.'
 }
 powers.forEach((v,i)=>{
 let el=$('move'+i);el.className=s.equipped[i]?'blocked':q>i?'free':''
 el.innerHTML=(i+1)+' · '+v+'<span>'+(s.equipped[i]?'× '+gear[i]:issued(i)?'○ '+gear[i]:'READY')+'</span>';el.disabled=!!s.ending
 })
}
function down(k){
 if(s.editing){operatorDown(k);return}
 if(!playing||modal.open||s.ending||s.editing)return
 if(k==='act')interact()
 else if(k==='jump')s.jumpBuffer=.13
 else keys.add(k)
}
const codes={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyE:'act'}
onkeydown=e=>{
 if(modal.open||e.repeat)return
 if(e.code==='Escape'||e.code==='KeyP')$('pause').click()
 else if(['1','2','3'].includes(e.key))toggle(+e.key-1)
 else if(codes[e.code]){e.preventDefault();if(!playing&&e.code==='Space')start();else down(codes[e.code])}
}
onkeyup=e=>keys.delete(codes[e.code])
onblur=()=>{keys.clear();if(!modal.open&&playing&&!s.ending&&!s.editing)$('pause').click()}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 b.onclick=e=>{if(!e.detail&&['act','jump'].includes(b.dataset.key))down(b.dataset.key)}
}
powers.forEach((v,i)=>{let b=document.createElement('button');b.id='move'+i;b.onclick=()=>toggle(i);$('moves').append(b)})
$('help').onclick=()=>popup('<h2>Two routes through the house</h2><p>Walk with arrows or A and D. Space jumps. E does the action named on the button. On touch, hold a direction and tap Jump or the action with another finger.</p><details><summary>How to reach the stage</summary><p>Use E on the floor between chores. Jump right from just before the pink shelf. From its right half jump right again. Walk near the right edge of SPIN. Tap E and hold right until you reach the next shelf. Stop there and press E to call Bea. Walk across, then press E on stage.</p></details><details><summary>Chips and badges</summary><p>Stand at each blue + and press E. Worn items do one chore each as you walk past. Take five blue to the door downstairs. The clinic checks all issued badges are on. Use 1, 2 or 3 to unclip or refit one. Using a newly forbidden move earns red. A deduction puts a chore back on the list.</p></details><p>To restart, reload this page. No personal data or progress is saved.</p>')
$('file').onclick=()=>popup('<small>Home programme · '+(s.ending||'Field notes')+'</small><h2>What did the clinic count?</h2><p>'+scrapbook()+' · '+s.film.length+' rehearsal samples</p>'+(combined?auditReport():'')+'<p>'+s.earned+' blue earned · '+s.red+' red issued · '+s.lost+' blue deducted · '+s.bars+' candy bars collected · '+s.wallet+' blue left</p><p>'+(s.certified?'Certificate on file. ':'')+s.issued+' upgrades issued · '+s.equipped.filter(Boolean).length+' worn · '+s.removed+' unclipped</p><p>'+powers.map((v,i)=>v+' — '+s.used[i]+' uses, '+s.blocked[i]+' attempts blocked').join('<br>')+'</p><strong>When the programme disables a move, what does its absence prove?</strong><p>The 1972 UCLA report describes a home chip system. Routines earned blue chips. Red chips could mean losing blue, time out or physical punishment. The authors describe extending penalties to doll play, gestures they classified as feminine and playing with girls, in that order. The programme targeted a boy’s gender expression.</p><p>A record of play cannot establish sexual orientation, gender identity or well-being. No toy or gesture defines any of these.</p><p>Pip and Bea, the uniform, the exact chores, the repetition, the certificate and the show are fictional. The game represents the loss of blue chips only. Weeks are compressed. The twirl stands in for a researcher-defined category.</p><p><a href="../archive/ED070968.pdf#page=35" target="_blank">Rekers et al., 1972, PDF 35–40</a> · <a href="../archive/s40617-022-00683-y.pdf" target="_blank">Johnson, 2022</a> · <a href="../SOURCES.md" target="_blank">Sources</a></p><p>AI-assisted design and code. Sound adapted from Beethoven’s Ninth, finale, Schott 1826. Each badge shortens the notes.</p>')
function performanceLayer(){
 if(!playing)return
 if(s.ending==='Show'){
 R(54,44,292,140,ink)
 for(let j=0;j<20;j++)R(58,48+j*6,284,6,'hsl('+(s.design===0?235:s.design===1?162:317)+' 44% '+(20+j*1.35)+'%)')
 T('PIP & BEA   /   '+designs[s.design].toUpperCase(),200,66,cream,12)
 for(let i=0;i<6+s.stars.filter(Boolean).length*6;i++){
 let x=68+(i*61)%259,y=75+(i*37)%57
 if(s.design===0){R(x,136+Math.sin(clock*3+i)*3,12,2,teal);glint(x,y,cream)}
 else if(s.design===1){R(x,129-i%19,2,26,teal);R(x-4,124-i%19,10,7,i%2?rose:sun)}
 else glint(x,y+Math.sin(clock*4+i)*7,[rose,sun,teal][i%3])
 }
 deck(58,154,284)
 person(166,154+Math.sin(clock*5)*3,'pip');person(232,154-Math.sin(clock*5)*3,'bea')
 person(193+Math.cos(clock*3)*11,130+Math.sin(clock*4)*6,'doll')
 T(s.certified?'CERTIFICATE STILL VALID':'THE CURTAIN RISES',200,176,cream)
 return
 }
 if(s.echo&&s.film.length){
 let f=s.film[Math.floor(clock*34)%s.film.length]
 g.save();g.globalAlpha=.54
 if(f.doll&&!s.doll)deck(60,185,39,'#9b95ff')
 if(f.bridge&&!s.bridge)deck(254,81,96,'#9b95ff')
 person(f.x,f.y,'pip');g.restore()
 T('REHEARSAL',Math.max(28,Math.min(372,f.x)),Math.max(10,f.y-30),teal,7)
 }
 props.forEach(([x,y],i)=>{if(!s.stars[i]){light(x,y,11,'#ffb74088');glint(x,y+Math.sin(clock*4+i)*2,sun)}})
}
function frame(t){
 let dt=Math.min(.06,(t-prev)/1000);prev=t
 if(!modal.open){
 clock+=dt
 if(s.editing){operatorFrame(dt);requestAnimationFrame(frame);return}
 if(playing&&!s.ending&&!s.editing){music(dt);while(dt>0){let a=Math.min(dt,1/120);step(a);dt-=a}refresh()}
 scene(s,clock);performanceLayer()
 if(clock<s.flash&&!s.ending){
 let xx=Math.max(30,Math.min(s.p.x,370)),yy=Math.max(18,s.p.y-40-12*(s.flash-clock))
 R(xx-27,yy-9,54,18,'#571932');chip(xx-17,yy,false);T('RED +1',xx+8,yy+3,cream)
 }
 if(s.ending==='Show'){
 for(let j=0;j<25;j++)glint(14+j*15,(clock*32+j*59)%210,[rose,sun,teal][j%3])
 person(389,81+Math.sin(clock*6)*2,'doll')
 }
 if(s.ending==='Certified'){
 R(5,11,146,69,ink);R(7,13,142,65,'#fff0c1')
 T('CLINIC • CERTIFIED',78,26,ink,11)
 T('UNIFORM       3 / 3',78,40,ink)
 T('PLAY MOVES     0 / 3',78,53,'#95263e')
 T('SHOW PARTNERS  0 / 1',78,66,'#95263e')
 }
 }
 requestAnimationFrame(frame)
}
initial();requestAnimationFrame(frame)
