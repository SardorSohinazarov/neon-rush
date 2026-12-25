// Every map: its size, sky and data. Chosen with ?map=, like ?car=; the first one is the default.
const maps={
 toshkent:{
  name:'Toshkent City',note:'Park, 4 ko‘cha, real balandlik',title:'01 / TOSHKENT CITY',
  limit:660,data:'tashkent.data.js',far:1700,fog:0xd3cbbf,haze:.0011,below:'#8d8578',
  sky:[[0,'#3f6ea8'],[.4,'#6f9ac6'],[.7,'#a9bfd0'],[.84,'#cfd0cc'],[.94,'#d3cbbf'],[1,'#d3cbbf']],
  ambient:[0xe6f0ff,0x9a8f80,2.5],sun:[0xffdcae,3.6]
 }
}
function selectMap(){
 const id=new URL(location.href).searchParams.get('map')
 return Object.hasOwn(maps,id)?maps[id]:Object.values(maps)[0]
}
function closeMaps(){
 document.getElementById('maps').hidden=true
 document.getElementById('mapsButton').setAttribute('aria-expanded','false')
}
function mapMenu(current,available){
 const find=id=>document.getElementById(id),panel=find('maps'),trigger=find('mapsButton')
 find('mapTitle').textContent=current.title
 find('credit').hidden=!current.data
 for(const [id,m] of Object.entries(maps)){
  const item=document.createElement('button')
  item.innerHTML=m.name+'<small>'+m.note+'</small>'
  item.style.background='linear-gradient(90deg,#100e29cc,#100e2944),linear-gradient('+m.sky.slice(1).map(s=>s[1]).join()+')'
  item.setAttribute('aria-pressed',String(m===current))
  item.onclick=()=>{
   if(!available())return
   if(m===current)return closeMaps()
   const url=new URL(location.href)
   url.searchParams.set('map',id)
   url.hash=''
   location.assign(url.href)
  }
  find('mapList').append(item)
 }
 // Nothing to choose from while there is one map.
 if(Object.keys(maps).length<2)trigger.style.display='none'
 trigger.onclick=()=>{
  if(!available())return
  panel.hidden=false
  trigger.setAttribute('aria-expanded','true')
  panel.querySelector('[aria-pressed=true]').focus()
 }
 find('cancelMap').onclick=closeMaps
 // Never leave the list open over another menu or while driving.
 for(const id of ['ignition','carsButton','paintButton'])find(id).addEventListener('click',closeMaps)
 find('pad').addEventListener('pointerdown',closeMaps)
 addEventListener('keydown',()=>{if(!document.body.classList.contains('parked'))closeMaps()})
}
