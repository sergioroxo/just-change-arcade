// Reachability check for platform layout. Sweep jump positions, speed and tap timing.
const dt=1/120
function landing(y,h,v,boost=0){
 let t=0,b=false
 for(let j=0;j<240;j++){
  if(boost&&t>=boost&&!b){v=-232;b=true}
  t+=dt;let prev=y;v+=640*dt;y+=v*dt
  if(prev<=h&&y>=h&&v>0)return t
 }
 return null
}
for(const [from,to] of [[222,185],[185,149],[149,81],[222,149],[81,81]]){
 let t=landing(from,to,-238)
 console.log(from,'to',to,'plain',t?'range '+(t*104).toFixed(1):'impossible')
}
let taps=[]
for(let j=1;j<=90;j++){
 let t=landing(149,81,-238,j/120)
 if(t)taps.push([j,t])
}
console.log('successful twirl taps',taps[0],taps.at(-1))
for(let speed of [86,94,104,115]){
 let valid=0,all=0
 for(let angle of taps){
 for(let launch=116;launch<=169;launch++){
 let x=launch+speed*angle[1];if(x>=206&&x<=257)valid++;all++
 }}
 console.log(speed,valid,all)
}
