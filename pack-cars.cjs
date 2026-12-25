const T=require('./three.min.js'),fs=require('fs')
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
const cobalt=id==='cobalt',gentra=id==='gentra'
if(gentra){
 // Remove the two bare aftermarket spoiler brackets. Use a straight
 // right wheel on all corners to eliminate the baked-in left wheel yaw.
 for(const id of [39,44])parts.splice(parts.findIndex(p=>p.i===id),1)
 const hub=parts.find(p=>p.i===6).center
 const pair=parts.filter(p=>p.i===6||p.i===7).map(p=>p.geo.clone())
 for(const p of parts){
  if(p.i<=22){
   const h=p.center
   p.parent='wheel'+((h.x>0?2:0)+(h.z>0?1:0))
   const side=Math.sign(h.x)
   p.geo=pair[p.m%2].clone().translate(-hub.x,-hub.y,-hub.z)
   const pos=p.geo.attributes.position
   // Remap the rim and sidewall together, preserving bead contact and rolling radius.
   for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),z=pos.getZ(i),r=Math.hypot(y,z)
    const scale=r<=.281?.72:(.281*.72+(r-.281)*(.298-.281*.72)/.035)/r
    pos.setXYZ(i,pos.getX(i),y*scale,z*scale)
   }
   p.geo.scale(side*.795,1,1).translate(side*.74,.298,Math.sign(h.z)*1.3)
   const ix=p.geo.index.array
   if(side<0)for(let j=0;j<ix.length;j+=3)[ix[j],ix[j+1]]=[ix[j+1],ix[j]]
   p.geo.computeVertexNormals()
  }else{
   p.parent=[25,26,37].includes(p.i)?'steering':'body'
   p.geo.scale(.96,.97,.957).translate(0,.664,.241)
  }
 }
 // Assign materials to the untextured mesh by source material slot.
 const colors=[0x202124,0xbfc4cc,0x202124,0xbfc4cc,0x202124,0xbfc4cc,0x202124,0xbfc4cc,
  0xe3ad38,0xcdd2da,0x25272a,0x35373b,0x454749,0x191c22,0x27292c,0x414346,
  0x737579,0x242528,0xdedede,0x242526,0xbac1c7,0x303135,0xd4e0e8,0x394655,
  0xe7f5ff,0xff951f,0xff951f,0xde1014,0xa3151a,0xd10e14,0xff8414,0xdceaff,
  0xdceaff,0xbed2e4,0x343538,0x202021,0xbecad5,0x27282b,0x394655]
 g.materials=colors.map((c,i)=>({alphaMode:[28,33].includes(i)?'BLEND':'OPAQUE',
  pbrMetallicRoughness:{baseColorFactor:new T.Color(c).toArray(),metallicFactor:i<8&&i%2?.8:.14,roughnessFactor:i<8&&!(i%2)?.84:.34}}))
}
// The source contains four overlapping sets of wheels. Use the same straight wheel
// on each corner, reflecting the left side and reversing its triangle winding.
if(cobalt){
 const wheel=parts.filter(p=>p.i>=10&&p.i<=18)
 const body=parts.filter(p=>p.i>=205&&p.i<393)
 parts.length=0
 for(const p of body){
  p.geo.scale(.877,.91,.856).translate(0,.767,0)
  if(p.i===365||p.i===379)p.m=9
  parts.push({...p,parent:p.i>=225&&p.i<=229?'steering':'body'})
 }
 for(let k=0;k<4;k++)for(const p of wheel){
  const geo=p.geo.clone(),sign=k<2?-1:1
  geo.translate(-.8141,.5049,1.6191).scale(sign*.806,.817,.817).translate(sign*.754,.30765,k%2?1.31:-1.31)
  const a=geo.index.array
  if(sign<0)for(let j=0;j<a.length;j+=3)[a[j],a[j+1]]=[a[j+1],a[j]]
  parts.push({...p,geo,parent:(p.m===2?'caliper':'wheel')+k})
 }
}
const scale=benz?100:2.83/3.964
for(const p of parts){
 if(cobalt||gentra){p.groups=[];continue}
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
for(const {i,m,geo,center,groups,root,parent:fixed} of parts){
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
  const parent=fixed||mirror.get(root(k))||(rolling?(benz&&m<3?'caliper':'wheel')+w:steer.has(root(k))?'steering':'body')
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
 if(cobalt){
  // The GLB has no texture maps. Separate the rubber, chrome, paint and lenses.
  const colors=[0xaeb4bc,0xcdd2d9,0x564f48,0x27282b,0x424549,0x17181a,0xeeb544,0xb71218,0xe7eaef,0x344051,0xd6eafa,0xd6eafa,0xb71218]
  g.materials=colors.map((c,i)=>({pbrMetallicRoughness:{baseColorFactor:new T.Color(c).toArray(),metallicFactor:i<2?.8:.12,roughnessFactor:i===3?.8:.3}}))
 }
 for(const mat of g.materials){
  const p=mat.pbrMetallicRoughness||{},t=p.baseColorTexture?.index
  if(t!=null&&!textures[t]){
   const img=g.images[g.textures[t].source]
   textures[t]=await require('sharp')(view(img.bufferView)).resize(1024,1024,{fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer().then(x=>x.toString('base64'))
  }
  materials.push({t,color:p.baseColorFactor||[1,1,1,1],metal:p.metallicFactor??1,rough:p.roughnessFactor??1,blend:mat.alphaMode==='BLEND'})
 }
 let credit=''
 if(gentra){
  // Reuse only the existing G63 steering assembly and its texture maps.
  const source=fs.readFileSync(__dirname+'/g63.data.js','utf8')
  const donor=JSON.parse(source.split('const vehicleAsset=')[1].trim().replace(/;$/,''))
  credit='// Steering assembly adapted from '+source.split('\n')[0].slice(3)+'\n'
  for(let i=meshes.length-1;i>=0;i--)if(meshes[i].parent==='steering')meshes.splice(i,1)
  for(const mesh of donor.meshes.filter(part=>part.parent==='steering')){
   const material=donor.materials[mesh.m]
   const t='wheel'+material.t
   textures[t]=donor.textures[material.t]
   meshes.push({...mesh,m:materials.length})
   materials.push({...material,t})
  }
 }
 fs.writeFileSync(id+'.data.js','// '+JSON.stringify(g.asset.extras)+'\n'+credit+'// Adapted geometry and textures under the source license.\nconst vehicleAsset='+JSON.stringify({meshes,materials,textures})+';\n')
}
save()


