import * as T from 'three'
import {Batch,color as c,hub,Point} from './parts'
import {upper,lower,A,B} from './motion'
export function arm(g:T.Group,s:number,id:number){
 const a=new Batch(g,id)
 a.oval([0,0,0],[78,78,76],c.black)
 // Coaxial shoulder bearing visible from the front and rear.
 for (const k of [-1,1]){
   a.cyl([0,0,k*54],56,21,c.joint,'z')
   a.ring([0,0,k*65],50,4,c.titanium,'z')
   a.cyl([0,0,k*69],43,12,c.rubber,'z')
   a.ring([0,0,k*75],36,2,c.chrome,'z')
   a.cyl([0,0,k*77],30,6,c.dark,'z')
   a.cyl([0,0,k*81],22,4,c.joint,'z',22,14)
   a.ring([0,0,k*83],15,1.3,c.titanium,'z')
   a.cyl([0,0,k*84],10,4,c.titanium,'z')
   for(let i=0;i<6;i++)a.cyl([38*Math.sin(i*Math.PI/3),38*Math.cos(i*Math.PI/3),k*76],2,6,c.chrome,'z',2,6)
 }
 a.cyl([0,-112,0],39,133,c.carbon)
 a.cyl([0,-90,0],53,12,c.titanium)
 a.cyl([0,-100,0],54,6,c.black)
 a.loft([[-91,51,51,0,s*14],[-81,58,58,0,s*12],[-36,68,69,0,s*10],[12,73,78,0,s*9],[51,58,65,0,s*9],[74,31,45,0,s*10],[80,14,21,0,s*12]],c.pearl,.8,s>0?[34,146]:[-146,-34],(t,i,v)=>{v[1]+=i<3?Math.cos(t)**2*(3-i)*6:0},32)
 a.loft([[-98,47,49,0,s*16],[-92,51,52,0,s*14]],c.dark,.8,s>0?[34,146]:[-146,-34],(t,_i,v)=>v[1]+=17*Math.cos(t)**2,20)
 a.cyl([s*80,10,0],19,4,c.titanium,'x')
 a.cyl([s*83,10,0],16,4,c.joint,'x')
 a.cyl([s*86,10,0],11,4,c.dark,'x')
 a.box([s*84,-27,0],[3,5,23],c.orange,1.5,[0,0,s*-4])
 a.done()
}
export function bicep(g:T.Group,s:number,id:number){
 const a=new Batch(g,id+2)
 a.cyl([0,-199,0],43,159,c.joint)
 a.cyl([0,-116,0],53,28,c.carbon)
 a.cyl([0,-116,0],55,7,c.chrome)
 a.loft([[-261,38,42],[-251,43,48],[-226,47,51],[-155,54,57],[-123,53,54],[-113,48,50]],c.pearl,.75,[-180,180],(t,i,v)=>v[1]+=Math.cos(t)**2*(i<2?22:0))
 for(let k=0;k<3;k++)a.box([s*53,-150-k*10,0],[5,5,28],c.shade,2,[-11,0,-s*6])
 a.box([s*51,-183,0],[5,6,26],c.orange,2,[-11,0,-s*6])
 a.wire([[s*34,-124,43],[s*37,-155,45],[s*30,-211,45],[s*18,-230,48]],1.6,c.titanium)
 a.cyl([s*30,-142,47],3.4,9,c.dark,'z',3.4,8)
 a.wire([[s*25,-123,-50],[s*20,-175,-49],[s*17,-222,-48],[s*25,-264,-29]],1.8,c.side)
 a.cyl([0,-upper,0],48,71,c.black,'x')
 a.cyl([0,-upper,0],42,86,c.dark,'x')
 hub(a,41*s,-upper,0,38,s)
 hub(a,-40*s,-upper,0,35,-s)
 a.done()
}
export function forearm(g:T.Group,s:number,id:number){
 const a=new Batch(g,id+3)
 a.cyl([0,-146,0],33,196,c.joint)
 a.box([0,-47,-2],[52,66,66],c.black,12)
 a.cyl([0,-57,0],49,21,c.titanium)
 a.loft([[-233,33,35,1],[-220,39,40],[-151,53,50],[-98,58,56],[-61,54,52],[-52,48,48]],c.pearl,.72,[-180,180],(t,i,v)=>{v[1]+=(i>3?-1:1)*Math.cos(t)*(i<2?8:6);v[0]+=s*(i===3?4:2)})
 a.cyl([0,-224,0],37,10,c.side)
 a.cyl([0,-240,0],32,25,c.black)
 a.cyl([0,-247,0],35,8,c.titanium)
 a.cyl([0,-257,0],28,18,c.joint)
 a.cyl([0,-261,0],32,4,c.chrome)
 a.wire([[s*28,-60,46],[s*43,-83,44],[s*44,-130,36],[s*33,-187,32],[s*31,-222,23]],1.4,c.side)
 a.box([s*59,-111,0],[7,89,19],c.joint,3,[0,0,-s*5])
 a.box([s*63,-101,0],[5,56,10],c.orange,2,[0,0,-s*5])
 for(const i of [0,1])a.cyl([s*(65-i*6),-80-64*i,16],3,4,c.shade,'x',3,8)
 a.cyl([0,-lower,0],27,12,c.black)
 a.done()
}
// Wrist and four parallel segmented fingers, plus an opposing thumb.
export function palm(g:T.Group,s:number,id:number){
 const a=new Batch(g,id+4)
 a.oval([0,-10,0],[27,25,30],c.black)
 a.box([0,-55,0],[39,88,86],c.carbon,14)
 a.loft([[-94,17,43],[-84,21,49],[-51,21,46],[-19,18,35],[-14,14,27]],c.pearl,.56,[-180,180],(_t,i,v)=>v[0]+=s*[6,8,8,5,4][i],24)
 a.box([-s*17,-63,0],[9,62,72],c.rubber,4)
 a.box([s*29,-62,0],[4,30,37],c.side,1)
 a.box([s*31,-62,0],[3,25,31],c.dark,1)
 a.box([s*34,-62,0],[2,3,16],c.led)
 for (const k of [-1,1])a.cyl([s*27,-82,k*33],3,4,c.titanium,'x',3,8)
 let pt:Point=[s*2,-31,30]
 for(const [dx,dy,dz] of [[-6,16,28],[-6,28,7],[0,26,-3]]){
  const next:Point=[pt[0]+dx*s,pt[1]-dy,pt[2]+dz]
  a.oval(pt,[12,12,13],c.black,12);a.turn(pt,next,11,c.titanium,10)
  a.turn([pt[0]+3*s,pt[1]-3,pt[2]+4],[next[0]+5*s,next[1]+4,next[2]+1],9,c.ivory,8)
  pt=next
 }
 a.oval(pt,[9,10,10],c.joint,12)
 a.done()
}
export function fingers(g:T.Group,s:number,id:number){
 const a=new Batch(g,id+4)
 for(let i=0;i<4;i++){
   const z=-34.5+23*i,l=[.75,.94,1,.92][i]
   let pt:Point=[0,0,z]
   for(let j=0;j<3;j++){
     const h=[40,29,24][j]*l
     const angle=j*.13
     const end:Point=[pt[0]-s*h*Math.sin(angle),pt[1]-h*Math.cos(angle),z+(i-1.5)*(j+1)*.88]
     a.cyl(pt,10,19,c.black,'z',10,12)
     a.cyl(pt,6,20,c.chrome,'z',6,10)
     a.box([(pt[0]+end[0])/2,(pt[1]+end[1])/2,(pt[2]+end[2])/2],[16,h-3,17],c.dark,3,[0,0,-s*angle*57],1)
     a.box([(pt[0]+end[0])/2+s*7,(pt[1]+end[1])/2-1,(pt[2]+end[2])/2],[8,h-10,16],j===2?c.side:c.ivory,2.5,[0,0,-s*angle*57],1)
     pt=end
   }
   a.oval(pt,[8,9,8],c.black,10)
 }
 a.done()
}
export function thigh(g:T.Group,s:number,id:number){
 const a=new Batch(g,id)
 a.oval([0,-32,-4],[78,102,79],c.black)
 a.cyl([0,-24,0],70,139,c.joint,'x')
 hub(a,s*65,-24,0,63,s)
 a.cyl([0,-240,0],55,310,c.carbon)
 a.cyl([0,-105,-5],72,29,c.titanium)
 a.loft([[-386,55,57],[-371,62,72],[-277,69,86,0],[-187,79,99,-9],[-113,81,95,-8],[-66,78,88,-2],[-39,72,79,-6]],c.pearl,.73,[-180,180],(t,i,v)=>{
  if(i<2)v[1]+=26*Math.abs(Math.cos(t))**4
  if(i>=4)v[1]-=Math.pow(Math.abs(Math.sin(t)),2)*(i-3)*16
 },48)
 a.loft([[-367,56,73],[-320,64,81,3],[-181,80,100,-8],[-117,83,98,-8],[-36,76,80,-11]],c.ivory,.70,[-51,51],(t,i,v)=>{v[1]+=i===0?17*Math.abs(Math.cos(t)):i===4?-66*Math.sin(t)**2:0},22)
 a.wire([[s*59,-73,48],[s*70,-120,57],[s*66,-190,66],[s*58,-280,64],[s*49,-350,53],[s*42,-363,53]],1.9,c.side)
 a.wire([[-s*43,-112,-85],[-s*42,-201,-95],[-s*32,-278,-74],[-s*22,-340,-71]],2,c.side)
 // The seam follows the edge of the white insert, then turns in near the knee.
 for(const d of [-1,1]){
   a.wire([[d*59,-86,68],[d*66,-121,65],[d*65,-181,66],[d*56,-279,65],[d*49,-326,59],[d*35,-345,68]],1.45,c.titanium,18)
   a.cyl([d*46,-125,82],4.8,9,c.titanium,'z',4.8,12)
   a.cyl([d*46,-125,87],2.3,2,c.black,'z',2.3,6)
 }
 a.box([0,-328,83],[41,8,5],c.orange,2,[6,0,0])
 a.box([s*76,-189,-37],[10,137,30],c.dark,5,[0,s*11,-s*5])
 for(let k=0;k<4;k++)a.box([s*82,-152-13*k,-38],[6,5,20],c.black,1.8,[0,s*12,-s*5])
 a.cyl([0,-A,0],66,109,c.black,'x')
 a.cyl([0,-A,0],62,125,c.titanium,'x')
 for(const k of [-1,1])hub(a,k*61,-A,0,54,k)
 a.done()
}
export function shin(g:T.Group,s:number,id:number){
 const a=new Batch(g,id+3)
 a.cyl([0,-206,-7],43,349,c.dark)
 a.box([0,-24,43],[72,104,61],c.carbon,22,[-15,0,0])
 a.box([0,-15,62],[48,78,21],c.dark,9,[-12,0,0])
 a.box([0,-18,73],[32,51,5],c.joint,2,[-12,0,0])
 a.loft([[-385,39,48,0],[-371,46,53],[-288,50,62,-1],[-180,60,79,-12],[-129,65,88,-18],[-87,64,80,-10],[-50,60,65,-4]],c.pearl,.76,[-180,180],(t,i,v)=>{
   if(i<2)v[1]+=19*Math.cos(t)**2
   if(i>4)v[1]-=i===6?22*Math.cos(t)*Math.cos(t):0
 })
 a.loft([[-337,36,56,4],[-318,46,60,3],[-195,56,71,1],[-125,62,76,2],[-72,60,77,3],[-50,54,68,8]],c.ivory,.73,[-52,52],(t,i,v)=>{if(i===5)v[1]-=25*Math.sin(t)**2},20)
 for(const d of [-1,1])a.wire([[d*49,-85,55],[d*52,-127,56],[d*45,-212,53],[d*39,-295,46],[d*25,-331,52]],1.6,c.titanium)
 a.loft([[-301,51,61,-3],[-288,53,63,-1],[-183,63,81,-12],[-166,64,84,-15]],c.joint,.74,s>0?[63,89]:[-89,-63],(t,i,v)=>v[1]+=(i<2?1:-1)*34*Math.cos(t),14)
 a.box([s*58,-227,14],[4,85,7],c.titanium,2,[0,0,-s*5])
 for(const d of [-1,1])a.cyl([d*35,-108,72],3.6,9,c.shade,'z',3.6,8)
 a.box([0,-304,64],[23,4,4],c.titanium,1) 
 a.loft([[-301,51,60,-4],[-230,58,70,-11],[-145,66,88,-19],[-122,66,88,-22]],c.dark,.74,[146,214],undefined,15)
 for(let i=0;i<5;i++)a.box([0,-155-i*11,-106+i*4],[48,5,5],c.black,1,[19,0,0])
 a.box([s*59,-149,-44],[15,115,36],c.titanium,6,[3,0,-s*4])
 a.box([s*67,-150,-45],[5,82,21],c.joint,2,[3,0,-s*4])
 for(let j=0;j<5;j++)a.box([s*70,-129-j*11,-43],[3,3,16],c.dark,1)
 a.cyl([0,-B+47,0],44,41,c.joint)
 a.cyl([0,-B+30,0],46,13,c.chrome)
 a.cyl([0,-B,0],46,105,c.dark,'x')
 hub(a,s*52,-B,0,38,s)
 a.done()
}
export function foot(g:T.Group,s:number,id:number){
 const a=new Batch(g,id+4)
 a.box([0,-36,5],[98,52,106],c.titanium,15)
 a.loft([[-105,62,130,47],[-98,69,137,47],[-80,70,139,48],[-74,70,134,48]],c.rubber,.4)
 a.loft([[-85,69,136,48],[-78,72,139,48],[-72,72,138,48],[-66,69,136,46]],c.dark,.4)
 a.loft([[-70,68,136,45],[-59,69,135,45],[-45,68,123,44],[-27,59,79,10],[-14,52,61,-8]],c.pearl,.49)
 a.loft([[-66,70,78,109],[-55,70,77,109],[-43,65,63,103],[-32,58,46,81]],c.ivory,.49,[-110,110],undefined,26)
 a.wire([[-65,-48,108],[-50,-38,111],[0,-34,113],[50,-38,111],[65,-48,108]],2,c.carbon)
 a.box([0,-21,78],[99,9,46],c.carbon,4,[17,0,0])
 a.box([0,-23,91],[87,9,16],c.titanium,3,[16,0,0])
 a.box([s*65,-63,8],[10,13,87],c.black,3)
 a.box([s*72,-63,10],[4,4,45],c.led,1)
 for(let i=0;i<9;i++)a.box([0,-102,-56+i*25],[109,6,9],c.black,2)
 a.done()
}