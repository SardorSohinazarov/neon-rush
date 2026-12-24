// Merge fixed descendants that share a material, keeping vertex indices so
// dents and smooth normals still work. Textured unlit parts stay separate.
function batchMeshes(T,root,skip=[]){
 root.updateMatrixWorld(true)
 const inverse=root.matrixWorld.clone().invert(),groups=new Map(),result=[]
 function walk(o){
  if(skip.includes(o))return
  if(o.isMesh){
   if(o.material.isMeshBasicMaterial&&o.material.map)result.push(o)
   else{
    if(!groups.has(o.material))groups.set(o.material,[])
    groups.get(o.material).push(o)
   }
  }
  o.children.forEach(walk)
 }
 root.children.forEach(walk)
 for(const [material,list] of groups){
  const data={position:[],normal:[],uv:[]},index=[]
  let base=0
  for(const o of list){
   const g=o.geometry.clone(),count=g.attributes.position.count
   if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2))
   g.applyMatrix4(inverse.clone().multiply(o.matrixWorld))
   for(const k in data)data[k].push(g.attributes[k].array)
   if(g.index)for(const i of g.index.array)index.push(base+i)
   else for(let i=0;i<count;i++)index.push(base+i)
   base+=count
  }
  const merged=new T.BufferGeometry()
  for(const k in data){
   const all=new Float32Array(data[k].reduce((n,a)=>n+a.length,0))
   let at=0
   for(const a of data[k]){all.set(a,at);at+=a.length}
   merged.setAttribute(k,new T.BufferAttribute(all,k==='uv'?2:3))
  }
  merged.setIndex(index)
  const mesh=new T.Mesh(merged,material)
  mesh.castShadow=list[0].castShadow
  mesh.receiveShadow=list[0].receiveShadow
  list.forEach(o=>o.removeFromParent())
  root.add(mesh)
  result.push(mesh)
 }
 return result
}
// Render height in real screen pixels, like video quality. Auto starts at the
// screen's own resolution and only steps down, never below 720p, when needed.
// Every change stops the picture for a moment, so a try that failed is repeated
// after twice as long.
function createQuality(renderer){
 const modes=['auto',360,480,720,1080],key='neonrush-quality'
 let mode='auto',scale=1,time=0,frames=0,slow=0,steady=0,hold=0,before=0,settle=2,fps=0
 let pause=60,patience=30,raised=false
 try{
  const saved=localStorage.getItem(key)
  mode=modes.find(m=>String(m)===saved)??'auto'
 }catch{}
 const short=()=>Math.max(1,Math.min(innerWidth,innerHeight))
 const native=()=>short()*devicePixelRatio
 const top=()=>Math.min(native(),1080)
 function apply(){
  const lines=mode==='auto'?Math.max(Math.min(720,top()),top()*scale):Math.min(mode,native())
  const ratio=lines/short()
  if(Math.abs(renderer.getPixelRatio()-ratio)>.001)renderer.setPixelRatio(ratio)
 }
 function restart(){time=frames=slow=steady=0;settle=1}
 return {
  modes,apply,
  get mode(){return mode},
  get fps(){return fps},
  set(next){
   mode=next;scale=1;hold=before=0
   pause=60;patience=30;raised=false
   try{localStorage.setItem(key,next)}catch{}
   restart();apply()
  },
  tick(dt){
   if(dt>1||document.hidden){restart();return}
   time+=dt;frames++
   if(time<1)return
   fps=Math.round(frames/time)
   time=frames=0
   if(mode!=='auto')return
   if(settle>0){settle--;return}
   if(before){
    // No gain means the browser caps the rate (battery saver, background):
    // blur would be pointless, so restore the picture and wait a minute.
    const useless=fps<before*1.08
    before=0
    if(useless){scale=1;hold=pause;pause=Math.min(960,pause*2);raised=false;settle=1;apply();return}
   }
   if(hold>0){hold--;return}
   if(fps<48){
    steady=0
    if(++slow<3||top()*scale<=720)return
    if(raised)patience=Math.min(960,patience*2)
    raised=false;before=fps;scale-=.17;slow=0;settle=1;apply()
   }else{
    slow=0
    // Retry a sharper picture after a long smooth run.
    if(++steady>=patience&&fps>57&&scale<1){raised=true;scale=Math.min(1,scale+.17);steady=0;settle=1;apply()}
   }
  }
 }
}
function qualityMenu(quality,renderer){
 const menu=document.querySelector('#quality'),list=menu.querySelector('div'),info=menu.querySelector('p')
 const names={auto:'Avto',360:'360p',480:'480p',720:'720p',1080:'1080p'}
 const buttons=quality.modes.map(mode=>{
  const b=document.createElement('button')
  b.textContent=names[mode]
  b.onclick=()=>{quality.set(mode);refresh();b.blur()}
  list.append(b)
  return b
 })
 function refresh(){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',quality.modes[i]===quality.mode))
  const c=renderer.domElement
  info.textContent=c.width+' × '+c.height+' · '+(quality.fps||'–')+' FPS'
 }
 function toggle(){menu.hidden=!menu.hidden;refresh()}
 for(const b of document.querySelectorAll('[data-quality]'))b.onclick=()=>{toggle();b.blur()}
 setInterval(()=>{if(!menu.hidden)refresh()},500)
 return toggle
}
