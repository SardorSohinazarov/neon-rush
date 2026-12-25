// Light copies of the player's cars for the traffic of the Toshkent City map.
// After adding a car to profiles.js and road-car.js run:  node pack-traffic.cjs
// It takes every profile, so the new car then drives in the traffic by itself.
// Needs Python with Pillow to read the textures. One car only: node pack-traffic.cjs malibu
const fs=require('fs'),vm=require('vm'),path=require('path'),{spawnSync,spawn}=require('child_process'),T=require('./three.min.js')
const file=name=>path.join(__dirname,name),read=name=>fs.readFileSync(file(name),'utf8')
const ids=Object.keys(vm.runInNewContext(read('profiles.js')+';profiles',{URL}))
const OUT='traffic-cars.data.js',LEVELS=[[7000,480],[1800,170],[1000,44]]

// Build the car exactly as the game does, without a browser.
function load(id){
 const data=fs.existsSync(file(id+'.data.js'))?id:'chimera'
 const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,set:()=>true})
 T.TextureLoader.prototype.load=url=>{const t=new T.Texture();t.userData={url};return t}
 const raw=read(data+'.data.js')
 const made=vm.runInNewContext(read('profiles.js')+raw+read('road-car.js')+`;(()=>{const car=new T.Group(),wheels=[],panels=[],profile=profiles[${JSON.stringify(id)}]
  const model=buildRoadCar(T,car,wheels,panels,profile);car.updateMatrixWorld(true);return {car,wheels,profile,cabin:model.interior.cabin}})()`,
  {T,THREE:T,URL,atob,console,document:{createElement:()=>({getContext:()=>any})}})
 return {...made,credit:raw.split('\n')[0].replace(/^\/\/ /,'')}
}
const images=new Map()
function image(url){
 if(!images.has(url)){
  const run=spawnSync('python',['-c','import sys,io,struct\nfrom PIL import Image\ni=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA")\ni.thumbnail((512,512))\nsys.stdout.buffer.write(struct.pack("<II",*i.size)+i.tobytes())'],{input:Buffer.from(url.split(',')[1],'base64'),maxBuffer:1e8})
  if(run.status)throw Error('Pillow: '+run.stderr)
  images.set(url,{w:run.stdout.readUInt32LE(0),h:run.stdout.readUInt32LE(4),p:run.stdout.subarray(8)})
 }
 return images.get(url)
}
const linear=c=>c<.04045?c/12.92:((c+.055)/1.055)**2.4
function texel(map,u,v){
 const {w,h,p}=image(map.userData.url),wrap=(t,n)=>Math.min(n-1,Math.floor((t-Math.floor(t))*n))
 const i=4*(wrap(v*map.repeat.y+map.offset.y,h)*w+wrap(u*map.repeat.x+map.offset.x,w))
 return [linear(p[i]/255),linear(p[i+1]/255),linear(p[i+2]/255),p[i+3]/255]
}

// kind: 0 paint, 1 glass, 2 matt, 3 metal, 4 tail lamp, 7 headlamp. part: 0 body, 1-4 wheels.
function triangles({car,wheels,cabin,profile}){
 const list=[],P=new T.Vector3(),N=new T.Vector3(),turn=new T.Matrix3()
 car.traverse(o=>{
  const m=o.material
  if(!o.isMesh||!m.isMeshStandardMaterial||o.parent===cabin)return
  const wheel=wheels.findIndex(w=>w.wheel===o.parent||w.pivot===o.parent)
  const g=o.geometry,{position:p,normal:n,uv}=g.attributes,index=g.index.array
  const glass=m.opacity>.25&&m.opacity<.3
  // Clear covers over the lamps would only hide them.
  if(m.opacity<.25)return
  turn.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<index.length;i+=3){
   const t={p:[],n:[],c:[0,0,0],part:wheel+1,kind:2,seen:0}
   let alpha=0
   for(let k=0;k<3;k++){
    const v=index[i+k]
    t.p.push(P.fromBufferAttribute(p,v).applyMatrix4(o.matrixWorld).toArray())
    t.n.push(N.fromBufferAttribute(n,v).applyMatrix3(turn).normalize().toArray())
   }
   if(m.map){
    const [a,b,c]=[0,1,2].map(k=>[uv.getX(index[i+k]),uv.getY(index[i+k])])
    for(const [x,y,z] of [[1/3,1/3,1/3],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7]]){
     const q=texel(m.map,a[0]*x+b[0]*y+c[0]*z,a[1]*x+b[1]*y+c[1]*z)
     for(let k=0;k<3;k++)t.c[k]+=q[k]*[m.color.r,m.color.g,m.color.b][k]/4
     alpha+=q[3]/4
    }
   }else{t.c=[m.color.r,m.color.g,m.color.b];alpha=1}
   if((m.alphaTest||m.opacity<1&&!glass)&&alpha<.4)continue
   const z=(t.p[0][2]+t.p[1][2]+t.p[2][2])/3,y=(t.p[0][1]+t.p[1][1]+t.p[2][1])/3,[r,h,b]=t.c,light=(r+h+b)/3
   // Tinted glass low at either end lies over a lamp.
   if(glass&&y<profile.dimensions[1]*.68&&abs(z)>profile.dimensions[2]*.33)continue
   if(m.userData.bodyPaint&&wheel<0)t.kind=0
   else if(glass)t.kind=1
   else if(wheel<0&&z>1.3&&r>.12&&h<r*.3&&b<r*.4)t.kind=4
   else if(wheel<0&&z<-1.3&&m.opacity<1&&light>.2&&abs(r-b)<.2)t.kind=7
   else if(m.metalness>.35&&light>.18)t.kind=3
   list.push(t)
  }
 })
 return list
}
const {abs,min,max,hypot,round,floor,PI,sin,cos}=Math

const across=({p:[a,b,c]})=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);return [u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]}
// Some models have panels that face inwards. The side of a panel that is seen most is its outer one;
// its triangles are first turned alike, because a single one may hardly be seen.
function outwards(list){
 const edges=new Map(),name=q=>q.map(v=>round(v*2000)).join()
 list.forEach((t,i)=>{
  t.k=t.p.map(name)
  for(let e=0;e<3;e++){const a=t.k[e],b=t.k[(e+1)%3],k=t.kind+'/'+t.part+'/'+(a<b?a+'/'+b:b+'/'+a);if(!edges.has(k))edges.set(k,[]);edges.get(k).push([i,a<b])}
 })
 const next=list.map(()=>[]),turned=new Int8Array(list.length)
 for(const on of edges.values())if(on.length===2){
  const [[i,a],[j,b]]=on
  if(i!==j){next[i].push([j,a===b?-1:1]);next[j].push([i,a===b?-1:1])}
 }
 for(let i=0;i<list.length;i++){
  if(turned[i])continue
  const panel=[i];turned[i]=1
  let sum=0
  for(let q=0;q<panel.length;q++){
   const at=panel[q]
   sum+=turned[at]*list[at].outer
   for(const [j,way] of next[at])if(!turned[j]){turned[j]=turned[at]*way;panel.push(j)}
  }
  if(sum<0)for(const at of panel)turned[at]*=-1
 }
 list.forEach((t,i)=>{
  if(turned[i]<0){t.p.reverse();t.n.reverse()}
  const g=across(t)
  t.n=t.n.map(n=>n[0]*g[0]+n[1]*g[1]+n[2]*g[2]<0?n.map(v=>-v):n)
 })
}
// What cannot be seen from outside is left out: every triangle is drawn from all around.
function look(list){
 const S=1300,depth=new Float32Array(S*S),id=new Int32Array(S*S),views=[[0,PI/2]]
 for(const [n,e] of [[16,.02],[16,.35],[10,.8]])for(let i=0;i<n;i++)views.push([(i+.37)*2*PI/n,e])
 const k=S/5.6
 for(const [a,e] of views){
  depth.fill(-1e9);id.fill(-1)
  const f=[sin(a)*cos(e),sin(e),cos(a)*cos(e)],r=[cos(a),0,-sin(a)],u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]]
  const X=q=>S/2+k*(q[0]*r[0]+q[2]*r[2]),Y=q=>S/2+k*(q[0]*u[0]+(q[1]-.7)*u[1]+q[2]*u[2]),D=q=>q[0]*f[0]+q[1]*f[1]+q[2]*f[2]
  list.forEach((t,n)=>{
   const [p,q,s]=t.p,x0=X(p),y0=Y(p),x1=X(q),y1=Y(q),x2=X(s),y2=Y(s),area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
   if(abs(area)<1e-6)return
   const d0=D(p),d1=D(q),d2=D(s)
   for(let y=max(0,Math.ceil(min(y0,y1,y2)));y<=min(S-1,max(y0,y1,y2));y++)for(let x=max(0,Math.ceil(min(x0,x1,x2)));x<=min(S-1,max(x0,x1,x2));x++){
    const b=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/area,c=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/area
    if(b<0||c<0||b+c>1)continue
    const d=d0+(d1-d0)*b+(d2-d0)*c,i=y*S+x
    if(d>depth[i]){depth[i]=d;id[i]=n}
   }
  })
  for(const n of id)if(n>=0){
   const t=list[n]
   t.across??=across(t)
   t.seen++
   t.outer=(t.outer||0)+Math.sign(t.across[0]*f[0]+t.across[1]*f[1]+t.across[2]*f[2])
  }
 }
 // Dark parts that only show through a gap would come out of the paint once both are simplified.
 const seen=list.filter(t=>t.seen>2&&(t.part||t.kind!==2||t.seen>hypot(...t.across)/2*k*k*.25))
 outwards(seen)
 return seen
}

// A tail lamp drawn with thousands of tiny ribs would be lost: one smooth sheet takes its place.
function lamps(list){
 const red=list.filter(t=>t.kind===4&&!t.part)
 if(red.length<500||red.reduce((s,t)=>s+hypot(...across(t))/2,0)/red.length>1e-5)return list
 const cell=.008,cells=new Map(),key=(i,j)=>(i+500)*1000+j
 for(const t of red){
  const [a,b,c]=t.p,n=Math.ceil(max(...[[a,b],[b,c],[c,a]].map(([p,q])=>hypot(p[0]-q[0],p[1]-q[1])))/cell*2)+1
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
   const [x,y,z]=[0,1,2].map(k=>(a[k]*i+b[k]*j+c[k]*(n-i-j))/n),at=[floor(x/cell),floor(y/cell)],k=key(...at),q=cells.get(k)
   if(!q)cells.set(k,{at,z})
   else q.z=max(q.z,z)
  }
 }
 // Corners take the height of the cells around them, a little in front of what lies behind.
 const height=(i,j)=>{const near=[[-1,-1],[-1,0],[0,-1],[0,0]].map(([x,y])=>cells.get(key(i+x,j+y))?.z).filter(z=>z!==undefined);return near.reduce((s,z)=>s+z,0)/near.length+.004}
 const sheet=[],look=red[0]
 for(const {at:[i,j]} of cells.values()){
  const [a,b,c,d]=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,y])=>[x*cell,y*cell,height(x,y)])
  for(const p of [[a,b,c],[a,c,d]]){
   const u=p[1].map((v,k)=>v-p[0][k]),w=p[2].map((v,k)=>v-p[0][k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n)
   sheet.push({...look,sheet:true,p,n:[0,1,2].map(()=>n.map(v=>v/l))})
  }
 }
 return [...list.filter(t=>t.kind!==4||t.part),...sheet]
}

// Quadric edge collapse. Edges between two kinds of surface or two colours are held in place.
function simplify(list,targets){
 const verts=[],ids=new Map(),faces=[]
 for(const t of list){
  const f=t.p.map(q=>{const k=q.map(v=>round(v*2000)).join();if(!ids.has(k)){ids.set(k,verts.length);verts.push({p:[...q],q:new Float64Array(10),f:new Set(),v:0})}return ids.get(k)})
  if(f[0]===f[1]||f[1]===f[2]||f[2]===f[0])continue
  faces.push({v:f,t,live:true})
 }
 const cross=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]}
 const plane=(v,n,d,w)=>{const [a,b,c]=n,q=[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d];for(let i=0;i<10;i++)verts[v].q[i]+=q[i]*w}
 const edges=new Map(),key=(a,b)=>a<b?a*4194304+b:b*4194304+a
 faces.forEach((f,i)=>{
  const [a,b,c]=f.v.map(k=>verts[k].p),n=cross(a,b,c),l=hypot(...n)||1e-12
  f.n=n.map(x=>x/l);f.size=l/2
  const d=-(f.n[0]*a[0]+f.n[1]*a[1]+f.n[2]*a[2])
  for(const k of f.v){plane(k,f.n,d,f.size+1e-7);verts[k].f.add(i)}
  for(let e=0;e<3;e++){const k=key(f.v[e],f.v[(e+1)%3]);if(!edges.has(k))edges.set(k,[]);edges.get(k).push(i)}
 })
 for(const [k,on] of edges){
  const a=floor(k/4194304),b=k%4194304,f=faces[on[0]],g=faces[on[1]]
  const hard=!g?.3:g.t.kind!==f.t.kind?1.2:hypot(...g.t.c.map((x,i)=>x-f.t.c[i]))>.12?.5:0
  if(!hard)continue
  for(const i of on.slice(0,2)){
   const n=faces[i].n,p=verts[a].p,q=verts[b].p,e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hypot(...e)||1e-9
   const m=[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]].map(x=>x/l),d=-(m[0]*p[0]+m[1]*p[1]+m[2]*p[2])
   // The outline of a lamp sheet is made of very short edges: they count for more, or it would vanish.
   for(const v of [a,b])plane(v,m,d,l*l*hard*(faces[i].t.sheet?20:1))
  }
 }
 const cost=(q,[x,y,z])=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]
 const heap=[]
 const push=e=>{let i=heap.push(e)-1;while(i){const p=(i-1)>>1;if(heap[p].c<=e.c)break;heap[i]=heap[p];i=p}heap[i]=e}
 const pop=()=>{const top=heap[0],e=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].c<heap[c].c)c++;if(heap[c].c>=e.c)break;heap[i]=heap[c];i=c}heap[i]=e}return top}
 const consider=(a,b)=>{
  const A=verts[a],B=verts[b],q=new Float64Array(10)
  for(let i=0;i<10;i++)q[i]=A.q[i]+B.q[i]
  let best=null
  for(const p of [A.p,B.p,A.p.map((x,i)=>(x+B.p[i])/2)]){const c=max(0,cost(q,p));if(!best||c<best.c)best={c,p}}
  push({c:best.c+1e-9*hypot(...A.p.map((x,i)=>x-B.p[i])),p:best.p,a,b,va:A.v,vb:B.v})
 }
 for(const k of edges.keys())consider(floor(k/4194304),k%4194304)
 let live=faces.length
 const out=[]
 for(const target of targets){
  while(live>target&&heap.length){
   const e=pop(),A=verts[e.a],B=verts[e.b]
   if(!A.f||!B.f||A.v!==e.va||B.v!==e.vb)continue
   // A face must not turn over.
   let bad=false
   for(const [v,other] of [[e.a,e.b],[e.b,e.a]])for(const i of verts[v].f){
    const f=faces[i]
    if(f.v.includes(other))continue
    const n=cross(...f.v.map(k=>k===v?e.p:verts[k].p)),l=hypot(...n)
    if(l<1e-10||(n[0]*f.n[0]+n[1]*f.n[1]+n[2]*f.n[2])/l<.25){bad=true;break}
   }
   if(bad)continue
   A.p=e.p;A.v++
   for(let i=0;i<10;i++)A.q[i]+=B.q[i]
   for(const i of B.f){
    const f=faces[i]
    if(f.v.includes(e.a)){f.live=false;live--;for(const k of f.v)if(k!==e.b)verts[k].f.delete(i)}
    else{f.v=f.v.map(k=>k===e.b?e.a:k);A.f.add(i)}
   }
   B.f=null
   const around=new Set()
   for(const i of A.f){const f=faces[i],n=cross(...f.v.map(k=>verts[k].p)),l=hypot(...n)||1;f.n=n.map(x=>x/l);for(const k of f.v)if(k!==e.a)around.add(k)}
   for(const k of around)consider(e.a,k)
  }
  out.push(faces.filter(f=>f.live).map(f=>({p:f.v.map(k=>verts[k].p),n:f.n,t:f.t})))
 }
 return out
}

// The shading of the full model on the simplified one: the closest original normal that fits.
function shading(list){
 const size=.05,grid=new Map(),key=(x,y,z)=>x*1e6+y*1e3+z
 for(const t of list)t.p.forEach((p,i)=>{const k=key(...p.map(v=>floor(v/size)+400));if(!grid.has(k))grid.set(k,[]);grid.get(k).push([p,t.n[i],t.kind])})
 return (p,n,kind,level)=>{
  const c=p.map(v=>floor(v/size)+400),sum=[0,0,0],reach=[.018,.045,.05][level]
  let best=1e9,near=null
  for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const [q,m,k] of grid.get(key(c[0]+x,c[1]+y,c[2]+z))||[]){
   if(k!==kind)continue
   const dot=m[0]*n[0]+m[1]*n[1]+m[2]*n[2],s=dot<0?-1:1
   if(abs(dot)<.72)continue
   const d=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
   if(d<best){best=d;near=m.map(v=>v*s)}
   if(d<reach){const w=1-d/reach;for(let i=0;i<3;i++)sum[i]+=m[i]*s*w}
  }
  const l=hypot(...sum)
  return level&&l>.1?sum.map(v=>v/l):near||n
 }
}
function pack(id,target){
 const began=Date.now(),made=load(id),all=triangles(made),seen=lamps(look(all)),normal=shading(seen)
 const {profile,wheels}=made
 // Some triangles are wound inwards; the traffic draws front faces only.
 for(const t of seen){
  const [a,b,c]=t.p,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],m=t.n[0]
  if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0){t.p.reverse();t.n.reverse()}
 }
 const body=simplify(seen.filter(t=>!t.part),LEVELS.map(l=>l[0]))
 const rims=wheels.map((w,i)=>simplify(seen.filter(t=>t.part===i+1),LEVELS.map(l=>l[1])))
 const levels=LEVELS.map((_,level)=>{
  const v=[],known=new Map(),index=[]
  for(const f of [...body[level],...rims.flatMap(r=>r[level])])for(const p of f.p){
   const n=normal(p,f.n,f.t.kind,level)
   const row=[...p.map(x=>round(x*10000)),...n.map(x=>round(x*127)),...f.t.c.map(x=>round(min(1,x)*255)),f.t.kind+8*f.t.part],k=row.join()
   if(!known.has(k)){known.set(k,v.length/10);v.push(...row)}
   index.push(known.get(k))
  }
  const count=v.length/10,bytes=Buffer.alloc(count*13)
  for(let i=0;i<count;i++){
   for(let k=0;k<3;k++){bytes.writeInt16LE(v[i*10+k],i*6+k*2);bytes.writeInt8(v[i*10+3+k],count*6+i*3+k);bytes[count*9+i*3+k]=v[i*10+6+k]}
   bytes[count*12+i]=v[i*10+9]
  }
  return {count,v:bytes.toString('base64'),ix:Buffer.from(new Uint16Array(index).buffer).toString('base64'),tris:index.length/3}
 })
 console.log(id,'triangles',all.length,'visible',seen.length,'levels',levels.map(l=>l.tris+'/'+l.count).join(' '),((Date.now()-began)/1000).toFixed(0)+' s')
 fs.writeFileSync(target,JSON.stringify({credit:made.credit,size:profile.dimensions,mass:profile.mass,
  axles:wheels.map(w=>[+w.pivot.position.x.toFixed(4),+w.pivot.position.y.toFixed(4),+w.pivot.position.z.toFixed(4)]),levels}))
}

if(process.argv[2]==='--part')pack(process.argv[3],process.argv[4])
else{
 const list=process.argv[2]?[process.argv[2]]:ids,old={}
 if(process.argv[2]&&fs.existsSync(file(OUT)))Object.assign(old,vm.runInNewContext(read(OUT)+';trafficCars'))
 Promise.all(list.map(id=>new Promise((ok,no)=>{
  const part=path.join(require('os').tmpdir(),'traffic-'+id+'-'+process.pid+'.json')
  spawn(process.execPath,[__filename,'--part',id,part],{stdio:'inherit'}).on('exit',code=>{
   if(code)return no(Error(id+' failed'))
   old[id]=JSON.parse(fs.readFileSync(part,'utf8'));fs.unlinkSync(part);ok()
  })
 }))).then(()=>{
  const out=Object.fromEntries(ids.filter(id=>old[id]).map(id=>[id,old[id]]))
  fs.writeFileSync(file(OUT),'// Made by pack-traffic.cjs from the car models listed in README.md: simplified geometry, baked colours.\n'
   +Object.entries(out).map(([id,c])=>'// '+id+': '+c.credit+'\n').join('')+'const trafficCars='+JSON.stringify(out)+';\n')
  console.log(OUT,(fs.statSync(file(OUT)).size/1e6).toFixed(2)+' MB',Object.keys(out).join())
 }).catch(e=>{console.error(e.message);process.exitCode=1})
}
