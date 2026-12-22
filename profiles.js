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
  ratios:[-2.9,2.75,1.65,1.24,1.02,.88,.76,.65],finalDrive:4,limit:null
 },
 malibu:{
  name:'Malibu 2LZ',drive:'FWD',frontDrive:1,mass:1530,rearShare:.40,height:.54,
  wheelbase:2.83,halfTrack:.795,frontRadius:.33965,rearRadius:.33965,
  dimensions:[1.854,1.476,4.933],turnCircle:11.8,turns:2.85,steerRate:7,steerSpeed:12,
  springs:[33000,27000],damping:[3400,3000],corner:[6,9],grip:1.10,brakes:10.1,bias:.72,
  frontalArea:2.25,cd:.29,downforce:0,activeWing:false,
  cylinders:4,kW:174,idle:750,redline:6500,shiftAt:6100,shiftTime:.15,response:5,boostRate:4,bar:1,
  torque:[[750,140],[1500,290],[2000,350],[4500,350],[5500,302],[6500,230]],
  ratios:[-2.96,4.69,3.31,3.01,2.446,1.923,1.446,1,.747,.617],finalDrive:2.89,limit:220
 },
 g63:{
  name:'AMG G63',drive:'AWD',frontDrive:.4,mass:2650,rearShare:.47,height:.82,
  wheelbase:2.891,halfTrack:.827,frontRadius:.411,rearRadius:.411,
  dimensions:[1.984,1.969,4.873],turnCircle:13.6,turns:3.4,steerRate:5.6,steerSpeed:11,
  springs:[53000,49000],damping:[5200,4900],corner:[6,7],grip:1.04,brakes:9.9,bias:.69,
  frontalArea:3.25,cd:.55,downforce:0,activeWing:false,
  cylinders:8,kW:430,idle:700,redline:7000,shiftAt:6400,shiftTime:.105,response:7,boostRate:5,bar:1.2,
  torque:[[700,310],[1600,660],[2500,850],[3500,850],[5000,800],[6000,684],[7000,500]],
  ratios:[-4.8,5.36,3.25,2.26,1.64,1.22,1,.87,.72,.61],finalDrive:3.45,limit:220
 }
}
for(const p of Object.values(profiles)){
 p.steeringLock=Math.atan(p.wheelbase/(Math.sqrt((p.turnCircle/2)**2-p.wheelbase**2)-p.halfTrack))
}
function selectPhysics(){
 const id=new URL(location.href).searchParams.get('car')
 return Object.hasOwn(profiles,id)?profiles[id]:profiles.agera
}
