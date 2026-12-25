// The city around the car, mirrored in its paint and glass. Six small pictures are taken from the
// place of the car, one every other frame. A finished set fades into the next one, so that the
// reflection moves smoothly although it is drawn only five times a second.
function createCarReflections({T,renderer,scene,car,small=false}){
 const size=small?64:128,sets=[0,1,2].map(()=>new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}))
 const rig=new T.CubeCamera(.4,600,sets[0]),uniforms={aroundOld:{value:sets[0].texture},aroundNew:{value:sets[1].texture},aroundFade:{value:1}}
 rig.coordinateSystem=renderer.coordinateSystem
 rig.updateCoordinateSystem()
 // Only what can be made out in a picture this small: buildings, ground and the simple trees.
 // They stand still, so the renderer gets this short list instead of walking through the whole city.
 const own=new Set(),list=[],trees=[]
 car.traverse(o=>own.add(o))
 scene.traverse(o=>{
  if(o.isLight)return list.push(o)
  if(!o.isMesh||own.has(o)||o.isInstancedMesh&&o.parent.name==='City around')return
  const m=o.material,key=m.customProgramCacheKey?.()
  if(m.alphaTest>0&&o.parent.isLOD)return trees.push(o)
  let seen=m.userData?.shades||/^ground-(soil|lawn|asphalt)/.test(key)&&o.parent===scene
  for(let q=o;q&&!seen;q=q.parent)seen=q.name==='Congress Hall'||q.name==='Old TV tower'||q.name==='Solid blocks'
  if(seen)list.push(o)
 })
 list.push(...trees)
 const done=new Set(),read='vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );'
 const lookup=T.ShaderChunk.envmap_physical_pars_fragment.replace(read,`float blur=${Math.log2(size)}.*roughness*(1.7-.7*roughness);
 vec4 envMapColor=mix(textureLod(aroundOld,reflectVec,blur),textureLod(aroundNew,reflectVec,blur),aroundFade);`)
 // Clear lacquer over the paint, and the panes: a sharp picture without the colour below it,
 // faint when seen straight on and strong at a flat angle.
 const coat=`#include <aomap_fragment>
 float lacquer=.04+.96*pow(1.-clamp(dot(geometryNormal,geometryViewDir),0.,1.),5.);
 {vec3 mirrored=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
 reflectedLight.directDiffuse*=1.-lacquer;reflectedLight.indirectDiffuse*=1.-lacquer;
 reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,mix(textureLod(aroundOld,mirrored,.6),textureLod(aroundNew,mirrored,.6),aroundFade).rgb,lacquer);}`
 for(const o of own)for(const m of [o.material].flat()){
  if(!m?.isMeshStandardMaterial||done.has(m))continue
  done.add(m)
  const pane=m.transparent&&!m.map&&m.opacity<.5,coated=pane||m.userData.bodyPaint
  const change=m.onBeforeCompile,key=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey:()=>change.toString()
  m.onBeforeCompile=(s,r)=>{
   change.call(m,s,r)
   Object.assign(s.uniforms,uniforms)
   s.fragmentShader=s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',()=>'uniform samplerCube aroundOld,aroundNew;uniform float aroundFade;\n'+lookup)
   if(coated)s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',()=>coat)
   // A pane hides what is behind it as far as it mirrors.
   if(pane)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a=max(diffuseColor.a,lacquer);\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey=()=>'around-'+(pane?'pane-':coated?'coat-':'')+key()
  m.needsUpdate=true
 }
 // sets[0] fades out, sets[1] fades in, sets[2] is being drawn.
 const last=new T.Vector3(Infinity,0,0),from=new T.Vector3()
 let face=0,still=0
 function draw(){
  const target=sets[2],kept=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,all=scene.children
  const shown=trees.map(o=>o.visible)
  for(const o of trees)o.visible=true
  // The blurred versions are made once, when the set is complete.
  target.texture.generateMipmaps=face===5
  renderer.shadowMap.autoUpdate=scene.matrixWorldAutoUpdate=false
  scene.children=list
  renderer.setRenderTarget(target,face)
  renderer.render(scene,rig.children[face])
  renderer.setRenderTarget(kept)
  scene.children=all
  renderer.shadowMap.autoUpdate=auto;scene.matrixWorldAutoUpdate=true
  trees.forEach((o,i)=>{o.visible=shown[i]})
  if(++face<6)return
  face=0
  sets.push(sets.shift())
  uniforms.aroundOld.value=sets[0].texture
  uniforms.aroundNew.value=sets[1].texture
 }
 function place(position){
  rig.position.copy(position);rig.position.y+=.8
  rig.updateMatrixWorld(true)
 }
 return {
  materials:done.size,uniforms,
  update(position){
   if(position.distanceToSquared(last)>400){
    // Another place, for example the garage: all at once, nothing to fade from.
    place(position)
    face=0
    for(let i=0;i<12;i++)draw()
    from.copy(position);still=0
   }else if(still<2){
    if(face===0){
     still=position.distanceToSquared(from)<.0004?still+1:0
     from.copy(position)
     place(position)
    }
    draw()
   }else if(position.distanceToSquared(from)>.0004)still=0
   last.copy(position)
   uniforms.aroundFade.value=still<2?face/6:1
  }
 }
}
