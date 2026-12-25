// Shade of the buildings on everything that stands in the city: the player's car, traffic, plants
// and the buildings themselves. The ground has its own, softer picture (tashkent-ground.js).
// The sun never moves, so the view of the city from it is drawn once and only read afterwards.
const cityShade={
 // Depth seen from the sun, and the way from world metres to a pixel (xy) and its depth (z).
 depth:{value:null},matrix:{value:null},on:{value:1},
 apply({T,scene}){
  if(!this.depth.value)return 0
  const done=new Set(),target='getDirectionalLightInfo( directionalLight, directLight );'
  const lights=T.ShaderChunk.lights_fragment_begin.replace(target,target+'\ndirectLight.color*=cityShade(geometryPosition,geometryNormal,directLight.direction);')
  const size=this.depth.value.image.width
  const read=`uniform highp sampler2D cityDepth;uniform mat4 cityMatrix;uniform float cityOn;
float cityShade(vec3 at,vec3 n,vec3 sun){
 if(cityOn<.5||dot(n,sun)<=0.)return 1.;
 // Half a metre off the surface, so that a wall does not shade itself.
 vec3 p=(cityMatrix*vec4(cameraPosition+(at+.5*n+.5*sun)*mat3(viewMatrix),1.)).xyz;
 if(min(p.x,p.y)<1.||max(p.x,p.y)>${size-2}.||p.z>1.)return 1.;
 vec2 q=p.xy-.5,f=fract(q);ivec2 i=ivec2(q);
 vec4 lit=step(vec4(p.z),vec4(texelFetch(cityDepth,i,0).r,texelFetch(cityDepth,i+ivec2(1,0),0).r,texelFetch(cityDepth,i+ivec2(0,1),0).r,texelFetch(cityDepth,i+1,0).r));
 return mix(mix(lit.x,lit.y,f.x),mix(lit.z,lit.w,f.x),f.y);
}
`
  scene.traverse(o=>{
   for(const m of [o.material].flat()){
    if(!m||done.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial))continue
    const change=m.onBeforeCompile,own=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey:()=>change.toString()
    if(own().startsWith('ground-'))continue
    done.add(m)
    m.onBeforeCompile=(s,r)=>{
     change.call(m,s,r)
     Object.assign(s.uniforms,{cityDepth:this.depth,cityMatrix:this.matrix,cityOn:this.on})
     s.fragmentShader=s.fragmentShader.replace('#include <lights_pars_begin>',()=>'#include <lights_pars_begin>\n'+read).replace('#include <lights_fragment_begin>',()=>lights)
    }
    // Materials with different changes of their own must not share a program.
    m.customProgramCacheKey=()=>'shade-'+own()
    m.needsUpdate=true
   }
  })
  return done.size
 }
}
