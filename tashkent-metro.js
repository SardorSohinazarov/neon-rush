// Street entrances of the metro stations O'zbekiston and Xalqlar do'stligi: stairs between granite
// walls under a clear vaulted roof. The places come from the stairs in OpenStreetMap (ODbL) and from
// aerial pictures, the looks from press photographs of the north entrance of O'zbekiston (December
// 2025). Only the outside exists: the way down ends at closed doors, and to a car it is solid.
const tashkentMetro={
 // Station, middle of the front edge where people walk in, middle of the back wall.
 entrances:[
  ['O‘ZBEKISTON',[438.1,435.6],[439.1,419.8]],
  ['O‘ZBEKISTON',[482.3,449.8],[483.6,434.2]],
  ['O‘ZBEKISTON',[407.3,561.8],[423.1,562.9]],
  ['O‘ZBEKISTON',[481.2,557.3],[480.4,571.6]],
  ['O‘ZBEKISTON',[425.9,631.3],[427.2,615.6]],
  ['O‘ZBEKISTON',[475.1,634.8],[476.6,618.2]],
  ['XALQLAR DO‘STLIGI',[-511.6,586.2],[-498,587.1]],
  ['XALQLAR DO‘STLIGI',[-454.3,638.3],[-453,623.6]],
  // Two flights that meet in a corner.
  ['XALQLAR DO‘STLIGI',[-404.6,597.7],[-404.3,580.4]],
  ['XALQLAR DO‘STLIGI',[-391,583.6],[-400.6,583.9]]
 ].map(([name,[x,z],[X,Z]])=>{const l=Math.hypot(X-x,Z-z);return {name,x,z,l,dx:(X-x)/l,dz:(Z-z)/l}}),
 // Half the width over the walls.
 half:3.47,
 // True where nothing else may stand: r metres round the walls, and the way in.
 near(x,z,r=0){
  return this.entrances.some(e=>{
   const s=(x-e.x)*e.dx+(z-e.z)*e.dz,u=(z-e.z)*e.dx-(x-e.x)*e.dz
   return Math.abs(u)<this.half+r&&s>-3-r&&s<e.l+r
  })
 }
}
function buildTashkentMetro({T,kit,buildings,surface}){
 const {max,min,round,hypot,ceil,abs}=Math,HALF=tashkentMetro.half,IN=2.85,WALL=.75,LINTEL=-1.3
 const STEEL=0x8a8e91,TILE=0xb9b0a0,COPING=0x8d8b85
 // Lettering in gold and the sign with the M, one picture for all.
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=1024;canvas.height=512
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#c9a24a';g.font='600 84px Georgia,serif'
 const texts=['O‘ZBEKISTON','XALQLAR DO‘STLIGI']
 texts.forEach((t,i)=>g.fillText(t,512,64+128*i,1000))
 g.fillStyle='#e9ecef';g.fillRect(0,256,256,256);g.fillStyle='#2a55b0';g.fillRect(6,262,244,244)
 g.font='600 180px "Segoe UI",Arial,sans-serif';g.lineWidth=11;g.miterLimit=2;g.strokeStyle='#c22a35';g.strokeText('M',128,392);g.fillStyle='#fff';g.fillText('M',128,392)
 const picture=new T.CanvasTexture(canvas)
 picture.colorSpace=T.SRGBColorSpace;picture.anisotropy=8
 const styles={
  granite:{h:3,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#75746f')
   for(let y=0;y<h;y+=.5)for(let x=0;x<w;x+=1){const v=p.random()*16|0;p.wall(x+.008,y+.008,.984,.484,'rgb('+(146+v)+','+(144+v)+','+(137+v)+')')}
   for(let i=0;i<900;i++)p.wall(p.random()*w,p.random()*h,.03,.03,p.random()<.5?'rgba(60,60,60,.1)':'rgba(225,222,212,.12)')
  }},
  // What closes the way down.
  doors:{h:2.7,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#202326')
   for(let i=0;i<4;i++){p.wall(w*(i+.06)/4,.05,w*.88/4,h-.35,'#6f7678');p.wall(w*(i+.13)/4,.15,w*.74/4,h-.55,'#0f1214');p.wall(w*(i+.13)/4,1.5,w*.74/4,.2,'#3d6b4c')}
  }}
 }
 for(const name of texts){
  const list=tashkentMetro.entrances.filter(e=>e.name===name),X=list[0].x,Z=list[0].z,base=surface(X,Z)
  const {root,quad,wall,finish}=kit.building({name:name+' metro entrances',x:X,y:base,z:Z,yaw:0,styles}),ground=saroyGround(T,root,-6)
  const granite=wall(['granite'],3).layer,doors=wall(['doors'],2*IN).layer
  const roof={position:[],normal:[]},print={position:[],uv:[]},hole=[]
  for(const {x,z,l:L,dx,dz} of list){
   // The front step lies on the highest ground around it, so that the ground never covers it.
   const land=(u,s)=>surface(x+dx*s-dz*u,z+dz*s+dx*u),floor=max(land(-IN,0),land(0,0),land(IN,0))
   // u to the right and s inwards for someone about to walk in, y above the ground at the front.
   const P=(u,y,s)=>[x+dx*s-dz*u-X,floor+y-base,z+dz*s+dx*u-Z]
   // Less light further down.
   const grey=(y,c=0xffffff)=>new T.Color(c).multiplyScalar(max(.4,min(1,1+y*.17))).getHex()
   // Corners as [u,y,s]. Slabs of granite count in metres along s or u.
   const plate=(a,b,c,d,colour,stone)=>{
    const uv=stone&&[a,b,c,d].map(q=>[(stone==='s'?q[2]:q[0])/3,q[1]/3])
    quad(P(...a),P(...b),P(...c),P(...d),{colour,...uv&&{uv,layer:granite}})
   }
   const box=(u0,u1,y0,y1,s0,s1,c,stone=false)=>{
    plate([u0,y0,s0],[u1,y0,s0],[u1,y1,s0],[u0,y1,s0],c,stone&&'u');plate([u1,y0,s1],[u0,y0,s1],[u0,y1,s1],[u1,y1,s1],c,stone&&'u')
    plate([u1,y0,s0],[u1,y0,s1],[u1,y1,s1],[u1,y1,s0],c,stone&&'s');plate([u0,y0,s1],[u0,y0,s0],[u0,y1,s0],[u0,y1,s1],c,stone&&'s')
    plate([u0,y1,s0],[u1,y1,s0],[u1,y1,s1],[u0,y1,s1],c)
   }
   // Square bar between two points.
   const bar=(a,b,r,c=STEEL)=>{
    const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],k=hypot(...d)||1,n=d.map(v=>v/k),flat=hypot(n[0],n[2])
    const e=flat>.05?[n[2]/flat,0,-n[0]/flat]:[1,0,0],f=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]]
    const at=(p,[i,j])=>P(...p.map((v,m)=>v+(e[m]*i+f[m]*j)*r)),ring=[[-1,-1],[1,-1],[1,1],[-1,1]]
    ring.forEach((p,i)=>{const q=ring[(i+1)%4];quad(at(a,p),at(a,q),at(b,q),at(b,p),{colour:c})})
   }

   // --- Walls. Outside they stand in the ground, inside they go down to the foot of the stairs.
   const D=L<11?3.3:3.95,E=L-.6,deep=-D-.1,out=-1.4
   for(const k of [-1,1]){
    box(k<0?-HALF:IN,k<0?-IN:HALF,out,WALL,0,L,0xffffff,true)
    for(let i=0;i<4;i++){
     const y0=deep+(out-deep)*i/4,y1=deep+(out-deep)*(i+1)/4,c=grey((y0+y1)/2)
     if(k<0)plate([-IN,y0,0],[-IN,y0,L+.6],[-IN,y1,L+.6],[-IN,y1,0],c,'s')
     else plate([IN,y0,L+.6],[IN,y0,0],[IN,y1,0],[IN,y1,L+.6],c,'s')
    }
    box(k<0?-HALF-.04:IN-.04,k<0?-IN+.04:HALF+.04,WALL,WALL+.06,-.04,L+.04,COPING)
   }
   box(-IN,IN,LINTEL,WALL,E,L,0xffffff,true);box(-IN,IN,WALL,WALL+.06,E-.04,L+.04,COPING)
   // White edge of the lintel, the ceiling, and the closed doors behind.
   box(-IN,IN,LINTEL-.1,LINTEL,E-.05,E,0xd8dadb)
   plate([-IN,LINTEL-.1,L+.6],[IN,LINTEL-.1,L+.6],[IN,LINTEL-.1,E-.05],[-IN,LINTEL-.1,E-.05],0x55585a)
   quad(P(-IN,-D,L+.6),P(IN,-D,L+.6),P(IN,LINTEL-.1,L+.6),P(-IN,LINTEL-.1,L+.6),{layer:doors,uv:[[0,0],[1,0],[1,1],[0,1]],colour:0xb0b0b0})

   // --- Front step and stairs with a landing halfway.
   const STEP=.12,n=round((D+STEP)/.16),rise=(D+STEP)/n,run=min(.34,(L-3.2)/n),half=n>>1
   box(-HALF,HALF,out,STEP,-1,-.02,TILE)
   plate([-IN,STEP,-.02],[IN,STEP,-.02],[IN,STEP,.3],[-IN,STEP,.3],TILE)
   let s=.3,y=STEP
   for(let i=1;i<=n;i++){
    const next=i===n?L+.6:s+run+(i===half?1:0),low=y-rise
    // A riser faces inwards, away from whoever walks down.
    plate([IN,low,s],[-IN,low,s],[-IN,y,s],[IN,y,s],grey(low,0x857f73))
    plate([-IN,low,s],[IN,low,s],[IN,low,next],[-IN,low,next],grey(low,0xbdb5a5))
    // Dark strip along the edge of every step.
    plate([-IN,y+.004,s-.07],[IN,y+.004,s-.07],[IN,y+.004,s],[-IN,y+.004,s],grey(y,0x6b665d))
    s=next;y=low
   }
   // Handrails follow the stairs.
   const middle=.3+half*run,landing=STEP-half*rise,foot=.3+n*run+1
   for(const k of [-1,1]){
    const u=k*(IN-.09),line=[[u,STEP+.55,.05],[u,STEP+.55,.3],[u,landing+.85,middle],[u,landing+.85,middle+1],[u,-D+.85,foot],[u,-D+.85,foot+.3]]
    for(let i=1;i<line.length;i++)bar(line[i-1],line[i],.025,0xc3c7ca)
   }

   // --- Roof: a shallow vault that comes down towards the back.
   const W=3.72,front=-.4,end=L+.15,crown=q=>3.3-1.68*(q-front)/(end-front),over=(u,q)=>crown(q)-.75*(u/W)**2
   const rows=ceil(L/1.35),cols=10
   for(let j=0;j<=rows;j++){
    const q=front+(end-front)*j/rows
    for(let i=0;i<cols;i++){const a=W*(2*i/cols-1),b=W*(2*(i+1)/cols-1);bar([a,over(a,q)-.03,q],[b,over(b,q)-.03,q],j%rows?.025:.04)}
   }
   for(const u of [-W,-2.9,-1.6,0,1.6,2.9,W])bar([u,over(u,front)-.06,front],[u,over(u,end)-.06,end],abs(u)===W?.045:.035)
   for(let i=0;i<cols;i++){
    const a=W*(2*i/cols-1),b=W*(2*(i+1)/cols-1),c=[a,b,b,a].map((u,k)=>P(u,over(u,k<2?front:end)+.01,k<2?front:end))
    for(const k of [0,1,2,0,2,3]){const m=1.5*[a,b,b,a][k]/W/W;roof.position.push(...c[k]);roof.normal.push(-dz*m,1,dx*m)}
   }
   const posts=ceil((L-1.4)/2.4)
   for(const k of [-1,1]){
    const u=k*3.16
    for(const q of [.15,...Array.from({length:posts+1},(_,i)=>1.2+(L-1.5)*i/posts)])bar([u,WALL+.05,q],[u,over(u,q)-.05,q],.045)
    // Lattice between the first two posts.
    const lo=WALL+.3,hi=over(u,1.2)-.12
    for(const h of [lo,hi])bar([u,h,.15],[u,h,1.2],.025)
    for(let i=0;i<7;i++){const a=lo+(hi-lo)*i/7,b=lo+(hi-lo)*(i+1)/7;for(const [f,t] of [[.15,.675],[.675,.15],[.675,1.2],[1.2,.675]])bar([u,a,f],[u,b,t],.012)}
   }
   // The sign stands on the front edge of the roof.
   const low=3.38,m=.36,face=front-.02,row=texts.indexOf(name)
   box(-m,m,low,low+2*m,face,face+.16,0x2a55b0)
   for(const u of [-.2,.2])bar([u,3.2,face+.08],[u,low,face+.08],.02)
   const sheet=(corners,[a,b,c,d])=>{const uv=[[a,b],[c,b],[c,d],[a,d]];for(const k of [0,1,2,0,2,3]){print.position.push(...P(...corners[k]));print.uv.push(...uv[k])}}
   sheet([[-m,low,face-.01],[m,low,face-.01],[m,low+2*m,face-.01],[-m,low+2*m,face-.01]],[0,0,.25,.5])
   sheet([[m,low,face+.17],[-m,low,face+.17],[-m,low+2*m,face+.17],[m,low+2*m,face+.17]],[0,0,.25,.5])
   sheet([[-2.2,-.55,E-.02],[2.2,-.55,E-.02],[2.2,0,E-.02],[-2.2,0,E-.02]],[0,.75-row*.25,1,1-row*.25])

   // --- The opening in the ground, see below, and paving round the walls and before the way in.
   const spread=(u0,u1,s0,s1,size,lift,visit)=>{
    const n=ceil((u1-u0)/size),m=ceil((s1-s0)/size)
    const at=(i,j)=>{const u=u0+(u1-u0)*i/n,q=s0+(s1-s0)*j/m;return [x+dx*q-dz*u-X,land(u,q)+lift-base,z+dz*q+dx*u-Z]}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){visit(at(i,j),at(i,j+1),at(i+1,j+1));visit(at(i,j),at(i+1,j+1),at(i+1,j))}
   }
   spread(-IN,IN,-.02,E,1.5,.02,(a,b,c)=>hole.push(...a,...b,...c))
   spread(-HALF-.7,HALF+.7,-4,L+.7,2.5,0,(a,b,c)=>ground.tri([a,b,c],0xa79f91))

   // Solid all over: a car never drives down. Its sides lie nearly along the axes, because the
   // camera test ignores the turn.
   const south=abs(dz)>abs(dx)
   buildings.push({x:x+dx*L/2,z:z+dz*L/2,y:floor+.7,w:south?2*HALF:L,h:3.4,d:south?L:2*HALF,angle:south?Math.atan(dx/dz):Math.atan(-dz/dx)})
  }
  ground.finish()
  const mesh=(data,material,order=0)=>{
   const q=new T.BufferGeometry()
   for(const [k,v,n] of data)q.setAttribute(k,new T.Float32BufferAttribute(v,n))
   if(!q.attributes.normal)q.computeVertexNormals()
   const m=new T.Mesh(q,material)
   m.renderOrder=order
   root.add(m)
   return m
  }
  // The ground has no holes. After everything painted on it, and before all that stands on it, the
  // first pass marks where an opening is in sight and the second sets the depth there back to
  // infinity, so the stairs below the ground show up.
  const see={colorWrite:false,side:T.DoubleSide,stencilWrite:true,stencilRef:1,fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}
  mesh([['position',hole,3]],new T.ShaderMaterial({...see,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,stencilZPass:T.ReplaceStencilOp,
   vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'}),-2).name='Metro openings'
  mesh([['position',hole,3]],new T.ShaderMaterial({...see,depthFunc:T.AlwaysDepth,stencilFunc:T.EqualStencilFunc,stencilZPass:T.ZeroStencilOp,
   vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}'}),-1).name='Metro openings'
  mesh([['position',roof.position,3],['normal',roof.normal,3]],new T.MeshLambertMaterial({color:0xe4ecee,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false})).name='Metro roofs'
  mesh([['position',print.position,3],['uv',print.uv,2]],new T.MeshLambertMaterial({map:picture,alphaTest:.4,side:T.DoubleSide})).name='Metro signs'
  finish()
 }
}
