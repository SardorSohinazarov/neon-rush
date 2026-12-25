// SI units except rpm, km/h and torque curves [rpm,Nm]. First ratio is reverse.
// Factory references and estimated tuning parameters are documented in README.
const profiles={
 agera:{
  name:'Agera RS',drive:'RWD',frontDrive:0,mass:1395,rearShare:.56,height:.45,
  wheelbase:2.662,halfTrack:.865,frontRadius:.33405,rearRadius:.3575,
  dimensions:[2.05,1.12,4.293],turnCircle:11,turns:2.7,steerRate:10,steerSpeed:14,
  springs:[52000,62000],damping:[4800,5400],corner:[8,10],grip:1.49,brakes:12.4,bias:.65,
  frontalArea:1.873,cd:.33,downforce:485,activeWing:true,
  cylinders:8,kW:865,idle:900,redline:8250,shiftAt:8075,shiftTime:.06,response:9,boostRate:6,bar:1.3,
  torque:[[900,500],[2700,1000],[4100,1280],[6170,1100],[7800,1059],[8250,942]],
  ratios:[-2.9,2.75,1.65,1.24,1.02,.88,.76,.65],finalDrive:4,limit:null,
  // Loud, sharp and nervous, with a strong whistle from the turbos behind the seats.
  sound:{level:1.15,banks:.45,rough:.5,pulse:.42,pipe:1.15,ring:.5,tones:[[150,1,3],[520,1.3,5],[1500,1.2,6],[3300,1.4,4]],
   air:.34,bright:[4200,10500],drive:1.5,turbo:{whistle:.5,rush:.6,from:2400,to:9200,dump:.75},
   crackle:{rate:13,deep:420,level:1.5},shift:{cut:.8,thump:.12},cabin:{cut:3600,gain:.85,boom:[130,4]}}
 },
 malibu:{
  name:'Malibu 2LZ',drive:'FWD',frontDrive:1,mass:1530,rearShare:.40,height:.54,
  wheelbase:2.83,halfTrack:.795,frontRadius:.33965,rearRadius:.33965,
  dimensions:[1.854,1.476,4.933],turnCircle:11.8,turns:2.85,steerRate:7,steerSpeed:12,
  springs:[33000,27000],damping:[3400,3000],corner:[6,9],grip:1.10,brakes:10.1,bias:.72,
  frontalArea:2.25,cd:.29,downforce:0,activeWing:false,
  cylinders:4,kW:174,idle:750,redline:6500,shiftAt:6100,shiftTime:.15,response:5,boostRate:4,bar:1,
  torque:[[750,140],[1500,290],[2000,350],[4500,350],[5500,302],[6500,230]],
  ratios:[-2.96,4.69,3.31,3.01,2.446,1.923,1.446,1,.747,.617],finalDrive:2.89,limit:220,
  // Smooth and quiet, well insulated inside.
  sound:{level:.5,banks:0,rough:.14,pulse:.95,pipe:2.6,ring:.28,tones:[[115,.9,0],[340,1,6],[900,.9,4]],
   air:.16,bright:[2000,4600],drive:1.1,turbo:{whistle:.16,rush:.3,from:2000,to:6400,dump:.16},
   crackle:{rate:0,deep:300,level:0},shift:{cut:.35,thump:0},cabin:{cut:950,gain:.6,boom:[90,3]}}
 },
 // Chevrolet Uzbekistan Cobalt catalogue, AT. Chassis tuning and intermediate torque estimated.
 cobalt:{
  name:'Cobalt LTZ 2014',drive:'FWD',frontDrive:1,mass:1243,converterGain:.85,rearShare:.39,height:.535,
  wheelbase:2.62,halfTrack:.754,frontRadius:.30765,rearRadius:.30765,
  dimensions:[1.735,1.514,4.479],turnCircle:10.6,turns:3,steerRate:6,steerSpeed:11,
  springs:[24000,18500],damping:[2650,2150],corner:[5.8,8],grip:.96,brakes:9,bias:.73,
  frontalArea:2.14,cd:.33,downforce:0,activeWing:false,
  cylinders:4,kW:78,idle:750,redline:6500,shiftAt:6100,shiftTime:.25,response:5,boostRate:0,bar:0,
  torque:[[750,78],[1800,112],[3000,134],[3800,141],[5000,135],[5900,126.25],[6500,108]],
  ratios:[-2.94,4.449,2.908,1.893,1.446,1,.742],finalDrive:3.72,limit:170,
  sound:{level:.62,banks:0,rough:.21,pulse:.96,pipe:2.4,ring:.3,tones:[[125,1,1],[380,1,5],[1000,1,4]],
   air:.14,bright:[2300,5200],drive:1.12,turbo:{whistle:0,rush:0,from:2000,to:6400,dump:0},
   crackle:{rate:0,deep:300,level:0},shift:{cut:.38,thump:0},cabin:{cut:1350,gain:.7,boom:[95,3]}}
 },
 // Uzbekistan Lacetti / Gentra 1.5 AT, upper AT curb mass.
 gentra:{
  name:'Gentra 1.5 AT',drive:'FWD',frontDrive:1,mass:1245,converterGain:.85,rearShare:.40,height:.51,
  wheelbase:2.6,halfTrack:.74,frontRadius:.298,rearRadius:.298,
  dimensions:[1.725,1.445,4.515],turnCircle:10.4,turns:2.9,steerRate:6.6,steerSpeed:11.5,
  springs:[25900,21500],damping:[2810,2370],corner:[6.2,8.6],grip:.99,brakes:9.45,bias:.70,
  frontalArea:2.07,cd:.34,downforce:0,activeWing:false,
  cylinders:4,kW:78,idle:750,redline:6500,shiftAt:6300,shiftTime:.29,response:5.3,boostRate:0,bar:0,
  torque:[[750,78],[1800,112],[3000,134],[3800,141],[5000,135],[5900,126.25],[6500,108]],
  ratios:[-2.871,4.449,2.908,1.893,1.446,1,.742],finalDrive:4.11,limit:171,
  sound:{level:.59,banks:0,rough:.19,pulse:.98,pipe:2.5,ring:.28,tones:[[120,1,1],[355,1,5],[960,1,4]],
   air:.13,bright:[2200,5100],drive:1.1,turbo:{whistle:0,rush:0,from:2000,to:6400,dump:0},
   crackle:{rate:0,deep:300,level:0},shift:{cut:.38,thump:0},cabin:{cut:1250,gain:.67,boom:[93,3]}}
 },
 g63:{
  name:'AMG G63',drive:'AWD',frontDrive:.4,mass:2650,rearShare:.47,height:.82,
  wheelbase:2.891,halfTrack:.827,frontRadius:.411,rearRadius:.411,
  dimensions:[1.984,1.969,4.873],turnCircle:13.6,turns:3.4,steerRate:5.6,steerSpeed:11,
  springs:[53000,49000],damping:[5200,4900],corner:[6,7],grip:1.04,brakes:9.9,bias:.69,
  frontalArea:3.25,cd:.55,downforce:0,activeWing:false,
  cylinders:8,kW:430,idle:700,redline:7000,shiftAt:6400,shiftTime:.105,response:7,boostRate:5,bar:1.2,
  torque:[[700,310],[1600,660],[2500,850],[3500,850],[5000,800],[6000,684],[7000,500]],
  ratios:[-4.8,5.36,3.25,2.26,1.64,1.22,1,.87,.72,.61],finalDrive:3.45,limit:220,
  // Deep and muffled, the uneven burble of a big V8 through pipes at the side.
  sound:{level:1.05,banks:1,rough:.72,pulse:1.05,pipe:1.9,ring:.46,tones:[[62,1,1],[125,1.1,4],[310,1,8],[700,.9,6]],
   air:.24,bright:[2300,5400],drive:2.3,turbo:{whistle:.18,rush:.35,from:1800,to:6200,dump:.3},
   crackle:{rate:9,deep:190,level:1.9},shift:{cut:.6,thump:.5},cabin:{cut:1100,gain:.75,boom:[68,5]}}
 }
}
for(const p of Object.values(profiles)){
 p.steeringLock=Math.atan(p.wheelbase/(Math.sqrt((p.turnCircle/2)**2-p.wheelbase**2)-p.halfTrack))
}
function selectPhysics(){
 const id=new URL(location.href).searchParams.get('car')
 return Object.hasOwn(profiles,id)?profiles[id]:profiles.agera
}
