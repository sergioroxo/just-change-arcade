'use strict'
const svg=(v,s)=>'<svg viewBox="'+v+'" aria-hidden="true">'+s+'</svg>'
const c=(x,y,r,f,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const p=(d,f,s='none',w=1)=>'<path d="'+d+'" stroke-linejoin="round" stroke-linecap="round" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const tr=(a,s)=>'<g transform="'+a+'">'+s+'</g>'
const gold='#ffc550',light='#fff8c5',rose='#ff4380',black='#270f2c',aqua='#6efcdd'
function star(x,y,r){return tr('translate('+x+' '+y+') scale('+r+')',p('M0 -1L.16 -.15L1 0L.16 .15L0 1L-.16 .15L-1 0L-.16 -.15Z',light))}
function reverend(pride=false,aghast=false){
 const skin=pride?'#a3503b':'#ffb075',hair=pride?'#fff5b4':'#39173a'
 const jacket=pride?'#d449dd':'#ffefcc'
 const eyes=rep(2,i=>tr(i?'translate(154 0) scale(-1 1)':'',p('M48 54Q61 41 71 52Q57 48 48 54Z',hair,black,1.3)+p('M48 61Q60 51 70 60Q59 70 48 61',light,black,2)+c(57,60,4,black)+c(56,58,1.4,'white')+p('M45 73L51 69M44 69L48 67','none','#873b49',1.4)))
 return svg('0 0 154 136',
 c(76,68,64,pride?'#73339a':'#793452',gold,3)+rep(22,i=>tr('rotate('+i*360/22+' 76 68)',c(76,10,2.1,light)))+
 p('M2 136L9 112L53 91H96L144 113L153 136Z',jacket,black,3)+
 p('M32 105L62 136H90L122 105L113 121L101 120L97 136H56L38 120L45 118Z',gold,black,2)+
 (pride?rep(16,i=>c(77+47*Math.cos(i*.39),55+38*Math.sin(i*.39),17,hair,black,2)):'')+
 c(37,71,10,skin,black,2)+c(116,71,10,skin,black,2)+
 p('M37 45Q45 12 77 17Q119 20 117 61L111 86Q100 111 75 110Q45 107 37 75Z',skin,black,3)+
 p('M37 69Q20 35 33 32Q8 8 62 8Q104 -3 109 18Q136 16 117 74L108 54L104 32Q77 46 45 38L42 68Z',hair,black,3)+
 p('M32 24Q47 11 80 13M44 30Q77 32 94 18M111 27Q122 28 116 40','none',pride?'#ffb64f':'#935577',4)+eyes+
 p('M75 61L70 73L81 74','none','#863544',2)+
 (aghast?c(76,91,12,black,'#be3c4e',2):p('M49 78Q74 86 103 77Q94 105 74 102Q56 99 49 78',black,'#ae2537',3)+p('M51 79Q78 86 101 78L95 87Q72 94 56 86Z','white')+p('M64 98Q74 90 86 98Q75 104 64 98',rose)+star(91,83,10))+
 p('M76 117L54 109V130L77 121L99 130V108Z',rose,black,2)+c(76,119,7,gold,black,2)+
 tr('rotate(20 124 105)',p('M120 105H128V139H120Z',gold,black,2)+c(124,99,14,gold,black,3)+rep(5,i=>p('M114 '+(91+i*4)+'h20','none','#9e511a',1.5)))+
 star(116,95,9)+star(22,108,9))
}
function court(r,s){
 let face=r===12?'#955347':r===13?'#e59255':'#f3bf85',accent=[black,'#c73b56','#205e75','#be3c40'][s]
 const top=p('M3 47L7 28L22 21H40L53 28L57 47Z',accent,black,1.6)+p('M12 30L29 47L47 28L42 42L30 47L15 41Z',gold)+
 c(30,25,17,face,black,1.6)+
 (r===12?p('M13 38Q0 1 32 8Q53 6 49 41L41 40L42 22L20 16L19 37Z',black):r===13?p('M14 24L19 33L29 31L40 33L46 24Q46 41 30 47Q13 41 14 24Z',black):p('M13 22Q4 6 31 7L42 5L49 25L40 18L25 20L19 15Z',black))+
 p('M20 24h6M34 24h6M30 24L28 29H32','none',black,1.4)+c(24,26,1.5,black)+c(36,26,1.5,black)+p('M25 33Q30 38 35 33Z',rose,black,1)+
 p('M15 5L24 11L30 2L36 11L45 5L42 16H18Z',gold,black,1.5)+c(30,11,2.4,accent)
 return svg('0 0 60 96',top+tr('rotate(180 30 48)',top)+c(30,48,5,rose,black,1.5))
}
function cardArt(r,s){
 if(r>=11&&r<=13)return court(r,s)
 if(r===14)return '<span class="ace">'+suits[s]+'</span>'
 let dots=[]
 if([2,3].includes(r))dots.push([30,13],[30,83])
 else for(let y of r>=9?[10,35,61,86]:r>=6?[12,48,84]:[14,82])dots.push([12,y],[48,y])
 if([3,5,9].includes(r))dots.push([30,48])
 if([7,8,10].includes(r))dots.push([30,r===10?22:30])
 if([8,10].includes(r))dots.push([30,r===10?74:66])
 return svg('0 0 60 96',dots.map(([x,y])=>'<text x="'+x+'" y="'+(y+6)+'" fill="currentColor" text-anchor="middle" font-family="Georgia" font-size="21">'+suits[s]+'</text>').join(''))
}
