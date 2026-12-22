const fs=require('fs'),sharp=require('sharp')
const b=fs.readFileSync(process.argv[2]),len=b.readUInt32LE(12)
const g=JSON.parse(b.subarray(20,20+len))
function view(i){
 const v=g.bufferViews[i],start=28+len+(v.byteOffset||0)
 return b.subarray(start,start+v.byteLength)
}
function attr(i){
 const a=g.accessors[i],offset=a.byteOffset||0
 const bytes=view(a.bufferView).subarray(offset,offset+a.count*4*({VEC3:3,VEC2:2,SCALAR:1}[a.type]))
 return bytes.toString('base64')
}
async function pack(){
 const parts=[]
 for(const {primitives:[p]} of g.meshes){
  const m=g.materials[p.material],base=m.pbrMetallicRoughness.baseColorTexture.index
  const maps=[]
  for(const id of [base,base+1,base+2]){
   const dim=id===base?768:384
   const buf=await sharp(view(g.images[g.textures[id].source].bufferView)).resize(dim,dim,{fit:'inside',withoutEnlargement:true}).webp({quality:87}).toBuffer()
   maps.push(buf.toString('base64'))
  }
  const {POSITION,NORMAL,TEXCOORD_0}=p.attributes
  parts.push({name:m.name.slice(4),maps,attributes:[POSITION,NORMAL,TEXCOORD_0,p.indices].map(attr)})
 }
 fs.writeFileSync('agera-rs.data.js','// '+JSON.stringify(g.asset.extras)+'\nconst ageraParts='+JSON.stringify(parts)+';\n')
}
pack()
