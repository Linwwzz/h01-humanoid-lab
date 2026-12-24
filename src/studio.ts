import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {Batch,color as c,part,M,finish} from './parts'
import {rad,clamp,smooth,Frame,clips,sample} from './motion'
import {robot} from './rig'
function backdrop(){
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 float h(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){
  vec3 v=normalize(dir);
  vec2 a=vec2(atan(v.z,v.x),v.y)*13.;
  float noise=n(a)*.45+n(a*2.1)*.26+n(a*5.0)*.15+n(a*11.)*.085+n(a*24.)*.055;
  float aura=pow(max(0.,dot(v,normalize(-cameraPosition+vec3(0.,1050.,0.)))),56.);
  vec3 col=vec3(4.,12.,21.)+aura*vec3(21.,45.,68.)*(noise*1.22+.33);
  if(v.y<0.){
   float t=(-82.-cameraPosition.y)/v.y;
   vec2 p=(cameraPosition.xz+v.xz*t)/250.;
   vec2 diff=max(fwidth(p),vec2(.0001));
   vec2 g=abs(fract(p-.5)-.5)/diff;
   float line=1.-smoothstep(.0,.91,min(g.x,g.y));
   float r=length(p);
   vec3 ground=vec3(5.,12.,21.)+vec3(22.,38.,53.)*exp(-r*.095);
   ground+=vec3(24.,53.,73.)*line*exp(-r*.093);
   ground*=.15+.85*smoothstep(2.1,4.05,r);
   col=mix(col,ground,1.-smoothstep(8.,29.,r));
  }
  gl_FragColor=vec4((col+vec3(h(gl_FragCoord.xy)-.5)*1.75)/255.,1.);
 }`})
 return new T.Mesh(new T.SphereGeometry(42000,40,22),sky)
}
function deck(){
 const group=new T.Group(),a=new Batch(group)
 a.cyl([0,-75,0],751,19,c.black,'y',732,144)
 a.cyl([0,-54,0],765,35,c.joint,'y',755,144)
 a.cyl([0,-37,0],765,7,c.titanium,'y',765,144)
 a.cyl([0,-28,0],765,12,c.dark,'y',765,144)
 a.cyl([0,-16,0],754,15,c.titanium,'y',765,144)
 a.cyl([0,-9,0],725,10,c.carbon,'y',726,144)
 a.cyl([0,-3,0],667,7,c.titanium,'y',670,144)
 a.cyl([0,-1.6,0],652,3,[0x304359,.56,.43],'y',656,144)
 for(let [r,m] of [[750,c.chrome],[711,c.rubber],[697,c.titanium],[657,c.black],[589,c.titanium],[570,c.black],[435,c.shade]] as [number,M][])a.ring([0,r>725?-9:r>670?-4:0,0],r,2,m,'y',144)
 for(let j=0;j<8;j++){
   const t=(j+.43)*Math.PI/4
   const arc=(r:number,w:number,ang:number,y:number,m:M)=>{
     a.patch((u,v)=>{
       const b=t+(u-.5)*ang
       return [Math.sin(b)*(r-v*w),y,Math.cos(b)*(r-v*w)]
     },m,20,1,false,false,false)
   }
   arc(642,32,.29,2,c.black);arc(636,21,.235,4,c.led)
   for(let i=0;i<6;i++){
    const b=t+.2+i*.07
    a.box([624*Math.sin(b),2,624*Math.cos(b)],[3,2,i%5===0?15:7],c.titanium,0,[0,b/rad,0])
   }
   a.cyl([737*Math.sin(t),-9,737*Math.cos(t)],7,6,c.black,'y',7,8)
 }
 const plate=a.done();plate.material=finish(true)
 return group
}
function shadow(group:T.Group,width:number,length:number,depth:number){
 const cv=document.createElement('canvas');cv.width=128;cv.height=128
 const ctx=cv.getContext('2d')!,g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [x,o] of [[0,1],[.32,.79],[.66,.33],[.88,.08],[1,0]])g.addColorStop(x,'rgba(0,3,9,'+o+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const s=new T.Mesh(new T.PlaneGeometry(width,length),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,opacity:depth,depthWrite:false}))
 s.rotation.x=-Math.PI/2;group.add(s);s.position.y=3;return s
}
export function studio(canvas:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85
 const scene=new T.Scene()
 const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 const tex=env.fromScene(room,.025).texture;scene.environment=tex;room.dispose();env.dispose()
 scene.environmentIntensity=.45
 scene.add(new T.HemisphereLight(0xdcefff,0x8197b4,.39))
 function light(color:number,power:number,x:number,y:number,z:number){
  const f=new T.DirectionalLight(color,power);f.position.set(x,y,z);scene.add(f)
 }
 light(0xfff4e5,2.35,-5,10,6);light(0xbddfff,.62,4,4,2)
 light(0x86caff,2.54,-4,5,-4);light(0xb0d9ff,2.86,2,4,-6)
 const stage=part(scene)
 stage.add(deck(),backdrop())
 const a=shadow(stage,1030,700,.95);a.position.z=-55
 const bot=robot();scene.add(bot.root)
 const shadows=bot.limbs.map(()=>shadow(stage,315,475,1))
 const cam=new T.PerspectiveCamera(22,1,15,87000)
 const controls=new OrbitControls(cam,canvas)
 controls.enableDamping=true;controls.dampingFactor=.112;controls.minDistance=560;controls.maxDistance=12800
 controls.maxPolarAngle=1.692;controls.minPolarAngle=.015
 controls.panSpeed=.76;controls.rotateSpeed=.75;controls.zoomSpeed=1.1
 controls.screenSpacePanning=true
 const defaultDir=new T.Vector3(.51,-.01,.86).normalize()
 let width=0,height=0,aspect=1,refDist=0,pose=sample(0,0),skeleton=false
 let dirty=true,lastMarked=-1
 controls.addEventListener('change',()=>dirty=true)
 const target=(y:number)=>new T.Vector3(0,y,0)
 function distance(){return Math.max(2160,1210/Math.max(.42,aspect))*.5/Math.tan(11*rad)}
 function resize(){
   const b=canvas.parentElement!.getBoundingClientRect()
   // Ignore transient miniature viewports while switching windows or fullscreen.
   if(b.width<96||b.height<96)return
   width=Math.round(b.width);height=Math.round(b.height);dirty=true
   aspect=width/height
   renderer.setPixelRatio(clamp(window.devicePixelRatio,1.4,2))
   renderer.setSize(width,height,false)
   cam.aspect=aspect;cam.updateProjectionMatrix()
   const d=distance()
   if(!refDist){controls.target.copy(target(810));cam.position.copy(defaultDir).multiplyScalar(d).add(controls.target)}
   else cam.position.sub(controls.target).multiplyScalar(d/refDist).add(controls.target)
   refDist=d;controls.update()
 }
 let motion:{start:number,a:T.Vector3,b:T.Vector3,from:T.Vector3,to:T.Vector3}|null=null
 
 function direction(){return cam.position.clone().sub(controls.target)}
 function view(type:string,joint=0,instant=false){
   const dist=distance(),v=direction(),d=v.length()
   let end=v.clone(),to=target(810)
   if(type==='in'||type==='out'){
    to=controls.target.clone()
    end.setLength(clamp(d*(type==='in'?.74:1.35),controls.minDistance,controls.maxDistance))
   }else if(type==='focus'){
    to=bot.locator(joint);end.setLength(Math.min(2370,dist*.53))
   }else{
    const dirs:Record<string,number[]>={front:[0,.035,1],side:[1,.045,0],back:[0,.035,-1],top:[0,1,.016]}
    end=(dirs[type]?new T.Vector3().fromArray(dirs[type]):defaultDir.clone()).setLength(dist)
   }
   motion={start:performance.now()-(instant?650:0),a:v,b:end,from:controls.target.clone(),to}
 }
 controls.addEventListener('start',()=>motion=null)
 function draw(p:Frame,marked=-1){
   if(!dirty&&!motion&&p===pose&&marked===lastMarked)return
   dirty=false;lastMarked=marked
   pose=p;bot.pose(pose)
   if(motion){
    const m=motion,h=smooth((performance.now()-m.start)/560)
    const a=new T.Spherical().setFromVector3(m.a),b=new T.Spherical().setFromVector3(m.b)
    const delta=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta))
    controls.target.lerpVectors(m.from,m.to,h)
    cam.position.setFromSphericalCoords(a.radius+(b.radius-a.radius)*h,a.phi+(b.phi-a.phi)*h,a.theta+delta*h).add(controls.target)
    if(h>=1)motion=null
   }
   controls.update()
   bot.root.updateMatrixWorld(true)
   let high=p.y+900,reach=450
   bot.limbs.forEach(({shoe,tips},i)=>{
    const foot=shoe.localToWorld(new T.Vector3(0,-105,46))
    shadows[i].position.set(foot.x,3.5,foot.z);shadows[i].material.opacity=clamp(1-Math.max(0,foot.y)/240)
    const finger=tips.localToWorld(new T.Vector3(0,-90,0))
    high=Math.max(high,finger.y);reach=Math.max(reach,Math.abs(finger.x))
   })
   // Smoothly open the framing as the arms rise or spread.
   const extra=(v:number)=>(v+Math.hypot(v,.027))*.5
   const vertical=extra((high-1855)/1940)
   const lateral=extra(2.36*reach/Math.max(1210,2115*aspect)-1)
   const expand=1+Math.hypot(vertical,lateral)
   const focus=vertical*1050
   const orig=cam.position.clone()
   cam.position.sub(controls.target).multiplyScalar(expand).add(controls.target)
   cam.position.y+=focus
   cam.updateMatrixWorld()
   bot.overlay(marked,cam)
   renderer.render(scene,cam)
   cam.position.copy(orig)
 }
 function pick(clientX:number,clientY:number){
   const b=canvas.getBoundingClientRect(),r=new T.Raycaster()
   r.setFromCamera(new T.Vector2((clientX-b.left)/b.width*2-1,1-(clientY-b.top)/b.height*2),cam)
   const hits=r.intersectObjects(skeleton?[...bot.rigLines,...bot.pieces]:bot.pieces,false)
   return hits.length?hits[0].object.userData.joint as number:-1
 }
 function thumbnails(){
  const bg=stage.visible;stage.visible=false
  const c=new T.OrthographicCamera(-1120,1120,1110,-1110,30,18000)
  renderer.setPixelRatio(1);renderer.setSize(246,300,false)
  const photos=clips.map(({thumb},i)=>{
    bot.pose(sample(i,thumb))
    const h=[1850,1850,1370,1850,2220][i]
    c.position.set(i===2||i===3?3900:i===1?1950:930,1350,5700);c.lookAt(0,h*.5,0)
    c.top=h*.53;c.bottom=-c.top;c.right=c.top*.82;c.left=-c.right;c.updateProjectionMatrix()
    renderer.render(scene,c)
    return canvas.toDataURL()
  })
  stage.visible=bg;resize()
  return photos
 }
 return {draw,cam,view,pick,resize,renderer,bot,scene,controls,thumbnails,switchMode(val:boolean){dirty=true;skeleton=val;bot.skeleton(val)}}
}