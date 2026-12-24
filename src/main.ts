import {studio} from './studio'
import {Frame,clamp,clips,sample,groups,joints,smooth,blend} from './motion'
import {axes,el,fmt,scope,download,exportData} from './instruments'
import {icon} from './icons'
const viewer=el<HTMLCanvasElement>('viewer')
const select=el<HTMLSelectElement>('part')
const timeline=el<HTMLInputElement>('timeline')
const speed=el<HTMLSelectElement>('speed')
const button=(id:string)=>el<HTMLButtonElement>(id)
const press=(id:string,f:()=>void)=>{button(id).onclick=f}
const state=(id:string,v:boolean)=>el(id).setAttribute('aria-pressed',String(v))
const describe=(id:string,label:string,key='')=>{button(id).title=label+key;button(id).setAttribute('aria-label',label)}
const timeCode=(t:number)=>'00:'+t.toFixed(2).padStart(5,'0')
let hintID=0
function hint(text:string){
 const tag=el('hint');tag.textContent=text;tag.hidden=false
 clearTimeout(hintID);hintID=window.setTimeout(()=>tag.hidden=true,2100)
}
function start(){
 document.querySelectorAll<HTMLElement>('[data-icon]').forEach(v=>v.innerHTML=icon(v.dataset.icon!))
 const stage=studio(viewer),triad=axes(),chart=scope()
 const thumbs=stage.thumbnails()
 el('clips').innerHTML=clips.map(({name,duration},i)=>`<button id="clip${i}" class="clip" aria-label="${name}" aria-pressed="false"><span class="thumb"><img draggable="false" alt="" src="${thumbs[i]}"></span><span class="motion">${name}<small>${duration.toFixed(1)} s</small></span><span class="equalizer"><b></b><b></b><b></b></span></button>`).join('')
 select.innerHTML=groups.map(({name},i)=>'<option value="'+i+'">'+name+'</option>').join('')
 let clip=0,clock=0,playing=true,manual=false,repeat=true,bones=false,region=0,selected=0,highlight=0
 let frame=sample(0,0),prev=performance.now(),lastUI=-999,lastDrawing=-999
 let lastFrame:Frame|undefined,lastMark=-1
 let transition:{from:Frame,time:number,duration:number,planted:boolean}|undefined
 const sliders:{k:number,r:HTMLInputElement,box:HTMLInputElement,row:HTMLDivElement}[]=[]
 const duration=()=>clips[clip].duration
 const manualOff=()=>{manual=false;el('status').textContent='系统在线'}
 function setPlay(run:boolean){
   playing=run;el('play').innerHTML=icon(run?'pause':'play');describe('play',run?'暂停':'播放','（空格）')
   document.body.classList.toggle('isPlaying',run)
   if(!run)update()
 }
 function moveTo(h:number){transition={from:{...frame,q:frame.q.slice()},time:0,duration:h,planted:!manual&&(transition?.planted??true)}}
 function halt(){
   setPlay(false)
 }
 function toggle(){
   if(playing)halt()
   else{
     if(clock>=duration())clock=0
     if(manual)moveTo(.58)
     manualOff();setPlay(true)
   }
 }
 function choose(i:number){
   moveTo(.62);clip=(i+clips.length)%clips.length;clock=0
   manualOff();timeline.max=String(Math.round(duration()*1000))
   el('total').textContent=timeCode(duration());clips.forEach((_,k)=>state('clip'+k,k===clip))
   chart.seed(clip,0);highlight=0
   setPlay(true)
 }
 function reset(){
   halt();transition=undefined;manualOff();clock=0;frame=sample(clip,0);highlight=0;chart.seed(clip,0)
   update();hint('已恢复动作起点')
 }
 function seek(t:number){
   halt();transition=undefined;manualOff();clock=clamp(t,0,duration())
   frame=sample(clip,clock/duration());chart.seed(clip,clock);update()
 }
 function point(k:number){
   selected=k;highlight=performance.now()+2300;chart.setup(region,k)
   for(const entry of sliders)entry.row.classList.toggle('selected',entry.k===k)
 }
 function change(k:number,val:number){
   halt();transition=undefined;point(k);manual=true;el('status').textContent='手动调节'
   frame={...frame,q:frame.q.slice()}
   frame.q[k]=clamp(val,joints[k][1],joints[k][2])
   update()
 }
 function buildRows(index:number,current=-1){
   region=index;select.value=String(region)
   const {index:idx,count}=groups[region]
   selected=current>=0?current:idx;chart.setup(region,current)
   const host=el('sliders');host.innerHTML='';sliders.length=0
   for(let k=idx;k<idx+count;k++){
    const [name,low,high]=joints[k],row=document.createElement('div')
    row.className='joint';row.style.height=(100/Math.max(count,4))+'%'
    row.innerHTML=`<div class="jrow"><label for="j${k}">${name}</label><input class="val" type="text" inputmode="decimal" aria-label="${name}数值" title="输入角度，Enter 确认"></div><input id="j${k}" type="range" min="${low}" max="${high}" step=".1" aria-label="${name}"><div class="ranges"><span>${fmt(low)}</span><span>${fmt(high)}</span></div>`
    const box=row.querySelector<HTMLInputElement>('.val')!,r=row.querySelector<HTMLInputElement>('input[type=range]')!
    r.oninput=()=>change(k,r.valueAsNumber)
    r.onpointerdown=()=>{halt();point(k)}
    box.onfocus=()=>{halt();point(k);box.value=frame.q[k].toFixed(1);box.select()}
    box.onkeydown=e=>{if(e.key==='Enter')box.blur();else if(e.key==='Escape'){box.value=String(frame.q[k]);box.blur()}}
    box.onblur=()=>{
      const val=Number(box.value.trim().replace('°',''))
      if(box.value.trim()&&Number.isFinite(val)){
       if(val!==+frame.q[k].toFixed(1))change(k,val)
      }else hint('请输入有效角度')
      box.value=fmt(frame.q[k])
    }
    sliders.push({k,row,box,r});host.append(row)
   }
   if(current>=0)point(current)
   update();chart.draw()
 }
 function update(){
   el('time').textContent=timeCode(clock)
   timeline.value=String(Math.round(clock*1000))
   el('scrub').style.setProperty('--pct',(clock/duration()*100)+'%')
   for(const {k,r,box,row} of sliders){
     const v=frame.q[k],label=fmt(v)
     if(document.activeElement!==box&&box.value!==label)box.value=label
     r.value=v.toFixed(1);r.style.setProperty('--pct',clamp((v-+r.min)/(+r.max-+r.min))*100+'%')
     row.classList.toggle('selected',k===selected&&highlight>performance.now())
   }
 }
 function selectAt(x:number,y:number,dbl=false){
   const k=stage.pick(x,y)
   if(k===-1)return
   const region=groups.findIndex(g=>k>=g.index&&k<g.index+g.count)
   buildRows(region,k)
   if(dbl)stage.view('focus',k)
   else if(window.innerWidth<=760)hint(groups[region].name+' · '+joints[k][0]+' '+fmt(frame.q[k]))
 }
 let hit:{x:number,y:number}|undefined
 viewer.addEventListener('pointerdown',e=>{hit=e.button===0&&e.isPrimary?{x:e.clientX,y:e.clientY}:undefined})
 viewer.addEventListener('pointerup',e=>{
   if(hit&&Math.hypot(hit.x-e.clientX,hit.y-e.clientY)<5)selectAt(e.clientX,e.clientY)
   hit=undefined
 })
 viewer.addEventListener('dblclick',e=>selectAt(e.clientX,e.clientY,true))
 viewer.addEventListener('contextmenu',e=>e.preventDefault())
 select.onchange=()=>{buildRows(+select.value);point(selected)}
 press('play',toggle);press('reset',reset);press('prev',()=>choose(clip-1));press('next',()=>choose(clip+1))
 press('repeat',()=>{
  repeat=!repeat;state('repeat',repeat)
  el('repeat').title=repeat?'循环播放已开启':'循环播放已关闭'
  hint(el('repeat').title)
 })
 clips.forEach((_,i)=>press('clip'+i,()=>choose(i)))
 timeline.oninput=()=>seek(timeline.valueAsNumber/1000)
 function mode(v:boolean){bones=v;state('body',!v);state('bones',v);stage.switchMode(v)}
 press('body',()=>mode(false));press('bones',()=>mode(true))
 press('fit',()=>stage.view('reset'));press('minus',()=>stage.view('out'));press('plus',()=>stage.view('in'))
 const menus=[['camera','views'],['export','exportMenu']]
 function closeMenus(){for(const [btn,id] of menus){el(id).hidden=true;el(btn).setAttribute('aria-expanded','false')}}
 for(const [btn,id] of menus)press(btn,()=>{
   const show=el(id).hidden;closeMenus()
   if(show){el(id).hidden=false;button(btn).setAttribute('aria-expanded','true')}
 })
 document.addEventListener('click',e=>{if(!(e.target as Element).closest('#camera,#export'))closeMenus()})
 el('views').querySelectorAll<HTMLButtonElement>('button').forEach(b=>b.onclick=()=>{
   const v=b.dataset.view!
   if(v==='save'){
    stage.draw(frame)
    download(viewer.toDataURL('image/png'),'H-01_'+clips[clip].name+'_'+clock.toFixed(2)+'.png')
   }else stage.view(v,selected)
 })
 press('motionCSV',()=>exportData(clip,clock,frame,false))
 press('poseCSV',()=>exportData(clip,clock,frame,true))
 const guide=el<HTMLDialogElement>('guide')
 let resume=false
 press('help',()=>{resume=playing;setPlay(false);guide.showModal()})
 press('closeHelp',()=>guide.close())
 guide.addEventListener('click',e=>{if(e.target===guide){const r=guide.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)guide.close()}})
 guide.onclose=()=>{if(resume)setPlay(true)}
 press('full',async()=>{
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen()
   else await document.exitFullscreen()}catch{hint('当前浏览器未开放全屏模式')}
 })
 document.onfullscreenchange=()=>{
   const full=!!document.fullscreenElement
   el('full').innerHTML=icon(full?'exit':'full')
   describe('full',full?'退出全屏':'进入全屏','（F）')
 }
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||guide.open)return
  if(e.key==='Escape'){closeMenus();return}
  const target=e.target as Element
  if(target.closest('input:not([type=range]),select'))return
  const act:Record<string,()=>void>={' ':toggle,f:()=>button('full').click(),b:()=>mode(!bones),r:()=>stage.view('reset'),'?':()=>button('help').click()}
  if(!target.closest('input')){
   act.arrowleft=()=>seek(clock-.1);act.arrowright=()=>seek(clock+.1)
  }
  const f=act[e.key.toLowerCase()]
  if(f){e.preventDefault();f()}
 })
 new ResizeObserver(()=>{stage.resize();chart.resize();chart.draw()}).observe(el('stage'))
 new ResizeObserver(()=>{chart.resize();chart.draw()}).observe(el('chart'))
 document.addEventListener('visibilitychange',()=>prev=performance.now())
 function draw(now:number){
   const dt=clamp((now-prev)/1000,0,.125);prev=now
   if(playing){
     clock+=dt*Number(speed.value)
     if(clock>=duration()){
       if(repeat)clock%=duration()
       else {clock=duration();setPlay(false)}
     }
     const target=sample(clip,clock/duration())
     if(transition){
       transition.time+=dt
       const f=smooth(transition.time/transition.duration)
       frame=blend(transition.from,target,f,transition.planted)
       if(f===1)transition=undefined
     }else frame=target
   }
   const mark=now<highlight?selected:-1
   if(!guide.open&&frame!==lastFrame)chart.add(playing?dt:0,frame.q)
   if(now-lastUI>32&&(playing||frame!==lastFrame||mark!==lastMark)){
     update();chart.draw();lastUI=now;lastFrame=frame;lastMark=mark
   }
   if(playing||now-lastDrawing>14){
     stage.draw(frame,mark);triad(stage.cam)
     lastDrawing=now
   }
   requestAnimationFrame(draw)
 }
 choose(0);transition=undefined;buildRows(0);chart.resize();chart.draw()
 stage.draw(frame);el('loading').hidden=true;prev=performance.now();requestAnimationFrame(draw)
}
requestAnimationFrame(()=>{
 try{start()}catch(e){
   console.error(e)
   el('loading').textContent='无法启动 3D 视图。请使用支持 WebGL 2 的新版 Edge 或 Chrome，开启图形加速后重新打开。'
   el('status').textContent='未就绪'
 }
})