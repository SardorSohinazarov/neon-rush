// Natural look of the ground: worn earth and grass that change from place to place, and the shade of
// the buildings on everything painted on the ground. All of it is worked out once while loading and
// kept in one picture of the whole city, so a frame pays for one more texture read.
// Red: sunlight. Green: 0 grass, 1 bare earth. Blue: slow change of tone. Alpha: open sky.
// Where grass grows between the buildings is a guess from the distance to walks, driveways and walls:
// on satellite pictures the yards of Tashkent are pale paving and dust, and the green is tree crowns.
const tashkentGround={
 // streets: where the lower streets are, see tashkent-kerb.js.
 streets:{value:null},map:{value:null},wide:{value:null},paved:{value:null},reach:700,limit:1400,edge:660,
 // Haze that begins outside the map and hides where the surroundings end, whatever the camera height.
 hazeCode(s){
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vGround;')
   .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvGround=(modelMatrix*q).xz;}')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vGround;')
   // The avenue behind the south underpass stays clear as well.
   .replace('#include <fog_fragment>',`#ifdef USE_FOG
 {const vec2 from=vec2(${tashkentTunnel.spine[0].map(v=>v.toFixed(1))}),way=vec2(${tashkentTunnel.spine[1].map((v,i)=>(v-tashkentTunnel.spine[0][i]).toFixed(1))});
 float beside=length(vGround-from-way*clamp(dot(vGround-from,way)/dot(way,way),0.,1.));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(smoothstep(60.,780.,length(max(abs(vGround)-${this.edge}.,0.))),smoothstep(85.,480.,beside)));}
#endif
#include <fog_fragment>`)
 },
 haze(material){
  material.onBeforeCompile=s=>this.hazeCode(s)
  material.customProgramCacheKey=()=>'around'
  return material
 },
 // kind: soil, lawn or hard (asphalt, paving, kerbs). level: high leaves the streets out, deep the
 // streets in the underpasses, road nothing.
 look(material,kind,level='high'){
  const [west,east,top]=tashkentTunnel.box,read=([o,k])=>`texture2D(streetMap,(vGround-vec2(${o.map(v=>v.toFixed(5))}))*vec2(${k.map(v=>v.toFixed(9))})).${level==='deep'?'g':'r'}`
  const leave=level==='road'?'':`
 {bool gap=vGround.x<${east}.&&vGround.y>0.;float away=1.;
 if(gap&&vGround.y>=${top}.){if(vGround.x>${west}.)away=${read(tashkentKerb.frame[1])};}
 else if(max(abs(vGround.x),abs(vGround.y))<659.||gap&&vGround.x>-660.)away=${read(tashkentKerb.frame[0])};
 if((away-.5)*4.<${tashkentKerb.cut})discard;}`
  const paint={
   // Texture detail shifts the border between grass and earth, so it is frayed.
   soil:`float grain=sampledDiffuseColor.r;
 float bare=smoothstep(.2,1.,city.g+(grain-.45)*.7);
 diffuseColor.rgb=mix(mix(vec3(.062,.082,.034),vec3(.105,.115,.055),city.b),mix(vec3(.165,.147,.112),vec3(.25,.228,.18),city.b),bare)*(.55+grain);
 // Paving by the walls and roads: tiles of half a metre, greyer concrete here and there.
 float slab=smoothstep(.4,.6,texture2D(pavedMap,vGround/${2*this.reach}.+.5).r+(grain-.45)*.12);
 vec2 cell=vGround/.5,wide=fwidth(cell);
 if(slab>0.){
  vec2 line=smoothstep(wide*.5+.02,wide*1.5+.03,.5-abs(fract(cell)-.5));
  float joint=mix(1.,mix(.8,1.,line.x*line.y),clamp(1.6-3.*max(wide.x,wide.y),0.,1.));
  float tone=1.+.1*(fract(sin(dot(floor(cell),vec2(12.98,78.23)))*43758.5)-.5)*clamp(1.6-3.*max(wide.x,wide.y),0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.25,.238,.215),vec3(.33,.305,.262),city.b)*(.8+.45*grain)*joint*tone,slab);
 }`,
   lawn:'diffuseColor.rgb*=mix(vec3(.56,.68,.56),vec3(1.,.93,.82),city.b);',
   hard:'diffuseColor.rgb*=.86+.28*city.b;'
  }[kind]
  material.onBeforeCompile=s=>{
   s.uniforms.cityMap=this.map;s.uniforms.wideMap=this.wide;s.uniforms.pavedMap=this.paved;s.uniforms.streetMap=this.streets
   this.hazeCode(s)
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D cityMap,wideMap,pavedMap,streetMap;vec4 city;')
    .replace('#include <color_fragment>',`${leave}
#include <color_fragment>
 city=texture2D(cityMap,vGround/${2*this.reach}.+.5);
 {float m=max(abs(vGround.x),abs(vGround.y));
 vec4 wide=mix(texture2D(wideMap,vGround/${2*this.limit}.+.5),vec4(1.,.48,.5,1.),smoothstep(${this.limit-60}.,${this.limit-5}.,m));
 city=mix(city,wide,smoothstep(${this.reach-40}.,${this.reach-5}.,m));}
 ${paint}`)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=city.r;reflectedLight.indirectDiffuse*=city.a;')
  }
  material.customProgramCacheKey=()=>'ground-'+kind+'-'+level
  return material
 },
 // Draws the picture. sun points towards the sun; casters are the materials and groups that throw shade.
 // The surroundings get a second, coarser one.
 bake({small=false,...rest}){
  this.map.value=this.picture({...rest,R:this.reach,size:small?1024:2048,res:small?2048:4096})
  this.paved.value=this.paving(rest.T,this.reach,small?1024:2048)
  this.wide.value=this.picture({...rest,R:this.limit,size:1024,res:2048})
 },
 // Where the ground is paved: round the buildings and along the roads. White is paved; beyond the
 // picture nothing is.
 paving(T,R,size){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true}),data=tashkentData
  canvas.width=canvas.height=size
  g.fillRect(0,0,size,size)
  g.save();g.scale(size/2/R,size/2/R);g.translate(R,R);g.lineCap=g.lineJoin='round';g.strokeStyle='#fff'
  const line=(p,w)=>{g.lineWidth=w;g.beginPath();for(const q of p)g.lineTo(q[0],q[1]);g.stroke()}
  for(const b of data.buildings){
   const x=b.p.map(q=>q[0]),z=b.p.map(q=>q[1]),long=Math.hypot(Math.max(...x)-Math.min(...x),Math.max(...z)-Math.min(...z))
   line(b.p,long<18?4:long<45?9:15)
  }
  // Parked cars stand on paving too.
  for(const c of tashkentTraffic.parked)line([[c.x-c.dx*3,c.z-c.dz*3],[c.x+c.dx*3,c.z+c.dz*3]],3.4)
  for(const r of data.roads)line(r.p,r.p[0][2]+(r.kind==='service'?3.4:7))
  if(typeof tashkentAround!=='undefined')for(const b of tashkentAround.buildings){const p=tashkentAroundShape(b[3]);line([...p,p[0]],4)}
  g.restore()
  g.lineWidth=4;g.strokeStyle='#000';g.strokeRect(0,0,size,size)
  const map=new T.CanvasTexture(canvas)
  map.flipY=false;map.format=T.RedFormat;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4
  map.onUpdate=()=>{canvas.width=canvas.height=0;map.onUpdate=null}
  return map
 },
 picture({T,renderer,scene,surface,sun,R,size,res}){
  const data=tashkentData
  // --- Wear along driveways, walks and walls, in soft steps.
  // Drawn by the processor: thousands of wide see-through strokes made the graphics driver reset.
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
  canvas.width=canvas.height=1024
  // On black: see-through white reaches the texture as full white.
  g.fillRect(0,0,1024,1024)
  g.scale(512/R,512/R);g.translate(R,R);g.lineCap=g.lineJoin='round'
  const trace=p=>{g.beginPath();for(const q of p)g.lineTo(q[0],q[1])}
  g.strokeStyle='rgba(255,255,255,.18)'
  for(const [lines,steps] of [[data.roads.filter(r=>r.kind==='service').map(r=>[r.p,r.p[0][2]]),[1,2.4,4,6,8.5]],[data.paths.map(r=>[r.p,r.w]),[.8,1.8,3]],[data.buildings.map(b=>[b.p,0]),[4,7,11,16]]])
   for(const [p,w] of lines)for(const s of steps){g.lineWidth=w+2*s;trace(p);g.stroke()}
  // Yards of the quarters around the map.
  if(typeof tashkentAround!=='undefined')for(const b of tashkentAround.buildings){
   const p=tashkentAroundShape(b[3])
   p.push(p[0])
   for(const s of [3,7,13,21]){g.lineWidth=2*s;trace(p);g.stroke()}
  }
  const wear=new T.CanvasTexture(canvas)
  wear.flipY=false
  // --- Ground heights.
  const n=467,heights=new Uint16Array(n*n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)heights[j*n+i]=T.DataUtils.toHalfFloat(surface((i+.5)/n*2*R-R,(j+.5)/n*2*R-R))
  const relief=new T.DataTexture(heights,n,n,T.RedFormat,T.HalfFloatType)
  relief.minFilter=relief.magFilter=T.LinearFilter;relief.needsUpdate=true
  // --- Buildings seen from the sun and from straight above, as depth only.
  const casters=[]
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
   if(!o.isMesh||!o.visible)return
   let hall=false
   for(let q=o;q;q=q.parent)if(q.name==='Congress Hall')hall=true
   if(hall||o.material.userData?.shades){o.layers.enable(7);casters.push(o)}
  })
  const depthOnly=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  const kept={target:renderer.getRenderTarget(),background:scene.background,override:scene.overrideMaterial,auto:renderer.shadowMap.autoUpdate}
  scene.background=null;scene.overrideMaterial=depthOnly;renderer.shadowMap.autoUpdate=false
  function look(direction,up,res){
   const camera=new T.OrthographicCamera(),from=direction.clone().multiplyScalar(1500)
   camera.position.copy(from);camera.up.copy(up);camera.lookAt(0,0,0);camera.updateMatrixWorld()
   const inverse=camera.matrixWorld.clone().invert(),box=new T.Box3(),p=new T.Vector3()
   for(const x of [-R,R])for(const y of [-30,280])for(const z of [-R,R])box.expandByPoint(p.set(x,y,z).applyMatrix4(inverse))
   Object.assign(camera,{left:box.min.x,right:box.max.x,bottom:box.min.y,top:box.max.y,near:-box.max.z-5,far:-box.min.z+5})
   camera.updateProjectionMatrix();camera.layers.set(7)
   const target=new T.WebGLRenderTarget(res,res,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false,format:T.RedFormat})
   target.depthTexture=new T.DepthTexture(res,res,T.UnsignedIntType)
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera)
   return {target,range:camera.far-camera.near,matrix:new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)}
  }
  res=Math.min(res,renderer.capabilities.maxTextureSize)
  const fromSun=look(sun,new T.Vector3(0,1,0),res),above=look(new T.Vector3(0,1,0),new T.Vector3(0,0,-1),size)
  Object.assign(scene,{background:kept.background,overrideMaterial:kept.override})
  for(const o of casters)o.layers.disable(7)
  // --- Put together.
  const out=new T.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:false})
  out.texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
   uniforms:{wear:{value:wear},relief:{value:relief},sunDepth:{value:fromSun.target.depthTexture},topDepth:{value:above.target.depthTexture},sunMatrix:{value:fromSun.matrix},topMatrix:{value:above.matrix},ranges:{value:new T.Vector2(fromSun.range,above.range)}},
   vertexShader:'varying vec2 vAt;void main(){vAt=uv;gl_Position=vec4(position.xy,0.,1.);}',
   // textureLod keeps the loops short for the shader compiler.
   fragmentShader:`precision highp float;
varying vec2 vAt;uniform highp sampler2D wear,relief,sunDepth,topDepth;uniform mat4 sunMatrix,topMatrix;uniform vec2 ranges;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s/.97;}
void main(){
 vec2 at=(vAt-.5)*${2*R}.;
 float sun=0.,open=0.;
 for(int i=0;i<20;i++){
  float k=(float(i)+.5)/20.,a=float(i)*2.39996;
  vec2 o=sqrt(k)*vec2(cos(a),sin(a)),q=at+o*1.1;
  vec4 p=sunMatrix*vec4(q.x,textureLod(relief,q/${2*R}.+.5,0.).r,q.y,1.);
  p.xyz=p.xyz*.5+.5;
  sun+=step((p.z-textureLod(sunDepth,p.xy,0.).r)*ranges.x,.7);
  // Walls close by hide a part of the sky.
  q=at+o*9.;
  p=topMatrix*vec4(q.x,textureLod(relief,q/${2*R}.+.5,0.).r,q.y,1.);
  p.xyz=p.xyz*.5+.5;
  open+=1.-smoothstep(1.5,9.,(p.z-textureLod(topDepth,p.xy,0.).r)*ranges.y);
 }
 float slow=cloud(at/70.),fine=cloud(at/11.+40.);
 float bare=.62*slow+.38*fine-.26+.8*textureLod(wear,vAt,0.).r;
 gl_FragColor=vec4(sun/20.,clamp(bare,0.,1.),clamp((.55*cloud(at/38.+90.)+.45*fine-.5)*1.9+.5,0.,1.),mix(.58,1.,open/20.));
}`}))
  quad.frustumCulled=false
  // In small squares, each finished before the next: one long pass makes slow graphics chips give up.
  const parts=8,step=size/parts,flat=new T.Camera(),pixel=new Uint8Array(4),clear=renderer.autoClear
  renderer.autoClear=false
  out.scissorTest=true;out.texture.generateMipmaps=false
  for(let i=0;i<parts*parts;i++){
   out.scissor.set(i%parts*step,Math.floor(i/parts)*step,step,step)
   if(i===parts*parts-1)out.texture.generateMipmaps=true
   renderer.setRenderTarget(out);renderer.render(quad,flat)
   renderer.readRenderTargetPixels(out,out.scissor.x,out.scissor.y,1,1,pixel)
  }
  renderer.autoClear=clear
  renderer.setRenderTarget(kept.target);renderer.shadowMap.autoUpdate=kept.auto
  // The view of the map from the sun stays: city-shade.js reads it for everything above the ground.
  const lasting=R===this.reach
  if(lasting){
   cityShade.depth.value=fromSun.target.depthTexture
   cityShade.matrix.value=new T.Matrix4().makeScale(res/2,res/2,.5).multiply(new T.Matrix4().makeTranslation(1,1,1)).multiply(fromSun.matrix)
  }
  for(const t of lasting?[above.target]:[fromSun.target,above.target]){t.depthTexture.dispose();t.dispose()}
  wear.dispose();relief.dispose();quad.geometry.dispose();quad.material.dispose();depthOnly.dispose()
  return out.texture
 }
}
