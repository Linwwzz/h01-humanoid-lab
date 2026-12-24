import * as T from 'three'
import {clamp,groups,joints,sample,clips,Frame} from './motion'
export const el=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
export const fmt=(v:number)=>((v>.049)?'+':'')+(Math.abs(v)<.05?0:v).toFixed(1)+'°'
export const labelFor=(idx:number)=>groups.find(g=>idx>=g.index&&idx<g.index+g.count)!.name+joints[idx][0]
export function axes(){
 const axis=document.getElementById('axis')!
 const a=['#ff6348','#00eb8d','#358bff'].map((c,j)=>{
   const item=document.createElementNS('http://www.w3.org/2000/svg','g')
   item.innerHTML='<path stroke="'+c+'" stroke-width="3" fill="none"/><path fill="'+c+'"/><text fill="white" font-family="Bahnschrift, Arial" font-size="15" text-anchor="middle" dominant-baseline="central">'+('XYZ'[j])+'</text>'
   axis.append(item)
   return item
 })
 return (cam:T.Camera)=>{
   const inv=cam.quaternion.clone().invert()
   a.forEach((group,j)=>{
     const v=new T.Vector3().setComponent(j,1).applyQuaternion(inv)
     const x=v.x*34,y=-v.y*34,l=Math.hypot(x,y)
     const sx=x/Math.max(l,1),sy=y/Math.max(l,1)
     const endX=55+x,endY=55+y
     group.children[0].setAttribute('d','M55 55 L'+endX+' '+endY)
     group.children[1].setAttribute('d','M'+(endX+sx*5)+' '+(endY+sy*5)+'l'+(-sx*11-sy*5)+' '+(-sy*11+sx*5)+'l'+(sy*10)+' '+(-sx*10)+'z')
     group.children[2].setAttribute('x',String(endX+sx*12))
     group.children[2].setAttribute('y',String(endY+sy*12))
     group.setAttribute('opacity',l<4?'0':'1')
   })
 }
}
export function scope(){
 const canvas=el<HTMLCanvasElement>('signal'),ctx=canvas.getContext('2d')!
 let pairs=[0,3],m=0,values:number[][]=[]
 let w=0,h=0,unit=0
 const span=180
 function setup(n:number,i:number){
   const {index,name,count}=groups[n]
   pairs=[index,index+(count>3?3:1)]
   if(i>=0&&!pairs.includes(i))pairs[0]=i
   pairs.forEach((k,j)=>el('line'+j).textContent=joints[k][0]+(name.endsWith('腿')||name.endsWith('臂')?'（'+name[0]+'）':''))
 }
 function seed(id:number,t:number){
   m=0
   values=Array.from({length:span+1},(_,j)=>sample(id,((t+(j-span)/30)/clips[id].duration+10)%1).q)
 }
 function add(dt:number,q:number[]){
   m+=dt*30
   const n=Math.floor(m+1e-7),prev=values[span]
   for(let i=1;i<=n;i++){
     values.shift()
     values.push(i===n?q.slice():prev.map((v,k)=>v+(q[k]-v)*i/n))
   }
   m-=n
   if(!n)values[span]=q.slice()
 }
 function resize(){
   const box=canvas.getBoundingClientRect()
   w=Math.floor(box.width);h=Math.floor(box.height)
   unit=clamp(w/342,.75,1.42)
   canvas.width=w*2;canvas.height=h*2
   ctx.setTransform(2,0,0,2,0,0)
 }
 function draw(){
   if(!w||!h)return
   ctx.clearRect(0,0,w,h)
   const left=38*unit,right=w-13*unit,top=10*unit,bottom=h-23*unit
   const x=(i:number)=>left+(right-left)*i/span
   const all=values.flatMap(row=>[row[pairs[0]],row[pairs[1]]])
   const z=Math.max(20,Math.max(...all)-Math.min(...all)+7)
   const step=[5,10,15,20,25,30,45,60,90].find(t=>t*4>=z)??90
   let mid=Math.round((Math.min(...all)+Math.max(...all))/(2*step))*step
   const max=Math.max(...all),min=Math.min(...all)
   mid=clamp(mid,max-step*2,min+step*2)
   mid=Math.round(mid)
   const y=(value:number)=>top+(bottom-top)*(.5+(mid-value)/(4*step))
   ctx.lineWidth=.8;ctx.strokeStyle='#304457';ctx.fillStyle='#dce8f5';ctx.textBaseline='middle'
   ctx.font=(14.7*unit)+'px Bahnschrift, Arial'
   ctx.textAlign='right';ctx.beginPath()
   for(let i=0;i<=4;i++){
    const num=mid+step*(2-i),yp=y(num)
    ctx.moveTo(left,yp);ctx.lineTo(right,yp)
    if(h>112||i%2===0)ctx.fillText(num+'°',left-7*unit,yp)
   }
   ctx.textAlign='center'
   for(let i=0;i<=6;i++){
    const xp=x(i*span/6)
    ctx.moveTo(xp,top);ctx.lineTo(xp,bottom)
    if(i%2===0)ctx.fillText(i+' s',xp,bottom+15*unit)
   }
   ctx.stroke()
   for(let j=0;j<2;j++){
    ctx.beginPath();ctx.lineWidth=3*unit;ctx.lineJoin='round'
    ctx.strokeStyle=j?'#ff9135':'#27edfa'
    values.forEach((row,i)=>ctx.lineTo(x(i),y(row[pairs[j]])))
    ctx.stroke()
   }
 }
 return {setup,resize,add,seed,draw}
}
export function download(url:string,name:string){
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
}
export function exportData(clip:number,t:number,pose:Frame,current:boolean){
 const duration=clips[clip].duration
 const data=[['时间(s)','髋高(mm)','髋前移(mm)',...joints.map((_,i)=>labelFor(i)+'(°)'),'箱体中心高度(mm)','箱体中心前移(mm)'].join(',')]
 for(let j=0;j<=(current?0:Math.round(duration*60));j++){
  const p=current?pose:sample(clip,j/(duration*60))
  data.push([(current?t:j/60).toFixed(5),...[p.y,p.z,...p.q].map(v=>v.toFixed(4)),p.box?p.by.toFixed(4):'',p.box?p.bz.toFixed(4):''].join(','))
 }
 const url=URL.createObjectURL(new Blob(['\ufeff'+data.join('\r\n')],{type:'text/csv;charset=utf-8'}))
 download(url,'H-01_'+clips[clip].name+(current?'_当前姿态':'_60Hz')+'.csv')
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}