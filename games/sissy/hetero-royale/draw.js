// The stage, cast and every ornament are built from vector primitives at runtime.
const make=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const pathD=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const circle=(x,y,r,fill,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const group=(tf,a,cls='')=>'<g transform="'+tf+'" class="'+cls+'">'+a+'</g>'
const shine=(x,y,r)=>group('translate('+x+' '+y+') scale('+r+')',pathD('M0 -1Q.08 -.06 1 0Q.06 .09 0 1Q-.08 .07 -1 0Q-.08 -.08 0 -1','#fffcc9'))
const caps=(x,y,str,size,len,fill,stroke='none',sw=0,f='Georgia')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="'+f+'" font-weight="900" font-size="'+size+'" textLength="'+len+'" lengthAdjust="spacingAndGlyphs" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" paint-order="stroke">'+str+'</text>'
function head(id,shock=false){
 const palettes=[
 ['#c3784a','#34192b','#db3f57','#12625c'],['#925034','#1d142c','#31dc9f','#ba2674'],['#ffd0a4','#bc371c','#3750ad','#912048'],
 ['#be7147','#d6d4df','#aa73d8','#751d40'],['#f4af72','#097698','#ffd54d','#5f2ea2'],['#c98b65','#25182f','#e86232','#c78634'],
 ['#ffb676','#351528','#fff1d2','#741144'],['#a35a3d','#ffc648','#2ba7d5','#5f2a9c']]
 let [skin,hair,shirt]=palettes[id],black='#301326',rouge='#a92345',gold='#ffd164',host=id>=6,glam=[1,2,5,7].includes(id)
 let back='',front=''
 if(id===1||id===0){
 let curl=(a,b,i)=>circle(a,b,i,hair,black,1)+pathD('M'+(a-4)+' '+b+' q2 -6 8 -5','none','#ad798061',1.8)
 back=make(15,i=>curl(50+Math.cos(i*.38-1)*32,38+Math.sin(i*.38-1)*31,id?14:7))
 front=make(9,i=>curl(21+i*7,29-10*Math.sin(i*.44),id?10:7))
 }else if(id===7){
 back=pathD('M17 81Q-5 72 6 54Q-4 35 13 27Q7 7 28 6Q45 -10 59 3Q84 -5 87 18Q106 24 96 48Q105 67 86 82Z',hair,black,2)
 front=pathD('M16 50Q1 23 23 16Q40 -5 75 13Q85 17 89 29Q81 24 82 48L72 34Q61 28 57 23Q47 37 29 33Z',hair,black,1.4)+pathD('M19 24Q39 28 46 12M28 17Q44 8 61 10M67 16Q78 18 80 28M15 46Q4 59 17 65','none','#fff6ae',2.8)
 }else if(id===5){
 back=pathD('M7 79L12 34C17 -1 78 -5 86 26L94 78Q49 93 7 79',hair,black,2)
 front=pathD('M14 50L17 23Q40 0 76 18L86 52L74 32L42 34L38 25L35 35L24 36L22 53Z',hair)+pathD('M25 25Q41 11 67 19','none','#793d72',2)
 }else{
 back=circle(50,41,33,hair,black,2)
 front=pathD(id===2?'M17 49L9 29L21 30L15 17L31 21L39 6L46 14L67 4L66 12L84 12L76 23L89 28L79 48L69 25L51 36L53 27L27 39L25 52Z':
 'M16 49Q8 25 21 21C3 6 47 -5 64 6Q79 7 76 17Q91 18 80 51L73 41L67 23Q48 34 27 26L24 47Z',hair,black,1.6)+pathD('M22 18Q34 7 53 10M34 22Q46 23 64 13M74 24L78 34','none','#fff3bf66',3)
 }
 const eyes=make(2,i=>group(i?'translate(100 0) scale(-1 1)':'',
 pathD(glam?'M24 39Q32 29 45 39Q31 34 24 39':'M26 37Q37 32 45 38L44 40Q35 36 26 40Z',black,black,1)+
 (id===7&&i?pathD('M27 44Q34 49 43 43','none',black,2.4):
 group('',pathD('M27 45Q34 38 43 44Q39 52 27 45','#fff6da',black,1)+circle(36+(i?-1:1),44,3.1,black)+circle(37,43,1,'white'),'blink'))+
 (glam?pathD('M23 41L28 45Q34 39 42 43Q34 37 27 42Z',black,black,.7):'')+
 (id===4?circle(35,45,11,'#ebffff25','#ffda7c',2):'')+
 (glam?circle(17,61,3,gold,black,1)+pathD('M17 63L22 70L17 77L12 70Z',gold,black,1)+shine(16,69,3):'')))
 return back+pathD('M12 105Q15 85 39 81L39 66L61 66L61 81Q85 82 90 105Z',skin,black,1.7)+
 pathD('M2 106Q6 84 33 80L50 95L67 80Q93 83 99 106Z',shirt,black,1.6)+
 circle(20,50,6,skin,black)+circle(80,50,6,skin,black)+
 pathD('M19 36Q21 12 50 13Q78 12 81 36L77 60Q74 73 59 81Q49 85 40 81Q24 72 22 58Z',skin,black,1.7)+
 pathD('M25 31L26 49Q27 75 54 82Q29 81 22 59L20 39Z','#7222364d')+
 pathD('M49 43L46 54L50 56L55 54','none','#70223a99',1.3)+circle(30,55,4,'#e1305944')+circle(69,55,4,'#e1305944')+
 front+eyes+
 (id===3?pathD('M23 51L37 63L50 60L66 63L77 51Q77 81 50 86Q24 81 23 51',hair,black):'')+
 (id===0||id===3?pathD('M34 62Q40 55 50 57Q59 55 66 62L50 60Z',hair,black,1):'')+
 (shock?circle(50,68,9,black,rouge,2):host?
 pathD('M30 59Q48 63 70 58Q65 78 49 77Q35 76 30 59',black,glam?'#eb3161':'#9a3931',2)+pathD('M33 60Q49 65 67 60L63 66Q48 71 37 66Z','#fffef2')+pathD('M41 74Q50 68 59 74Q50 78 41 74','#ff6376')+shine(61,62,7):
 glam?pathD('M36 62Q44 59 50 61Q54 59 65 61Q51 76 36 62',rouge,'#6f1929',1)+pathD('M40 63L61 62Q50 67 40 63','white'):
 pathD('M37 63Q51 67 63 61Q52 76 37 63','white',black,1.3))
}
function portrait(i){return '<svg viewBox="0 0 100 100" aria-hidden="true">'+circle(50,50,50,['#1f9998','#e15a92','#5d4eb6','#a9446a','#7f44ac','#d5a248','#871245'][i])+head(i)+'</svg>'}
function showpiece(end){
 const id=end?'P':'H',paint=v=>'url(#'+id+v+')'
 const grad=(v,colors)=>'<linearGradient id="'+id+v+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const gold=paint('gold'),dark='#350926',pink='#ff348a',rain=['#ff4266','#ff9035','#ffd733','#46eb9f','#379bff','#be6ef9']
 function host(i){
 let left=i===6
 let bust=pathD('M-3 167L0 122Q0 90 32 83L50 100L70 83Q100 88 104 126L108 167Z',left?'#feeacf':'#2248bc',dark,2)
 bust+=head(i,end&&left)
 if(left)bust+=pathD('M18 90L38 127L50 152L35 88L50 94L64 88L50 152L82 91L75 119L68 120L70 127L50 156L29 124L33 119L21 116Z','#fffef1',dark,1.1)+pathD('M50 95L33 88L34 105L50 99L65 105L67 88Z',pink,dark,1)+circle(50,97,5,gold,dark)+pathD('M34 104Q50 154 66 104','none','#bc7a15',1.6)+caps(50,146,'✝',18,12,gold,dark,1)
 else bust+=make(30,j=>group('translate('+(j%2?17+j*.48:85-j*.48)+' '+(83+j*2.35)+') rotate('+(j%2?-44:42)+')',pathD('M0 10Q-19 2 -12 -24Q0 -18 4 2Q9 -12 11 -19Q19 3 0 10',j%3?'#fb3894':'#df1964','#941346',.7)+pathD('M-10 -19L0 6','none','#ff94ba',1.1)))
 if(left)bust+=group('translate(78 113) rotate(23)',pathD('M-4 -9H4L3 38H-3Z',gold,dark,1)+circle(0,-12,10,gold,dark)+make(5,j=>pathD('M-7 '+(j*3-18)+'h14','none','#774d24',.7))+circle(0,12,8,'#feb47a',dark,1)+make(3,j=>pathD('M-3 '+(j*3+9)+'l8 1','none','#9b4b38',.8)))
 else bust+=group('translate(15 111)',circle(0,9,9,'#a35a3d',dark)+circle(0,0,14,gold,dark)+circle(0,0,11,end?'#ac38d2':'#196ee9','#fff',1.5)+caps(0,5,end?'♥':'+',15,11,'white'))
 return group('translate('+(left?-12:1110)+' 116) scale(3.35)',bust,'host')
 }
 let bg='<defs>'+grad('gold',['#fffbd9','#fff998','#f4bd39','#b45807','#fff19d','#e38d11','#ffe17b'])+grad('sky',['#150846','#55106a','#fc2168','#20093b'])+grad('cloth',['#088065','#093c38','#031f26'])+grad('gem',['#ff5db9','#b1136a','#6e0e53','#410830'])+grad('rain',rain)+'</defs>'
 bg+=pathD('M0 0H1440V810H0Z',paint('sky'))+make(48,i=>group('translate(720 352) rotate('+i*7.5+')',pathD('M0 0L-30 -900H30Z',end?rain[i%6]+'55':'#f7acff22')))
 bg+=make(16,i=>group('translate('+i*96+' 0)',pathD('M0 530V172Q0 73 48 36Q96 73 96 172V530Z','#22144699',gold,9)+pathD('M11 529V172Q10 87 48 53Q86 91 85 172V530Z','none','#ff56af',5)+pathD('M48 54V400M9 157H88','none','#fdba6077',4)))
 bg+=make(96,i=>shine(i*151%1440,i*83%550,4+i%9))
 bg+=make(2,j=>group(j?'translate(1440 0) scale(-1 1)':'',make(9,i=>pathD('M'+(330-i*31)+' -10Q170 130 0 '+(270+i*21)+'V0Z',i%2?'#9b0948':'#5f0648',gold,4))+make(17,i=>circle(i*18,256-i*14,7,gold))))
 bg+=host(6)+host(7)
 const badge='M316 293 Q305 219 386 215L432 165Q709 61 1008 165L1054 215Q1135 219 1124 293L1110 449Q1115 495 1053 508L952 529L720 617L488 529L387 508Q325 495 330 449Z'
 bg+=pathD(badge,paint('gem'),dark,40)+pathD(badge,'none',gold,28)+'<path d="'+badge+'" stroke="#8b3905" stroke-width="16" fill="none"/><path d="'+badge+'" fill="none" stroke="#fff9b8" stroke-linecap="round" stroke-width="10" stroke-dasharray="1 23" class="bulbs"/>'
 bg+=circle(720,109,91,gold,dark,7)+circle(720,109,80,'#3c124d')+make(36,i=>group('translate(720 109) rotate('+10*i+')',pathD('M0 0L-3 -74H3Z','#ffa920aa')))
 bg+=end?circle(720,109,62,paint('rain'),'white',4)+make(5,i=>pathD('M670 '+(74+i*17)+'Q720 '+(101+i*17)+' 770 '+(74+i*17),'none','#fff8',3)):pathD('M707 39H733V74H765V99H733V170H707V99H675V74H707Z',gold,dark,6)
 bg+=caps(720,218,end?'✦    THE GUESTS PRESENT    ✦':'✦    PASTOR CASH PRESENTS    ✦',22,427,'#fff2ba')
 ;[end?'PRIDE':'HETERO','ROYALE'].forEach((w,i)=>{
 let y=350+143*i,L=i?740:715
 bg+=make(5,n=>caps(720,y+16-n*3,w,157,L,n?'#ba5013':'#280629',n?'#5c160d':'#360b32',13))
 bg+=caps(720,y,w,157,L,end?paint('rain'):gold,'#fff7b5',5)
 })
 bg+=make(12,i=>shine(395+i*57,245+i*79%249,10+i%6))
 bg+=pathD('M-40 676Q720 425 1480 676V840H-40Z',paint('cloth'),dark,64)+pathD('M-40 676Q720 425 1480 676','none',gold,44)+pathD('M-40 705Q720 454 1480 705','none','#fce677',4)
 bg+=make(2,j=>group(j?'translate(1440 0) scale(-1 1)':'',make(6,k=>group('translate('+(26+k*69)+' '+(770+k%2*37)+')',make([13,9,16,6,10,4][k],n=>'<ellipse cy="'+(-n*10)+'" rx="51" ry="15" fill="'+(end?'#ae1ecb':k%3===0?'#2261db':k%3===1?'#e9254a':'#dca528')+'" stroke="#2e122e" stroke-width="2"/><ellipse cy="'+(-n*10)+'" rx="45" ry="13" fill="none" stroke="white" stroke-width="4" stroke-dasharray="9 12"/>')))))
 return '<svg viewBox="0 0 1440 810" role="img" aria-label="'+(end?'Pride Royale':'Hetero Royale')+'">'+bg+'</svg>'
}
function drawShow(){
 $('showcase').innerHTML=showpiece(false)
 $('finale').innerHTML=showpiece(true)
}
function stamp(line1,line2,c){
 return '<svg viewBox="0 0 180 104"><g opacity=".9">'+
 pathD('M90 14Q65 32 9 23L24 40L14 47L36 59L27 64L54 75L90 88L126 75L153 64L144 59L166 47L156 40L171 23Q115 32 90 14Z','#17092766',c,1.8)+
 pathD('M22 30L48 37M30 46L45 48M40 60L52 59M158 30L132 37M150 46L135 48M140 60L128 59','none',c,2)+
 circle(90,51,43,'#0e0828bb',c,3)+circle(90,51,38,'none',c,1)+shine(90,24,7)+
 caps(90,50,line1,19,66,c)+caps(90,65,line2,11,53,c,'none',0,'monospace')+
 '</g></svg>'
}
