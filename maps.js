// Every map: its size, sky and data. Chosen with ?map=, like ?car=.
const maps={
 city:{
  name:'Toshkent City',note:'Tepalikli variant',title:'01 / ERKIN HAYDASH',
  limit:640,far:650,fog:0xa55d9a,haze:.0035,skyline:true,below:'#2b2740',
  sky:[[0,'#0e1038'],[.35,'#3b2a80'],[.62,'#96408f'],[.8,'#dc5f8d'],[.92,'#ff976c'],[1,'#ffc781']],
  ambient:[0xf0e6ff,0x9d94ac,3.2],sun:[0xffc793,3.4]
 },
 claude:{
  name:'Toshkent City Claude',note:'Park, 4 ko‘cha, real balandlik',title:'02 / TOSHKENT CITY CLAUDE',
  limit:660,flat:true,data:'tashkent.data.js',far:1700,fog:0xd9c4b0,haze:.0011,skyline:false,below:'#8d8578',
  sky:[[0,'#3f6ea8'],[.4,'#6f9ac6'],[.7,'#a9bfd0'],[.88,'#e0cdb6'],[1,'#f3d3a6']],
  ambient:[0xe6f0ff,0x9a8f80,2.5],sun:[0xffdcae,3.6]
 }
}
function selectMap(){
 const id=new URL(location.href).searchParams.get('map')
 return Object.hasOwn(maps,id)?maps[id]:maps.city
}
function closeMaps(){
 document.getElementById('maps').hidden=true
 document.getElementById('mapsButton').setAttribute('aria-expanded','false')
}
function mapMenu(current,available){
 const find=id=>document.getElementById(id),panel=find('maps'),trigger=find('mapsButton')
 find('mapTitle').textContent=current.title
 find('rampKeys').hidden=!!current.flat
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
