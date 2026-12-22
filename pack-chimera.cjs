// Extract the complete 2024 Chimera in axle-aligned metres.
const fs=require('fs'),b=fs.readFileSync(process.argv[2]),len=b.readUInt32LE(12)
const g=JSON.parse(b.subarray(20,20+len))
function view(i){
 const v=g.bufferViews[i],start=28+len+(v.byteOffset||0)
 return b.subarray(start,start+v.byteLength)
}
function array(i,size,Type=Float32Array){
 const a=g.accessors[i],v=view(a.bufferView)
 return new Type(v.buffer,v.byteOffset+(a.byteOffset||0),a.count*size)
}
const T=require('./three.min.js'),sharp=require('sharp')
const groups=new Map(),scale=2.662/2.813
for(const [i,node] of g.nodes.entries()){
 if(node.mesh==null)continue
 const p=g.meshes[node.mesh].primitives[0],a=p.attributes,m=p.material
 const pos=array(a.POSITION,3),norm=array(a.NORMAL,3),uv=array(a.TEXCOORD_0,2),ix=array(p.indices,1,Uint32Array)
 const roots=Array.from({length:pos.length/3},(_,k)=>k)
 function root(k){while(k!==roots[k])k=roots[k]=roots[roots[k]];return k}
 for(let j=0;j<ix.length;j+=3){
  const r=root(ix[j]);roots[root(ix[j+1])]=r;roots[root(ix[j+2])]=r
 }
 const boxes=new Map()
 for(let k=0;k<roots.length;k++){
  const r=root(k)
  if(!boxes.has(r))boxes.set(r,new T.Box3())
  boxes.get(r).expandByPoint(new T.Vector3().fromArray(pos,3*k))
 }
 const mirrors=new Map()
 for(const [r,box] of boxes){
  const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3())

  if((i===10||i===55)&&Math.abs(c.x)>1&&s.x>.13)mirrors.set(r,c.x<0?'left':'right')
 }
 const corner=['FL','BL','FR','BR'].indexOf(node.name.slice(7,9))
 const mount=corner>=0?(m===5?'caliper':'wheel')+corner:
  i>=33&&i<=35?'steering':i>=59&&i<=61?'wing':'body'
 const seen=new Map()
 for(const k of ix){
  const parent=mirrors.get(root(k))||mount,key=parent+':'+m
  if(!groups.has(key))groups.set(key,{parent,m,v:[],ix:[]})
  const group=groups.get(key)
  if(!seen.has(k)){
   seen.set(k,group.v.length/8)
   const xyz=pos.subarray(3*k,3*k+3)
   group.v.push(...Array.from(xyz,x=>Math.round(x*scale*10000)),
    ...Array.from(norm.subarray(3*k,3*k+3),x=>Math.round(x*32767)),
    ...Array.from(uv.subarray(2*k,2*k+2),x=>Math.round(x*4096)))
  }
  group.ix.push(seen.get(k))
 }
}
console.log([...groups.keys()])
const enc=a=>Buffer.from(a.buffer).toString('base64')
async function save(){
 const meshes=[],materials=[],textures={}
 for(const {m,parent,v,ix} of groups.values()){
  if(v.length/8>65535)throw Error('Index overflow')
  meshes.push({m,parent,v:enc(new Int16Array(v)),ix:enc(new Uint16Array(ix))})
 }
 for(const mat of g.materials){
  const p=mat.pbrMetallicRoughness,t=p.baseColorTexture?.index
  if(t!=null&&!textures[t]){
   const img=g.images[g.textures[t].source]
   textures[t]=await sharp(view(img.bufferView)).resize(1536,1536,{fit:'inside',withoutEnlargement:true}).webp({quality:92}).toBuffer().then(x=>x.toString('base64'))
  }
  materials.push({t,color:p.baseColorFactor||[1,1,1,1],metal:p.metallicFactor??1,rough:p.roughnessFactor??1,blend:mat.alphaMode==='BLEND'})
 }
 fs.writeFileSync('chimera.data.js','// '+JSON.stringify(g.asset.extras)+'\n// Adapted full vehicle under CC BY-NC-SA 4.0\nconst vehicleAsset='+JSON.stringify({meshes,materials,textures})+';\n')
}
save()
