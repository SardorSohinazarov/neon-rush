function setupPaint(T,car,profile,camera){
 const find=id=>document.getElementById(id)
 const button=find('paintButton'),palette=find('palette'),custom=find('customPaint')
 const id=Object.keys(profiles).find(k=>profiles[k]===profile)
 const key='neon.paint.'+id
 const picker=find('picker'),trigger=find('carsButton')
 const thumb=code=>code+(code==='cobalt'||code==='gentra'?'-thumb.png':'-thumb.webp')
 const picture=document.createElement('img')
 picture.src=thumb(id)
 picture.alt=profile.name
 trigger.prepend(picture)
 for(const [code,p] of Object.entries(profiles)){
  const item=document.createElement('button')
  item.innerHTML='<img alt="" src="'+thumb(code)+'"><span>'+p.name+'<small>'+p.drive+' · '+Math.round(p.kW*1.341)+' hp</small></span>'
  item.setAttribute('aria-pressed',String(code===id))
  item.onclick=()=>{
   if(!camera.available())return
   if(code===id){close();open();return}
   const url=new URL(location.href)
   url.searchParams.set('car',code)
   url.hash='paint'
   location.assign(url.href)
  }
  find('carList').append(item)
 }
 trigger.onclick=()=>{
  if(!camera.available())return
  restore=camera.preview()
  document.body.classList.add('painting','choosing')
  find('choice').hidden=true
  picker.hidden=false
  trigger.setAttribute('aria-expanded','true')
  picker.querySelector('[aria-pressed=true]').focus()
 }
 find('cancelCar').onclick=close
 const colors=[['Asl rang',''],['Oq','#f5f7ff'],['Qora','#181921'],['Kumush','#939eae'],['Qizil','#e51c34'],['Ko‘k','#1858e7'],['Yashil','#009565'],['Sariq','#ffba0a'],['Binafsha','#884ceb']]
 const solid=new Map(),tint=new T.Color()
 car.traverse(mesh=>{
  const mat=mesh.material
  if(mat?.userData.bodyPaint)solid.set(mat,{color:mat.color.clone(),map:mat.map})
 })
 const swatches=find('swatches')
 let restore=null
 function apply(value,save=true){
  if(!/^#[0-9a-f]{6}$/i.test(value))value=''
  if(value)tint.set(value)
  for(const [mat,original] of solid){
   mat.color.copy(value?tint:original.color)
   const map=value?null:original.map
   if(mat.map!==map){mat.map=map;mat.needsUpdate=true}
  }
  for(const item of swatches.children)item.setAttribute('aria-pressed',item.dataset.color===value)
  const name=colors.find(c=>c[1]===value)?.[0]||value.toUpperCase()
  find('paintTitle').textContent=profile.name+' · '+name
  button.querySelector('i').style.background=value||'conic-gradient(#f33,#fe4,#1c9,#36f,#f33)'
  custom.value=value||'#e51c34'
  if(save)try{localStorage.setItem(key,value)}catch{}
 }
 for(const [name,value] of colors){
  const item=document.createElement('button')
  item.title=name
  item.setAttribute('aria-label',name)
  item.dataset.color=value
  if(value)item.style.background=value
  else item.textContent='↺'
  item.onclick=()=>apply(value)
  swatches.appendChild(item)
 }
 let saved=''
 try{saved=localStorage.getItem(key)||''}catch{}
 apply(saved,false)
 function open(){
  if(!camera.available())return
  restore=camera.preview()
  document.body.classList.toggle('painting',!!restore)
  find('choice').hidden=true
  palette.hidden=false
  button.setAttribute('aria-expanded','true')
  swatches.querySelector('[aria-pressed=true]')?.focus()
 }
 function close(){
  if(palette.hidden&&picker.hidden)return
  picker.hidden=true
  trigger.setAttribute('aria-expanded','false')
  document.body.classList.remove('choosing')
  palette.hidden=true
  find('choice').hidden=false
  document.body.classList.remove('painting')
  button.setAttribute('aria-expanded','false')
  restore?.()
  restore=null
 }
 custom.oninput=()=>{if(camera.available())apply(custom.value)}
 button.onclick=open
 find('done').onclick=close
 find('garage').addEventListener('keydown',e=>{
  if(e.code==='Escape')close()
  if(e.code==='Space'||e.code==='Enter')e.stopPropagation()
 })
 if(location.hash==='#paint'){
  open()
  try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 }
 return {close,get choosing(){return !picker.hidden},get previewing(){return !!restore}}
}
