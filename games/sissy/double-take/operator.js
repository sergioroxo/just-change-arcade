'use strict'
// One tile per kind of play. A tile represents all uses observed during this rehearsal.
function resetAudit(){
 s.audit={locks:[false,false,false],x:200,goal:200,flying:false,bx:200,by:204,vx:0,vy:0,misses:0,log:[],result:'Unreviewed'}
 document.body.classList.remove('editing')
 restorePad()
}
const jumpButton=document.querySelector('[data-key=jump]')
function restorePad(){
 jumpButton.textContent='Jump'
 $('controls').textContent='Walk with ← →. Space jumps. E acts. 1 / 2 / 3 change equipment.'
}
function auditReport(){
 let a=s.audit
 if(!a)return ''
 return '<strong>'+a.result+'</strong><p>Rehearsal → clinic file</p>'+powers.map((v,i)=>v+' &nbsp; '+s.allUses[i]+' → '+(a.locks[i]?'0':s.allUses[i])).join('<br>')+
 '<p>'+s.red+' red chips · '+s.lost+' blue lost'+(s.certified?' · Certificate on file':'')+'</p>'
}
function startAudit(){
 if(s.reviewed){$('file').click();return}
 if(s.wallet<5){tell('Collect all five blue chips before the clinic review.');return}
 s.wallet-=5;s.bars++
 popup('<small>Five chips • One candy bar</small><h2>Change seats.</h2><p>You now operate the clinic’s tape punch. It recorded three kinds of play during your rehearsal. The director calls them unsuitable for boys.</p><p><strong>Aim at an entry and fire.</strong> Each cut fits Pip with a badge that blocks that move. Catch the returning ball to aim again.</p><p>With the ball on your paddle, carry it left to OFF to stop early. Your cuts stay on file.</p>',()=>{
 s.editing=true;document.body.classList.add('editing');s.audit.result='In review';s.echo=true;notice=''
 jumpButton.textContent='Fire'
 $('controls').textContent='Move with ← → or drag. Space launches. Take a caught ball to OFF to end the review.'
 refreshAudit()
 })
}
function auditCue(){
 let a=s.audit
 if(a.flying)return 'Move under the returning ball to catch it.'
 return 'Move to aim. Fire at a move to block it. Carry the ball left to OFF to stop.'
}
function refreshAudit(){
 let a=s.audit
 $('week').textContent='Operator'
 $('wallet').value=s.wallet;$('debits').value=s.red
 $('objective').textContent='Clinic tape • '+a.log.length+' / 3 categories removed'
 $('message').textContent=clock<expiry&&notice?notice:auditCue()
 $('act').textContent='OFF ◀'
 $('strip').innerHTML='<span>ORIGINAL REHEARSAL • LOOPING</span><span>'+a.misses+' MISSES</span>'
 $('heading').textContent='Operator • Cut the record'
 $('rules').textContent='Every hit fits a restriction at home. Clear all three entries to certify Pip, or stop before the tape is empty.'
 $('receipt').innerHTML=auditReport()
}
function completeReview(){
 let a=s.audit
 s.issued=s.level=a.log.length;s.equipped=a.locks.slice()
 s.certified=s.level===3
 a.result=s.certified?'Clinic • Corrected':'Observation stopped'
 s.reviewed=true;s.editing=false;document.body.classList.remove('editing')
 restorePad();spawn();s.echo=true
 tell(s.certified?'“Corrected.” The original rehearsal is still playing. Try to reach Bea.':s.issued+' cuts carried over. You’re Pip again. Return to Bea.',4.5)
 refresh()
}
function operatorDown(k){
 if(modal.open)return
 let a=s.audit
 if(k==='act'){if(!a.flying)a.goal=25;else tell('Catch the ball before taking it to OFF.');return}
 if(k==='jump'){
 if(a.flying)return
 if(a.x<=34){completeReview();return}
 a.bx=a.x;a.by=204;a.vx=(a.x-200)*.32;a.vy=-157;a.flying=true
 }else keys.add(k)
}
function tickPunch(dt){
 let a=s.audit
 let d=+keys.has('right')-+keys.has('left')
 if(d)a.goal=Math.max(24,Math.min(376,a.x+d*245*dt))
 a.x+=Math.max(-450*dt,Math.min(450*dt,a.goal-a.x))
 if(!a.flying){
 a.bx=a.x;a.by=204
 if(a.x<=34)completeReview()
 return
 }
 a.bx+=a.vx*dt;a.by+=a.vy*dt
 if(a.bx<5||a.bx>395){a.bx=Math.max(5,Math.min(395,a.bx));a.vx*=-1}
 if(a.by<23)a.vy=157
 if(a.by>=31&&a.by<=73&&a.vy<0){
 let i=[76,200,324].findIndex((x,i)=>!a.locks[i]&&Math.abs(x-a.bx)<57)
 if(i>=0){
 a.locks[i]=true;a.log.push(i);a.vy=157
 tell(powers[i]+' cut. '+gear[i]+' fitted to Pip.',2)
 if(a.log.length===3){completeReview();return}
 }
 }
 if(a.by>=204&&a.vy>0&&Math.abs(a.x-a.bx)<35){a.flying=false;a.by=204}
 if(a.by>248){a.misses++;a.flying=false;a.goal=a.x=200;tell('Missed return. Try again.',1)}
}
function operatorFrame(dt){
 while(dt>0&&s.editing){let h=Math.min(dt,.006);tickPunch(h);dt-=h}
 if(!s.editing)return
 let a=s.audit
 scene(s,clock);performanceLayer()
 R(0,0,400,248,'#0c102772')
 R(0,0,400,22,ink);T('REC  •  REHEARSAL COPY     /     CLINIC EDIT',200,14,teal,10)
 for(let i=0;i<3;i++){
 let x=24+i*124
 R(x,32,104,38,a.locks[i]?ink:cream)
 for(let k=0;k<10;k++)R(x+4+k*10,35,4,3,'#635268')
 T(powers[i].toUpperCase(),x+52,51,a.locks[i]?rose:ink,11)
 T(a.locks[i]?'× DISABLED':s.allUses[i]+' RECORDED',x+52,64,a.locks[i]?cream:'#853847')
 }
 if(!a.flying)for(let y=83;y<200;y+=8){
 let x=a.x+(204-y)*(a.x-200)*.32/157
 R(x>395?790-x:x<5?10-x:x,y,2,4,teal)
 }
 R(0,209,400,39,ink);R(a.x-26,210,52,6,teal)
 R(1,182,37,21,'#2b5363');T('◀OFF',19,196,cream)
 R(a.bx-5,a.by-5,10,10,ink);R(a.bx-4,a.by-4,8,8,sun)
 T(a.flying?'CATCH THE RETURN':'◀ OFF      MOVE TO AIM      SPACE TO FIRE',200,235,teal,10)
 refreshAudit()
}
function aimTouch(e){
 let r=C.getBoundingClientRect()
 s.audit.goal=Math.max(24,Math.min(376,(e.clientX-r.left)*400/r.width))
}
C.onpointerdown=e=>{if(s.editing){C.setPointerCapture(e.pointerId);aimTouch(e)}}
C.onpointermove=e=>{if(s.editing&&C.hasPointerCapture(e.pointerId))aimTouch(e)}
const homeFile=$('file').onclick
$('file').onclick=()=>{
 homeFile()
 $('body').insertAdjacentHTML('beforeend','<h3>Two historical settings</h3><p>At the clinic, observers used keys and punched tape to record ratings. At home the family used poker chips. This game invents the link between editing a tape and restricting a move. It does not claim that researchers erased observations. The rehearsal is a local animation of sampled positions, never a camera or microphone recording.</p><a href="../archive/ED070968.pdf#page=12" target="_blank">1972 paper · clinic apparatus, PDF 12</a>')
}
const baseHelp=$('help').onclick
$('help').onclick=()=>s.editing?popup('<h2>Review controls</h2><p>Aim with the arrows or drag the paddle. Fire with Space. A hit removes all recorded uses of one action. Catch the return and take it to OFF to leave the remaining entries alone. A miss resets your aim.</p>'):baseHelp()
addEventListener('blur',()=>{if(s.editing&&!modal.open)$('pause').click()})
