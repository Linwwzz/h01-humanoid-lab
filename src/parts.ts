import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {rad} from './motion'
export type Point=[number,number,number]
export type M=[number,number,number,number?]
export const color={
 pearl:[0xd3dce8,.42,.29],ivory:[0xeff4ff,.32,.28],side:[0x9aaec4,.44,.32],joint:[0x28313d,.78,.36],black:[0x09111d,.37,.39],
 rubber:[0x111721,.09,.58],titanium:[0x748291,.84,.27],chrome:[0xc1cfdc,.94,.202],dark:[0x414e60,.74,.32],carbon:[0x232f3c,.55,.31],
 visor:[0x04111a,.59,.117],glass:[0x08213b,.78,.16],orange:[0xff6a14,.32,.28,.25],led:[0x00e5ff,.15,.12,1.8],
 ice:[0x38fcff,.02,.23,1.8],blue:[0x118dac,.45,.25,.36],shade:[0x465061,.45,.42]
} satisfies Record<string,M>
export const xyz=(a:Point)=>new T.Vector3(...a)
export const part=(g:T.Object3D,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
const vec=(t:number,p:number)=>Math.sign(t)*Math.pow(Math.abs(t),p)
const orient={x:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.PI/2),z:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),y:new T.Quaternion()}
// Per-vertex finish stores the metallic, roughness and emissive coefficients.
// One draw per rigid body, including the screws and rings on each drive.
export function finish(deck=false){
 const mat=new T.MeshStandardMaterial({vertexColors:true})
 mat.customProgramCacheKey=()=>deck?'platform':'armor'
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 finish; varying vec3 vFinish;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vFinish=finish;')
  s.fragmentShader='varying vec3 vFinish;\n'+s.fragmentShader
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.x;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.y;')
    .replace('#include <tonemapping_fragment>', (deck?'gl_FragColor.rgb*=vec3(.30,.36,.44);gl_FragColor.rgb+=vec3(.014,.022,.032); ':'')+'\n#include <tonemapping_fragment>\nif(vFinish.z>1.)gl_FragColor.rgb=vColor.rgb;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance += diffuseColor.rgb * vFinish.z;')
 }
 return mat
}
const mat=finish()
const basis=new T.Vector3(0,1,0),unit=new T.Vector3(1,1,1)
type Row=[number, number, number, number?,number?]
export class Batch{
 pos:number[]=[];norm:number[]=[];col:number[]=[];attr:number[]=[];idx:number[]=[]
 constructor(public g:T.Object3D,public joint=-1){}
 put(geom:T.BufferGeometry,m:M,center:Point=[0,0,0],rot?:T.Quaternion,scale=unit){
  const matrix=new T.Matrix4().compose(xyz(center),rot||orient.y,scale)
  geom.applyMatrix4(matrix)
  const a=geom.attributes.position,nn=geom.attributes.normal,base=this.pos.length/3,c=new T.Color(m[0])
  for(let i=0;i<a.count;i++){
   this.pos.push(a.getX(i),a.getY(i),a.getZ(i));this.norm.push(nn.getX(i),nn.getY(i),nn.getZ(i))
   this.col.push(c.r,c.g,c.b);this.attr.push(m[1],m[2],m[3]||0)
  }
  const idx=geom.index
  if(idx)for(let i=0;i<idx.count;i++)this.idx.push(base+idx.getX(i))
  else for(let i=0;i<a.count;i++)this.idx.push(base+i)
  geom.dispose()
 }
 done(){
   const geo=new T.BufferGeometry()
   for(const [key,ar] of [['position',this.pos],['normal',this.norm],['color',this.col],['finish',this.attr]] as const)geo.setAttribute(key,new T.Float32BufferAttribute(ar,3))
   geo.setIndex(this.idx)
   const mesh=new T.Mesh(geo,mat);mesh.userData.joint=this.joint
   this.g.add(mesh);this.pos=[];this.norm=[];this.col=[];this.attr=[];this.idx=[]
   return mesh
 }
 box(c:Point,size:Point,m:M,r=0,angles?:Point,seg=2){
   const geo=r?new RoundedBoxGeometry(...size,seg,r):new T.BoxGeometry(...size)
   this.put(geo,m,c,angles?new T.Quaternion().setFromEuler(new T.Euler(...angles.map(v=>rad*v) as Point)):undefined)
 }
 oval(c:Point,size:Point,m:M,seg=24){
  this.put(new T.SphereGeometry(1,seg,Math.round(seg*.62)),m,c,undefined,xyz(size))
 }
 cyl(c:Point,r:number,h:number,m:M,axis:'x'|'y'|'z'='y',r2=r,n=32){
  this.put(new T.CylinderGeometry(r,r2,h,n),m,c,orient[axis])
 }
 turn(a:Point,b:Point,r:number,m:M,r2=r,n=12){
  const dir=xyz(b).sub(xyz(a)),mid=xyz(a).lerp(xyz(b),.5)
  this.put(new T.CylinderGeometry(r2,r,dir.length(),n),m,mid.toArray(),new T.Quaternion().setFromUnitVectors(basis,dir.normalize()))
 }
 wire(pts:Point[],r:number,m:M,seg=12,tube=7,closed=false){
  this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(xyz),closed),seg,r,tube,closed),m)
 }
 ring(c:Point,r:number,d:number,m:M,axis:'x'|'y'|'z'='x',steps=40){
  const q=new T.Quaternion()
  if(axis==='x')q.setFromAxisAngle(basis,Math.PI/2)
  if(axis==='y')q.setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2)
  this.put(new T.TorusGeometry(r,d,7,steps),m,c,q)
 }
 patch(f:(s:number,t:number)=>Point,m:M,u=24,v=5,loop=false,cap=false,reverse=false){
   const vertices:number[]=[],index:number[]=[],width=loop?u:u+1
   const tri=(i:number,j:number,k:number)=>reverse?index.push(i,k,j):index.push(i,j,k)
   for(let j=0;j<=v;j++)for(let i=0;i<width;i++){
    vertices.push(...f(i/u,j/v))
    if(j<v&&i<u){
     const a=j*width+i,b=j*width+(i+1)%width
     tri(a,b,a+width);tri(a+width,b,b+width)
    }
   }
   if(cap) for(let end=0;end<=1;end++){
    const offset=end*v*width,start=vertices.length/3,mid:Point=[0,0,0]
    for(let i=0;i<width;i++)for(let k=0;k<3;k++){const t=vertices[(offset+i)*3+k];vertices.push(t);mid[k]+=t/width}
    vertices.push(...mid)
    for(let i=0;i<width;i++){
      const a=start+i,b=start+(i+1)%width
      if(end)tri(start+width,a,b);else tri(start+width,b,a)
    }
   }
   const buf=new T.BufferGeometry();buf.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   buf.setIndex(index);buf.computeVertexNormals();this.put(buf,m)
 }
 // A lofted superellipse with optional shell trim/panel line offsets.
 loft(rows:Row[],m:M,power=.84,span:[number,number]=[-180,180],edit?:(a:number,i:number,v:Point)=>void,steps=40){
   const loop=span[1]-span[0]>=360
   this.patch((u,t)=>{
    const a=(span[0]+u*(span[1]-span[0]))*rad,i=Math.round(t*(rows.length-1))
    const [y,rx,rz,z=0,x=0]=rows[i],pt:Point=[x+rx*vec(Math.sin(a),power),y,z+rz*vec(Math.cos(a),power)]
    edit?.(a,i,pt);return pt
   },m,steps,rows.length-1,loop,loop)
 }
}
const c=color
export function hub(f:Batch,x:number,y:number,z:number,r:number,sg:number,glow=false){
 const plate=(dx:number,s:number,h:number,m:M,n=32)=>f.cyl([x+sg*dx*r,y,z],r*s,h*r,m,'x',r*s,n)
 const rim=(dx:number,s:number,d:number,m:M)=>f.ring([x+sg*dx*r,y,z],s*r,d*r,m)
 plate(-.12,1,.30,c.black);rim(-.18,.992,.032,c.dark);plate(.01,.94,.082,c.titanium)
 plate(.055,.86,.09,c.carbon);rim(.104,.844,.013,c.chrome);plate(.112,.69,.08,c.black)
 rim(.135,.646,.026,glow?c.led:c.titanium);plate(.154,.55,.064,c.dark)
 plate(.196,.49,.035,c.titanium);plate(.22,.413,.028,c.joint)
 rim(.233,.305,.01,c.chrome);plate(.249,.28,.048,c.dark,12)
 if(glow)plate(.28,.12,.025,c.ice,20)
 for(let j=0;j<6;j++){
   const a=(j+.5)*Math.PI/3,yy=y+Math.cos(a)*.765*r,zz=z+Math.sin(a)*.765*r
   f.cyl([x+.118*r*sg,yy,zz],.051*r,.029*r,c.chrome,'x',r*.051,8)
   f.cyl([x+.135*r*sg,yy,zz],.028*r,.012*r,c.black,'x',.028*r,6)
 }
}
export function label(g:T.Object3D,name:string,c:Point,w:number,h:number,rot:Point=[0,0,0],ink='#202b3c',size=61){
 const ca=document.createElement('canvas');ca.width=384;ca.height=100
 const ctx=ca.getContext('2d')!
 ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+size+'px "Bahnschrift",Arial';ctx.fillText(name,192,53,376)
 const tex=new T.CanvasTexture(ca);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 mesh.rotation.set(rot[0]*rad,rot[1]*rad,rot[2]*rad)
 mesh.position.set(...c);g.add(mesh);return mesh
}