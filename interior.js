// Left-hand-drive cabin in metres, sharing the car's axes: forward -Z, up +Y.
function buildInterior(T,car,touch){
 const cabin=new T.Group()
 car.add(cabin)
 function canvasTexture(w,h,draw,repeat){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c)
  if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat)}
  t.anisotropy=4
  return t
 }
 const grain=canvasTexture(256,256,(g,w,h)=>{
  g.fillStyle='#808080';g.fillRect(0,0,w,h)
  for(let i=0;i<5200;i++){
   const s=70+Math.random()*120
   g.fillStyle='rgba('+s+','+s+','+s+',.5)'
   g.beginPath();g.arc(Math.random()*w,Math.random()*h,1+Math.random()*2.2,0,7);g.fill()
  }
 },[3,3])
 const weave=canvasTexture(64,64,(g)=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const over=(i+j)%4<2,s=g.createLinearGradient(i*16,j*16,i*16+(over?16:0),j*16+(over?0:16))
   s.addColorStop(0,'#15161a');s.addColorStop(.5,over?'#4a4c55':'#2c2d34');s.addColorStop(1,'#15161a')
   g.fillStyle=s;g.fillRect(i*16,j*16,16,16)
  }
 },[7,7])
 weave.colorSpace=T.SRGBColorSpace
 const standard=o=>new T.MeshStandardMaterial({side:T.DoubleSide,...o})
 const leather=standard({color:0x34343b,roughness:.58,bumpMap:grain,bumpScale:.6})
 const suede=standard({color:0x41434a,roughness:.93,bumpMap:grain,bumpScale:.14})
 const accent=standard({color:0x144896,roughness:.6,bumpMap:grain,bumpScale:.6})
 const carbon=new T.MeshPhysicalMaterial({map:weave,roughness:.42,metalness:.25,clearcoat:1,clearcoatRoughness:.12,side:T.DoubleSide})
 // A small studio reflection map keeps machined edges visible in the dark cabin.
 const reflections=canvasTexture(256,128,g=>{
  const sky=g.createLinearGradient(0,0,0,128)
  for(const [p,c] of [[0,'#151622'],[.35,'#313245'],[.48,'#10111c'],[.54,'#d3dff6'],[.62,'#444758'],[.82,'#ffffff'],[1,'#667089']])sky.addColorStop(p,c)
  g.fillStyle=sky;g.fillRect(0,0,256,128)
  for(const x of [24,96,172,218]){
   g.fillStyle='#eef4ff';g.fillRect(x,38,9,54)
   g.fillStyle='#141522';g.fillRect(x+10,38,6,54)
  }
 })
 reflections.mapping=T.EquirectangularReflectionMapping
 reflections.colorSpace=T.SRGBColorSpace
 const metal=standard({color:0xcdd3dc,roughness:.21,metalness:.89,envMap:reflections,envMapIntensity:1.8})
 const plastic=standard({color:0x15151a,roughness:.5})
 const stitch=standard({color:0x135db9,roughness:.8})
 const carpet=standard({color:0x0b0b0e,roughness:1})
 function add(g,m,x=0,y=0,z=0,parent=cabin){
  const mesh=new T.Mesh(g,m)
  mesh.position.set(x,y,z)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 // Box with softened edges, centred on its own origin.
 function pad(m,x,y,z,w,h,d,r=.015,parent=cabin){
  r=Math.min(r,w/2.1,h/2.1,d/2.1)
  const a=w/2-r,b=h/2-r,s=new T.Shape()
  s.moveTo(-a,-b-r+r*.3);s.lineTo(a,-b-r+r*.3)
  s.quadraticCurveTo(a+r*.7,-b-r*.7,a+r*.7,-b);s.lineTo(a+r*.7,b)
  s.quadraticCurveTo(a+r*.7,b+r*.7,a,b+r*.7);s.lineTo(-a,b+r*.7)
  s.quadraticCurveTo(-a-r*.7,b+r*.7,-a-r*.7,b);s.lineTo(-a-r*.7,-b)
  s.quadraticCurveTo(-a-r*.7,-b-r*.7,-a,-b-r*.7)
  const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r*.3,bevelSegments:4,curveSegments:5})
  g.translate(0,0,-d/2+r)
  return add(g,m,x,y,z,parent)
 }
 function tube(m,r,points,closed=false,parent=cabin){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
  return add(new T.TubeGeometry(curve,Math.max(20,points.length*6),r,10,closed),m,0,0,0,parent)
 }
 function loft(m,rows){
  const pos=[],uv=[],idx=[],n=rows[0].length
  rows.forEach((row,i)=>row.forEach((p,j)=>{
   pos.push(...p);uv.push(i/(rows.length-1)*3,j/(n-1))
   if(i&&j){const a=i*n+j;idx.push(a-n-1,a-n,a,a-n-1,a,a-1)}
  }))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return add(g,m)
 }
 // Dashboard: one section swept from door to door, sweeping forward at the ends.
 function dash(m,section,lift=0){
  const rows=[]
  for(let i=0;i<=40;i++){
   const x=-.9+1.8*i/40,bend=.075*(x/.9)**4
   rows.push(section.map(([z,y])=>[x,y+lift-.02*(x/.9)**4,z-bend*(z>-.8?1:0)]))
  }
  return loft(m,rows)
 }
 dash(suede,[[-.95,.885],[-.8,.915],[-.62,.926],[-.52,.922],[-.475,.908],[-.455,.885],[-.455,.862]])
 dash(carbon,[[-.455,.862],[-.462,.845],[-.47,.80]])
 dash(leather,[[-.47,.80],[-.462,.785],[-.475,.74],[-.53,.62],[-.6,.45],[-.64,.27]])
 dash(stitch,[[-.4525,.866],[-.4505,.8635],[-.4525,.861]])
 // Twin spun aluminium vents above the centre stack
 function disc(parent,m,r,x,y,z,d=.008){
  return add(new T.CylinderGeometry(r,r,d,48).rotateX(Math.PI/2),m,x,y,z,parent)
 }
 function ring(parent,m,r,width,x,y,z){
  return add(new T.TorusGeometry(r,width,10,56),m,x,y,z,parent)
 }
 for(const x of [-.772,-.054,.054,.772]){
  const vent=new T.Group()
  cabin.add(vent)
  vent.position.set(x,Math.abs(x)>.5?.83:.909,Math.abs(x)>.5?-.49:-.424)
  vent.rotation.x=-.24
  disc(vent,metal,.050,0,0,-.022,.063)
  disc(vent,plastic,.045,0,0,.009)
  ring(vent,metal,.046,.003,0,0,.014)
  for(let i=-2;i<=2;i++)pad(suede,0,i*.014,.015,2*Math.sqrt(.043**2-(i*.014)**2),.003,.006,.001,vent)
  pad(metal,0,0,.02,.023,.004,.006,.001,vent)
 }
 tube(stitch,.003,[[.13,.754,-.447],[.159,.852,-.449],[.24,.88,-.45],[.57,.88,-.463],[.72,.866,-.49]])
 const signature=canvasTexture(512,128,g=>{
  g.fillStyle='#ffca61';g.font='italic bold 94px Georgia';g.textAlign='center';g.fillText('Agera',256,91)
 })
 signature.colorSpace=T.SRGBColorSpace
 add(new T.PlaneGeometry(.174,.044),new T.MeshBasicMaterial({map:signature,transparent:true}),.42,.787,-.451)
 // Digital cluster under a curved cowl
 const screen=document.createElement('canvas')
 // Software canvas: uploading it avoids a costly GPU read-back.
 screen.width=512;screen.height=220
 screen.getContext('2d',{willReadFrequently:true}).scale(.5,.5)
 const screenTexture=new T.CanvasTexture(screen)
 screenTexture.colorSpace=T.SRGBColorSpace
 screenTexture.generateMipmaps=false
 screenTexture.minFilter=T.LinearFilter
 const binnacle=new T.Group()
 binnacle.position.set(-.38,.891,-.437)
 binnacle.rotation.x=-.3
 cabin.add(binnacle)
 pad(plastic,0,0,-.022,.335,.15,.035,.02,binnacle)
 const display=add(new T.PlaneGeometry(.305,.131),new T.MeshBasicMaterial({map:screenTexture,toneMapped:false}),0,0,.0005,binnacle)
 display.castShadow=display.receiveShadow=false
 const cowl=[]
 for(let i=0;i<=24;i++){
  const a=Math.PI*(i/24),x=-.38-.195*Math.cos(a),y=.868+.112*Math.sin(a)**.6
  cowl.push([[x,y-.045,-.66],[x,y-.012,-.58],[x,y,-.46],[x,y-.002,-.395],[x+.012*Math.cos(a),y-.012,-.40]])
 }
 loft(suede,cowl)
 tube(accent,.005,cowl.map(r=>r[4]))
 tube(stitch,.0014,cowl.map(r=>[r[3][0],r[3][1]+.003,r[3][2]-.006]))
 // Steering wheel; its own +Z points at the driver.
 const column=new T.Group()
 column.position.set(-.38,.822,-.285)
 column.rotation.x=-.36
 cabin.add(column)
 add(new T.CylinderGeometry(.036,.045,.17,24).rotateX(Math.PI/2),plastic,0,0,-.11,column)
 for(const s of [-1,1]){
  const stalk=pad(plastic,s*.1,.012,-.075,.12,.014,.012,.005,column)
  stalk.rotation.z=s*.14
 }
 const wheel=new T.Group()
 column.add(wheel)
 const rim=[]
 for(let i=0;i<48;i++){
  const a=i/48*2*Math.PI,x=.18*Math.sin(a)
  rim.push([x,Math.max(-.138-.01*Math.cos(x*9),.172*Math.cos(a)),0])
 }
 const rimCurve=new T.CatmullRomCurve3(rim.map(p=>new T.Vector3(...p)),true)
 add(new T.TubeGeometry(rimCurve,160,.0155,14,true),carbon,0,0,0,wheel)
 tube(stitch,.0011,rim.map(([x,y])=>[x*.918,y*.918,.0075]),true,wheel)
 for(const s of [-1,1]){
  // Thumb rests, spokes, controls and paddles
  const grip=[]
  for(let i=0;i<=8;i++){const a=.75+i*.19;grip.push([s*.177*Math.sin(a),.170*Math.cos(a),.004])}
  tube(suede,.021,grip,false,wheel)
  const spoke=pad(carbon,s*.105,.004,.002,.12,.044,.014,.006,wheel)
  spoke.rotation.z=s*.1
  pad(plastic,s*.083,.006,.0125,.044,.031,.01,.004,wheel)
  for(const y of [-.007,.007])for(const x of [-.01,.01])
   add(new T.CylinderGeometry(.0042,.0042,.005,14).rotateX(Math.PI/2),metal,s*.083+x,.006+y,.019,wheel)
  const paddle=pad(metal,s*.114,.028,-.034,.022,.133,.006,.003,wheel)
  paddle.rotation.z=-s*.24
 }
 disc(wheel,plastic,.074,0,0,.008,.037)
 disc(wheel,leather,.068,0,0,.029)
 ring(wheel,metal,.068,.0018,0,0,.033)
 ring(wheel,leather,.060,.001,0,0,.034)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  if(i*i+j*j<13)disc(wheel,leather,.0025,i*.009,j*.009,.034,.002)
 }
 pad(metal,0,-.143,.011,.093,.014,.021,.006,wheel)
 // Console and touch screen
 const spine=[]
 for(const [z,y,w] of [[-.5,.74,.15],[-.36,.665,.145],[-.2,.60,.135],[.1,.565,.125],[.45,.57,.125],[.76,.60,.13]])
  spine.push([[-w-.012,.24,z],[-w,y-.03,z],[-w+.02,y,z],[0,y+.004,z],[w-.02,y,z],[w,y-.03,z],[w+.012,.24,z]])
 loft(leather,spine)
 loft(carbon,spine.slice(0,5).map(r=>[2,3,4].map(i=>[r[i][0]*.86,r[i][1]+.004,r[i][2]])))
 const media=canvasTexture(640,400,(g,w,h)=>{
  g.fillStyle='#070a12';g.fillRect(0,0,w,h)
  g.strokeStyle='#1d3546';g.lineWidth=9
  for(let i=0;i<9;i++){g.beginPath();g.moveTo(i*80-20,60);g.lineTo(i*80-20,h);g.moveTo(0,60+i*62);g.lineTo(w,60+i*62);g.stroke()}
  g.strokeStyle='#57fff5';g.lineWidth=8;g.beginPath();g.moveTo(300,h);g.lineTo(300,246);g.lineTo(460,246);g.lineTo(460,60);g.stroke()
  g.fillStyle='#ff4f8d';g.beginPath();g.moveTo(300,262);g.lineTo(282,304);g.lineTo(300,294);g.lineTo(318,304);g.fill()
  g.fillStyle='#101623';g.fillRect(0,0,w,54)
  g.fillStyle='#e9f6ff';g.font='bold 25px Arial';g.fillText('AGERA   /   V8',22,36);g.fillStyle='#57fff5';g.fillText('SPORT',530,36)
 })
 media.colorSpace=T.SRGBColorSpace
 const tablet=new T.Group()
 tablet.position.set(0,.727,-.237)
 tablet.rotation.x=-.85
 cabin.add(tablet)
 pad(carbon,0,0,-.023,.246,.463,.052,.019,tablet)
 pad(metal,0,0,.004,.214,.43,.012,.005,tablet)
 pad(plastic,0,.125,.011,.184,.135,.008,.004,tablet)
 add(new T.PlaneGeometry(.175,.122),new T.MeshBasicMaterial({map:media,toneMapped:false}),0,.125,.016,tablet)
 for(const x of [-.064,0,.064]){
  disc(tablet,metal,.023,x,.028,.022,.024)
  disc(tablet,plastic,.018,x,.028,.035)
  ring(tablet,metal,.018,.002,x,.028,.039)
  pad(metal,x,.039,.04,.002,.009,.002,.0005,tablet)
 }
 disc(tablet,plastic,.091,0,-.093,.012)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  add(new T.RingGeometry(.047,.087,12,1,a+.012,Math.PI/6-.024),metal,0,-.093,.018,tablet)
  disc(tablet,plastic,.002,.068*Math.cos(a+.26),-.093+.068*Math.sin(a+.26),.019,.003)
 }
 ring(tablet,metal,.089,.002,0,-.093,.019)
 disc(tablet,metal,.044,0,-.093,.018)
 disc(tablet,plastic,.023,0,-.093,.023)
 ring(tablet,stitch,.013,.0015,0,-.093,.028)
 ring(tablet,metal,.022,.002,0,-.093,.027)
 // Doors
 for(const s of [-1,1]){
  const rows=[]
  for(let i=0;i<=18;i++){
   const z=-.72+1.5*i/18
   rows.push([[s*.925,.862,z],[s*.895,.858,z],[s*.876,.82,z],[s*.872,.72,z],[s*.862,.6,z],[s*.868,.45,z],[s*.88,.24,z]])
  }
  loft(leather,rows)
  loft(accent,rows.slice(4,15).map((r,i)=>[[s*.868,.79-.004*i,r[0][2]],[s*.866,.735-.008*i,r[0][2]]]))
  tube(stitch,.0013,rows.map(r=>[r[2][0]-s*.002,.826,r[2][2]]))
  pad(leather,s*.84,.63,.08,.075,.045,.44,.018)
  tube(metal,.0085,[[s*.86,.70,-.3],[s*.826,.708,-.26],[s*.822,.70,-.14],[s*.86,.69,-.1]])
  const speaker=add(new T.CylinderGeometry(.07,.07,.008,36).rotateZ(Math.PI/2),metal,s*.868,.40,-.42)
  speaker.scale.setScalar(.95)
  // Pillar trim
  tube(suede,.034,[[s*.885,.875,-.925],[s*.752,1.222,-.352],[s*.712,1.298,-.15],[s*.722,1.283,.68],[s*.765,1.175,.97]])
  // Pedal-side footwell and sill
  pad(carbon,s*.84,.25,.05,.09,.08,1.45,.015)
 }
 // Floor, firewall, bulkhead and rear shelf
 pad(carpet,0,.215,.06,1.74,.02,1.5,.004)
 pad(carpet,0,.5,-.72,1.72,.6,.02,.004)
 pad(suede,0,.56,.80,1.74,.68,.03,.01)
 pad(suede,0,.872,1.14,1.68,.02,.7,.008)
 for(const [x,w] of [[-.40,.065],[-.24,.04]]){
  const pedal=pad(suede,x,.345,-.60,w,.105,.012,.005);pedal.rotation.x=-.45
 }
 // Fixed-back sport seats
 for(const x of [-.4,.4]){
  const seat=new T.Group()
  seat.position.set(x,.36,.2)
  cabin.add(seat)
  pad(suede,0,.055,0,.33,.09,.46,.04,seat).rotation.x=.12
  for(const s of [-1,1])pad(leather,s*.205,.085,.0,.085,.13,.46,.04,seat).rotation.x=.1
  const back=new T.Group()
  back.position.set(0,.07,.24);back.rotation.x=.36
  seat.add(back)
  const outline=new T.Shape()
  outline.moveTo(-.2,0);outline.bezierCurveTo(-.27,.2,-.27,.38,-.2,.48)
  outline.bezierCurveTo(-.14,.55,-.13,.66,-.1,.70);outline.quadraticCurveTo(0,.74,.1,.70)
  outline.bezierCurveTo(.13,.66,.14,.55,.2,.48);outline.bezierCurveTo(.27,.38,.27,.2,.2,0)
  const shell=new T.ExtrudeGeometry(outline,{depth:.05,bevelThickness:.022,bevelSize:.018,bevelSegments:4,curveSegments:12})
  add(shell,leather,0,0,0,back)
  pad(suede,0,.27,-.02,.27,.42,.05,.022,back)
  pad(accent,0,.61,-.018,.15,.1,.05,.02,back)
  for(const s of [-1,1])pad(leather,s*.205,.27,-.045,.07,.4,.11,.03,back)
 }
 // Rear-view mirror and visors
 tube(plastic,.006,[[0,1.352,-.22],[0,1.31,-.235],[0,1.285,-.225]])
 const rear=new T.Group()
 rear.position.set(0,1.272,-.215)
 rear.rotation.y=-.36;rear.rotation.x=-.10
 cabin.add(rear)
 pad(plastic,0,0,-.013,.235,.066,.024,.012,rear)
 for(const s of [-1,1])pad(suede,s*.36,1.335,-.1,.33,.012,.13,.005).rotation.x=.2
 // Mirrors show live rear views. The image is flipped like real glass.
 const mirrors=[]
 function mirror(parent,w,h,x,y,z,turn,px,eye,yaw,pitch,fov){
  const target=new T.WebGLRenderTarget(px,Math.round(px*h/w),{type:T.HalfFloatType,samples:0})
  target.texture.wrapS=T.RepeatWrapping
  target.texture.repeat.x=-1;target.texture.offset.x=1
  const glass=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:target.texture,toneMapped:false,color:0xe4e9ee}),x,y,z,parent)
  glass.rotation.y=turn
  glass.castShadow=glass.receiveShadow=false
  const camera=new T.PerspectiveCamera(fov,w/h,.1,400)
  mirrors.push({target,camera,eye:new T.Vector3(...eye),yaw,pitch})
  return glass
 }
 mirror(rear,.222,.054,0,0,.0004,0,touch?256:448,[0,1.15,2.35],0,-.03,14)
 const side=[]
 for(const s of [-1,1])
  side.push(mirror(cabin,.21,.098,s*1.155,1.007,-.515,s<0?.22:-.3,touch?160:256,[s*1.2,1.05,-.4],s*.17,-.09,22))
 // Batch fixed parts by material; the wheel keeps its own moving frame.
 batchMeshes(T,wheel)
 batchMeshes(T,cabin,[wheel])
 return {cabin,wheel,screen,screenTexture,mirrors,side}
}
// Fully digital cluster: central tachometer with gear, speed and shift lights.
function drawCluster(g,{rpm,redline,gear,manual,speed,boost,brake,time}){
 const W=1024,H=440,cx=512,cy=236,R=182
 g.fillStyle='#04060b';g.fillRect(0,0,W,H)
 g.textAlign='center';g.textBaseline='middle'
 const max=9000,start=Math.PI*.8,sweep=Math.PI*1.4,at=n=>start+sweep*n/max
 g.lineWidth=22;g.strokeStyle='#121b27'
 g.beginPath();g.arc(cx,cy,R,start,start+sweep);g.stroke()
 g.strokeStyle='#6d1420';g.beginPath();g.arc(cx,cy,R,at(redline),start+sweep);g.stroke()
 const hot=rpm>redline-300
 g.strokeStyle=hot?'#ff3b44':'#48e9e4'
 g.beginPath();g.arc(cx,cy,R,start,at(Math.min(rpm,max)));g.stroke()
 for(let n=0;n<=9;n++){
  const a=at(n*1000),c=Math.cos(a),s=Math.sin(a)
  g.strokeStyle=n*1000>=redline?'#ff5a62':'#e8f5ff';g.lineWidth=4
  g.beginPath();g.moveTo(cx+c*(R-17),cy+s*(R-17));g.lineTo(cx+c*(R-32),cy+s*(R-32));g.stroke()
  g.fillStyle=g.strokeStyle;g.font='bold 27px Arial';g.fillText(n,cx+c*(R-53),cy+s*(R-53))
 }
 const a=at(Math.min(rpm,max))
 g.strokeStyle='#ffffff';g.lineWidth=6
 g.beginPath();g.moveTo(cx+Math.cos(a)*(R-36),cy+Math.sin(a)*(R-36));g.lineTo(cx+Math.cos(a)*(R+12),cy+Math.sin(a)*(R+12));g.stroke()
 g.fillStyle=hot?'#ff4a52':'#ffffff';g.font='900 104px Arial';g.fillText(Math.round(speed*3.6),cx,cy-12)
 g.fillStyle='#7f98a9';g.font='bold 22px Arial';g.fillText('km/h',cx,cy+50)
 g.fillStyle='#57fff5';g.font='italic 900 62px Arial';g.fillText((gear?(manual?'M':'D')+gear:'R'),cx-4,cy+106)
 g.fillStyle='#fff';g.font='900 112px Arial';g.fillText(gear||'R',220,206)
 g.fillStyle='#7f98a9';g.font='bold 26px Arial';g.fillText(manual?'MANUAL':'AUTO',220,280)
 const bar=(y,label,value,color)=>{
  g.fillStyle='#7f98a9';g.font='bold 22px Arial';g.textAlign='left';g.fillText(label,710,y)
  g.fillStyle='#16202d';g.fillRect(710,y+18,160,13)
  g.fillStyle=color;g.fillRect(710,y+18,160*Math.max(0,Math.min(1,value)),13);g.textAlign='center'
 }
 bar(148,(boost*1.3).toFixed(1)+' BAR',boost,'#48e9e4');bar(218,'TORMOZ',brake,'#ff4a52');g.fillStyle='#cdefff';g.font='italic bold 34px Arial';g.fillText('AGERA',783,320)
 for(let i=0;i<10;i++){
  const on=rpm>5600+i*(redline-5700)/10&&(!hot||time%.12<.07)
  g.fillStyle=on?(i<4?'#3dff7c':i<7?'#ffd23d':'#ff353f'):'#141a24'
  g.beginPath();g.arc(cx-162+i*36,22,11,0,7);g.fill()
 }
}
