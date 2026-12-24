export const rad=Math.PI/180
export const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(a:number,b:number,f:number)=>a+(b-a)*f
export function smooth(v:number){v=clamp(v);return v*v*v*(10-15*v+6*v*v)}
const bell=(t:number,a:number,b:number,c:number,d:number)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
const groupInfo=[
 ['右臂',0,5],['左臂',5,5],['头部',10,2],['腰部',12,2],['右腿',14,6],['左腿',20,6]
] as const
export const groups=groupInfo.map(([name,index,count])=>({name,index,count}))
const arm:[string,number,number][]=[['肩部前屈',-70,180],['肩部外展',-35,180],['肩部旋转',-130,130],['肘部屈伸',0,150],['腕部旋转',-180,180]]
const leg:[string,number,number][]=[['髋部屈伸',-45,120],['髋部外展',-40,75],['髋部旋转',-60,60],['膝部屈伸',0,145],['踝部俯仰',-55,55],['踝部侧倾',-35,35]]
export const joints:[string,number,number][]=[...arm,...arm,['头部转向',-90,90],['头部俯仰',-45,50],['腰部旋转',-65,65],['腰部俯仰',-34,58],...leg,...leg]
export const clips=[
 {name:'自然站立',duration:6,thumb:.28},{name:'挥手致意',duration:4.8,thumb:.48},
 {name:'深蹲训练',duration:5.6,thumb:.445},{name:'双臂抱箱',duration:6.4,thumb:.49},
 {name:'伸展运动',duration:7.2,thumb:.45}
]
export const A=432,B=426,ankle=105,upper=290,lower=264,hand=78,shoulder=510,pivot=79
export type Frame={q:number[],y:number,z:number,box:number,by:number,bz:number,curl:number,open:number}
export function blend(a:Frame,b:Frame,f:number,planted:boolean):Frame {
 const o={...b,q:b.q.map((v,k)=>mix(a.q[k],v,f))}
 for(const k of ['y','z','box','by','bz','curl','open'] as const)o[k]=mix(a[k],b[k],f)
 if(planted)setLegs(o,o.q[14],o.q[17])
 return o
}
// A symmetric two-link leg chain with a fixed ankle and a level sole.
export function setLegs(p:Frame,h:number,k:number){
 const a=h*rad,b=(h-k)*rad
 const drop=A*Math.cos(a)+B*Math.cos(b)
 const spread=49,roll=Math.asin(spread/drop)/rad
 p.y=ankle+Math.sqrt(drop*drop-spread*spread)
 p.z=B*Math.sin(-b)-A*Math.sin(a)
 for(const i of [14,20])p.q.splice(i,6,h,roll,0,k,k-h,roll)
}
// Planar inverse kinematics for the centre of each palm on the load.
function hold(p:Frame,engage:number){
 const phi=p.q[13]*rad
 const dy=p.y+pivot+(shoulder-pivot)*Math.cos(phi)-p.by
 const dz=p.bz-p.z-(shoulder-pivot)*Math.sin(phi)
 const l=lower+hand
 const cosE=clamp((dy*dy+dz*dz-upper*upper-l*l)/(2*upper*l),-1,1)
 // Keep the elbows bent while the hands approach from beyond full reach.
 const e=Math.acos(cosE>.84?.84+.08*Math.tanh((cosE-.84)/.08):cosE)
 const a=Math.atan2(dz,dy)-Math.atan2(l*Math.sin(e),upper+l*Math.cos(e))
 for (const i of [0,5]){
   p.q[i]=mix(p.q[i],a/rad+p.q[13],engage)
   p.q[i+2]=mix(p.q[i+2],0,engage)
   p.q[i+3]=mix(p.q[i+3],e/rad,engage)
   p.q[i+4]=mix(p.q[i+4],0,engage)
 }
}
export function sample(id:number,t:number):Frame{
 t=clamp(t)
 const tau=2*Math.PI,w=t*tau,s=Math.sin(w),b=Math.sin(w*2-.55),armSway=Math.sin(w*2-1.3)
 const p:Frame={q:[-6+1.25*armSway,8+.7*b,-9+1*s,15+2*b,3+s,-6-1.1*armSway,8+.6*b,-9-.8*s,15+1.9*b,4-s,-5+5.8*s,1+1.35*b,1.8*s,1.9+.65*b],y:0,z:0,box:0,by:1020,bz:505,curl:.56,open:0}
 const q=p.q
 setLegs(p,4+.5*b,7+b)
 if(id===1){
   const lift=bell(t,.035,.33,.71,.978), greeting=bell(t,.045,.28,.7,.96)
   const flick=bell(t,.23,.35,.65,.8),swing=Math.sin((t-.26)*tau*4.8)
   const lead=bell(t,.02,.25,.77,.98)
   const ideal=[16+2*s,47+4*b,83+3*armSway,131+15*flick*swing,3+12*flick*Math.sin((t-.27)*tau*4.8)]
   for(let j=0;j<5;j++)q[j]=mix(q[j],ideal[j],j===3?greeting:lift)
   q[10]+=lead*12;q[11]+=3*lead*Math.sin(w*2);q[12]-=8*lead
   q[5]-=3.2*lift;q[6]+=1.2*lift;q[8]+=4.8*lift;p.open=greeting
 }else if(id===2){
   const sit=bell(t,.085,.455,.535,.93),arms=bell(t,.025,.395,.61,.98)
   const lean=bell(t,.04,.43,.52,.924)
   setLegs(p,4+.5*b+78*sit,7+b+111*sit)
   q[13]+=26*lean;q[11]-=22*lean;q[10]*=1-sit;q[12]*=1-sit
   for(let i of [0,5]){
     q[i]=mix(q[i],101+q[13]*.68,arms)
     q[i+1]=mix(q[i+1],7,arms)
     q[i+2]=mix(q[i+2],-11,arms)
     q[i+3]=mix(q[i+3],10,arms)
     q[i+4]=mix(q[i+4],-65,arms)
   }
   p.curl-=.36*arms
 }else if(id===3){
   const bind=bell(t,.015,.235,.769,.992),kneel=bell(t,.03,.22,.77,.965)
   const near=bell(t,.3,.463,.53,.7),raise=bell(t,.275,.453,.558,.727)
   const reach=bell(t,.015,.16,.81,.993)
   q[12]*=1-reach;q[10]*=1-reach;q[13]+=kneel*14-17*near
   q[11]+=reach*12-6*near
   setLegs(p,4+.5*b+21*kneel-13*near,7+b+33*kneel-18*near)
   for(let i of [0,5])q[i+1]=mix(q[i+1],18,reach)*(1-bell(t,.16,.268,.735,.844))
   p.by=1020+raise*208;p.bz=505-near*146;p.box=1
   hold(p,bind)
   p.curl=.56*(1-reach)
 }else if(id===4){
   const arc=bell(t,.025,.376,.635,.972),lift=bell(t,.16,.4,.62,.83)
   q[13]-=8*lift;q[11]-=21*lift;q[10]+=14*s*lift
   q[12]+=18*s*lift
   for(const i of [0,5]){
    const f=i===0?1:-1
    q[i]+=arc*(13+3*f*s);q[i+1]+=arc*(148+5*f*s);q[i+2]+=arc*(95+4*f*s)
    q[i+3]+=arc*20;q[i+4]+=arc*80
   }
   p.curl-=.42*arc
 }
 return p
}