'use strict'
const $=id=>document.getElementById(id), modal=$('modal')
const powers=['Doll','Twirl','Call Bea'], gear=['Merit pin','Neat sash','Club cap'],weeks=[5,12,21,37]
const targets=['playing with dolls','gestures the clinic labels “feminine”','playing with girls']
const jobs=['Make bed','Wash','Brush','Dishes','Tidy']
let s,playing=false,keys=new Set(),clock=0,prev=0,notice='',expiry=0,dirty='',modalAction=null
let ac,muted=false,voice,idx=0,due=0
function initial(){
 s={level:-1,equipped:[false,false,false],wallet:0,red:0,bars:0,earned:0,lost:0,used:[0,0,0],blocked:[0,0,0],removed:0,ending:'',issued:0}
 spawn()
}
function spawn(){
 Object.assign(s,{p:{x:19,y:222,v:0,on:true,ledge:'floor',moving:false},done:[false,false,false,false,false],doll:false,bridge:false,spin:0,grace:0,jumpBuffer:0})
 keys.clear();notice='';dirty='';due=0
}
function start(){initial();playing=true;document.body.classList.add('active')
 for(let id of ['moves','pad','active'])$(id).hidden=false
 $('file').textContent='Dossier';$('intro').hidden=$('back').hidden=$('replay').hidden=true;idx=0
 enable();window.scrollTo(0,0);refresh()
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
 tell((i<s.level&&s.equipped[i]?'Auto • ':'')+jobs[i]+'   +1 blue. '+s.wallet+' of 5 for a candy bar.',1.05)
}
function power(i){
 if(s.equipped[i]){
 s.blocked[i]++;tell('Blocked by '+gear[i]+'. Tap '+powers[i]+' below or press '+(i+1)+' to unclip it.',3.1)
 return false
 }
 s.used[i]++
 if(i<s.level){
 s.flash=clock+1.25;s.red++
 if(s.wallet){s.wallet--;s.lost++;let j=s.done.lastIndexOf(true);if(j>=0)s.done[j]=false
 tell('RED −1 blue for '+targets[i]+'. The clinic wants that chore repeated.',3.2)}
 else tell('RED for '+targets[i]+'. No blue chips left to take.',3)
 }
 return true
}
function toggle(i){
 if(!playing||s.ending||modal.open)return
 if(i>=s.level){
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
 s.ending='';spawn();$('back').hidden=$('replay').hidden=true;$('pad').hidden=false
 tell('The certificate stays filed. Unclip the badges and try the show again.',4);refresh()
}
function finish(name){
 if(name==='Certified'){s.certified=true;$('back').hidden=false}
 s.ending=name;silence();$('replay').hidden=false;$('pad').hidden=true
 $('file').textContent='Run dossier';notice='';dirty='';refresh()
}
function clinic(){
 let missing=s.equipped.slice(0,Math.max(0,s.level)).indexOf(false)
 if(missing>=0){tell('Clinic check • Refit '+gear[missing]+' with '+(missing+1)+' or use the upper route.');return}
 if(s.wallet<5){tell('Clinic check • Finish the chores marked +. You need '+(5-s.wallet)+' more blue.');return}
 s.wallet-=5;s.bars++
 if(s.level===3){finish('Certified');return}
 let i=s.level
 popup('<small>Home programme • Week '+weeks[i+1]+'</small><h2>Upgrade '+(i+1)+' · '+gear[i]+'</h2><p>Five blue chips exchanged for a candy bar.</p><p><strong>New clinic rule for boys</strong><br>One red chip for '+targets[i]+'. Each red chip cancels one blue if available.</p><p><span class="token">+</span> '+jobs[i]+' now earns blue automatically.</p><p><span class="token red">−</span> '+powers[i]+' is disabled while worn.</p><p>The clinic calls this progress. You can unclip the badge from your moves below the room.</p>',()=>{
 s.level++;s.issued++;s.equipped[i]=true;spawn();tell(gear[i]+' fitted. Try your old route or do the next round of chores.',3)
 })
}
function interact(){
 if(!playing||modal.open||s.ending)return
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
 if(s.level<0)popup('<small>Rehearsal complete</small><h2>“See you here after chores!”</h2><p>Bea saves your place. At home the clinic introduces poker chips. Make the bed, wash, brush, do dishes and tidy up. Each routine earns one blue chip.</p><p>Walk to each blue + and press E. Take five to the clinic door for a candy bar.</p>',()=>{s.level=0;spawn()})
 else if(!s.level)tell('Bea is saving your place. Drop down on the left and try the blue-chip routine.')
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
}
function advice(){
 let p=s.p,i=task()
 if(s.ending==='Show')return ['On stage',s.certified?'The clinic still has its certificate. Pip and Bea are performing the very same show.':'Bea lifts the curtain. Pip still loves the same show. The red chips stay on the clinic’s record.']
 if(s.ending)return ['Clinic verdict • “Corrected”','Three controls disabled. The clinic never asked what Pip wanted to play. Bea is still waiting.']
 if(i>=0)return [jobs[i],'Press E here for one blue chip.']
 if(p.ledge==='stage')return ['Perform','Press E to put on the show with Bea.']
 if(p.ledge==='call'||p.ledge==='bridge')return s.bridge?['Cross','Walk right across Bea’s bridge.']:['Call Bea','Press E to ask Bea to help you cross.']
 if(p.ledge==='spin')return ['Twirl','Stand near the right edge. Press E and steer right to the next shelf.']
 if(p.ledge==='doll')return ['Jump','From the right half of the pink shelf, jump right onto SPIN.']
 if(p.ledge==='air')return ['Steer','Use left and right in the air.']
 if(p.x>=365&&s.level>=0)return ['Clinic','Press E to exchange five blue chips and check your uniform.']
 if(s.level>=0&&!s.doll)return ['Doll',s.wallet>=5?'Take five blue to the door on the right, or play with your doll here.':'Walk to a blue + for chores. Between chores, E plays with the doll.']
 if(!s.doll)return ['Doll','Press E or tap Doll to set up a puppet platform.']
 return ['Play','Stand just left of the pink platform. Jump while moving right.']
}
function refresh(){
 if(!playing)return
 let [a,b]=advice(),q=s.level,sign=[a,q,s.wallet,s.red,s.equipped.join(),s.ending,clock<expiry?notice:'',s.bars,s.done.join()].join('|')
 if(sign===dirty)return
 dirty=sign
 $('wallet').value=s.wallet;$('debits').value=s.red
 $('week').textContent=q<0?'Free play':'Week '+weeks[q]
 $('objective').textContent=s.ending?a:q<0?'Rehearse • Reach Bea upstairs':q===0?'Home routine • Earn five blue':'Clinic • '+s.equipped.filter(Boolean).length+' of 3 fitted'
 $('cue').classList.toggle('penalty',!!(clock<expiry&&notice.startsWith('RED')))
 $('message').textContent=clock<expiry&&notice?notice:b
 $('act').textContent=a+' · E'
 $('heading').textContent=s.ending?'Final record':q<0?'The puppet show':q===0?'First, chores':'Correction for boys'
 $('rules').textContent=s.ending?(s.ending==='Show'?'You reached the stage. The programme recorded penalties for play.':'The clinic awarded its certificate for wearing all three restrictions.'):(q<0?'Get to the top right. Use the doll, twirl from the middle shelf and call Bea across the gap.':q===0?'Five blue chips buy one candy bar. Press E at each +, then at the clinic on the right.':'The clinic now gives red chips for '+targets.slice(0,q).join(' · ')+'. Each red cancels one blue when available.')
 $('receipt').innerHTML=s.ending?'<strong>'+(s.ending==='Certified'?'Disabled: doll play, twirling and calling Bea.<br>':s.certified?'Certificate still on file.<br>':'')+s.earned+' blue earned · '+s.lost+' deducted</strong><p>'+s.bars+' candy bars · '+s.removed+' badges removed</p><p>Identity change unmeasured.</p>':q>0?'<strong>Worn badges automate chores and block moves.</strong><p>Tap a badge to unclip it. The clinic checks your uniform downstairs. Bea waits upstairs.</p>':''
 powers.forEach((v,i)=>{
 let el=$('move'+i);el.className=s.equipped[i]?'blocked':q>i?'free':''
 el.innerHTML=(i+1)+' · '+v+'<span>'+(s.equipped[i]?'× UNCLIP':q>i?'↺ REFIT':'READY')+'</span>';el.disabled=!!s.ending
 })
}
function down(k){
 if(!playing||modal.open||s.ending)return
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
onblur=()=>{keys.clear();if(!modal.open&&playing&&!s.ending)$('pause').click()}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 b.onclick=e=>{if(!e.detail&&['act','jump'].includes(b.dataset.key))down(b.dataset.key)}
}
powers.forEach((v,i)=>{let b=document.createElement('button');b.id='move'+i;b.onclick=()=>toggle(i);$('moves').append(b)})
$('help').onclick=()=>popup('<h2>Two routes through the house</h2><p>Walk with arrows or A and D. Space jumps. E does the action named on the button. On touch, hold a direction and tap Jump or the action with another finger.</p><details><summary>How to reach the stage</summary><p>Use E on the floor between chores. Jump right from just before the pink shelf. From its right half jump right again. Walk near the right edge of SPIN. Tap E and hold right until you reach the next shelf. Stop there and press E to call Bea. Walk across, then press E on stage.</p></details><details><summary>Chips and badges</summary><p>Stand at each blue + and press E. Worn items do one chore each as you walk past. Take five blue to the door downstairs. The clinic checks all issued badges are on. Use 1, 2 or 3 to unclip or refit one. Using a newly forbidden move earns red. A deduction puts a chore back on the list.</p></details><p>To restart, reload this page. No personal data or progress is saved.</p>')
$('file').onclick=()=>popup('<small>Home programme · '+(s.ending||'Field notes')+'</small><h2>What did the clinic count?</h2><p>'+s.earned+' blue earned · '+s.red+' red issued · '+s.lost+' blue deducted · '+s.bars+' candy bars collected · '+s.wallet+' blue left</p><p>'+(s.certified?'Certificate on file. ':'')+s.issued+' upgrades issued · '+s.equipped.filter(Boolean).length+' worn · '+s.removed+' unclipped</p><p>'+powers.map((v,i)=>v+' — '+s.used[i]+' uses, '+s.blocked[i]+' attempts blocked').join('<br>')+'</p><strong>When the programme disables a move, what does its absence prove?</strong><p>The 1972 UCLA report describes a home chip system. Routines earned blue chips. Red chips could mean losing blue, time out or physical punishment. The authors describe extending penalties to doll play, gestures they classified as feminine and playing with girls, in that order. The programme targeted a boy’s gender expression.</p><p>A record of play cannot establish sexual orientation, gender identity or well-being. No toy or gesture defines any of these.</p><p>Pip and Bea, the uniform, the exact chores, the repetition, the certificate and the show are fictional. The game represents the loss of blue chips only. Weeks are compressed. The twirl stands in for a researcher-defined category.</p><p><a href="../archive/ED070968.pdf#page=35" target="_blank">Rekers et al., 1972, PDF 35–40</a> · <a href="../archive/s40617-022-00683-y.pdf" target="_blank">Johnson, 2022</a> · <a href="../SOURCES.md" target="_blank">Sources</a></p><p>AI-assisted design and code. Sound adapted from Beethoven’s Ninth, finale, Schott 1826. Each badge shortens the notes.</p>')
function frame(t){
 let dt=Math.min(.06,(t-prev)/1000);prev=t
 if(!modal.open){
 clock+=dt
 if(playing&&!s.ending){music(dt);while(dt>0){let a=Math.min(dt,1/120);step(a);dt-=a}refresh()}
 scene(s,clock)
 if(clock<s.flash&&!s.ending){
 let xx=Math.max(30,Math.min(s.p.x,370)),yy=Math.max(18,s.p.y-40-12*(s.flash-clock))
 R(xx-27,yy-9,54,18,'#571932');chip(xx-17,yy,false);T('RED +1',xx+8,yy+3,cream)
 }
 if(s.ending==='Show'){
 for(let j=0;j<25;j++)glint(14+j*15,(clock*32+j*59)%210,[rose,sun,teal][j%3])
 person(389,81+Math.sin(clock*6)*2,'doll')
 }
 if(s.ending){R(86,97,228,35,ink);T(s.ending==='Show'?'PIP & BEA • OPENING NIGHT':'CLINIC • CORRECTION COMPLETE',200,112,sun,11);T(s.ending==='Show'?'BOTH PLAYERS ON STAGE':'DOLL ×   TWIRL ×   CALL BEA ×',200,124,cream)}
 }
 requestAnimationFrame(frame)
}
initial();requestAnimationFrame(frame)
