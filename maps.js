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
function mapTitle(current){
 document.getElementById('mapTitle').textContent=current.title
 document.getElementById('credit').hidden=!current.data
}
