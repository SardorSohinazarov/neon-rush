// Pakhtakor Central Stadium east of the map, with the courts beside it: seen, never driven to.
// Outlines © OpenStreetMap contributors (ODbL). Heights, masts, scoreboard and the grandstand are
// measured on photos of 2012 and 2026 whose cameras were solved from the corners of the pitch.
// Guesses: how deep the pitch lies below the street, the outer wall, and the colours of the courts.
const tashkentStadium=(()=>{
 // Middle of the pitch; a runs along it to the south, b across it to the east.
 const C=[1028.15,134.9],A=[-.0669,.9978],B=[.9978,.0669]
 const at=(a,b)=>[C[0]+a*A[0]+b*B[0],C[1]+a*A[1]+b*B[1]]
 const outline=[[930.5,140],[934.9,169.1],[941.4,199.6],[948.3,214.4],[956.2,227],[966.6,240],[976.5,247.2],[987.9,253.9],[998.2,258.2],[1012.8,261.1],[1027.1,262.1],[1039.1,260.5],[1051.7,257.2],[1066.4,250.1],[1079.5,240.1],[1089.9,228.2],[1098.7,216.6],[1105.9,205.6],[1113.2,189.9],[1118.2,175.5],[1121.3,160.7],[1123.4,145.6],[1124.3,131.2],[1124.4,114.5],[1122.5,100.1],[1119.2,85],[1115.1,70.3],[1108.8,55.1],[1100.2,42.1],[1091.5,31.4],[1079.4,21.2],[1067.5,14.9],[1050.6,9],[1037.6,8.2],[1020.7,9.1],[1007.2,12],[992.8,18.4],[981.5,27.3],[969.4,40.7],[960.6,51.3],[952.8,63.1],[946,80.1],[938,104]]
 // Metres from the middle to the outline, for an angle in the frame of the pitch.
 const reach=t=>{
  const d=[Math.cos(t)*A[0]+Math.sin(t)*B[0],Math.cos(t)*A[1]+Math.sin(t)*B[1]]
  for(let i=0;i<outline.length;i++){
   const p=outline[i],q=outline[(i+1)%outline.length],ex=q[0]-p[0],ez=q[1]-p[1],k=d[0]*ez-d[1]*ex
   const s=((p[0]-C[0])*ez-(p[1]-C[1])*ex)/k,u=((p[0]-C[0])*d[1]-(p[1]-C[1])*d[0])/k
   if(s>0&&u>=0&&u<=1)return s
  }
  return 95
 }
 // f 1 is the outline, 0 the front row; the front follows the running track.
 const ring=(t,f)=>{const r=reach(t),a=Math.cos(t)*r,b=Math.sin(t)*r;return [a*(.74+.26*f),b*(.635+.365*f)]}
 const inside=(x,z)=>{const dx=x-C[0],dz=z-C[1],a=dx*A[0]+dz*A[1],b=dx*B[0]+dz*B[1];return Math.hypot(a,b)<reach(Math.atan2(b,a))+2}
 // Courts and fields beside it: kind and outline.
 const courts=[
  ['turf',[[749.6,-17.9],[742.7,92.6],[814.9,97.1],[821.9,-13.4]]],
  ['turf',[[1181.1,351.2],[1079.2,340.4],[1072.4,404.3],[1174.3,415.1]]],
  ['small',[[734.3,89.4],[736.9,50.2],[716.6,48.8],[713.9,88.1]]],
  ['small',[[741.5,18.2],[744.1,-21],[723.8,-22.4],[721.1,16.9]]],
  ['small',[[1355.8,101.3],[1315.6,97.8],[1312.5,133.1],[1352.7,136.6]]],
  ['tennis',[[1161.4,48.5],[1181.2,42.6],[1191.8,78],[1171.9,83.9]]],
  ...[1179.1,1197.9,1236.6,1250.9,1269.3,1284.2,1298.9].map(x=>{const z=92.6+(x-1179.1)*.0708;return ['tennis',[[x,z],[x+13.7,z+.8],[x+12.2,z+26.8],[x-1.5,z+26.1]]]})
 ]
 const track=[[1275.2,217.3],[1274.4,210.4],[1272.5,203.7],[1269.4,197],[1265,190.5],[1259.3,184.7],[1252.5,179.9],[1244.9,176.6],[1236.9,174.9],[1229.1,174.5],[1221.3,175.8],[1214.3,178.2],[1208.2,181.5],[1202.6,186],[1198.1,191.3],[1160.8,276.9],[1158.9,285.1],[1158,293.3],[1158.7,301.5],[1160.5,309.8],[1164.4,317.9],[1169.5,325.2],[1176.2,331],[1183.7,335.4],[1191.7,337.3],[1199.5,338],[1207.7,337.2],[1215.5,335],[1223.1,331],[1229.9,325.1],[1235.2,318],[1239.1,310.1],[1274.4,227.4]]
 const field=[[1164.2,287.3],[1202,196.8],[1257.7,220],[1219.8,310.4]]
 // Driveways and walks round it: width and centre line.
 const lanes=[
  [5,[[1158.5,144.1],[1368.1,160.5]]],
  [6,[[1008.3,417.4],[1007.1,406.2],[1004,393.7],[999.4,383],[993.3,374.1],[978.8,356.3],[979.3,297.1],[977.4,290.8],[972.8,286.2]]],
  [6,[[1211.7,402.5],[1281.6,360.4],[1289.7,354.6],[1296.6,347.7],[1302.9,339.1],[1307.8,330.2],[1368.1,160.5],[1389.1,162]]],
  [5,[[1058.5,298],[1064.6,291.5],[1095.2,272.8],[1104.2,265.5],[1112.5,256.7],[1120.4,246.3],[1127.2,235.6],[1140,212.7],[1151.2,189.5],[1155.7,175.2],[1158.1,159],[1159.8,127.1],[1160.2,113.1],[1158.7,99.8],[1153.2,73],[1149.4,60.2],[1137.2,33.7],[1129.5,22.2],[1120.7,11.2],[1110.7,1],[1100.3,-7.8],[1088.7,-15.4],[1075.8,-21.6],[1061.9,-26],[1048.1,-28.8],[1024.7,-30.6],[1007,-25.6],[989.4,-18.4],[973,-9.5],[958.3,1.8],[944.5,16.1],[932.5,31.8],[918.3,56.2],[914.2,65],[908.2,83.5],[904.3,102]]],
  [6,[[712.4,-59.7],[709.2,-28.2],[697.7,37.8],[688.5,99.4],[687.7,121],[693.3,164.9],[701.3,198],[721.8,259.2],[739.7,294.7],[778.2,350.8]]],
  [6,[[1007.3,424.4],[1008.3,417.4],[1011.9,413.9],[1039.3,379.6],[1045.7,370],[1052.9,313.3],[1055.4,304.3],[1058.5,298]]],
  [6,[[978.6,422.6],[1007.3,424.4],[994.9,534.2],[975.3,575.6],[961.6,585.8],[946.3,613.6]]],
  [3,[[984.2,422.7],[985.6,409.9],[985.5,399.5],[981.7,380.3],[968.2,362.4],[954.1,348.3],[941.4,337.6],[912.9,275.8],[896.2,256.1]]],
  [4,[[845.3,113.1],[844.4,118.2],[847.9,123.4]]],
  [6,[[778.2,350.8],[795.3,366.7],[827.5,393.3],[855.7,413.6],[875.6,426.3],[898.6,437.6],[926,439.2],[951.4,436.6],[967.4,430.1],[978.6,422.6]]],
  [4,[[1051.2,-74.2],[1048.1,-28.8]]],
  [4,[[1028.6,-76.1],[1024.7,-30.6]]],
  [7,[[910.3,128.7],[847.9,123.4]]]
 ]
 // Feet of the light masts; the satellite took two of them for houses.
 const masts=[[-68,-91],[68,-91],[-70,98],[70,98]]
 const stands=p=>{const m=[0,1].map(k=>p.reduce((s,q)=>s+q[k],0)/p.length);return p.every(q=>inside(...q))||masts.some(f=>{const q=at(...f);return Math.hypot(q[0]-m[0],q[1]-m[1])<12})}

 // Ground left out below the bowl: a box of the soil grid, closed again up to the stands.
 const box=[912,1140,-8,276]
 function ground(soil){
  const corners=[[0,2],[1,2],[1,3],[0,3]].map(([i,j])=>[box[i],box[j]]),angles=[]
  const angle=(x,z)=>{const dx=x-C[0],dz=z-C[1];return Math.atan2(dx*B[0]+dz*B[1],dx*A[0]+dz*A[1])}
  for(let i=0;i<64;i++)angles.push(i/64*2*Math.PI-Math.PI)
  angles.push(...corners.map(p=>angle(...p)));angles.sort((a,b)=>a-b)
  const edge=t=>{
   const [x,z]=at(Math.cos(t),Math.sin(t)),dx=x-C[0],dz=z-C[1]
   const s=Math.min(((dx>0?box[1]:box[0])-C[0])/dx,((dz>0?box[3]:box[2])-C[1])/dz)
   return [C[0]+dx*s,C[1]+dz*s]
  }
  angles.forEach((t,i)=>{
   const u=i+1<angles.length?angles[i+1]:angles[0]+2*Math.PI
   if(u-t>1e-6)soil.quad(at(...ring(t,.93)),edge(t),edge(u),at(...ring(u,.93)))
  })
 }

 function paint(layer,asphalt){
  const tar=layer(asphalt,6,0x8d8e91)
  for(const [w,p] of lanes)tar.ribbon(p.map(q=>[...q,w]))
  tar.done()
  const close=p=>[...p,p[0]],fill=(color,list)=>{const l=layer(null,8,color);for(const p of list)l.polygon(close(p));l.done()}
  const mid=p=>p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0])
  const inset=(p,m)=>{const c=mid(p);return p.map(q=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1]);return [0,1].map(k=>q[k]+(c[k]-q[k])*m/l)})}
  const of=k=>courts.filter(c=>c[0]===k).map(c=>c[1])
  fill(0xa8553f,[track])
  fill(0x47693a,[...of('turf'),field])
  fill(0x426350,of('small'))
  fill(0x3f6f8c,of('tennis'))
  const white=layer(null,8,0xdfe2dd),line=(p,w)=>{for(let i=1;i<p.length;i++)white.ribbon([[...p[i-1],w],[...p[i],w]])}
  for(const [kind,q] of [...courts,['turf',field]]){
   const p=inset(q,kind==='tennis'?2.2:2.6),w=kind==='tennis'?.12:.2,half=(i,j)=>[(p[i][0]+p[j][0])/2,(p[i][1]+p[j][1])/2]
   line(close(p),w)
   // Halfway line or net, across the longer side.
   const long=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])>Math.hypot(p[1][0]-p[2][0],p[1][1]-p[2][1])
   line(long?[half(0,1),half(2,3)]:[half(1,2),half(3,0)],w)
  }
  white.done()
 }

 function build({T,scene,surface}){
  const {cos,sin,PI,hypot,min,max}=Math,N=192,SECTORS=48
  let seed=1956
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const base=surface(C[0],C[1]),floor=base-6,RIM=12,root=new T.Group()
  root.name='Pakhtakor stadium'
  // --- One picture for the seats: 0 plain, 1 bands of the ends, 2 mixed seats of the long side, 3 grandstand.
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=1024;c.height=256
  const rect=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
  const BLUE='#35459a',YELLOW='#d9b932',ORANGE='#c8693a'
  rect('#fff',0,0,1024,256)
  for(const k of [1,2,3]){
   const X=k*256
   rect('#aeaca8',X,0,256,256)
   for(let row=0;row<32;row++)for(let i=0;i<32;i++){
    // Row 0 is the highest.
    const share=k===1?+(row>9&&row<21):k===2?(row<9?.04:row<24?.1+(row-9)*.05:1):row<4?0:.72
    rect(random()<share?k===3?ORANGE:YELLOW:BLUE,X+i*8,row*8+1,7,6)
   }
   // Stairs between two sectors.
   rect('#c3c1bb',X,0,14,256);rect('#c3c1bb',X+242,0,14,256)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const data={position:[],normal:[],uv:[],color:[]},tone=new T.Color(),p1=new T.Vector3(),p2=new T.Vector3()
  // A quad in stadium coordinates [a, height above the pitch, b]; towards tells which side is seen.
  const put=(q,color,towards,uv=null,shade=1)=>{
   const p=q.map(([a,y,b])=>{const [x,z]=at(a,b);return [x,floor+y,z]})
   p1.set(...p[1]).sub(p2.set(...p[0]));p2.set(...p[2]).sub(new T.Vector3(...p[0]))
   const n=p1.clone().cross(p2).normalize(),d=at(towards[0],towards[2]),flip=n.x*(d[0]-C[0])+n.y*towards[1]+n.z*(d[1]-C[1])<0
   if(flip)n.negate()
   tone.setHex(color)
   for(const i of flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]){
    data.position.push(...p[i]);data.normal.push(n.x,n.y,n.z);data.color.push(tone.r*shade,tone.g*shade,tone.b*shade)
    data.uv.push(...(uv?uv[i]:[.1,.5]))
   }
  }
  // An upright box between heights; sizes along a and b.
  const block=(a,b,la,lb,y0,y1,color,top=color)=>{
   const [A0,A1,B0,B1]=[a-la/2,a+la/2,b-lb/2,b+lb/2]
   put([[A0,y0,B0],[A0,y0,B1],[A0,y1,B1],[A0,y1,B0]],color,[-1,0,0])
   put([[A1,y0,B0],[A1,y0,B1],[A1,y1,B1],[A1,y1,B0]],color,[1,0,0])
   put([[A0,y0,B0],[A1,y0,B0],[A1,y1,B0],[A0,y1,B0]],color,[0,0,-1])
   put([[A0,y0,B1],[A1,y0,B1],[A1,y1,B1],[A0,y1,B1]],color,[0,0,1])
   put([[A0,y1,B0],[A1,y1,B0],[A1,y1,B1],[A0,y1,B1]],top,[0,1,0])
   put([[A0,y0,B0],[A1,y0,B0],[A1,y0,B1],[A0,y0,B1]],color,[0,-1,0],null,.7)
  }
  // --- Bowl. The grandstand interrupts it in the middle of the west side.
  const VIP=[-30,30],FRONT=1.3
  const row=(t,f,y)=>{const [a,b]=ring(t,f);return [a,y,b]}
  for(let i=0;i<N;i++){
   const t=i/N*2*PI,u=(i+1)/N*2*PI,[a,b]=ring((t+u)/2,.5),out=[a,0,b],back=[-a,0,-b]
   const west=b<0&&a>VIP[0]&&a<VIP[1],side=Math.abs(a)<62&&b>0,kind=west?3:side?2:1
   const per=N/SECTORS,U=k=>(kind+.004+.992*k/per)/4,s=i%per
   const high=west?.72:1,y=f=>FRONT+(west?5.9/.72:RIM-FRONT)*f
   put([row(t,0,0),row(u,0,0),row(u,0,FRONT),row(t,0,FRONT)],0xb98f7c,back)
   put([row(t,0,FRONT),row(u,0,FRONT),row(u,high,y(high)),row(t,high,y(high))],0xffffff,[-a,60,-b],[[U(s),.004],[U(s+1),.004],[U(s+1),.996],[U(s),.996]])
   // Walk behind the last row, its parapet and the wall to the street.
   const last=west?7.2:RIM
   if(!west){
    put([row(t,1,RIM),row(u,1,RIM),row(u,1.025,RIM),row(t,1.025,RIM)],0xb7b4ad,[0,1,0])
    put([row(t,1.025,RIM),row(u,1.025,RIM),row(u,1.025,RIM+1.2),row(t,1.025,RIM+1.2)],0x3c57a0,back)
   }else put([row(t,high,7.2),row(u,high,7.2),row(u,1.025,7.2),row(t,1.025,7.2)],0xaaa59c,[0,1,0])
   put([row(t,1.025,3),row(u,1.025,3),row(u,1.025,last+(west?0:1.2)),row(t,1.025,last+(west?0:1.2))],i%4?0xc9c0ae:0xb5ab98,out)
   // Fence in front of the first row.
   put([row(t,.02,FRONT),row(u,.02,FRONT),row(u,.02,FRONT+.9),row(t,.02,FRONT+.9)],0x2f4a93,back,null,.9)
  }
  for(const a of VIP)for(const s of [-1,1]){
   const b=v=>-Math.sqrt(max(0,1-(a/127)**2))*95*v
   put([[a,FRONT,b(.64)],[a,FRONT+7,b(.87)],[a,RIM,b(1)],[a,7.2,b(1)]],0xc9c6be,[s,0,0])
  }
  // --- Grandstand: a long pale house with a row of windows under a white roof that reaches far out.
  const wall=0xcfc0a2,F=-85,D=11
  block(0,F-D/2,58,D,7.2,15.4,wall)
  for(let i=-5;i<=5;i++)put([[i*5.2-1.9,11.6,F+.05],[i*5.2+1.9,11.6,F+.05],[i*5.2+1.9,14,F+.05],[i*5.2-1.9,14,F+.05]],0x3a4750,[0,0,1])
  for(let i=-5;i<=5;i++)for(const y of [8,11.6])put([[i*5.2-1.5,y,F-D-.05],[i*5.2+1.5,y,F-D-.05],[i*5.2+1.5,y+2.2,F-D-.05],[i*5.2-1.5,y+2.2,F-D-.05]],0x4a5a66,[0,0,-1])
  block(0,F-1,64,D+9,15.4,16.6,0xd4d8d8,0xc4c8c9)
  // The players' way down to the pitch.
  put([[-4,FRONT+.25,-60.5],[4,FRONT+.25,-60.5],[4,7.4,-85],[-4,7.4,-85]],0x2358b8,[0,1,0])
  put([[-4,0,-60.4],[4,0,-60.4],[4,FRONT+.25,-60.4],[-4,FRONT+.25,-60.4]],0x2358b8,[0,0,1])
  for(const s of [-4.2,4.2])put([[s-.2,FRONT+.5,-60.5],[s+.2,FRONT+.5,-60.5],[s+.2,7.6,-85],[s-.2,7.6,-85]],0xd0a72c,[0,1,0])
  // --- Scoreboard behind the north goal.
  block(-125,3,2.4,23.4,14.2,23.2,0x2c65a8)
  put([[-123.7,15.2,-7],[-123.7,15.2,13],[-123.7,22.2,13],[-123.7,22.2,-7]],0x20262c,[1,0,0])
  for(const b of [-4,10])block(-125,b,1.6,1.6,6,14.2,0x31528f)
  // --- Dugouts, goals, flags of the east side.
  for(const [a,l] of [[-20,22],[0,6],[20,22]])block(a,-43,l,2.4,0,2.3,0x1f7a52)
  for(const s of [-1,1]){
   for(const b of [-3.66,3.66])block(s*53.05,b,.2,.2,0,2.44,0xffffff)
   block(s*53.05,0,.2,7.5,2.34,2.54,0xffffff)
  }
  for(let i=0;i<13;i++){const a=(i-6)*8.5,t=Math.atan2(sin(PI/2),a/95);const [,b]=ring(t,1.02);block(a,b,.22,.22,RIM,RIM+9,0xd8dcdf)}
  // --- Light masts: lattices that lean over the stands, 60 m above the pitch.
  const bar=(p,q,w,color=0xb9bfc4)=>{
   const d=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),u=new T.Vector3(1,0,0),v=new T.Vector3()
   if(Math.abs(d.x)>.8)u.set(0,0,1)
   v.crossVectors(d,u).normalize();u.crossVectors(v,d)
   for(const [m,n] of [[u,v],[v,u]])for(const s of [-1,1]){
    const k=(e,h)=>[0,1,2].map(i=>e[i]+(m.getComponent(i)*s+n.getComponent(i)*h)*w/2)
    put([k(p,-1),k(p,1),k(q,1),k(q,-1)],color,[m.x*s,m.y*s,m.z*s])
   }
  }
  for(const foot of masts){
   const level=[4,12,20,27,33,38.5,43,60],l=hypot(...foot)
   // Upright below, then leaning across the stand towards the pitch.
   const centre=y=>[foot[0],foot[1]-Math.sign(foot[1])*max(0,y-16)/44*9],half=y=>y<30?5.6-2.9*(y-4)/26:2.7-.4*(y-30)/30
   const legs=y=>{const [a,b]=centre(y),h=half(y);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[a+i*h,y,b+j*h])}
   for(let i=1;i<level.length;i++){
    const p=legs(level[i-1]),q=legs(level[i])
    for(let k=0;k<4;k++){
     bar(p[k],q[k],.5);bar(q[k],q[(k+1)%4],.3)
     bar(p[k],q[(k+1)%4],.26);bar(p[(k+1)%4],q[k],.26)
    }
   }
   // Seven rows of lamps, facing the pitch.
   const d=foot.map(v=>-v/l),n=[-d[1],d[0]]
   for(let i=0;i<7;i++){
    const y=43.5+i*2.65,[a,b]=centre(y),o=half(y)+.7,P=(s,h)=>[a+d[0]*o+n[0]*s,y+h,b+d[1]*o+n[1]*s]
    put([P(-5.4,0),P(5.4,0),P(5.4,1.5),P(-5.4,1.5)],0xe9ecea,[d[0],0,d[1]])
    put([P(-5.4,0),P(5.4,0),P(5.4,1.5),P(-5.4,1.5)],0x7d8588,[-d[0],0,-d[1]])
   }
  }
  const mesh=(d,m)=>{
   const q=new T.BufferGeometry()
   for(const [k,s] of [['position',3],['normal',3],['uv',2],['color',3]])if(d[k])q.setAttribute(k,new T.Float32BufferAttribute(d[k],s))
   root.add(new T.Mesh(q,m))
  }
  const material=tashkentGround.haze(new T.MeshLambertMaterial({map,vertexColors:true}))
  material.userData.shades=true
  mesh(data,material)
  // --- Pitch and running track, one picture, 4 pixels a metre: a to the right, b downwards.
  const f=document.createElement('canvas'),k=f.getContext('2d',{willReadFrequently:true})
  f.width=1024;f.height=512
  const HA=100,HB=66
  k.setTransform(512/HA,0,0,256/HB,512,256)
  const area=(color,a,b,w,h)=>{k.fillStyle=color;k.fillRect(a,b,w,h)}
  area('#7f9fb4',-HA,-HB,2*HA,2*HB)
  for(let i=0;i<260;i++){
   k.fillStyle=random()<.5?'rgba(60,120,170,.10)':'rgba(200,214,220,.10)'
   k.beginPath();k.ellipse((random()-.5)*2*HA,(random()-.5)*2*HB,3+random()*11,1+random()*4,random()*3,0,7);k.fill()
  }
  const oval=r=>{k.beginPath();k.arc(42.2,0,r,-PI/2,PI/2);k.arc(-42.2,0,r,PI/2,PI*1.5);k.closePath()}
  k.lineWidth=.22;k.strokeStyle='rgba(232,238,240,.45)'
  for(let i=0;i<9;i++){oval(36.6+i*1.22);k.stroke()}
  area('#2f77c4',-57.5,-37.5,115,75);area('#2f77c4',-4.5,-HB,9,30)
  for(let i=0;i<12;i++)area(i%2?'#5c8c35':'#4c7c2c',-54.5+i*109/12,-35,109/12+.05,70)
  k.strokeStyle='rgba(255,255,255,.85)';k.lineWidth=.3
  k.strokeRect(-53,-33.9,106,67.8)
  k.beginPath();k.moveTo(0,-33.9);k.lineTo(0,33.9);k.stroke()
  k.beginPath();k.arc(0,0,9.15,0,7);k.stroke()
  for(const s of [-1,1]){
   for(const [d,w] of [[16.5,40.3],[5.5,18.3]])k.strokeRect(s>0?53-d:-53,-w/2,d,w)
   k.beginPath();k.arc(s*42,0,9.15,s>0?PI-.93:-.93,s>0?PI+.93:.93);k.stroke()
  }
  const grass=new T.CanvasTexture(f)
  grass.colorSpace=T.SRGBColorSpace;grass.anisotropy=8;grass.flipY=false
  const low={position:[],normal:[],uv:[]}
  for(let i=0;i<64;i++)for(const [a,b] of [[0,0],ring(i/64*2*PI,0),ring((i+1)/64*2*PI,0)]){
   const [x,z]=at(a,b);low.position.push(x,floor,z);low.normal.push(0,1,0);low.uv.push(.5+a/HA/2,.5+b/HB/2)
  }
  mesh(low,tashkentGround.haze(new T.MeshLambertMaterial({map:grass,side:T.DoubleSide})))
  scene.add(root)
  return root
 }
 return {box,ground,paint,build,stands,lanes,taken:[outline,track,...courts.map(c=>c[1])]}
})()
