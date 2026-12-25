// Monument to Alisher Navoiy on Navoiy street, in front of the Literature Museum.
// Place © OpenStreetMap contributors (ODbL), node 4758166721; it lies on the axis of the building
// behind it. Heights are scaled from two photographs with people beside the plinth; the depth of
// the plinth and the back of the figure are estimates.
// Uses saroyGround and saroyCopies of tashkent-saroy.js.
function buildTashkentNavoi({T,kit,buildings,surface}){
 const X=656.7,Z=-433.8,yaw=-.0912,cos=Math.cos(yaw),sin=Math.sin(yaw)
 const world=(x,z)=>[X+x*cos+z*sin,Z-x*sin+z*cos],base=surface(X,Z),land=(x,z)=>surface(...world(x,z))-base
 const GREY=0x4d4a48,LIGHT=0x6b6865,GRANITE=0x43201a,STEP=0x4f2820
 const {root,quad,block,sign,finish}=kit.building({name:'Navoiy monument',x:X,y:base,z:Z,yaw,styles:{}})
 const ground=saroyGround(T,root,-20)
 ground.rect(-8.6,8.6,-9.5,9,land,0xb5aca0)
 ground.finish()
 // Grey plinth with lower wings, brown steps, eight-sided pedestal.
 block(0,0,0,8.2,.7,3.4,LIGHT);block(0,.2,0,5,1.5,4.2,GREY);block(0,.97,0,5.1,.05,4.3,LIGHT)
 block(0,1.07,0,2.5,.16,2.5,STEP);block(0,1.23,0,2.15,.16,2.15,STEP)
 const lo=1.31,hi=4.36,h=.78,c=.32
 const ring=[[-h,h-c],[-h+c,h],[h-c,h],[h,h-c],[h,c-h],[h-c,-h],[c-h,-h],[-h,c-h]]
 ring.forEach((a,i)=>{
  const b=ring[(i+1)%8]
  quad([a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]],{colour:GRANITE})
  quad([a[0],hi,a[1]],[b[0],hi,b[1]],[0,hi,0],[0,hi,0],{colour:STEP,normals:Array(4).fill([0,1,0])})
 })
 for(const y of [1.95,2.55,3.2,3.8])for(const s of [-1,1])block(0,y,s*h,2*(h-c),.012,.012,0x3c1a15)
 block(0,hi+.05,0,1.15,.1,1.05,0x2c2926)
 // Pool towards the street.
 for(const s of [-1,1]){block(0,.12,-5.1+s*1.15,6.3,.5,.25,GREY);block(s*3.02,.12,-5.1,.25,.5,2.3,GREY)}
 block(0,.05,-5.1,5.9,.4,2.1,0x39657c)
 // Lamps with three lanterns.
 for(const x of [-7.6,7.6])for(const z of [-7,6]){
  const y=land(x,z)
  block(x,y+1.4,z,.11,2.8,.11,0x1d1f20);block(x,y+2.6,z,.9,.06,.06,0x1d1f20)
  for(const [o,q] of [[-.42,2.82],[0,3.02],[.42,2.82]]){block(x+o,y+q,z,.2,.3,.2,0xe9e4d2);block(x+o,y+q+.19,z,.26,.07,.26,0x1d1f20)}
 }
 sign(g=>{
  g.fillStyle='#c9a070';g.textAlign='center'
  g.font='600 74px Georgia,serif';g.fillText('ALISHER',512,80);g.fillText('NAVOIY',512,160)
  g.font='600 50px Georgia,serif';g.fillText('1441-1501',512,228)
 },0,3.15,-h-.02,.85,'n')
 finish()

 const figure=navoiFigure(T)
 figure.position.y+=hi+.09
 root.add(figure)
 const solid=(x,z,w,d,h)=>{const [a,b]=world(x,z);kit.solid(buildings,{x:a,z:b,y:base+h/2-.5,w,h:h+1,d,yaw,parts:1})}
 solid(0,0,8.2,4.2,4);solid(0,-5.1,6.3,2.5,.4)
 for(const x of [-7.6,7.6])for(const z of [-7,6])solid(x,z,.2,.2,3)
}

// The bronze figure, 3 m tall, from tashkent-navoi.data.js: a finer version nearby, a plain one
// further away.
function navoiFigure(T){
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
 const bronze=new T.MeshStandardMaterial({color:0x38342f,vertexColors:true,roughness:.55,metalness:.25})
 const [near,far]=navoiFigureData.map(d=>{
  const g=new T.BufferGeometry(),whole=new Int16Array(bytes(d.position))
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(whole,q=>q/10000),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(d.normal)),3,true))
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(bytes(d.shade)),3,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.index)),1))
  return new T.Mesh(g,bronze)
 })
 return tashkentLevels(T,[[near,0],[far,30]])
}
