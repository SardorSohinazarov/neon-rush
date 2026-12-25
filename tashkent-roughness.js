// What the wheels feel on the road, in metres above or below an even surface. Everything that can be
// told apart by eye lies exactly where it is felt: the repairs painted by tashkent-asphalt.js, and the
// manholes and the filled trenches across the street, which are placed and drawn here.
// Where they lie and how high they are is invented; the figures are those of an ordinary city street.
const tashkentRoughness={
 // How uneven a kind of road is.
 grade:{main:.75,street:1,service:1.7,ground:1.5},
 cover:.34,   // radius of a manhole with its frame
 works:[],cells:new Map(),
 // Smooth random waves; [length, height] in metres.
 waves:[[8.3,.0075],[2.6,.0036],[.8,.0013]],
 noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),smooth=t=>t*t*(3-2*t),a=smooth(x-i),b=smooth(z-j)
  const at=(p,q)=>{let h=Math.imul(p,374761393)+Math.imul(q,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/2147483648-1}
  return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b
 },
 // 1 inside, 0 outside, with an edge as wide as the tread of a tyre evens out.
 inside(d,edge){const t=Math.max(0,Math.min(1,.5-d/edge));return t*t*(3-2*t)},
 // road: {kind, across, along} as in the picture of the asphalt, or null beside the roads.
 height(x,z,road){
  const grade=this.grade[road?.kind??'ground']
  let y=0
  for(const [length,high] of this.waves)y+=high*grade*this.noise(x/length+length*7,z/length)
  if(!road)return y
  const wrap=(v,n)=>((v%n)+n)%n,u=wrap(road.across,24),v=wrap(-road.along,48)
  for(const [px,py,w,h,,lift] of tashkentAsphalt.repairs){
   const d=Math.max(Math.abs(u-px-w/2)-w/2,Math.abs(v-py-h/2)-h/2)
   if(d<.1)y+=lift*this.inside(d,.2)
  }
  if(road.kind!=='service')for(const o of this.cells.get(Math.floor(x/8)*4096+Math.floor(z/8))||[]){
   const X=x-o.x,Z=z-o.z,along=X*o.dx+Z*o.dz,across=Z*o.dx-X*o.dz
   const d=o.cover?Math.hypot(X,Z)-this.cover:Math.max(Math.abs(along)-o.wide/2,Math.abs(across)-o.long/2)
   if(d<.1)y+=o.lift*this.inside(d,.18)
  }
  return y
 },
 // free(x,z,road,id,pad): nothing but this road here. level(road): height of the road.
 build({T,scene,roads,free,level,small}){
  let seed=2909
  const random=()=>(seed=seed*16807%2147483647)/2147483647,{works,cells}=this
  works.length=0;cells.clear()
  const position=[],normal=[],uv=[]
  roads.forEach((road,id)=>{
   if(road.kind==='service')return
   let travelled=0,trench=25+random()*90,cover=10+random()*30
   for(let i=1;i<road.p.length;i++){
    const a=road.p[i-1],b=road.p[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length
    const at=(s,side)=>[a[0]+dx*s-dz*side,a[1]+dz*s+dx*side]
    const add=o=>{
     o.road=road;works.push(o)
     const reach=(o.long??1)/2+1
     for(let p=Math.floor((o.x-reach)/8);p<=Math.floor((o.x+reach)/8);p++)for(let q=Math.floor((o.z-reach)/8);q<=Math.floor((o.z+reach)/8);q++){
      const k=p*4096+q
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(o)
     }
    }
    for(;trench<travelled+length;trench+=70+random()*130){
     const s=trench-travelled,w=a[2]+(b[2]-a[2])*s/length,wide=.5+random()*.5
     // From kerb to kerb, or over one half of the street.
     const half=random()<.4?(random()<.5?-1:1):0,long=half?w/2-.5:w-.9,side=half*(w/4-.1),clear=[-1,-.5,0,.5,1].every(k=>free(...at(s,side+k*long/2),road,id,1.5))
     if(s<2||s>length-2||w<6||!clear)continue
     const [x,z]=at(s,side)
     // Most have sunk; some were filled too high.
     add({x,z,dx,dz,wide,long,lift:random()<.68?-.007-random()*.008:.005+random()*.006})
     cover=Math.max(cover,trench+4)
    }
    for(;cover<travelled+length;cover+=32+random()*38){
     const s=cover-travelled,w=a[2]+(b[2]-a[2])*s/length,lanes=Math.max(1,Math.floor((w-.6)/3.4+.5))
     const lane=Math.floor(random()*lanes),side=(lane+.5-lanes/2)*3.4+(random()-.5)*1.9,[x,z]=at(s,side)
     if(!free(x,z,road,id,1.2)||works.some(o=>!o.cover&&Math.hypot(o.x-x,o.z-z)<12&&Math.abs((x-o.x)*o.dx+(z-o.z)*o.dz)<1.6))continue
     add({x,z,dx,dz,cover:1+(random()*2|0),lift:random()<.75?-.010-random()*.012:.004+random()*.006})
    }
    travelled+=length
   }
  })
  // --- Drawn as patches that let the asphalt show through.
  for(const o of works){
   const ground=level(o.road),half=o.cover?.6:o.wide/2/.8,reach=o.cover?.6:o.long/2,n=o.cover?1:Math.max(1,Math.ceil(o.long/3)),shift=Math.floor(o.x*7)*.13
   const put=(along,across,u,v)=>{
    const x=o.x+o.dx*along-o.dz*across,z=o.z+o.dz*along+o.dx*across
    position.push(x,ground(x,z)+.002,z);normal.push(0,1,0);uv.push(u,v)
   }
   for(let i=0;i<n;i++){
    const p=-reach+2*reach*i/n,q=-reach+2*reach*(i+1)/n
    const [u0,u1,v0,v1]=o.cover?[(o.cover-1)*.5+.01,o.cover*.5-.01,.01,.49]:[(p+reach)/4+shift,(q+reach)/4+shift,.51,.99]
    for(const [e,f,u,v] of [[-half,p,u0,v0],[half,q,u1,v1],[half,p,u0,v1],[-half,p,u0,v0],[-half,q,u1,v0],[half,q,u1,v1]])put(e,f,u,v)
   }
  }
  const map=this.paint(T,small)
  const material=tashkentGround.look(new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),'hard','road')
  tashkentCells(T,scene,{position:[position,3],normal:[normal,3],uv:[uv,2]},material,{cell:330,far:180,order:-1,receiveShadow:true})
  return works.length
 },
 // Upper half: four metres of a filled trench. Lower half: two kinds of manhole, 1.2 m square.
 paint(T,small){
  let seed=61
  const random=()=>(seed=seed*16807%2147483647)/2147483647,S=small?512:1024,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=c.height=S
  g.scale(S/1024,S/1024)
  const grain=(x,y,w,h,n)=>{for(let i=0;i<n;i++){const v=40+random()*95|0;g.fillStyle='rgba('+v+','+v+','+(v-2)+','+(.12+random()*.2)+')';g.fillRect(x+random()*w,y+random()*h,2.5,2.5)}}
  // The filling lies in the middle eight tenths of the band.
  g.fillStyle='rgba(62,61,60,.42)';g.fillRect(0,51,1024,410);grain(0,55,1024,402,5200)
  for(const y of [51,461]){
   g.strokeStyle='rgba(22,22,23,.6)';g.lineWidth=13;g.beginPath()
   for(let x=0;x<=1024;x+=16)g.lineTo(x,y+9*Math.sin(x*Math.PI/128)*Math.sin(x*Math.PI/512+y))
   g.stroke()
  }
  for(const kind of [0,1]){
   const ring=(r,style,width)=>{g.strokeStyle=style;g.lineWidth=width;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
   g.save();g.translate(256+512*kind,768)
   // Newer asphalt around the frame.
   const soft=g.createRadialGradient(0,0,130,0,0,232)
   soft.addColorStop(0,'rgba(48,47,46,.6)');soft.addColorStop(.75,'rgba(52,51,50,.42)');soft.addColorStop(1,'rgba(52,51,50,0)')
   g.fillStyle=soft;g.beginPath();g.arc(0,0,232,0,7);g.fill()
   g.fillStyle='rgb(74,69,63)';g.beginPath();g.arc(0,0,145,0,7);g.fill()
   ring(145,'rgba(20,19,18,.8)',5);ring(134,'rgba(128,121,110,.55)',7);ring(122,'rgb(20,19,18)',6)
   g.save();g.beginPath();g.arc(0,0,117,0,7);g.clip()
   if(kind)for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    const x=i*20,y=j*20
    g.fillStyle='rgba(20,18,17,.5)';g.fillRect(x-6,y-4,14,14);g.fillStyle='rgba(134,126,114,.75)';g.fillRect(x-7,y-7,12,12)
   }else{
    for(const r of [100,78,56,34]){ring(r+3,'rgba(20,18,17,.5)',5);ring(r,'rgba(134,126,114,.7)',6)}
    for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillStyle='rgba(134,126,114,.6)';g.fillRect(34,-3,68,6)}
   }
   g.restore()
   g.fillStyle='rgb(14,13,13)';for(const x of [-86,86]){g.beginPath();g.ellipse(x,0,9,5,0,0,7);g.fill()}
   g.restore()
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=small?4:8
  return map
 }
}
