// Pixel theatre study, native resolution 400 x 248.
const C=document.querySelector('canvas'),g=C.getContext('2d')
const ink='#201a33',cream='#fff0c1',sun='#ffce55',rose='#ff7581',teal='#74f0cc',blue='#579aff'
function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function T(s,x,y,c=cream,size=8){g.textAlign='center';g.fillStyle=c;g.font='bold '+size+'px monospace';g.fillText(s,x,y)}
function art(pic,pal,x,y,s=1){
 pic.forEach((row,j)=>[...row].forEach((ch,i)=>{if(pal[ch])R(x+i*s,y+j*s,s,s,pal[ch])}))
}
function glint(x,y,c){R(x-2,y,5,1,c);R(x,y-2,1,5,c)}
function light(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'#ffb05400');R(x-r,y-r,2*r,2*r,f)}
function person(x,y,who,gear=[],step=0){
 let bea=who==='bea',doll=who==='doll',s=doll?1:2
 let hair=bea?'#56324d':doll?'#fd935a':'#78384c',shirt=bea?'#ee617c':doll?'#f371a5':gear[2]?'#63768a':'#159b9a'
 g.save();g.translate(Math.round(x),Math.round(y))
 R(-5*s,-s,10*s,s,'#25163766')
 if(bea||doll){R(-6*s,-11*s,3*s,5*s,hair);R(4*s,-11*s,3*s,5*s,hair);R(-5*s,-11*s,2*s,s,sun)}
 art(['...hhhhh...','..hghhhhh..','.hhhhhhhhh.','.hhffhffhh.','.hffkffkfh.','..ffkffkf..','...frrff...','..sssssss..','.fsstttssf.','.fsstttssf.','...sssss...','...bb.bb...','...kk.kk...'],{f:bea?'#bd674d':'#ffb278',g:bea?'#8f495b':'#b95142',h:hair,k:ink,r:'#e88169',s:shirt,t:gear[1]?'#c3cad0':sun,b:'#493556'},-5*s,-13*s,s)
 if(step)R(-4*s,-s,3*s,s,ink)
 if(who==='pip'){
 if(!gear[1]){R(-8,-11,18,3,rose);R(-14,-13,7,3,rose);R(-17,-15,4,3,sun)}
 if(!gear[0]){R(-12,-12,6,6,'#ffcf98');R(-13,-14,8,3,'#da8444');R(-13,-7,8,5,'#ff7b99');R(-8,-10,1,1,ink)}
 if(gear[0]){R(-7,-12,4,5,blue);R(-6,-11,2,2,cream)}
 if(gear[2]){R(-8,-25,17,5,'#435c83');R(-8,-22,21,3,'#677f98');R(-1,-24,3,2,cream)}
 }
 g.restore()
}
function deck(x,y,w,c='#c1674e'){
 R(x,y,w,10,ink);R(x,y,w,7,c);R(x,y,w,2,'#ffd392');R(x+2,y+5,w-4,2,'#773c44')
 for(let j=x+4;j<x+w-3;j+=12)R(j,y+3,2,1,ink)
}
function windowPane(x,y){
 R(x-4,y-4,57,79,'#503250');R(x-2,y-2,53,75,'#df8e64')
 for(let j=0;j<7;j++)R(x,y+j*10,49,10,['#51568f','#756298','#ac739b','#e08689','#ffac79','#ffce83','#ffd78f'][j])
 for(let i=0;i<8;i++){let h=7+i*19%14;R(x+i*6,y+70-h,7,h,'#704673');R(x+i*6+2,y+72-h,2,4,sun)}
 glint(x+13,y+15,cream);glint(x+38,y+24,cream)
 R(x+23,y,3,70,'#aa554b');R(x,y+33,49,3,'#bd6551');R(x-5,y+70,59,5,'#ffc386')
 for(let i=0;i<9;i++)R(x-5+i*7,y-5,6,7+Math.sin(i)*3,i%2?'#c95157':'#ec7670')
}
function chip(x,y,b){
 R(x-6,y-4,13,9,ink);R(x-4,y-6,9,13,ink)
 R(x-5,y-3,11,7,b?'#236bd1':'#c72f47');R(x-3,y-5,7,11,b?'#236bd1':'#c72f47')
 for(let i of [-5,4]){R(x+i,y,2,1,'white');R(x,y+i,1,2,'white')}
 R(x-2,y,5,1,'white');if(b)R(x,y-2,1,5,'white')
}
const stationX=[45,124,201,278,345]
function furniture(k,x){
 let y=222
 R(x-14,y-2,28,2,'#261e36')
 if(k===0){R(x-16,y-15,4,15,'#974751');R(x-14,y-11,28,9,'#e4788b');R(x-14,y-5,28,3,'#ab546d');R(x-12,y-14,10,5,cream);R(x+13,y-12,3,12,'#974751')}
 if(k===1||k===2){R(x-9,y-14,18,13,'#6b8cac');R(x-12,y-16,24,5,'#9bced6');R(x-11,y-16,22,2,cream);R(x-1,y-22,3,6,'#82a1ba');R(x,y-23,6,3,'#a5cbce')
 if(k===2){R(x-9,y-22,5,6,rose);R(x-8,y-28,1,6,'#fff');R(x-8,y-29,3,2,teal)}}
 if(k===3){R(x-14,y-13,28,3,'#d7845f');for(let i of [-12,9])R(x+i,y-10,3,10,'#824758');for(let i=0;i<3;i++)R(x-7,y-15-i*3,14,2,cream)}
 if(k===4){R(x-10,y-12,20,12,'#c66441');R(x-11,y-14,22,4,'#ec9950');R(x-7,y-19,7,6,teal);R(x,y-21,6,7,rose);R(x-2,y-10,4,4,sun)}
}
function scene(state,t){
 let {equipped:e,doll,bridge,p,done,level,spin}=state
 R(0,0,400,248,'#574062')
 for(let i=0;i<400;i+=14){R(i,0,2,222,'#624869');for(let j=0;j<154;j+=26)R(i+7,j+6,2,3,'#775473')}
 R(0,160,400,62,'#42334f')
 for(let i=0;i<400;i+=10)R(i,160,1,62,'#533a56')
 R(0,159,400,4,'#a26360');R(0,218,400,4,'#ad6361')
 windowPane(24,49);windowPane(287,33)
 R(0,0,400,7,'#3c2946');R(0,7,400,2,'#9b5b59')
 for(let i=0;i<21;i++){
 let x=i*20,y=13+Math.abs(Math.sin(i*.32))*16
 R(x,y,1,4,ink);light(x,y+5,10,'#ffe79855');R(x-1,y+4,3,4,i%2?sun:cream)
 }
 for(let x of [100,187,264]){
 R(x,12,2,44,ink);R(x-5,54,12,5,'#89464e');R(x-8,58,18,3,'#e8a55f');R(x-3,61,8,3,cream);light(x+1,63,38,'#ffcb6077')
 }
 R(350,12,50,69,'#342442')
 for(let i=0;i<6;i++)R(350+i*8,12,8,5,['#ea526a','#ff9753',sun,'#87cf81','#7098f0','#c183df'][i])
 for(let j=0;j<4;j++){R(350+j*2,17,4,62-j*14,'#bb3b59');R(396-j*2,17,4,62-j*14,'#c5455e')}
 T('SHOW',375,30,cream)
 person(371,80+Math.sin(t*4),'bea')
 deck(350,81,50);deck(209,81,46);deck(116,149,53)
 if(bridge)for(let j=0;j<10;j++)deck(254+j*10,81,10,'#4ba895')
 if(doll){deck(60,185,39,'#d76593');person(88,184,'doll')}
 for(let a of [[135,140],[225,72]]){
 R(a[0],a[1]-11,2,20,'#9c5e47');R(a[0]-12,a[1]-13,29,12,ink)
 T(a[0]===135?'SPIN':'BEA',a[0]+2,a[1]-4,sun)
 }
 for(let j=0;j<9;j++){let y=148-(t*32+j*8)%69;R(177+Math.sin(j*3+t)*8,y,2,4,'#b3ead4aa')}
 R(369,168,31,54,ink);R(371,170,27,52,'#284358');R(375,187,19,25,'#385977');R(391,202,3,3,sun)
 T('CLINIC',384,180,cream,7)
 for(let [i,x] of stationX.entries()){
 furniture(i,x)
 if(level>=0){if(!done[i])chip(x,184+Math.sin(t*3+i),true);else T('✓',x,186,teal,11)}
 }
 deck(0,222,400);R(0,232,400,16,ink)
 for(let [i,x] of stationX.entries())T(['BED','WASH','BRUSH','DISHES','TIDY'][i],x,243,done[i]?mintColor:cream)
 T('▶',385,243,goldColor)
 if(spin>0)for(let j=0;j<7;j++)glint(p.x+Math.sin(t*15+j)*16,p.y-8+Math.cos(j+t*8)*10,j%2?rose:teal)
 person(p.x,p.y,'pip',e,p.moving&&Math.sin(t*22)>0)
}
const mintColor=teal,goldColor=sun
