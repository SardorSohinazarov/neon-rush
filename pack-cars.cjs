const T=require('./three.min.js'),fs=require('fs'),sharp=require('sharp')
const id=process.argv[2],benz=id==='g63',b=fs.readFileSync(process.argv[3]),len=b.readUInt32LE(12)
const g=JSON.parse(b.subarray(20,20+len)),parts=[]
function view(i){const v=g.bufferViews[i],s=28+len+(v.byteOffset||0);return b.subarray(s,s+v.byteLength)}
function arr(i,n){
 const a=g.accessors[i],v=view(a.bufferView),Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType]
 return new Type(v.buffer,v.byteOffset+(a.byteOffset||0),a.count*n)
}
function visit(i,parent){
 const node=g.nodes[i],mat=new T.Matrix4()
 if(node.matrix)mat.fromArray(node.matrix)
 else mat.compose(new T.Vector3(...(node.translation||[])),new T.Quaternion(...(node.rotation||[])),new T.Vector3(...(node.scale||[1,1,1])))
 mat.premultiply(parent)
 if(node.mesh!=null){
  const p=g.meshes[node.mesh].primitives[0],a=p.attributes
  const geo=new T.BufferGeometry()
  for(const [key,k,n] of [['position','POSITION',3],['normal','NORMAL',3],['uv','TEXCOORD_0',2]])if(a[k]!=null)geo.setAttribute(key,new T.BufferAttribute(arr(a[k],n).slice(),n))
  geo.setIndex(new T.BufferAttribute(arr(p.indices,1),1))
  geo.applyMatrix4(mat);geo.computeBoundingBox()
  const box=geo.boundingBox,center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
  parts.push({geo,center,size,m:p.material,i,name:node.name})
 }
 for(const j of node.children||[])visit(j,mat)
}
visit(g.scenes[0].nodes[0],new T.Matrix4())
if(process.argv[4])for(const {i,m,center,size,name} of parts)console.log(i,m,...[...center,...size].map(n=>+n.toFixed(3)),name.slice(0,25))
const scale=benz?100:2.83/3.964
for(const p of parts){
 const geo=p.geo
 if(benz)geo.rotateY(Math.PI)
 geo.scale(scale,scale,scale).translate(0,benz?0:.017,benz?0:.022)
 geo.computeBoundingBox()
 geo.boundingBox.getCenter(p.center)
 const pos=geo.attributes.position,ix=geo.index.array
 const parent=Array.from({length:pos.count},(_,k)=>k)
 function root(k){while(k!==parent[k])k=parent[k]=parent[parent[k]];return k}
 const weld=new Map()
 for(let i=0;i<pos.count;i++){
  const key=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(x=>x.toFixed(4)).join(',')
  if(!benz&&weld.has(key))parent[i]=weld.get(key)
  else weld.set(key,i)
 }
 for(let i=0;i<ix.length;i+=3){
  const a=root(ix[i]);parent[root(ix[i+1])]=a;parent[root(ix[i+2])]=a
 }
 const boxes=new Map()
 for(let i=0;i<pos.count;i++){
  const a=root(i)
  if(!boxes.has(a))boxes.set(a,new T.Box3())
  boxes.get(a).expandByPoint(new T.Vector3().fromBufferAttribute(pos,i))
 }
 p.groups=boxes;p.root=root
}
const packed=new Map()
for(const {i,m,geo,center,groups,root} of parts){
 const {position:p,normal:n,uv:u}=geo.attributes
 const rolling=benz?m<=3:i>=257
 const w=(center.x>0?2:0)+(center.z>0?1:0)
 const steer=new Set(),mirror=new Map()
 for(const [key,box] of groups){
  const c=box.getCenter(new T.Vector3())
  const width=box.max.x-box.min.x
  if((benz?i===1386&&width>.21&&width<.22:i===28)&&Math.abs(c.x)<.03&&Math.abs(c.y-(benz?1.68:1.227))<.01)mirror.set(key,"rear")
  if(Math.abs(c.x)>.93&&Math.abs(c.y-(benz?1.324:1.057))<.01&&(benz?i===1386&&width>.16&&width<.18:m===17&&width>.17))mirror.set(key,c.x<0?"left":"right")
  if(benz){
   const dy=c.y-1.296
   if(Math.hypot(c.x+.395,dy)<.21 && Math.abs(c.z+.405+.43*dy)<.076 && box.max.x-box.min.x<.41)steer.add(key)
  }else if(Math.hypot(c.x+.38,c.y-.894)<.202&&Math.abs(c.z+.60)<.075&&box.max.x-box.min.x<.41)steer.add(key)
 }
 const seen=new Map()
 for(const k of geo.index.array){
  const parent=mirror.get(root(k))||(rolling?(benz&&m<3?'caliper':'wheel')+w:steer.has(root(k))?'steering':'body')
  const key=parent+':'+m
  if(!packed.has(key))packed.set(key,{m,parent,v:[],ix:[]})
  const part=packed.get(key)
  if(!seen.has(k)){
   seen.set(k,part.v.length/8)
   const values=[p.getX(k)*10000,p.getY(k)*10000,(p.getZ(k)+(benz?.083:0))*10000,n.getX(k)*32767,n.getY(k)*32767,n.getZ(k)*32767,(u?.getX(k)||0)*4096,(u?.getY(k)||0)*4096]
   for(const x of values)part.v.push(Math.round(x))
  }
  part.ix.push(seen.get(k))
 }
}
const enc=a=>Buffer.from(a.buffer).toString('base64')
async function save(){
 const meshes=[],materials=[],textures={}
 console.log([...packed.keys()].filter(k=>/rear|left|right/.test(k)))
 for(const {m,parent,v,ix} of packed.values()){
  const wide=v.length/8>65535
  meshes.push({m,parent,wide,v:enc(new Int16Array(v)),ix:enc(wide?new Uint32Array(ix):new Uint16Array(ix))})
 }
 for(const mat of g.materials){
  const p=mat.pbrMetallicRoughness||{},t=p.baseColorTexture?.index
  if(t!=null&&!textures[t]){
   const img=g.images[g.textures[t].source]
   textures[t]=await sharp(view(img.bufferView)).resize(1024,1024,{fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer().then(x=>x.toString('base64'))
  }
  materials.push({t,color:p.baseColorFactor||[1,1,1,1],metal:p.metallicFactor??1,rough:p.roughnessFactor??1,blend:mat.alphaMode==='BLEND'})
 }
 fs.writeFileSync(id+'.data.js','// '+JSON.stringify(g.asset.extras)+'\n// Adapted geometry and textures under the source license.\nconst vehicleAsset='+JSON.stringify({meshes,materials,textures})+';\n')
}
save()


