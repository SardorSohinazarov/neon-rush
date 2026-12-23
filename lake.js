// OSM shoreline in the active map's metre grid. Level the basin and blend
// back into the existing terrain outside the bank before building either mesh.
function buildLake(T,scene,terrain,buildings,day,limit){
 const shore=(day?tashkentData:cityData).water.find(p=>p.length===110)
 const level=terrain.elevation(37,55)
 const {data,step,street}=terrain
 for(let i=0;i<data.length;i++)for(let j=0;j<data.length;j++){
  const x=i*step-limit,z=limit-j*step
  if(x< -160||x>235||Math.abs(z)>185)continue
  let inside=false,d=50
  for(let k=1;k<shore.length;k++){
   const [a,b]=shore[k-1],[u,v]=shore[k],dx=u-a,dz=v-b
   if((b>z)!==(v>z)&&x<a+dx*(z-b)/dz)inside=!inside
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz))
  }
  const f=inside?0:T.MathUtils.clamp((d-12)/30,0,1)
  data[i][j]=level+(data[i][j]-level)*f*f*(3-2*f)
  if(street)street[i][j]=data[i][j]
 }
 const lake=new T.Group()
 lake.name='Tashkent City • Musical Fountain'
 lake.position.y=level+.13
 scene.add(lake)
 const outline=new T.Shape(shore.map(([x,z])=>new T.Vector2(x,-z)))
 const geo=new T.ShapeGeometry(outline)
 geo.rotateX(-Math.PI/2)
 const bank=[],lights=[]
 function stone(x,y,z,w,h,d,angle){
  bank.push(new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z))
 }
 for(let i=1;i<shore.length;i++){
  const [x,z]=shore[i-1],[a,b]=shore[i],len=Math.hypot(a-x,b-z)
  if(!len)continue
  const angle=Math.atan2(z-b,a-x),cx=(x+a)/2,cz=(z+b)/2
  stone(cx,.07,cz,len+.2,.52,.72,angle)
  buildings.push({x:cx,z:cz,y:level+.45,w:len+.2,d:.65,h:1.15,angle})
  const n=Math.ceil(len/4)
  for(let j=0;j<n;j++)lights.push(x+(a-x)*j/n,.38,z+(b-z)*j/n)
 }
 const edge=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:day?0xd8caba:0x89818b}),bank.length)
 bank.forEach((m,i)=>edge.setMatrixAt(i,m));lake.add(edge)
 const bulbs=new T.BufferGeometry()
 bulbs.setAttribute('position',new T.Float32BufferAttribute(lights,3))
 lake.add(new T.Points(bulbs,new T.PointsMaterial({size:.48,color:0xffefba})))
 // Approximate the curved show axis from the lake centreline. Arc length
 // sampling keeps the twin ranks one metre apart from their neighbours.
 const path=new T.CatmullRomCurve3([[-72,78],[-44,54],[-12,51],[32,65],[62,55],[92,29],[107,4],[108,-37]].map(([x,z])=>
  new T.Vector3(...(day?[.996*x-.085*z+7.3,0,.085*x+.996*z]:[x,0,z]))))
 const axis=t=>path.getPointAt(.5+(t-.5)*200/path.getLength())
 const clock={value:0},light={value:day?1:0}
 const uniforms={time:clock,day:light,sites:{value:Array.from({length:21},(_,i)=>axis(i/20))}}
 const palette=`
 uniform float time,day;
 vec3 hue(float t){
  vec3 rgb=.52+.48*cos(vec3(0.,2.1,4.2)+time*.62+t*5.);
  rgb=rgb*rgb+vec3(.015,.035,.12);
  return mix(rgb,vec3(.65,.9,1.),day*.76);
 }`
 const water=new T.Mesh(geo,new T.ShaderMaterial({uniforms,
  vertexShader:`varying vec3 p;
   void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:palette+`
   uniform vec3 sites[21];varying vec3 p;
   float noise2(vec2 v){
    vec2 i=floor(v),f=fract(v);
    vec4 n=dot(i,vec2(1.,71.))+vec4(0.,1.,71.,72.);
    vec4 a=fract(sin(n)*43758.545);
    f=f*f*(3.-2.*f);
    return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
   }
   void main(){
    vec2 q=p.xz;
    float swell=noise2(q*.68+time*.29);
    float r=2.*swell-1.+(noise2(q*vec2(1.5,5.)+swell-time*.6)-.5)*1.8;
    r+=.5*sin(q.y*3.+swell*7.+time);
    vec3 view=normalize(cameraPosition-p);
    vec3 c=mix(vec3(.012,.029,.09),vec3(.025,.22,.24),day);
    c+=vec3(.07,.13,.19)*pow(1.-abs(view.y),3.)+.019*r;
    for(int i=0;i<21;i++){
     vec2 delta=sites[i].xz-q;
     float along=dot(delta,-view.xz);
     float across=length(delta+along*view.xz)+r*.7;
     float glow=exp(-abs(across)*.32-abs(along)*.055)*smoothstep(-5.,2.,along);
     c+=hue(float(i)/20.)*glow*(.72+.27*r)*(1.-.72*day);
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 lake.add(water)
 const points=[],params=[],count=touchDevice?84:168
 for(let i=0;i<97;i++){
  const t=i/96,p=axis(t),dir=path.getTangentAt(.5+(t-.5)*200/path.getLength())
  for(const side of [-1,1])for(let j=0;j<count;j++){
   points.push(p.x-side*dir.z*1.6,.03,p.z+side*dir.x*1.6)
   params.push(t,side,j/count,i%8)
  }
 }
 const spray=new T.BufferGeometry()
 spray.setAttribute('position',new T.Float32BufferAttribute(points,3))
 spray.setAttribute('jet',new T.Float32BufferAttribute(params,4))
 const jets=new T.Points(spray,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:palette+`
  attribute vec4 jet;varying vec3 tint;varying float alpha;
  float hash(float x){return fract(sin(x*219.43)*4321.82);}
  void main(){
   float t=jet.x,beat=time*1.6;
   float peak=pow(max(0.,cos(beat*.392699)),8.);
   float h=4.+13.*(.5+.5*sin(beat*1.57-abs(t-.5)*27.));
   if(jet.w==0.)h+=6.+9.*peak;
   if(t==.5)h=mix(25.,80.,peak);
   float seed=jet.z+jet.x*11.+jet.y;
   float f=fract(jet.z+time/sqrt(8.*h/9.81));
   float y=4.*h*f*(1.-f);
   float spread=.08+f*f*(1.6+.06*h);
   vec3 p=position;
   p.y+=y*(.88+.12*hash(seed));
   p.xz+=(vec2(hash(seed*3.),hash(seed*7.))-.5)*spread;
   p.x+=jet.y*f*(jet.w==0.?1.:5.*sin(beat*.785+t*19.));
   p.z+=jet.y*f*2.2;
   vec4 mv=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp((340.+spread*320.)/-mv.z,1.3,46.);
   tint=mix(hue(t),vec3(1.),f*.52+day*.24);
   alpha=.64*(1.-.8*f);
  }`,
  fragmentShader:`varying vec3 tint;varying float alpha;
   void main(){float d=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(tint,alpha*pow(max(0.,1.-d*d),2.));
    #include <colorspace_fragment>
   }`}))
 jets.frustumCulled=false
 lake.add(jets)
 // Original 96 BPM arpeggio. The audio clock also drives the water show.
 let bus,next=0,beat=0,epoch=0
 return function updateLake(audio,on,x,z){
  if(!audio){clock.value=performance.now()/1000;return}
  if(!bus){
   bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
   next=epoch=audio.currentTime
  }
  const now=audio.currentTime
  clock.value=now-epoch
  const gain=on?Math.max(0,1-Math.hypot(x-35,z-45)/245):0
  bus.gain.setTargetAtTime(gain*.065,now,.12)
  if(next<now-.4){beat=Math.ceil((now-epoch)*3.2);next=epoch+beat/3.2}
  while(next<now+.12){
   if(gain>0){
    const chord=[[50,57,62,65],[46,53,58,62],[53,60,65,69],[48,55,60,64]][Math.floor(beat/8)%4]
    const note=chord[[0,2,1,3,2,1,3,2][beat%8]]
    const osc=audio.createOscillator(),env=audio.createGain()
    osc.frequency.value=440*2**((note-69)/12)
    env.gain.setValueAtTime(0,next);env.gain.linearRampToValueAtTime(.8,next+.025)
    env.gain.exponentialRampToValueAtTime(.001,next+1.6)
    osc.connect(env).connect(bus);osc.start(next);osc.stop(next+1.65)
   }
   next+=.3125;beat++
  }
 }
}
