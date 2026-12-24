import * as T from 'three'
import {Batch,hub,label,color as c,Point} from './parts'
const sides=[-1,1]
export function helmet(g:T.Group){
 const a=new Batch(g,10)
 a.loft([[-36,30,44,59],[-29,44,67,43],[0,72,93,26],[46,96,110,15],[94,98,106,11],[126,90,101,8],[152,72,79,8],[169,40,50,5],[174,19,28,4]],c.joint,.89)
 // Floating ceramic helmet, separate back cover and inset alloy panels.
 a.loft([[93,99,110,10],[99,103,116,10],[124,98,112,10],[147,84,97,9],[162,66,78,8],[174,39,51,6],[177,19,26,6],[178,4,6,6]],c.pearl,.94,[-180,180],(t,i,v)=>{if(i<3)v[1]+=(1-i*.36)*Math.cos(t)*24},56)
 a.loft([[1,66,82,14],[11,88,101,15],[54,101,113,12],[89,102,115,9],[115,96,112,8],[130,85,100,9]],c.side,.91,[116,244])
 a.loft([[8,78,86,11],[25,92,105,10],[64,103,114,9],[82,105,115,8],[90,104,114,9]],c.pearl,.9,[134,226])
 // A single continuous smoked lens and its metal seat.
 function visor(u:number,v:number,d=0):Point{
   const s=u*2-1,edge=Math.abs(s),t=s*(.66+.42*Math.pow(v,.9))
   const y=-25+144*v+(42-64*v)*Math.pow(edge,2.2)
   const r=1-.24*Math.pow((1-v),2)-.05*Math.pow(v,10)
   return [(105+d)*r*Math.sin(t),y,23+(120+d)*r*Math.cos(t)]
 }
 a.patch((u,v)=>visor(u,v,1),c.visor,40,14)
 for(const v of [0,1])a.wire(Array.from({length:15},(_,i)=>visor(i/14,v,1.7)),v?2.1:3,c.chrome,32)
 for(const u of [0,1]){
   a.wire(Array.from({length:10},(_,i)=>visor(u,i/9,1.8)),2.8,c.black,24)
   a.wire(Array.from({length:10},(_,i)=>visor(u,i/9,3)),1.15,c.titanium,24)
 }
 for(const [width,height,d,m] of [[.904,.073,2,c.black],[.83,.046,3,c.led],[.796,.015,4,c.ice]] as const){
   a.patch((u,v)=>visor(.5+(u-.5)*width,(.625-.048*Math.pow(Math.abs(u*2-1),2.2))+(v-.5)*2*height*(.17+.83*Math.pow(Math.sin(Math.PI*u),.35)),d),m,34,3)
 }
 for(const s of sides){
   a.loft([[-28,41,67,45],[-16,60,82,35],[20,89,105,19],[64,104,116,13],[95,104,117,10],[111,98,111,8]],c.pearl,.88,s>0?[52,137]:[-137,-52],(t,i,v)=>{
      const b=(Math.abs(t)-.9076)/1.484
      const ang=.49+i*.12+(2.14-i*.12-.49)*b
      v[1]+=(i<=2?50-i*14:0)*b
      v[0]=s*(Math.abs(v[0])*.6+Math.sin(ang)*[47,69,97,108,108,103][i]*.4)
      v[2]+=(.3-b)*(i<3?42:4)
   },20)
   a.wire([[s*55,-15,77],[s*77,3,70],[s*90,22,58],[s*99,58,50],[s*95,102,60]],2.2,c.pearl)
   a.cyl([s*97,61,5],44,17,c.black,'x')
   hub(a,s*104,61,5,40,s,true)
   for(let j=0;j<3;j++)a.box([s*94,48+j*12,-38],[6,4,25],c.carbon,1,[0,s*23,0])
   a.cyl([s*94,88,58],4,3,c.titanium,'x',4,8)
   a.cyl([s*77,23,71],2.5,5,c.black,'x')
   a.wire([[s*96,111,50],[s*99,104,7],[s*87,97,-52],[s*68,91,-81]],1.6,c.black)
 }
 for(let i=-2;i<=2;i++)a.cyl([i*9,-19,101-i*i],2.7,5,c.black,'z',2.7,8)
 a.done()
}
export function neck(g:T.Group){
 const a=new Batch(g,11)
 a.cyl([0,17,0],43,70,c.black)
 for(let i=0;i<5;i++)a.cyl([0,1+10*i,0],46-i,6,i===3?c.titanium:c.dark)
 a.oval([0,50,0],[52,35,47],c.carbon)
 for(const s of sides){
   a.turn([s*41,-14,41],[s*25,69,17],8,c.chrome)
   a.turn([s*41,-14,41],[s*31,36,25],12,c.joint)
   a.wire([[s*49,-15,15],[s*51,22,17],[s*45,67,17]],5,c.titanium)
 }
 a.done()
}
export function chest(g:T.Group){
 const a=new Batch(g,13)
 // Segmented abdominal drive and spine, bundled controls and angled struts.
 a.cyl([0,152,0],67,261,c.joint)
 for(const s of sides){
  a.turn([s*58,35,-36],[s*109,257,-56],14,c.dark)
  a.turn([s*54,27,39],[s*81,233,44],13,c.chrome)
  a.turn([s*56,43,36],[s*65,116,40],19,c.black)
  a.wire([[s*64,44,15],[s*83,125,12],[s*94,214,24],[s*131,311,25]],8,c.rubber,16)
  for(let k=0;k<4;k++)a.wire([[s*(41+k*6),39,-49],[s*(54+k*7),148,-51],[s*(79+k*9),210,-40],[s*127,250,-25]],3,k===2?c.titanium:c.black)
 }
 for(let i=0;i<5;i++){
  const y=56+i*45,r=70+3*i
  a.loft([[y-21,r-9,63,8],[y-16,r,72,10],[y+10,r+3,76,10],[y+18,r-2,69,9]],c.carbon,.55)
  a.loft([[y-18,r-1,71,11],[y-13,r+1,73,12],[y+9,r+4,76,12],[y+13,r+2,74,10]],i===2?c.dark:c.shade,.58,[-54,54],(t,_i,v)=>v[1]+=Math.sin(t)**2*9,16)
  a.box([0,y-3,-68],[72,34,18],c.dark,5)
  if(i<4)a.box([0,y+14,-73],[38,3,6],c.titanium,1)
 }
 a.loft([[228,90,75,1],[246,114,80,4],[315,138,106,9],[402,151,125,7],[459,146,118,-3],[493,114,94,-5],[505,82,76,-3]],c.black,.73)
 a.loft([[220,97,80],[235,112,86,5],[304,142,109,5],[366,162,124,2],[440,150,134,4],[478,138,105],[505,76,73]],c.dark,.7)
 // Outer breastplate with raised side edges and a shallow reverse arch above the waist.
 a.loft([[233,105,104,9],[240,118,114,10],[311,155,136,12],[394,176,147,10],[455,165,133,6],[493,118,108],[507,89,84]],c.pearl,.67,[-180,180],(t,i,v)=>{
   const corner=Math.sin(t)**2
   if(i<3)v[1]+=((1-corner)*45-17)*[1,.88,.56][i]
   if(i>=4)v[1]+=corner*(i===4?16:4)
   if(i===2)v[2]+=Math.cos(t)*5
 },56)
 a.loft([[233,105,106,9],[238,113,110,10],[248,119,114,9]],c.titanium,.67,[-105,105],(t,i,v)=>{v[1]+=(Math.cos(t)**2*45-17)*(1-i*.025)},32)
 // A broad ceramic central face, chamfered at the shoulder sockets.
 a.loft([[341,151,139,12],[349,159,144,12],[405,165,146,12],[453,153,136,10],[482,125,112,6]],c.ivory,.61,[-63,63],(t,i,v)=>{
   const b=Math.abs(Math.sin(t));v[1]+=i<2?24*b**4:i===4?-14*b**2:0
   v[0]*=i<2?.90:1
 },36)
 for (const s of sides){
   a.wire([[s*125,462,115],[s*141,422,125],[s*145,392,119],[s*132,355,111],[s*100,343,137],[s*69,339,148]],1.65,c.titanium,24)
   a.wire([[s*111,277,90],[s*115,303,113],[s*132,322,111],[s*151,340,91]],2,c.side,16)
 }
 a.wire([[-132,355,96],[-100,343,131],[-68,338,148],[0,337,155],[68,338,148],[100,343,131],[132,355,96]],1.7,c.side,40)
 a.box([0,354,157],[71,12,4],c.side,2,[-2,0,0])
 a.box([0,354,161],[61,9,4],c.orange,1.8)
 label(g,'H-01',[0,396,161],176,49,[-6,0,0],'#263242',90)
 a.cyl([0,504,-2],83,16,c.black,'y',90,40)
 a.cyl([0,513,-2],78,7,c.titanium)
 a.cyl([0,516,-2],69,8,c.rubber)
 for(const s of sides){
   a.cyl([s*167,427,0],80,86,c.black,'x')
   a.cyl([s*163,427,0],83,13,c.chrome,'x')
   a.cyl([s*184,427,0],72,16,c.dark,'x')
   a.wire([[s*125,462,99],[s*142,405,113],[s*143,364,102],[s*123,326,109],[s*101,256,94]],2,c.side)
   a.wire([[s*132,458,89],[s*144,424,102],[s*153,399,96]],1.4,c.chrome)
   for(let j=0;j<4;j++)a.box([s*(142+j*1.35),279+j*11,-3],[21,6,60],c.rubber,2,[0,0,-s*13])
   a.turn([s*112,444,112],[s*118,447,131],5,c.titanium)
   a.turn([s*113,445,119],[s*119,448,132],2.5,c.black,2.5,6)
   a.box([s*117,390,-90],[50,139,63],c.titanium,12,[0,s*-24,0])
 }
 // Spine battery module, visible from the rear.
 a.box([0,379,-119],[198,213,53],c.black,18)
 a.box([0,386,-146],[181,195,27],c.side,13)
 a.box([0,389,-161],[157,176,17],c.carbon,8)
 for(let i=0;i<7;i++)a.box([0,321+i*10,-171],[116,5,4],c.black,1.7)
 a.box([0,425,-171],[111,57,6],c.joint,3)
 label(g,'H-01  /  PWR',[0,433,-175],96,18,[0,180,0],'#c5d5e2')
 for(let i=0;i<6;i++)a.box([-35+i*14,413,-175],[9,5,3],i>1?c.led:c.shade,1)
 a.done()
}
export function pelvis(g:T.Group){
 const a=new Batch(g,12)
 a.loft([[-39,36,55],[-19,64,77],[51,91,90],[96,97,96],[116,110,94]],c.carbon,.68)
 a.cyl([0,120,0],104,28,c.black)
 a.cyl([0,134,0],105,9,c.titanium)
 a.cyl([0,143,0],99,13,c.joint)
 a.loft([[-57,36,74,5],[-41,51,93,8],[54,129,117,5],[88,150,113],[113,138,108],[123,115,104]],c.pearl,.76,[-180,180],(t,i,v)=>{v[1]+=Math.sin(t)**2*(i<3?28:8)},44)
 for(const s of sides){
   a.cyl([s*115,15,0],72,54,c.rubber,'x')
   a.cyl([s*137,16,0],68,19,c.titanium,'x')
   a.wire([[s*116,88,60],[s*75,59,94],[s*42,7,108],[s*27,-39,92]],1.6,c.side)
   a.box([s*95,90,89],[29,6,6],c.carbon,2,[0,s*40,s*15])
 }
 a.box([0,94,112],[51,7,6],c.black,3)
 a.box([0,94,116],[33,3,4],c.led,1.4)
 a.done()
}