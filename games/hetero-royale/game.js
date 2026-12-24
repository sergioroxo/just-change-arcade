'use strict'
const $=id=>document.getElementById(id)
const modal=$('modal'),storeKey='royale-top-1'
let game,chosen=[],licensed=false,phase='table',mixed=false,voice=false,muted=false,audio,noise,first=true,fx=[],locking=false
let best=0
try{best=Number(localStorage.getItem(storeKey))||0}catch{}
function clickSound(count=1){
 if(muted||!window.AudioContext)return
 if(!audio){
 audio=new AudioContext()
 noise=audio.createBuffer(1,Math.floor(.1*audio.sampleRate),audio.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(2*Math.random()-1)*Math.exp(-i/(a.length*.16))
 }
 if(audio.state==='suspended')audio.resume()
 for(let i=0;i<count;i++){
 let n=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain()
 n.buffer=noise;n.playbackRate.value=.9+Math.random()*.4;f.type='bandpass'
 f.frequency.value=count===1?950:2700+Math.random()*1900;f.Q.value=count===1?2:11;v.gain.value=.18
 n.connect(f).connect(v).connect(audio.destination);n.start(audio.currentTime+.03*i)
 }
}
function rain(n){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let el=$('shower');el.width=innerWidth;el.height=innerHeight
 for(let i=0;i<n;i++)fx.push([innerWidth*(.32+Math.random()*.62),innerHeight*.62,(Math.random()-.5)*17,-Math.random()*18-2,80,i%6])
 if(fx.length===n)requestAnimationFrame(particles)
}
function particles(){
 let el=$('shower'),g=el.getContext('2d');g.clearRect(0,0,el.width,el.height)
 fx=fx.filter(a=>{a[0]+=a[2];a[1]+=a[3];a[3]+=.4;g.fillStyle=['#ffd159','#f1436a','#fc98db','#80ffd6','#6dbbff','#ff862d'][a[5]];g.fillRect(a[0],a[1],5+Math.sin(a[4]/4)*4,9);return --a[4]>0})
 if(fx.length)requestAnimationFrame(particles);else g.clearRect(0,0,el.width,el.height)
}
function quip(str,pride=false,shock=false){
 $('pastor').innerHTML=reverend(pride,shock)
 $('speaker').textContent=pride?'Dolores Divine • Pride Bank':'Reverend Cash • Live'
 $('speech').textContent='“'+str+'”'
}
const receipts=rows=>'<div class="receipt">'+rows.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'
function btn(el,title,fn,cls=''){
 let b=document.createElement('button');b.textContent=title;b.className=cls;b.onclick=fn;el.append(b);return b
}
let onEscape=null
function popup(cat,title,body,items,esc=null){
 onEscape=esc;$('category').textContent=cat;$('heading').textContent=title;$('content').innerHTML=body;$('choices').replaceChildren()
 for(let [txt,fn,cls] of items)btn($('choices'),txt,()=>{clickSound();modal.close();fn()},cls||'')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function back(){modal.close();if(phase==='shop')market();else if(phase==='end')endScreen()}
function info(cat,title,body){popup(cat,title,body,[['Back',back,'buy']],back)}
modal.oncancel=e=>{e.preventDefault();if(onEscape)onEscape()}
function newGame(){
 game={level:0,total:0,perks:[],deck:deck52(),cash:0,shares:0,bank:0,gross:0,log:[],paid:0,shows:0,rounds:[],bought:0}
 first=true;newTable()
}
function newTable(){
 phase='table';chosen=[];licensed=false;mixed=false;locking=false;$('sort').textContent='Sort by suit'
 let g=game
 g.hands=3+Number(g.perks.includes('mercy'));g.redraws=(g.level===2?1:2)+Number(g.perks.includes('grace'))
 g.stock=shuffle(g.deck);g.hand=[];g.seen=[];g.made=0;g.licenses=2;g.last='';g.startBank=g.bank
 if(!g.level){
 // Everyone gets the same tutorial hand once per run.
 for(let id of [17,5,33,47,23,1,14,50])g.hand.push(g.stock.splice(g.stock.findIndex(c=>c.id===id),1)[0])
 chosen=g.hand.slice(0,5).map(c=>c.id)
 quip('I need a straight. Our friends at Pride Bank can arrange one. Try Pride Wild!')
 }else{
 draw()
 quip(['','Absolution is free. Processing fees are eternal.','Blessed are the broke, for they shall be offered credit.','Two pairs qualify as a family. The accountants insisted.','Our miracles are backloaded. Save something for the last hand!','One more straight and we can afford to change absolutely nobody.'][g.level])
 }
 render();window.scrollTo(0,0)
}
function draw(){while(game.hand.length<8&&game.stock.length)game.hand.push(game.stock.pop())}
const seat=id=>game.hand.find(c=>c.id===id)
const read=()=>chosen.map(seat)
const perk=k=>shop.find(v=>v[0]===k)
function calculate(){
 if(chosen.length!==5)return null
 const cards=read(),ordinary=price(cards,game),purple=game.licenses?license(cards,game):null
 return {ordinary,purple,selected:licensed&&purple?purple:ordinary}
}
function toggle(id){
 if(phase!=='table'||modal.open||locking)return
 if(chosen.includes(id))chosen=chosen.filter(k=>k!==id)
 else if(chosen.length<5)chosen.push(id)
 else{$('offer').textContent='Five selected. Lower one of the raised cards to swap it.';return}
 licensed=false;first=false;game.last='';clickSound();render()
}
function stamp(c,ix,change){
 let r=change?change.rank:c.r,v=ranks[r],icon=suits[c.s]
 let label='<span>'+v+'</span><i>'+icon+'</i>'
 let b=document.createElement('button')
 b.className='card'+(chosen.includes(c.id)?' chosen':'')+(c.s%2?' red':'')+(c.foil?' foil':'')+(change?' wild':'')
 b.setAttribute('aria-pressed',String(chosen.includes(c.id)));b.setAttribute('aria-label',v+' of '+['spades','hearts','clubs','diamonds'][c.s]+(c.foil?', foil +30':''))
 b.dataset.id=c.id;b.title=b.getAttribute('aria-label');b.onclick=()=>toggle(c.id)
 if(change)b.dataset.change=ranks[c.r]+'→'+v
 b.innerHTML='<span class="label">'+label+'</span>'+cardArt(r,c.s)+'<span class="label rev">'+label+'</span><span class="key">'+(ix+1)+'</span>'
 return b
}
function render(){
 let g=game,table=tables[g.level],calc=calculate(),s=calc?.selected
 document.body.classList.toggle('pride',g.shares>=5)
 $('title').textContent=g.shares>=5?'Pride':'Hetero'
 $('motto').textContent=g.shares>=5?'The House Has Changed':'The House Always Prays'
 $('night').textContent='Table '+(g.level+1)+' / 6'
 $('venue').textContent=table[0];$('condition').textContent=table[2]
 $('made').textContent=money(g.made);$('goal').textContent='/ '+money(table[1]);$('meter').style.width=Math.min(100,g.made/table[1]*100)+'%'
 $('hands').textContent=g.hands;$('swaps').textContent=g.redraws;$('cash').textContent=money(g.cash)
 $('total').textContent=money(g.total);$('reserve').textContent=money(g.bank)
 $('shares').innerHTML=rep(5,i=>'<i style="--color:'+['#ff5374','#ff9348','#ffe375','#71ffce','#de99ff'][i]+'" class="'+(g.shares>i?'on':'')+'"></i>')
 $('owner').textContent=g.shares<5?g.shares+'/5 shares. Five give Pride the naming rights.':'Pride owns the sign. '+g.shares+' royalties paid.'
 $('perks').replaceChildren()
 for(let i=0;i<4;i++){
 let v=perk(g.perks[i])
 let b=btn($('perks'),'',()=>v?explain(v):inventory(),v?'live':'')
 b.innerHTML=v?'<b>'+v[4]+'</b>'+v[1]:'<b>✧</b>For hire'
 b.title=v?v[2]:'Buy a contract after clearing this table'
 }
 $('kind').textContent=s?s.name:g.last?'Collection complete':'Build a five-card hand'
 $('base').textContent=s?s.base:'—';$('mult').textContent=s?s.mult:'—';$('pay').textContent=s?money(s.net):'—'
 $('receipt').textContent=s?(licensed?money(s.gross)+' gross − '+money(s.cut)+' to Pride Bank • '+ranks[s.old]+suits[s.suit]+' becomes '+ranks[s.rank]+suits[s.suit]:s.parts.join(' · ')):g.last||'Tap five cards. The house needs '+money(Math.max(0,table[1]-g.made))+' more.'
 $('pick').textContent=chosen.length+' / 5 raised · '+g.stock.length+' in deck'
 $('cards').replaceChildren(...g.hand.map((c,i)=>stamp(c,i,s?.card===c.id?s:null)))
 $('play').disabled=!s||locking;$('discard').disabled=!g.redraws||!chosen.length||locking
 $('wild').disabled=!s||!g.licenses||locking;$('wild').setAttribute('aria-pressed',String(licensed))
 $('wild').innerHTML=licensed?'Cancel wild <kbd>W</kbd>':'♥ Pride wild · '+g.licenses+' <kbd>W</kbd>'
 $('offer').textContent=first&&!licensed?'Try Pride Wild to fill the missing 8, then cash in.':licensed?'One rank changes. Pride gets 25% of gross and one share.':calc?.purple?'With Pride Wild: '+calc.purple.name+' • '+money(calc.purple.net)+' net after royalties.':g.licenses?'Two Pride Wild licences per table. Choose five for an offer.':'Out of licences until the next table.'
}
function wild(){
 if($('wild').disabled||modal.open)return
 licensed=!licensed;clickSound(4);render()
 if(licensed)quip('We’ll make your hand straight. We make no such promises about people.',true)
 else quip('A natural hand! Think of the savings.')
}
function removeSelected(){
 game.hand=game.hand.filter(c=>!chosen.includes(c.id));chosen=[];licensed=false;first=false;draw()
}
function discard(){
 if($('discard').disabled||modal.open)return
 game.redraws--;clickSound(4);removeSelected();game.last='';render()
}
function cashIn(){
 if($('play').disabled||modal.open||locking)return
 let g=game,h=calculate().selected
 let before=g.shares
 if(licensed){g.licenses--;g.shares++;g.bank+=h.cut}
 g.hands--;g.gross+=h.gross;g.total+=h.net;g.made+=h.net;g.seen.push(h.id)
 g.log.push({...h,table:g.level+1,licensed,played:read().map(c=>ranks[c.r]+suits[c.s]).join(' ')})
 g.last=h.name+' • House +'+money(h.net)+(licensed?' · Pride +'+money(h.cut):' · No royalty')
 let passed=g.made>=tables[g.level][1],fail=!passed&&!g.hands,takeover=before===4&&g.shares===5
 if(licensed)quip(['','Your first payment just bought our library a shelf.','We’re using your ballroom for a dance. With each other.','Thanks for the deposit. We’ve opened our own till.','One more signature and we get the neon.','Darling, we own the sign. You can keep working.'][g.shares]||'You keep the pulpit. We’ll take the royalties.',true)
 else quip(h.id===4?'A straight! Quick, print a testimonial.':'Excellent figures! Nobody ask what we measured.')
 clickSound(10);rain(takeover?180:32);removeSelected();locking=passed||fail||takeover;render()
 ;[...$('perks').children].forEach((el,i)=>{if(g.perks[i]&&h.parts.some(t=>t.startsWith(perk(g.perks[i])[1])))el.classList.add('used')})
 function proceed(){
 locking=false
 if(fail){phase='end';endScreen();return}
 if(passed){
 let tip=6+g.hands*2;g.cash+=tip;g.shows++
 g.rounds.push({net:g.made,tip,bank:g.bank-g.startBank})
 if(g.level===5){phase='end';endScreen();return}
 g.offers=shuffle(shop.filter(v=>!g.perks.includes(v[0]))).slice(0,3);g.edited=false;g.refresh=false;phase='shop';render();market()
 }else render()
 }
 if(takeover){
 popup('Pride Bank • Hostile fabulous takeover','We bought the sign.', '<p>Five licensed hands. Five shares. Your ministry has paid us <strong>'+money(g.bank)+'</strong>. The casino is now Pride Royale.</p><p>We voted to keep you on. You’re exceptionally good at raising money for us.</p>',[['Keep dealing',proceed,'buy']])
 }else proceed()
}
function explain(v){info('Contract • Active',v[4]+' '+v[1],'<p>'+v[2]+'</p><p>Applies to the final ranks after wild changes. Base additions and multiplier bonuses are applied before factors.</p>')}
function inventory(){
 let g=game
 info('The vestry • '+g.perks.length+' of 4','Your contracts',g.perks.map(k=>'<p><strong>'+perk(k)[1]+'</strong> · '+perk(k)[2]+'</p>').join('')||'<p>The shop opens after your first successful table. Early finishes earn extra tips. Buy contracts to change how your cards score for the rest of the run.</p>')
}
function market(){
 let g=game,t=g.rounds.at(-1)
 popup('Table '+(g.level+1)+' cleared • '+g.perks.length+'/4 contracts','The offering plate',receipts([['This hand',g.log.at(-1).name],['Table net',money(t.net)],['Paid to Pride',money(t.bank)],['Tips earned','+'+money(t.tip)],['Available tips',money(g.cash)]])+
 '<div id="items"></div><p>Next · '+tables[g.level+1][0]+' · '+money(tables[g.level+1][1])+'<br>'+tables[g.level+1][2]+'</p><div id="owned"></div>',
 [['Next table',()=>{g.level++;newTable()},'buy'],['Edit deck · $3',editDeck],['Restock · $2',()=>{g.cash-=2;g.refresh=true;g.offers=shuffle(shop.filter(v=>!g.perks.includes(v[0]))).slice(0,3);market()}]])
 $('choices').children[1].disabled=g.edited||g.cash<3
 $('choices').children[2].disabled=g.refresh||g.cash<2
 for(let v of g.offers){
 let row=document.createElement('div');row.className='offer';row.innerHTML='<div><b>'+v[4]+' '+v[1]+'</b><p>'+v[2]+'</p></div>'
 let take=btn(row,'Buy $'+v[3],()=>{
 if(g.cash<v[3]||g.perks.length>=4)return
 g.cash-=v[3];g.bought++;g.perks.push(v[0]);g.offers=g.offers.filter(w=>w!==v);clickSound(6);render();market()
 })
 take.disabled=g.cash<v[3]||g.perks.length>=4
 $('items').append(row)
 }
 if(g.perks.length){
 $('owned').innerHTML='<small>Sell a contract for $2</small>'
 let row=document.createElement('div');row.className='deckrow'
 g.perks.forEach((v,i)=>btn(row,perk(v)[1],()=>{g.perks.splice(i,1);g.cash+=2;render();market()}))
 $('owned').append(row)
 }
}
function editDeck(){
 let g=game
 popup('One edit per shop','Holy alterations','<p>Choose a card. Pay three tips to gild it (+30 base whenever played), or remove it from this run to make other hands easier to draw.</p><div id="editor"></div><p id="choice">★ Already gilded</p>',[['Cancel',market],['Gild',()=>edit(true),'buy'],['Remove',()=>edit(false)]],back)
 let selected=null
 const controls=$('choices').children
 controls[1].disabled=controls[2].disabled=true
 function edit(foil){
 if(!selected||g.edited||g.cash<3)return
 if(foil)selected.foil=true
 else g.deck=g.deck.filter(c=>c!==selected)
 g.cash-=3;g.edited=true;render();market()
 }
 for(let s=0;s<4;s++){
 let row=document.createElement('div');row.className='deckrow'
 for(let c of g.deck.filter(c=>c.s===s))btn(row,ranks[c.r]+suits[s]+(c.foil?'★':''),()=>{
 selected=c;controls[1].disabled=!!c.foil;controls[2].disabled=false
 $('choice').textContent='Selected '+ranks[c.r]+suits[c.s]+(c.foil?' • already gilded':'')
 },s%2?'red':'')
 $('editor').append(row)
 }
}
function endScreen(){
 const g=game,win=g.shows===6
 best=Math.max(best,g.total)
 try{localStorage.setItem(storeKey,best)}catch{}
 const title=win?'Congratulations, Director!':'Miracle postponed'
 popup('Annual report • '+g.shows+' / 6 tables',title,receipts([['Gross receipts',money(g.gross)],['Pride royalties',money(g.bank)],['House net',money(g.total)],['Best local net',money(best)],['Licensed hands',g.shares],['People converted','0']])+
 '<p>'+(win?'You cleared every quota. The ministry certifies a financial miracle.':'You fell short of the collection target. The directors recommend another retreat, billed in advance.')+'</p><p>'+(g.shares>=5?'Pride owns the sign. Your name is still on the payroll.':g.shares?'The guests keep their royalties and the rights to their own lives.':'No royalties paid. The guests still meet across the street.')+'</p><p>Renewal department · “Nobody changed? Wonderful. Same time next Sunday.”</p>',
 [['Another run',newGame,'buy'],['Dossier',dossier],['View hands',historyLog]])
}
function historyLog(){
 info('Session record','Every hand collected',game.log.map(h=>'<p><small>Table '+h.table+' · '+h.name+'</small><br>'+h.played+(h.licensed?' · '+ranks[h.old]+suits[h.suit]+' → '+ranks[h.rank]+suits[h.suit]:'')+'<br>'+h.parts.join(' · ')+'<br>'+money(h.net)+' net / '+money(h.cut)+' to Pride</p>').join('')||'<p>No hands collected yet.</p>')
}
function handbook(){info('Payout guide','The holy book',receipts(pays.map(([n,v,m])=>[n,'+'+v+' × '+m]))+'<p>Include all five card values in the base. Faces count 10, aces 11. An ace can run high or low. Multiplier changes apply before Pride’s 25% royalty, rounded up. Gross is rounded down.</p><p>Five of a kind requires a wild. A licensed rank can duplicate an existing card. Suit and gilding stay with the original card.</p>')}
function help(){
 info('Welcome to Straight Flush Ministries','The house always prays','<p>You run a conversion ministry disguised as a poker gala. The board wants six sold-out tables and one conversion. You keep the books.</p><ol><li>Select exactly five of eight cards to cash in. Reach the table quota in three hands. Redraw up to five selected cards twice per table unless a rule changes it.</li><li><b>Pride Wild</b> offers the most profitable change to one rank. The suit stays. Two uses per table. Look at the net before accepting. A wild can make a good hand worse.</li><li>Pride Bank takes a quarter of every licensed hand and one share in the sign. Your gross, royalties and net stay separate.</li><li>Clear a table to earn six tips plus two per unused hand. Buy permanent contracts or alter your deck. Build combinations that multiply. Your deck reshuffles between tables.</li></ol><p>1–8 select cards. D redraws. W toggles the licence. Enter cashes in. Escape pauses. There is no timer, wager or real currency.</p>')
}
function dossier(){
 info('Just Change • Research file','What was straightened?',receipts([['Cleared tables',game.shows],['Net income',money(game.total)],['Royalties',money(game.bank)],['Conversions',0]])+
 '<p>This fictional broadcaster sells the promise of sexual orientation change. Its accountancy can recognise a poker straight, a payout and a transfer of ownership. Which of those could tell you whom somebody loves?</p><p>The satire concerns the authority that claims success. A conversion programme can cause harm without changing a person’s orientation. No guest has an identity stat or a conversion switch.</p><p>All institutions, characters, contracts and quotes are invented. The design borrows the general conventions of poker and roguelike deck-building. Original vector drawings and code, AI-assisted. Mechanical sound effects only. <a href="./SOURCES.md" target="_blank">Project notes</a>.</p>')
}
function pause(){
 popup('Intermission','Back in a blessing','<p>No clock is running. Your cards stay on the table.</p>',[['Resume',()=>{},'buy'],['Dossier',dossier],['View hands',historyLog],['New run',restart]],back)
}
function restart(){popup('Start again','Close this branch?','<p>This clears your current cards, contracts and earnings. Your local best remains.</p>',[['Keep playing',back],['New run',newGame,'buy']],back)}
function exit(){audio?.close();location.replace('about:blank')}
$('how').onclick=help;$('book').onclick=handbook;$('pause').onclick=pause;$('restart').onclick=restart
$('exit').onclick=$('quit').onclick=exit
$('play').onclick=cashIn;$('discard').onclick=discard;$('wild').onclick=wild
$('deck').onclick=()=>info('Draw pile · '+game.stock.length,'Still in the deck',suits.map((v,i)=>'<p>'+v+' &nbsp; '+game.stock.filter(c=>c.s===i).sort((a,b)=>a.r-b.r).map(c=>ranks[c.r]+(c.foil?'★':'')).join(' · ')+'</p>').join('')+'<p>★ denotes gilded cards. Your hand and discards are excluded.</p>')
$('inventory').onclick=inventory
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'Sound off':'Sound on';clickSound()}
$('sort').onclick=()=>{
 mixed=!mixed
 game.hand.sort((a,b)=>mixed?a.s-b.s||b.r-a.r:b.r-a.r||a.s-b.s)
 $('sort').textContent=mixed?'Sort by rank':'Sort by suit';render()
}
document.addEventListener('keydown',e=>{
 if(e.repeat||modal.open||phase!=='table'||locking)return
 if(e.key==='Escape')pause()
 else if(/^[1-8]$/.test(e.key)){let c=game.hand[+e.key-1];if(c)toggle(c.id)}
 else if(e.key.toLowerCase()==='d')discard()
 else if(e.key.toLowerCase()==='w')wild()
 else if(e.key==='Enter'){e.preventDefault();cashIn()}
})
newGame()
