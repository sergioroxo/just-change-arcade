'use strict'
const suits=['♠','♥','♣','♦'],ranks=['','','2','3','4','5','6','7','8','9','10','J','Q','K','A']
const tables=[
 ['The Baptism Buffet',380,'Five cards per hand. Hit quota to collect tips.'],
 ['The Confessional',700,'Face cards earn an extra $8 each before multiplying.'],
 ['The Holy Roller',1150,'Fasting Sunday. Only one redraw this table.'],
 ['The Family Plan',1900,'Two pair and full houses get ×1.5.'],
 ['The Revival Tent',3000,'Your last hand pays double.'],
 ['The Final Collection',4500,'Repeat a hand type here and its payout halves.']
]
const pays=[
 ['High card',10,1],['Pair',25,2],['Two pair',40,3],['Three of a kind',55,4],['Straight',70,5],['Flush',85,6],['Full house',110,7],['Four of a kind',155,9],['Straight flush',210,12],['Five of a kind',310,16]
]
// Commission contracts apply to the scored hand, including any licensed rank.
const shop=[
 ['bell','Bell Choir','+30 base for every hand.',4,'♬'],
 ['heart','Sacred Hearts','+25 base per heart.',4,'♥'],
 ['double','Two by Two','×1.7 with any repeated rank.',6,'Ⅱ'],
 ['court','Drama Queens','+2 multiplier per queen or king.',5,'♛'],
 ['royalty','Purple Patron','×1.6 on licensed hands.',6,'✹'],
 ['ladder','Stairway','×2 on straights and straight flushes.',5,'↗'],
 ['grace','Saving Grace','One more redraw per table.',3,'↺'],
 ['last','Last Supper','×2 on your last hand.',4,'Ⅲ'],
 ['small','Little Miracles','+16 base per rank from 2 to 6.',4,'✧'],
 ['angel','Angel Investor','+1 multiplier per Pride share, up to 6.',6,'✦'],
 ['clean','Clean Money','×1.8 on unlicensed hands.',5,'♜'],
 ['choir','Full Choir','+4 multiplier if all four suits appear.',4,'♣'],
 ['star','Star Witness','×1.5 per ace, up to two.',6,'★'],
 ['suit','Sunday Best','×2.5 on flushes and straight flushes.',4,'♦'],
 ['mercy','Infinite Mercy','One extra hand each table.',8,'∞']
]
const money=n=>'$'+n.toLocaleString('en-US')
function identify(cards){
 const groups=new Map()
 for(let c of cards)groups.set(c.r,(groups.get(c.r)||0)+1)
 const count=[...groups.values()].sort((a,b)=>b-a)
 const rr=[...groups.keys()].sort((a,b)=>a-b)
 const run=rr.length===5&&(rr[4]-rr[0]===4||rr.join()==='2,3,4,5,14')
 const flush=cards.every(c=>c.s===cards[0].s)
 return count[0]===5?9:run&&flush?8:count[0]===4?7:count[0]===3&&count[1]===2?6:flush?5:run?4:count[0]===3?3:count[0]===2&&count[1]===2?2:count[0]===2?1:0
}
function price(cards,g,wild=false){
 let id=identify(cards),[name,base,m]=pays[id],factor=1
 const parts=['Hand +'+base+' × '+m]
 const count=fn=>cards.filter(fn).length
 const val=cards.reduce((sum,c)=>sum+Math.min(c.r,10)+(c.r===14?1:0)+(c.foil?30:0),0)
 base+=val;parts.push('Cards +'+val)
 function add(label,n){if(n){base+=n;parts.push(label+' +'+n)}}
 function plus(label,n){if(n){m+=n;parts.push(label+' +'+n+' mult')}}
 function times(label,n){if(n!==1){factor*=n;parts.push(label+' ×'+n)}}
 if(g.level===1)add('Confessional',8*count(c=>c.r>=11&&c.r<=13))
 if(g.level===3&&[2,6].includes(id))times('Family',1.5)
 if(g.level===4&&g.hands===1)times('Revival',2)
 if(g.level===5&&g.seen.includes(id))times('Repeat',.5)
 for(let token of g.perks){
 let [key,n]=shop.find(v=>v[0]===token)
 switch(key){
 case 'bell':add(n,30);break
 case 'heart':add(n,25*count(c=>c.s===1));break
 case 'double':if(new Set(cards.map(c=>c.r)).size<5)times(n,1.7);break
 case 'court':plus(n,2*count(c=>[12,13].includes(c.r)));break
 case 'royalty':if(wild)times(n,1.6);break
 case 'ladder':if([4,8].includes(id))times(n,2);break
 case 'last':if(g.hands===1)times(n,2);break
 case 'small':add(n,16*count(c=>c.r<=6));break
 case 'angel':plus(n,Math.min(6,g.shares));break
 case 'clean':if(!wild)times(n,1.8);break
 case 'choir':if(new Set(cards.map(c=>c.s)).size===4)plus(n,4);break
 case 'star':times(n,1.5**Math.min(2,count(c=>c.r===14)));break
 case 'suit':if([5,8].includes(id))times(n,2.5);break
 }}
 let mult=+(m*factor).toFixed(4)
 let gross=Math.floor(base*mult+1e-7),cut=wild?Math.ceil(gross/4):0
 return {name,id,base,mult,gross,cut,net:gross-cut,parts}
}
function license(cards,g){
 let best=null
 for(let c of cards)for(let rank=2;rank<=14;rank++){
 if(c.r===rank)continue
 let a=price(cards.map(h=>h===c?{...c,r:rank}:h),g,true)
 if(!best||a.net>best.net)best={...a,card:c.id,old:c.r,rank,suit:c.s}
 }
 return best
}
function deck52(){return Array.from({length:52},(_,id)=>({id,r:2+id%13,s:Math.floor(id/13)}))}
function shuffle(a){
 let b=a.slice()
 for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
