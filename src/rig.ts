import * as T from 'three'
import {chest,helmet,neck,pelvis} from './body'
import {arm,bicep,forearm,palm,fingers,thigh,shin,foot} from './limbs'
import {upper,lower,A,B,pivot,shoulder,rad,hand,Frame} from './motion'
import {Batch,part,label,color as c,Point} from './parts'
function payload(parent:T.Group){
 const group=part(parent),box=part(group)
 box.scale.x=.87
 const a=new Batch(box)
 a.box([0,0,0],[384,250,232],c.dark,16)
 a.box([0,2,0],[391,217,231],c.side,15)
 for(const k of [-1,1]){
  a.box([0,k*98,0],[394,21,244],c.black,5)
  a.box([0,k*109,0],[394,9,244],c.orange,3)
  a.box([0,0,k*114],[332,164,10],c.carbon,5)
  for(const d of [-1,1]){
   a.box([d*135,0,k*118],[22,176,8],c.titanium,4)
   a.box([d*135,0,k*122],[10,132,6],c.black,3)
   a.box([d*205,0,k*18],[30,82,35],c.rubber,3)
   for(let i=0;i<4;i++)a.box([d*88,42-26*i,k*120],[16,9,3],c.black,1)
  }
 }
 a.box([0,0,120],[143,80,4],c.black,2)
 a.box([0,-21,124],[67,4,4],c.orange,1)
 label(box,'CX-04',[0,8,124],130,36,[0,0,0],'#d2eaff',85)
 a.done()
 const t=new Batch(group)
 t.box([0,873,505],[420,44,288],c.carbon,14)
 t.box([0,860,505],[398,6,285],c.blue,3)
 t.box([0,760,505],[215,174,164],c.black,15)
 t.box([0,390,505],[155,618,128],c.dark,14)
 for(const s of [-1,1])t.box([s*71,394,567],[6,588,6],c.titanium,2)
 t.box([0,85,505],[201,137,179],c.joint,10)
 t.box([0,20,505],[396,36,254],c.dark,12)
 t.box([0,381,570],[105,578,5],c.joint,2)
 t.box([0,557,575],[9,155,4],c.led,2)
 t.done()
 return {group,box}
}
const ghost=new T.MeshBasicMaterial({color:0x7798b8,transparent:true,opacity:.105,depthWrite:false,side:T.FrontSide})
export function robot(){
 const root=new T.Group(),hip=part(root),waist=part(hip,0,pivot,0),headBase=part(waist,0,520,0)
 const head=part(headBase,0,75,0),item=payload(root)
 pelvis(hip);chest(waist);neck(headBase);helmet(head)
 const limbs=[-1,1].map((s,j)=>{
   const i=j*5,k=14+6*j
   const cap=part(waist,s*213,shoulder-pivot,0),b=part(cap),e=part(b,0,-upper,0),w=part(e,0,-lower,0),tips=part(w,0,-96,0)
   const contact=part(w,-s*21.6,-hand,0)
   const femur=part(hip,s*116,0,0),tibia=part(femur,0,-A,0),shoe=part(tibia,0,-B,0)
   arm(cap,s,i);bicep(b,s,i);forearm(e,s,i);palm(w,s,i);fingers(tips,s,i)
   thigh(femur,s,k);shin(tibia,s,k);const boot=part(shoe);boot.rotation.y=s*.115;foot(boot,s,k)
   return {s,i,k,cap,b,e,w,tips,contact,femur,tibia,shoe}
 })
 const bones=part(root)
 const pieces:T.Mesh[]=[],mats:T.Material[]=[],labels:T.Mesh[]=[]
 hip.traverse(obj=>{if(obj instanceof T.Mesh){
    if(obj.userData.joint>=0){pieces.push(obj);mats.push(obj.material)}else labels.push(obj)
 }})
 const wire=(g:T.Group,start:Point,end:Point,r:number,id:number)=>{
   const line=new Batch(g,id);line.turn(start,end,r,c.blue,r,12)
   line.oval(start,[19,19,19],c.led,16); line.oval(end,[16,16,16],c.ice,16)
   const mesh=line.done();return mesh
 }
 const rigLines=[
   wire(waist,[0,0,0],[0,shoulder-pivot,0],14,13),
   wire(waist,[0,shoulder-pivot,0],[0,535,0],12,12),
   wire(head,[0,-35,0],[0,74,33],13,10),wire(head,[0,74,33],[0,74,135],6,11),
   wire(hip,[0,0,0],[0,pivot,0],18,12)]
 for(const {s,i,k,b,e,w,femur,tibia,shoe} of limbs){
    rigLines.push(wire(waist,[0,shoulder-pivot,0],[s*213,shoulder-pivot,0],10,i+1),
     wire(b,[0,0,0],[0,-upper,0],11,i),wire(e,[0,0,0],[0,-lower,0],9,i+3),
     wire(w,[0,0,0],[0,-168,0],7,i+4),wire(hip,[0,0,0],[s*116,0,0],12,k+1),
     wire(femur,[0,0,0],[0,-A,0],13,k),wire(tibia,[0,0,0],[0,-B,0],10,k+3),
     wire(shoe,[0,0,0],[0,-71,0],9,k+4),wire(shoe,[0,-71,-48],[0,-71,157],8,k+5))
 }
 function skeleton(v:boolean){
   labels.forEach(m=>m.visible=!v)
   pieces.forEach((m,i)=>m.material=v?ghost:mats[i])
   rigLines.forEach(m=>m.visible=v)
 }
 skeleton(false)
 const marker=part(bones)
 const ring=new T.Mesh(new T.TorusGeometry(39,2.2,6,48),new T.MeshBasicMaterial({color:0x21eafe,transparent:true,depthTest:false,opacity:.95}))
 ring.renderOrder=6;marker.add(ring);marker.visible=false
 const nodes=[...limbs.flatMap(r=>[r.cap,r.cap,r.b,r.e,r.w]),head,head,waist,waist,...limbs.flatMap(r=>[r.femur,r.femur,r.femur,r.tibia,r.shoe,r.shoe])]
 const locator=(id:number)=>{
   root.updateMatrixWorld(true)
   return nodes[id].localToWorld(new T.Vector3(0,id===2||id===7?-170:id===10||id===11?72:id===13?130:0,0))
 }
 const overlay=(idx:number,cam:T.Camera)=>{
    marker.visible=idx>=0
    if(marker.visible){marker.position.copy(locator(idx));marker.quaternion.copy(cam.quaternion)}
 }
 const pose=(p:Frame)=>{
   const u=p.q.map(x=>x*rad)
   hip.position.set(0,p.y,p.z)
   waist.rotation.set(u[13],u[12],0,'YXZ')
   headBase.rotation.y=u[10];head.rotation.x=u[11]
   for(const {s,i,k,cap,b,e,w,tips,femur,tibia,shoe} of limbs){
     cap.rotation.set(-u[i],0,s*u[i+1],'ZXY')
     b.rotation.y=s*u[i+2];e.rotation.x=-u[i+3];w.rotation.y=s*u[i+4]
     tips.rotation.z=-s*p.curl*.8*(i?1:1-p.open)
     femur.rotation.set(-u[k],s*u[k+2],s*u[k+1],'YZX')
     tibia.rotation.x=u[k+3]
     shoe.rotation.set(-u[k+4],0,-s*u[k+5],'XZY')
   }
   item.group.visible=p.box>.03
   if(item.group.visible){
     item.box.position.set(0,p.by,p.bz)
     item.group.scale.setScalar(p.box);item.group.position.z=505*(1-p.box)
   }
 }
 return {root,pose,locator,limbs,pieces,rigLines,overlay,skeleton}
}