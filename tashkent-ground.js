// Natural look of the ground: worn earth and grass that change from place to place, and the shade of
// the buildings on everything painted on the ground. All of it is worked out once while loading and
// kept in one picture of the whole city, so a frame pays for one more texture read.
// Red: sunlight. Green: 0 grass, 1 bare earth. Blue: slow change of tone. Alpha: open sky.
// Where grass grows between the buildings is a guess from the distance to walks and driveways.
const tashkentGround={
 map:{value:null},reach:700,
 // kind: soil, lawn or hard (asphalt, paving, kerbs).
 look(material,kind){
  const paint={
   // Texture detail shifts the border between grass and earth, so it is frayed.
   soil:`float grain=sampledDiffuseColor.r;
 float bare=smoothstep(.3,.92,city.g+(grain-.45)*.7);
 diffuseColor.rgb=mix(mix(vec3(.105,.15,.05),vec3(.175,.185,.075),city.b),mix(vec3(.2,.165,.105),vec3(.265,.225,.15),city.b),bare)*(.55+grain);`,
   lawn:'diffuseColor.rgb*=mix(vec3(.8,.88,.8),vec3(1.32,1.14,1.1),city.b);',
   hard:'diffuseColor.rgb*=.86+.28*city.b;'
  }[kind]
  material.onBeforeCompile=s=>{
   s.uniforms.cityMap=this.map
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vGround;')
    .replace('#include <project_vertex>','#include <project_vertex>\nvGround=(modelMatrix*vec4(transformed,1.)).xz;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vGround;uniform sampler2D cityMap;vec4 city;')
    .replace('#include <color_fragment>',`#include <color_fragment>
 city=texture2D(cityMap,vGround/${2*this.reach}.+.5);
 {vec2 q=vGround*.011;float far=.5+.25*sin(q.x+2.*sin(q.y*.7))+.25*sin(q.y*1.3+2.*sin(q.x*.6));
 city=mix(city,vec4(1.,.44+.1*far,.35+.3*far,1.),smoothstep(${this.reach-45}.,${this.reach-5}.,max(abs(vGround.x),abs(vGround.y))));}
 ${paint}`)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=city.r;reflectedLight.indirectDiffuse*=city.a;')
  }
  material.customProgramCacheKey=()=>'ground-'+kind
  return material
 },
 // Draws the picture. sun points towards the sun; casters are the materials and groups that throw shade.
 bake({T,renderer,scene,surface,sun,small=false}){
  const R=this.reach,size=small?1024:2048,data=tashkentData
  // --- Wear along driveways, walks and walls, in soft steps.
  // Drawn by the processor: thousands of wide see-through strokes made the graphics driver reset.
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
  canvas.width=canvas.height=1024
  g.scale(512/R,512/R);g.translate(R,R);g.lineCap=g.lineJoin='round'
  const trace=p=>{g.beginPath();for(const q of p)g.lineTo(q[0],q[1])}
  g.strokeStyle='rgba(255,255,255,.13)'
  for(const [lines,steps] of [[data.roads.filter(r=>r.kind==='service').map(r=>[r.p,r.p[0][2]]),[1,2.4,4,6,8.5]],[data.paths.map(r=>[r.p,r.w]),[.8,1.8,3]],[data.buildings.map(b=>[b.p,0]),[2,4,6.5]]])
   for(const [p,w] of lines)for(const s of steps){g.lineWidth=w+2*s;trace(p);g.stroke()}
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
  const res=Math.min(small?2048:4096,renderer.capabilities.maxTextureSize)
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
 float bare=.62*slow+.38*fine-.2+.42*textureLod(wear,vAt,0.).r;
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
  this.map.value=out.texture
  // The view from the sun stays: city-shade.js reads it for everything above the ground.
  cityShade.depth.value=fromSun.target.depthTexture
  cityShade.matrix.value=new T.Matrix4().makeScale(res/2,res/2,.5).multiply(new T.Matrix4().makeTranslation(1,1,1)).multiply(fromSun.matrix)
  above.target.depthTexture.dispose();above.target.dispose()
  wear.dispose();relief.dispose();quad.geometry.dispose();quad.material.dispose();depthOnly.dispose()
 }
}
