// Asphalt seen from a car: stone grain, polished wheel tracks, oil between them, repairs, sealed
// cracks, dust along the kerbs and the glare of the low sun.
// Every vertex knows its place on the road: metres from the centre line, metres along it, road width,
// and whether the nearer edge is a real one.
// Width 0 means there is no road line here. Where the repairs and cracks lie is invented.
const tashkentAsphalt={
 wear:{value:null},
 // Repaired places in the stretch below: x, y, width, length, tone, and metres they stand above the road.
 repairs:[[3,5,1.7,4.6,92,.008],[14.6,12,2.4,2.2,104,-.007],[8.2,24,1.3,7.5,98,-.008],[19,31,2.1,3.4,158,.009],[5.4,40,2.6,1.9,88,.008]],
 // One stretch of road, 24 m wide and 48 m long, that repeats.
 // Red: tone, half is neutral. Green: sealed cracks and joints. Blue: how polished.
 paint(T,small){
  let seed=77
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const W=small?512:1024,H=2*W,k=W/24,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=W;c.height=H
  g.fillStyle='rgb(128,0,128)';g.fillRect(0,0,W,H)
  g.scale(k,k);g.lineJoin='round'
  // What crosses the border comes back on the other side.
  const tiled=draw=>{for(const x of [-24,0,24])for(const y of [-48,0,48]){g.save();g.translate(x,y);draw();g.restore()}}
  for(let i=0;i<90;i++){
   const x=random()*24,y=random()*48,r=.6+random()*3,v=random()<.5?88:166,a=.05+random()*.13
   tiled(()=>{
    const f=g.createRadialGradient(0,0,0,0,0,r)
    f.addColorStop(0,'rgba('+v+',0,'+(255-v)+','+a+')');f.addColorStop(1,'rgba('+v+',0,'+(255-v)+',0)')
    g.translate(x,y);g.scale(1,2.2);g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r)
   })
  }
  const seal=(points,width,strength)=>tiled(()=>{
   g.globalCompositeOperation='lighter';g.strokeStyle='rgb(0,'+strength+',0)';g.lineWidth=width
   g.beginPath();for(const p of points)g.lineTo(...p);g.stroke()
  })
  for(const [x,y,w,h,v] of this.repairs){
   tiled(()=>{g.fillStyle='rgba('+v+',0,120,.38)';g.fillRect(x,y,w,h)})
   seal([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],.05,130)
  }
  for(let i=0;i<9;i++){
   const across=i<5,points=[];let x=random()*24,y=random()*48
   for(let n=3+random()*9;n>0;n-=.35){points.push([x,y]);if(across){x+=.35;y+=(random()-.5)*.3}else{y+=.35;x+=(random()-.5)*.2}}
   seal(points,.025+random()*.02,105)
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=small?2:4
  return map
 },
 // Goes on top of the common look of the ground.
 look(T,material,small){
  this.wear.value??=this.paint(T,small)
  const ground=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.onBeforeCompile=s=>{
   ground(s)
   s.uniforms.roadWear=this.wear
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 lane;varying vec4 vLane;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvLane=lane;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vLane;uniform sampler2D roadWear;float polish,stone;')
    .replace('#include <normal_fragment_begin>',`
 vec3 wear=texture2D(roadWear,vLane.xy/vec2(24.,48.)).rgb;
 // The same picture turned and four times finer: stones close by, and no visible repeat.
 stone=texture2D(map,mat2(.8,.6,-.6,.8)*vMapUv*4.3).r;
 float onRoad=step(.1,vLane.z);
 // Lanes are 3.4 m wide, like the painted lines. Tyres run .76 m either side of a lane's middle.
 float lanes=max(1.,floor((vLane.z-.6)/3.4+.5)),place=vLane.x/3.4+lanes*.5;
 float middle=abs(fract(place)-.5)*3.4;
 float used=onRoad*step(0.,place)*step(place,lanes)*(.65+.7*wear.b);
 float track=used*(1.-smoothstep(.12,.42,abs(middle-.76))),oil=used*(1.-smoothstep(.05,.45,middle));
 float edge=onRoad*smoothstep(.5,.9,vLane.w)*(1.-smoothstep(.1,1.1,vLane.z*.5-abs(vLane.x)));
 float seal=smoothstep(.1,.5,wear.g);
 diffuseColor.rgb*=(.62+.62*stone)*(.55+.9*wear.r)*(1.-.06*track-.045*oil)*(1.-.2*seal);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.2,.16)*(.6+.6*stone),edge*(.25+.35*city.b));
 // Dirt and shade in the gutter.
 diffuseColor.rgb*=1.-.4*onRoad*smoothstep(.5,.9,vLane.w)*(1.-smoothstep(0.,.2,vLane.z*.5-abs(vLane.x)));
 polish=clamp(.35+.24*track+.15*seal+.5*(wear.b-.5)-.3*edge,0.,1.);
#include <normal_fragment_begin>`)
    // directLight still holds the sun here, already without the car's shadow.
    .replace('#include <aomap_fragment>',`#include <aomap_fragment>
#if NUM_DIR_LIGHTS > 0
 {vec3 h=normalize(geometryViewDir+directLight.direction);
 float facing=max(0.,dot(geometryNormal,geometryViewDir)),fresnel=.04+.96*pow(1.-max(0.,dot(geometryViewDir,h)),5.);
 float shine=pow(max(0.,dot(geometryNormal,h)),mix(9.,30.,polish))*mix(.5,1.5,polish)*(.35+1.3*stone);
 reflectedLight.directDiffuse+=directLight.color*city.r*fresnel*shine*.3;
 // Seen flat, the surface takes the colour of the sky.
 reflectedLight.indirectDiffuse+=vec3(.62,.6,.56)*city.a*pow(1.-facing,6.)*(.08+.2*polish);}
#endif`)
  }
  material.customProgramCacheKey=()=>'ground-asphalt'+key.replace('ground-hard','')
  return material
 }
}
