// Original coupe, in metres. Every body panel owns its vertices for local dents.
function buildCoupe(T,car,panels,wheels,radius){
 const finish=(color,o={})=>new (o.clearcoat?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({color,side:T.DoubleSide,roughness:.5,...o})
 const led=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
 const paint=finish(0xbac1cb,{metalness:.66,roughness:.25,clearcoat:1,clearcoatRoughness:.04})
 // Sky, horizon and road reflections on the clear coat.
 paint.userData.bodyPaint=true
 const sky=document.createElement('canvas')
 sky.width=256;sky.height=128
 const ctx=sky.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,128)
 for(const [p,c] of [[0,'#181522'],[.44,'#302837'],[.5,'#161522'],[.53,'#fce6df'],[.59,'#8083ac'],[.77,'#cad8fa'],[1,'#60648a']])gradient.addColorStop(p,c)
 ctx.fillStyle=gradient;ctx.fillRect(0,0,256,128)
 const env=new T.CanvasTexture(sky)
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 paint.envMap=env;paint.envMapIntensity=.75
 const glass=finish(0x05070c,{transparent:true,opacity:.8,roughness:.04,depthWrite:false,forceSinglePass:true})
 const trim=finish(0x090a0e,{roughness:.55}),dark=finish(0x030305,{roughness:.9})
 const silver=finish(0x9298a3,{metalness:.48,roughness:.24}),red=led(0xe40d34),white=led(0xeaffff)
 car.userData.glass=glass
 car.userData.tail=red
 function part(g,m,x=0,y=0,z=0){
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z)
  mesh.castShadow=m!==glass;mesh.receiveShadow=true
  panels.push(mesh);car.add(mesh);return mesh
 }
 function box(m,x,y,z,w,h,d){
  return part(new T.BoxGeometry(w,h,d,Math.ceil(w*9),Math.ceil(h*9),Math.ceil(d*9)),m,x,y,z)
 }
 function line(m,r,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return part(new T.TubeGeometry(curve,Math.max(10,points.length*2),r,6,false),m)
 }
 function surface(rows,m,open){
  const pos=[],idx=[],n=rows[0].length
  rows.forEach((row,i)=>row.forEach((p,j)=>{
   pos.push(...p)
   const a=i*n+j
   if(i&&j&&!open?.(row,j))idx.push(a-n-1,a-n,a,a-n-1,a,a-1)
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
  const arch=gap<.422?.39+Math.sqrt(.422**2-gap**2):.165
  const hump=.119*Math.exp(-((gap/.47)**2))
  const half=[[0,h],[.52*w,h-.014],[.73*w,h-.037+hump*.6],[.89*w,h-.044+hump],
   [.97*w,h-.086+hump],[w,Math.max(arch+.015,h-.18+hump)],[w*.986,arch],[.72,arch],[.72,.17],[0,.17]]
  rows.push([...half.slice(1).reverse().map(([x,y])=>[-x,y,z]),...half.map(([x,y])=>[x,y,z])])
 }
 // Leave the shell open below the greenhouse so the cabin has real depth.
 surface(rows,paint,(row,j)=>row[0][2]>-.84&&row[0][2]<1.5&&Math.max(Math.abs(j-9),Math.abs(j-10))<=3)
 for(const row of [rows[0],rows.at(-1)]){
  surface([row,row.map(([x,y,z])=>[0,.47,z])],paint)
 }
 const cabin=[[-1.02,.81,.855],[-.88,.856,.956],[-.36,.754,1.306],[-.19,.733,1.364],[.1,.735,1.39],[.59,.744,1.378],[.81,.755,1.33],[1.47,.835,.978],[1.61,.8,.901]]
 const roof=cabin.map(([z,w,h])=>{
  const half=[[0,h],[w*.78,h-.018],[w*.94,h-.045],[w,h-.078],[.932,.848]]
  return [...half.slice(1).reverse().map(([x,y])=>[-x,y,z]),...half.map(([x,y])=>[x,y,z])]
 })
 surface(roof,glass)
 surface(roof.slice(6).map(row=>row.slice(2,-2).map(([x,y,z])=>[x,y+.012,z])),trim)
 surface(roof.slice(3,7).map(row=>row.slice(1,-1).map(([x,y,z])=>[x,y+.009,z])),paint)
 surface(roof.slice(3,7).map(row=>row.slice(1,-1).map(([x,y,z])=>[x*.985,y-.014,z])),trim)
 for(const s of [-1,1]){
  const path=(m,r,pts)=>line(m,r,pts.map(([x,y,z])=>[s*x,y,z]))
  path(paint,.035,[[.91,.86,-.96],[.775,1.23,-.36],[.732,1.315,-.16],[.744,1.3,.69],[.79,1.19,.99],[.93,.88,1.43]])
  path(trim,.032,[[.93,.875,.44],[.815,1.12,.46],[.74,1.31,.48]])
  path(trim,.013,[[.934,.874,-.91],[.937,.875,0],[.932,.883,1.22]])
  surface([[ [s*.75,1.3,.76],[s*.82,.96,1.51],[s*.95,.885,1.5] ],
   [[s*.75,1.3,.76],[s*.915,.94,.74],[s*.945,.88,.72]]],paint)
  box(trim,s*1.005,.177,0,.083,.094,1.84)
  box(trim,s*1.015,.735,.46,.026,.033,.18)
  path(trim,.014,[[.9,.925,-.69],[1.06,.965,-.665]])
  const mirror=part(new T.SphereGeometry(1,16,10),paint,s*1.152,1.003,-.65)
  mirror.scale.set(.15,.074,.105)
  box(dark,s*1.15,1.007,-.565,.224,.11,.035)
  for(const z of [-1.35,1.35]){
   const points=[]
   for(let j=0;j<=28;j++){
    const a=Math.PI*j/28,Z=z+.421*Math.cos(a)
    points.push([sample(Z,1)*.99,.39+.421*Math.sin(a),Z])
   }
   path(trim,.018,points)
  }
  // Swept lamp pods follow the nose. The channels sit on the fender crowns.
  const pod=part(new T.SphereGeometry(1,24,12),trim,s*.787,.694,-1.975)
  pod.rotation.order='YXZ';pod.rotation.y=s*.45;pod.rotation.x=-.39
  pod.scale.set(.128,.069,.332)
  for(const [x,y,z] of [[.718,.682,-2.128],[.818,.754,-1.963]]){
   const lamp=part(new T.SphereGeometry(1,16,10),white,s*x,y,z)
   lamp.scale.set(.044,.026,.065)
  }
  path(white,.012,[[.614,.618,-2.205],[.831,.708,-2.053],[.953,.803,-1.838]])
  path(trim,.013,[[.39,.615,-2.172],[.58,.797,-1.73],[.606,.883,-1.086]])
  for(let j=0;j<5;j++)path(trim,.014,[[.29,1.29-j*.055,.914+j*.102],[.63,1.27-j*.055,.914+j*.102]])
  // Recessed side scoop with a rising sill.
  const scoop=[]
  for(let i=0;i<=32;i++){
   const t=i/32,z=-.65+1.51*t,x=sample(z,1)*s
   const y=.31+.39*t**1.8
   scoop.push([[x*.999,y,z],[x*1.008,y+.27*Math.sin(Math.PI*t)*t,z],[x*1.008,y+.30*Math.sin(Math.PI*t)*t,z]])
  }
  surface(scoop,dark)
  line(paint,.024,scoop.map(r=>r[0]))
  line(trim,.006,scoop.map(r=>r[2]))
  path(trim,.004,[[1.036,.808,-.74],[1.027,.523,-.715],[1.012,.293,-.54],[1.002,.276,.28],[1.01,.46,.446],[1.012,.794,.45]])
  // Twin rounded rear light loops and carbon surrounds.
  const loop=[[.478,.735,2.202],[.536,.795,2.2],[.83,.795,2.20],[.918,.752,2.18],[.91,.68,2.185],[.82,.662,2.2],[.545,.662,2.202],[.478,.735,2.202]]
  path(trim,.032,loop)
  path(red,.016,loop.map(([x,y,z])=>[x,y,z+.028]))
  surface(loop.map(([x,y,z])=>[[s*x,y,z],[s*.69,.733,2.206]]),dark)
  for(let i=0;i<12;i++)box(red,s*(.552+i*.025),.729,2.213,.012,.009,.007)
  box(trim,s*.596,.555,2.193,.67,.118,.04)
  for(let i=0;i<3;i++)box(dark,s*.597,.52+i*.033,2.218,.64,.013,.012)
  box(trim,s*.356,.70,2.193,.167,.112,.04)
  box(red,s*.784,.407,2.211,.179,.028,.012)
  box(white,s*.663,.407,2.211,.043,.028,.012)
  path(trim,.038,[[.62,.871,1.921],[.632,1.036,2.02],[.55,1.074,2.01]])
  surface([[[s*.24,.84,2.104],[s*.43,.853,2.104],[s*.61,.825,2.104]],
   [[s*.42,.884,1.84],[s*.58,.96,1.84],[s*.78,.87,1.84]],
   [[s*.57,1.048,1.34],[s*.716,1.088,1.34],[s*.93,1.004,1.34]],
   [[s*.59,1.297,.81],[s*.74,1.292,.81],[s*.94,.89,.81]]],paint)
  box(trim,s*.742,.326,-2.192,.366,.191,.064)
  for(let i=0;i<3;i++)box(dark,s*.745,.27+i*.052,-2.227,.323,.017,.022)
 }
 box(trim,0,.341,-2.196,.98,.225,.041)
 for(let j=-2;j<=2;j++)box(dark,0,.34+j*.036,-2.222,.95,.012,.01)
 box(trim,0,.165,-2.15,1.89,.059,.193)
 box(trim,0,.293,2.174,1.914,.22,.073)
 const pipe=[[-.172,.386],[.172,.386],[.109,.238],[-.109,.238],[-.172,.386]]
 line(silver,.019,pipe.map(([x,y])=>[x,y,2.258]))
 surface(pipe.map(([x,y])=>[[x,y,2.254],[0,.31,2.231]]),dark)
 for(const j of [-4,-3,-2,2,3,4])box(trim,j*.177,.198,2.20,.027,.17,.238).rotation.x=.21
 box(trim,0,.626,2.198,.544,.235,.054)
 const tag=document.createElement('canvas');tag.width=256;tag.height=72
 const pen=tag.getContext('2d');pen.fillStyle='#e3edff';pen.fillRect(0,0,256,72)
 pen.fillStyle='#151426';pen.font='italic 900 53px Arial';pen.textAlign='center';pen.fillText('Agera',128,55)
 part(new T.PlaneGeometry(.46,.128,5,2),new T.MeshBasicMaterial({map:new T.CanvasTexture(tag)}),0,.625,2.228)
 // Independent aerofoil rotates about its transverse spar.
 const wing=new T.Group()
 wing.position.set(0,1.075,2.005)
 car.add(wing);car.userData.wing=wing
 const foil=new T.Shape()
 foil.moveTo(-.116,0);foil.quadraticCurveTo(-.126,.05,.137,.015)
 foil.quadraticCurveTo(-.095,-.043,-.116,0)
 const blade=new T.ExtrudeGeometry(foil,{depth:1.30,bevelEnabled:false}).translate(0,0,-.65).rotateY(Math.PI/2)
 const bladeMesh=new T.Mesh(blade,trim)
 bladeMesh.castShadow=true;wing.add(bladeMesh)
 // Wheel assemblies rotate independently of the brake calipers.
 const rubber=finish(0x0c0c0f,{roughness:.93})
 const tyre=new T.CylinderGeometry(radius,radius,.31,40).rotateZ(Math.PI/2)
 const ring=new T.TorusGeometry(.283,.018,8,40).rotateY(Math.PI/2)
 const rotor=new T.CylinderGeometry(.239,.239,.014,32).rotateZ(Math.PI/2)
 const alloy=finish(0x646873,{metalness:.54,roughness:.28,envMap:env})
 const spoke=new T.BoxGeometry(.031,.253,.052)
 for(const s of [-1,1])for(const z of [-1.35,1.35]){
  const pivot=new T.Group(),wheel=new T.Mesh(tyre,rubber)
  pivot.position.set(s*.99,radius,z);car.add(pivot);pivot.add(wheel)
  function detail(g,m,x){
   const mesh=new T.Mesh(g,m);mesh.position.x=s*x;wheel.add(mesh);return mesh
  }
  detail(ring,alloy,.192)
  detail(ring,trim,.185).scale.set(1,.95,.95)
  detail(rotor,finish(0x55555c,{metalness:.48,roughness:.4}),.159)
  const caliper=new T.Mesh(new T.BoxGeometry(.025,.18,.066),led(0xe63421))
  caliper.position.set(.173*s,0,.189);pivot.add(caliper)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   const m=detail(spoke,alloy,.195)
   m.position.y=.153*Math.cos(a);m.position.z=.153*Math.sin(a);m.rotation.x=a+.32
  }
  detail(rotor,trim,.21).scale.set(1,.26,.26)
  detail(rotor,silver,.22).scale.set(1,.125,.125)
  pivot.traverse(m=>{m.castShadow=m.receiveShadow=true})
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
