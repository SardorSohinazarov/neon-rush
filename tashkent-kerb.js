// Kerbs. The streets lie .11 m (terrain.kerb) lower than everything around them, so whoever climbs a
// kerb stays up. Crossings, driveways and road ends have a slope inside the edge of the street instead.
const tashkentKerb={
 slope:.55,   // metres the slope reaches into the street
 cut:.09,     // the ground around begins this far behind the edge, hidden under the stones
 // Distance to the edge of the streets for every place of the map, -2..2 m, so that the shader of the
 // ground around can leave the streets out. Red: street level. Green: down in the underpasses.
 mask(T,{roads,zone,reach,small}){
  // Below the map, in the same picture, lies the avenue behind the south underpass.
  const N=small?1536:3072,texel=2*reach/N,[west,,top,bottom]=tashkentTunnel.box
  const parts=[{x:-reach,z:-reach,rows:N+2,from:0},{x:west,z:top-2*texel,rows:Math.ceil((bottom-top)/texel)+4,from:N+2}],H=parts[0].rows+parts[1].rows
  const data=new Uint8Array(N*H*2).fill(255)
  // Where a place lies in the picture, for the shaders: the end of the west and the north, share of a metre.
  this.frame=parts.map(q=>[[q.x,q.z-q.from*texel],[1/(N*texel),1/(H*texel)]])
  for(const part of parts)
  for(const road of roads){
   if(road.kind==='service')continue
   for(let i=1;i<road.p.length;i++){
    const a=road.p[i-1],b=road.p[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz
    if(!l)continue
    const far=Math.max(a[2],b[2])/2+2,cells=(k,o,n)=>[Math.max(0,Math.floor((Math.min(a[k],b[k])-far-o)/texel)),Math.min(n-1,Math.ceil((Math.max(a[k],b[k])+far-o)/texel))]
    const [i0,i1]=cells(0,part.x,N),[j0,j1]=cells(1,part.z,part.rows)
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const x=(i+.5)*texel+part.x,z=(j+.5)*texel+part.z,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l))
     const e=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)-(a[2]+(b[2]-a[2])*t)/2
     if(e>=2)continue
     const v=Math.max(0,Math.round((e/4+.5)*255)),k=2*((j+part.from)*N+i),q=road.deep?zone(x,z):null,below=q&&road.deep&q.bit
     if(!below||q.open)data[k]=Math.min(data[k],v)
     if(below||road.deep&&!q)data[k+1]=Math.min(data[k+1],v)
    }
   }
  }
  const map=new T.DataTexture(data,N,H,T.RGFormat)
  map.minFilter=map.magFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true
  map.onUpdate=()=>{map.image.data=null;map.onUpdate=null}
  return map
 },
 // Height of the ground above the street at e metres from its edge. A wheel meets the stone before its
 // middle is there and rolls up over the corner.
 height(e,open,kerb,radius=0){
  if(open)return kerb*Math.max(0,Math.min(1,(e+this.slope)/(this.slope+this.cut)))
  if(e>=0)return kerb
  if(-e>=radius)return 0
  return Math.max(0,kerb-radius+Math.sqrt(Math.max(0,radius*radius-e*e)))
 },
 // Stones along the edges of all streets. border(x,z,road) gives the distance to the nearest street
 // edge and whether it is open there; level(road) the height of the ground around.
 build({T,scene,roads,border,level,kerb,limit}){
  const position=[],normal=[],stone=[],{slope,cut}=this
  const face=(points,n,marks)=>{
   const [a,b,c]=points,u=[0,1,2].map(i=>b[i]-a[i]),w=[0,1,2].map(i=>c[i]-a[i])
   const out=(u[1]*w[2]-u[2]*w[1])*n[0]+(u[2]*w[0]-u[0]*w[2])*n[1]+(u[0]*w[1]-u[1]*w[0])*n[2]>0
   for(let i=2;i<points.length;i++)for(const k of out?[0,i-1,i]:[0,i,i-1]){position.push(...points[k]);normal.push(...n);stone.push(...marks[k])}
  }
  // [metres behind the edge, height, tone from bottom 0 to top 1]
  const PROFILE=[[[0,-kerb-.03,0],[0,-.022,.8],[.024,.012,1],[.2,.012,1]],[[-slope,-kerb,0],[cut,0,1],[.2,.004,1]]]
  function emit(run,ground){
   if(run.points.length<2)return
   const profile=PROFILE[run.open?1:0],kind=run.open?1:0
   const at=(p,[e,y])=>{const x=p.x+p.nx*e,z=p.z+p.nz*e;return [x,ground(x,z)+y,z]}
   for(let i=1;i<run.points.length;i++){
    const p=run.points[i-1],q=run.points[i]
    for(let k=1;k<profile.length;k++){
     const a=profile[k-1],b=profile[k],de=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(de,dy)
     face([at(p,a),at(q,a),at(q,b),at(p,b)],[-p.nx*dy/l,de/l,-p.nz*dy/l],[[p.s,a[2],kind],[q.s,a[2],kind],[q.s,b[2],kind],[p.s,b[2],kind]])
    }
   }
   // Closed at both ends.
   for(const [p,o] of [[run.points[0],run.points[1]],[run.points.at(-1),run.points.at(-2)]]){
    const l=Math.hypot(p.x-o.x,p.z-o.z)||1,corners=[...profile,[.2,-kerb-.03,0]]
    face(corners.map(c=>at(p,c)),[(p.x-o.x)/l,0,(p.z-o.z)/l],corners.map(c=>[p.s+.5,c[2],kind]))
   }
  }
  for(const road of roads){
   if(road.kind==='service')continue
   const ground=level(road),line=road.p
   // One edge as a chain of pieces, each a function from 0..1 to a place and its outward direction.
   const chain=pieces=>{
    let run=null,s=0
    const finish=()=>{if(run)emit(run,ground);run=null}
    const state=p=>{
     const x=p.x+p.nx*.1,z=p.z+p.nz*.1
     if(Math.max(Math.abs(x),Math.abs(z))>limit+1&&!tashkentTunnel.inside(x,z))return null
     const q=border(x,z,road)
     return q.e<.06?null:q.open
    }
    for(const {length,place} of pieces){
     const n=Math.max(1,Math.ceil(length)),get=t=>({...place(t),s:s+t*length})
     let before=get(0),was=state(before)
     const begin=(p,kind)=>{if(run&&run.open!==kind)finish();if(kind===null)return finish();if(run)run.points.push(p);else run={open:kind,points:[p]}}
     begin(before,was)
     for(let i=1;i<=n;i++){
      const p=get(i/n),now=state(p)
      if(now!==was){
       // Find where it changes.
       let a=(i-1)/n,b=i/n
       for(let k=0;k<7;k++){const m=(a+b)/2;if(state(get(m))===was)a=m;else b=m}
       if(run)run.points.push(get(a))
       finish()
       begin(get(b),now)
      }
      if(run&&(i%3===0||i===n))run.points.push(p)
      was=now
     }
     s+=length
    }
    finish()
   }
   const straight=side=>line.slice(1).flatMap((b,i)=>{
    const a=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
    if(length<.01)return []
    const nx=-dz/length*side,nz=dx/length*side
    return [{length,place:t=>{const r=(a[2]+(b[2]-a[2])*t)/2;return {x:a[0]+dx*t+nx*r,z:a[1]+dz*t+nz*r,nx,nz}}}]
   })
   chain(straight(-1));chain(straight(1))
   // Round ends.
   for(const [end,next] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){
    const from=Math.atan2(end[1]-next[1],end[0]-next[0])-Math.PI/2,r=end[2]/2
    chain([{length:Math.PI*r,place:t=>{const a=from+Math.PI*t,nx=Math.cos(a),nz=Math.sin(a);return {x:end[0]+nx*r,z:end[1]+nz*r,nx,nz}}}])
   }
  }
  tashkentCells(T,scene,{position:[position,3],normal:[normal,3],stone:[stone,3]},this.look(T),{cell:165,far:240,receiveShadow:true})
  return position.length/9
 },
 // Concrete stones one metre long with open joints; dirt where they meet the street. Slopes are asphalt.
 look(T){
  const material=tashkentGround.look(new T.MeshLambertMaterial({color:0xb9b5ac}),'hard','road'),ground=material.onBeforeCompile
  material.onBeforeCompile=s=>{
   ground(s)
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 stone;varying vec3 vStone;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvStone=stone;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vStone;\nfloat chance(vec2 p){p=fract(p*vec2(.1031,.1973));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}')
    .replace('#include <normal_fragment_begin>',`
 {float wide=fwidth(vStone.x),near=1.-smoothstep(.15,.5,wide);
 float own=chance(vec2(floor(vStone.x),floor(vGround.x*.05))),d=abs(fract(vStone.x)-.5);
 float joint=smoothstep(.5-.008-wide,.5-.004,d)*min(1.,.012/max(wide,.012)+.25)*near;
 float grit=mix(.5,chance(floor(vGround*70.)+floor(vStone.y*9.)),1.-smoothstep(.004,.02,wide));
 float low=1.-smoothstep(0.,.75,vStone.y);
 vec3 slab=diffuseColor.rgb*(1.+near*.2*(own-.5))*(.93+.14*grit)*(1.-.62*joint);
 slab*=mix(vec3(1.),vec3(.5,.47,.43),low*(.55+.45*city.b));
 vec3 tar=vec3(.125,.124,.122)*(.72+.56*grit)*(.85+.3*city.b);
 diffuseColor.rgb=mix(slab,tar,step(.5,vStone.z));}
#include <normal_fragment_begin>`)
  }
  material.customProgramCacheKey=()=>'ground-kerb'
  return material
 }
}
