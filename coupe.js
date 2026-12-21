// Original coupe, in metres. Every body panel owns its vertices for local dents.
function buildCoupe(T,car,panels,wheels,radius){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=256
 const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256)
 for(const [y,c] of [[0,'#151934'],[.32,'#665696'],[.46,'#ffb7ae'],[.5,'#ffecdb'],[.51,'#202033'],[.8,'#383847'],[1,'#151522']])gradient.addColorStop(y,c)
 ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256)
 for(let i=0;i<36;i++){
  const h=12+Math.sin(i*4)*9+9
  ctx.fillStyle='#18192f';ctx.fillRect(i*15,132-h,12,h)
  ctx.fillStyle=i%3?'#9ddfff':'#ff71ab';ctx.fillRect(i*15,132-h,1,h)
 }
 const envMap=new T.CanvasTexture(canvas)
 envMap.mapping=T.EquirectangularReflectionMapping;envMap.colorSpace=T.SRGBColorSpace
 const finish=(color,reflectivity=0)=>new T.MeshPhongMaterial({color,side:T.DoubleSide,
  envMap,reflectivity,combine:T.MixOperation,shininess:85,specular:0x665879})
 const led=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
 const paint=finish(0x00aabd,.32),glass=finish(0x080e21,.36),trim=finish(0x090a12,.06)
 const silver=finish(0x9296a5,.42),red=led(0xe40d34),white=led(0xeaffff)
 car.userData.tail=red
 const dark=led(0x06060b)
 function part(g,m,x=0,y=0,z=0){
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z)
  panels.push(mesh);car.add(mesh);return mesh
 }
 function box(m,x,y,z,w,h,d){
  return part(new T.BoxGeometry(w,h,d,Math.ceil(w*9),Math.ceil(h*9),Math.ceil(d*9)),m,x,y,z)
 }
 function line(m,r,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return part(new T.TubeGeometry(curve,Math.max(10,points.length*2),r,6,false),m)
 }
 function surface(rows,m){
  const pos=[],idx=[],n=rows[0].length
  rows.forEach((row,i)=>row.forEach((p,j)=>{
   pos.push(...p)
   const a=i*n+j
   if(i&&j)idx.push(a-n-1,a-n,a,a-n-1,a,a-1)
  }))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx);g.computeVertexNormals();return part(g,m)
 }
 // Longitudinal stations: nose, front haunch, beltline, rear deck.
 const profile=[[-2.19,.82,.59],[-2.11,.96,.68],[-1.87,1.075,.77],[-1.35,1.135,.86],[-.85,1.04,.89],[-.3,1,.875],[.44,1.01,.88],[.91,1.09,.91],[1.35,1.15,.934],[1.88,1.1,.889],[2.08,1.025,.87],[2.18,.88,.83]]
 function sample(z,k){
  const i=profile.findIndex(p=>p[0]>=z)
  if(i<=0)return profile[i===0?0:profile.length-1][k]
  const a=profile[i-1],b=profile[i]
  return T.MathUtils.lerp(a[k],b[k],(z-a[0])/(b[0]-a[0]))
 }
 const rows=[]
 for(let i=0;i<=128;i++){
  const z=-2.19+4.37*i/128,w=sample(z,1),h=sample(z,2)
  const gap=Math.abs(Math.abs(z)-1.35)
  const arch=gap<.465?.39+Math.sqrt(.465**2-gap**2):.165
  const hump=.119*Math.exp(-((gap/.47)**2))
  const half=[[0,h],[.52*w,h-.014],[.73*w,h-.037+hump*.6],[.89*w,h-.044+hump],
   [.97*w,h-.086+hump],[w,Math.max(arch+.015,h-.18+hump)],[w*.986,arch],[.72,arch],[.72,.17],[0,.17]]
  rows.push([...half.slice(1).reverse().map(([x,y])=>[-x,y,z]),...half.map(([x,y])=>[x,y,z])])
 }
 surface(rows,paint)
 for(const row of [rows[0],rows.at(-1)]){
  surface([row,row.map(([x,y,z])=>[0,.47,z])],paint)
 }
 const cabin=[[-1.02,.81,.855],[-.88,.856,.956],[-.36,.754,1.306],[-.19,.733,1.364],[.1,.735,1.39],[.59,.744,1.378],[.81,.755,1.33],[1.47,.835,.978],[1.61,.8,.901]]
 const roof=cabin.map(([z,w,h])=>{
  const half=[[0,h],[w*.78,h-.018],[w*.94,h-.045],[w,h-.078],[.932,.848]]
  return [...half.slice(1).reverse().map(([x,y])=>[-x,y,z]),...half.map(([x,y])=>[x,y,z])]
 })
 surface(roof,glass)
 surface(roof.slice(3,7).map(row=>row.slice(1,-1).map(([x,y,z])=>[x,y+.009,z])),paint)
 for(const s of [-1,1]){
  const path=(m,r,pts)=>line(m,r,pts.map(([x,y,z])=>[s*x,y,z]))
  path(paint,.035,[[.91,.86,-.96],[.775,1.23,-.36],[.732,1.315,-.16],[.744,1.3,.69],[.79,1.19,.99],[.93,.88,1.43]])
  path(trim,.032,[[.93,.875,.44],[.815,1.12,.46],[.74,1.31,.48]])
  path(trim,.013,[[.934,.874,-.91],[.937,.875,0],[.932,.883,1.22]])
  surface([[ [s*.75,1.3,.76],[s*.82,.96,1.51],[s*.95,.885,1.5] ],
   [[s*.75,1.3,.76],[s*.915,.94,.74],[s*.945,.88,.72]]],paint)
  box(trim,s*1.005,.177,0,.083,.094,1.84)
  box(trim,s*1.015,.735,.46,.026,.033,.18)
  path(trim,.032,[[.9,.94,-.67],[1.09,.97,-.62]])
  const mirror=part(new T.SphereGeometry(1,16,10),paint,s*1.152,1.003,-.65)
  mirror.scale.set(.146,.063,.095)
  box(glass,s*1.15,1.007,-.576,.19,.072,.015)
  for(const z of [-1.35,1.35]){
   const points=[]
   for(let j=0;j<=28;j++){
    const a=Math.PI*j/28,Z=z+.457*Math.cos(a)
    points.push([sample(Z,1)*.99,.39+.458*Math.sin(a),Z])
   }
   path(trim,.018,points)
  }
  // LED signatures, intake surrounds and rear exhaust finishers.
  path(trim,.079,[[.41,.495,-2.195],[.76,.541,-2.197],[.931,.599,-2.126],[1,.64,-2.01]])
  path(white,.023,[[.425,.523,-2.27],[.75,.562,-2.27],[.923,.616,-2.2],[1.017,.66,-2.05]])
  box(trim,s*.721,.327,-2.2,.28,.17,.06)
  path(trim,.087,[[.285,.694,2.176],[.72,.708,2.179],[.941,.724,2.123],[1.047,.74,1.994]])
  for(const y of [.681,.739])path(red,.017,[[.29,y,2.264],[.73,y+.009,2.264],[.95,y+.026,2.199],[1.067,y+.04,2.047]])
  for(const X of [.649,.825]){
   part(new T.CylinderGeometry(.082,.082,.16,24),silver,s*X,.289,2.162).rotation.x=Math.PI/2
   part(new T.CircleGeometry(.065,24),dark,s*X,.289,2.245)
  }
  box(trim,s*.695,.927,1.975,.052,.195,.162).rotation.x=.25
  path(paint,.018,[[.43,.633,-2.155],[.58,.788,-1.73],[.611,.864,-1.08]])
 }
 box(trim,0,.341,-2.196,.98,.225,.041)
 for(let j=-5;j<=5;j++)box(silver,j*.083,.34,-2.222,.012,.174,.01)
 box(trim,0,.165,-2.15,1.89,.059,.193)
 box(trim,0,.293,2.174,1.914,.22,.073)
 for(let j=-2;j<=2;j++)box(trim,j*.211,.224,2.197,.032,.155,.15)
 box(trim,0,.69,2.189,.71,.107,.063)
 box(red,0,.716,2.224,.68,.017,.012)
 box(trim,0,.493,2.187,.51,.165,.028)
 const tag=document.createElement('canvas');tag.width=256;tag.height=72
 const pen=tag.getContext('2d');pen.fillStyle='#e3edff';pen.fillRect(0,0,256,72)
 pen.fillStyle='#151426';pen.font='italic 900 53px Arial';pen.textAlign='center';pen.fillText('NR • 06',128,55)
 part(new T.PlaneGeometry(.46,.128,5,2),new T.MeshBasicMaterial({map:new T.CanvasTexture(tag)}),0,.493,2.204)
 box(trim,0,1.021,1.976,1.967,.044,.192).rotation.x=-.12
 for(const s of [-1,1])box(trim,s*.977,1.022,1.976,.022,.101,.24)
 // Wheel assemblies rotate independently of the brake calipers.
 const rubber=finish(0x101018,.025)
 const tyre=new T.CylinderGeometry(radius,radius,.31,40).rotateZ(Math.PI/2)
 const ring=new T.TorusGeometry(.283,.018,8,40).rotateY(Math.PI/2)
 const rotor=new T.CylinderGeometry(.239,.239,.014,32).rotateZ(Math.PI/2)
 const spoke=new T.BoxGeometry(.025,.247,.032)
 for(const s of [-1,1])for(const z of [-1.35,1.35]){
  const pivot=new T.Group(),wheel=new T.Mesh(tyre,rubber)
  pivot.position.set(s*.99,radius,z);car.add(pivot);pivot.add(wheel)
  function detail(g,m,x){
   const mesh=new T.Mesh(g,m);mesh.position.x=s*x;wheel.add(mesh);return mesh
  }
  detail(ring,silver,.171)
  detail(rotor,finish(0x454550,.15),.159)
  const caliper=new T.Mesh(new T.BoxGeometry(.025,.18,.066),led(0xe63421))
  caliper.position.set(.173*s,0,.189);pivot.add(caliper)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   const m=detail(spoke,silver,.195)
   m.position.y=.153*Math.cos(a);m.position.z=.153*Math.sin(a);m.rotation.x=a+.13
  }
  detail(rotor,trim,.21).scale.set(1,.26,.26)
  detail(rotor,silver,.22).scale.set(1,.125,.125)
  wheels.push({pivot,wheel})
 }
 const mask=document.createElement('canvas')
 mask.width=128;mask.height=256
 const shade=mask.getContext('2d')
 shade.filter='blur(9px)'
 shade.fillRect(19,33,90,190)
 const shadow=new T.Mesh(new T.PlaneGeometry(3.1,5.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),transparent:true,opacity:.68,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;car.add(shadow)
 return shadow
}
