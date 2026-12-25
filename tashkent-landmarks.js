// Three landmarks outside the map that are seen from its streets: the circus on Khadra, the tower of the
// Banking Association and Humo Arena. Never driven to, so they are light and have no solid walls.
// Outlines © OpenStreetMap contributors (ODbL). Heights are measured on photos: the camera was solved from the
// known width of the building. Guesses: the back of the tower, the yard of the circus, the lower
// floor and the stairs of the arena.
const tashkentLandmarks=(()=>{
 const {PI,cos,sin,hypot,min,max,abs,round,floor}=Math
 const CIRCUS=[-422,-855.8],BANK=[-861.5,523.2],HUB=[344,960]
 // Outline of the arena roof, its widest part.
 const EGG=[[324,1055.3],[341.1,1041.4],[356,1025.7],[368.9,1011.3],[380.6,995.4],[391.4,978.2],[401.6,960.4],[405.9,942],[403.5,924.8],[397.4,910.3],[388.4,898.4],[377.3,889.3],[364.6,883],[350.1,879.7],[336.3,879.7],[322.8,883.5],[312.2,889.6],[300.8,900.7],[290.9,915],[282,930.6],[273.2,947],[265.6,966.2],[259.1,984.4],[253.8,1002.8],[251.1,1018],[251.8,1029],[258.6,1045.2],[266.1,1053.5],[276,1060],[291.7,1065.7],[308,1063.5]]
 // Low halls with metal roofs east of the arena; the first points follow its deck.
 const HALLS=[[420.9,928],[417.8,945.3],[408.4,969.5],[392.2,994.3],[383,1006],[389.8,1024.1],[407.8,1013.2],[438.4,991.7],[451,974.5],[441.5,960.1],[452.2,943.1],[422.4,906.6]]
 // Service wings of the circus: height and outline.
 const WINGS=[
  [7,[[-406.8,-915.3],[-431.8,-916.6],[-432.6,-884],[-407.7,-884]]],
  [7.5,[[-448.5,-917.4],[-447.7,-930.9],[-381.5,-927.3],[-382.2,-914]]],
  [6,[[-389.1,-948.1],[-388.3,-962.3],[-458.9,-966.4],[-461.7,-918.2],[-448.5,-917.4],[-446.5,-951.4]]],
  [6,[[-380,-961.6],[-368,-960.9],[-370.4,-913.4],[-382.2,-914]]]
 ]
 const TOWER=[[-26.8,-11.1],[-8.6,-24.7],[-6.1,-21.6],[.3,-8],[.3,8],[-6.1,21.6],[-8.6,24.7],[-26.8,11.1]]
 const circle=(c,r,n=32)=>Array.from({length:n},(_,i)=>[c[0]+r*cos(i/n*2*PI),c[1]+r*sin(i/n*2*PI)])
 // Plain bodies of tashkent-around.js that these replace, by the mean of their corners.
 const old=[[-419,-886],[-865,522],[322,976]]
 const stands=p=>{const m=[0,1].map(k=>p.reduce((s,q)=>s+q[k],0)/p.length);return p.length>12&&old.some(o=>hypot(o[0]-m[0],o[1]-m[1])<9)}

 // --- One picture for everything, in cells of 1024 by 1024: x, y, width, height.
 const CELLS={
  white:[0,0,32,32],lattice:[0,40,256,96],roof:[264,0,128,256],mosaic:[400,0,64,256],doors:[0,144,256,64],screen:[472,0,160,128],poster:[472,136,160,120],
  letters:[0,264,512,64],teeth:[0,336,256,64],windows:[264,336,128,64],
  glass:[640,0,192,512],stone:[840,0,48,512],drum:[896,0,128,128],
  ribs:[0,408,128,128],louvre:[136,408,128,64],hall:[272,408,256,64],steps:[136,480,128,64],bird:[640,520,384,384],sheet:[0,544,128,128]
 }
 function picture(T,renderer){
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=c.height=1024
  let seed=2019
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  // Paints a cell in shares of its size, y downwards.
  const cell=(name,back,draw)=>{
   const [x,y,w,h]=CELLS[name]
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
   if(back){g.fillStyle=back;g.fillRect(0,0,w,h)}
   draw?.((color,a,b,cw,ch)=>{g.fillStyle=color;g.fillRect(a*w,b*h,cw*w,ch*h)},w,h)
   g.restore()
  }
  cell('white','#fff')
  // Panjara between two pylons: a deep grid of pale concrete.
  cell('lattice','#4b5358',(r)=>{
   for(let i=0;i<=16;i++)r('#e9e6dc',i/16-.012,0,.024,1)
   for(let j=0;j<=6;j++)r('#e9e6dc',0,j/6-.03,1,.06)
   for(let i=0;i<16;i++)for(let j=0;j<6;j++)if((i*3+j*5)%7<2)r('#d8d5cb',i/16,j/6,.062,.09+.08*((i+j)%2))
   for(let i=0;i<16;i++)for(let j=0;j<6;j++)if((i+2*j)%5===0)r('#dedbd1',i/16,j/6,.022,.16)
  })
  cell('roof','#5fadc9',(r)=>{
   for(let i=0;i<4;i++){r('#8bcbdd',i/4,0,.09,1);r('#4590b0',i/4+.17,0,.08,1)}
   for(let i=0;i<40;i++)r('rgba(225,238,240,'+(.05+random()*.12)+')',random(),random(),.03,.1+random()*.2)
  })
  cell('mosaic','#3f8fc0',(r,w,h)=>{
   for(let i=0;i<130;i++){
    g.fillStyle=['#e9f1f3','#4a8cc2','#8fcfe2','#dba3b5','#3a67a6','#cfe6ee'][random()*6|0]
    g.beginPath();g.ellipse(random()*w,random()*h,3+random()*6,2+random()*5,random()*3,0,7);g.fill()
   }
  })
  cell('doors','#2b2f31',(r)=>{
   for(let i=0;i<10;i++){r(i%2?'#4d5c62':'#3b474d',i/10+.01,.06,.08,.94);r('#8a6d4a',i/10-.006,0,.012,1)}
   r('#a48458',0,.3,1,.04);r('#6b7b81',0,.06,1,.2)
  })
  cell('screen','#ecebe5',(r)=>{r('#24282b',.08,.09,.84,.8);for(let i=1;i<8;i++)r('#30363a',.08+.105*i,.09,.006,.8)})
  cell('poster','#ecebe5',(r,w,h)=>{
   r('#a92033',.08,.06,.84,.86);r('#e5b53a',.14,.12,.72,.2);r('#2d62a8',.14,.62,.72,.24)
   for(let i=0;i<14;i++){g.fillStyle=['#f3dfae','#df6b3b','#f5f0e2','#39508f'][i%4];g.beginPath();g.arc((.16+random()*.68)*w,(.36+random()*.4)*h,4+random()*9,0,7);g.fill()}
  })
  cell('letters','#3f8daa',(r,w,h)=>{
   r('#d9dbd4',0,0,1,.1);r('#d9dbd4',0,.9,1,.1)
   g.fillStyle='#f1ead0';g.font='900 '+h*.86+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle'
   for(const x of [.25,.75])g.fillText('SIRK',x*w,h*.53,w*.36)
  })
  // White gables along the foot of the dome.
  cell('teeth','#5aa6c4',(r,w,h)=>{
   for(let i=0;i<4;i++){
    g.fillStyle='#eceae2';g.beginPath();g.moveTo(i*w/4,h);g.lineTo((i+.5)*w/4,h*.06);g.lineTo((i+1)*w/4,h);g.fill()
    r('#59656b',i/4+.095,.5,.06,.3)
   }
   r('#eceae2',0,.86,1,.14)
  })
  cell('windows','#d2ccbf',(r)=>{for(let i=0;i<4;i++){r('#e4dfd3',i/4+.03,.16,.19,.6);r('#46545c',i/4+.045,.2,.16,.52);r('#c9cdcb',i/4+.12,.2,.01,.52)};r('#b8b1a3',0,.93,1,.07)})
  // Mirror glass of the tower: eight panes wide, two to a floor.
  cell('glass','#5e7f92',(r,w,h)=>{
   const sky=g.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#7fa3b8');sky.addColorStop(.6,'#668a9e');sky.addColorStop(1,'#4b6a78')
   g.fillStyle=sky;g.fillRect(0,0,w,h)
   for(let j=0;j<28;j++)for(let i=0;i<8;i++)r('rgba('+(random()<.5?'20,40,52':'200,222,232')+','+(random()*.16).toFixed(2)+')',i/8,j/28,.125,1/28)
   for(let i=0;i<=8;i++)r('#3c4f59',i/8-.007,0,.014,1)
   for(let j=0;j<=28;j++)r(j%2?'#465a64':'#334650',0,j/28-.0025,1,.005)
  })
  cell('stone','#d9d6cc',(r)=>{for(let j=0;j<14;j++){r('#bfbbb0',0,j/14,1,.003);r('#4f6470',.3,j/14+.022,.4,.03)}})
  cell('drum','#5c7a8a',(r)=>{for(let i=0;i<=8;i++)r('#33454f',i/8-.01,0,.02,1);for(let j=0;j<=3;j++)r('#33454f',0,j/3-.01,1,.02)})
  cell('ribs','#bfc4c6',(r)=>{for(let i=0;i<16;i++){r('#d3d7d8',i/16,0,.024,1);r('#9ea5a9',i/16+.04,0,.0225,1)};for(const j of [.33,.66])r('#a5abae',0,j,1,.012)})
  cell('louvre','#50575b',(r)=>{for(let i=0;i<16;i++)r('#a9afb1',i/16,0,.028,1);r('#8d9497',0,.48,1,.05)})
  cell('hall','#3a4a50',(r)=>{for(let i=0;i<12;i++){r(i%3?'#56707a':'#76909a',i/12+.008,.05,.068,.9)};r('#aab0b2',0,0,1,.06);r('#8d9497',0,.5,1,.03)})
  cell('steps','#b3afa6',(r)=>{for(let j=0;j<16;j++)r('#7f7c75',0,j/16,1,.024)})
  cell('sheet','#c9cdce',(r)=>{for(let i=0;i<8;i++)r('#aab0b3',i/8,0,.014,1);r('#b4babc',0,.5,1,.012)})
  // The Humo bird: a round crest over sweeping wings. Clear around it.
  cell('bird',null,(r,w,h)=>{
   g.clearRect(0,0,w,h);g.scale(w/100,h/100);g.fillStyle='#1c62ae'
   const wing=(x0,y0,x1,y1,x2,y2,x3,y3,x4,y4)=>{g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x1,y1,x2,y2);g.quadraticCurveTo(x3,y3,x4,y4);g.closePath();g.fill()}
   g.beginPath();g.arc(52,50,43,.35,PI*1.42);g.quadraticCurveTo(20,38,40,66);g.quadraticCurveTo(62,86,92,64);g.closePath();g.fill()
   wing(38,58,66,72,97,46,72,86,48,76);wing(36,46,62,62,95,31,70,72,42,64);wing(38,34,58,50,88,18,68,58,40,52)
   wing(34,24,48,34,74,9,60,42,38,42)
   g.fillStyle='#eef2f4';g.font='900 9px Arial';g.textAlign='center';g.fillText('HUMO',54,44);g.fillText('ARENA',54,53)
  })
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=min(8,renderer?.capabilities.getMaxAnisotropy()||4)
  return map
 }

 function build({T,scene,surface,renderer}){
  const map=picture(T,renderer),root=new T.Group(),tone=new T.Color()
  root.name='Landmarks'
  const matt=tashkentGround.haze(new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.5}))
  const shiny=tashkentGround.haze(new T.MeshStandardMaterial({map,vertexColors:true,metalness:.55,roughness:.32,envMapIntensity:1.2}))
  matt.userData.shades=shiny.userData.shades=true
  // A place in a cell, u to the right and v upwards, kept off its rim.
  const spot=(name,u,v)=>{const [x,y,w,h]=CELLS[name];return [(x+1.5+u*(w-3))/1024,1-(y+1.5+(1-v)*(h-3))/1024]}

  // One building: triangles for a dull and a glossy material, in metres round its own middle.
  function body(name,[cx,cz]){
   const base=surface(cx,cz),lists=[matt,shiny].map(m=>({m,position:[],normal:[],uv:[],color:[]}))
   const put=(p,n,uv,color,gloss,shade=1)=>{
    const d=lists[+!!gloss]
    d.position.push(...p);d.normal.push(...n);d.uv.push(...uv)
    tone.setHex(color);d.color.push(tone.r*shade,tone.g*shade,tone.b*shade)
   }
   // Corners a, b, c, d in turn: bottom left, bottom right, top right, top left as seen from outside.
   function quad(a,b,c,d,{cell='white',color=0xffffff,gloss=false,shade=1,uv=[[0,0],[1,0],[1,1],[0,1]]}={}){
    const u=[0,1,2].map(k=>c[k]-a[k]),v=[0,1,2].map(k=>d[k]-b[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
    const q=[a,b,c,d],N=n.map(k=>k/l)
    for(const i of [0,1,2,0,2,3])put(q[i],N,spot(cell,...uv[i]),color,gloss,shade)
   }
   // Skin over closed rings of equally many points, from the bottom outwards and up. The rings turn from
   // east to south. look(i,j) tells how the piece i of band j is painted; per is how many pieces share a cell.
   function skin(rings,look){
    const n=rings[0].length,P=(j,i)=>rings[j][(i+n)%n]
    const N=rings.map((_,j)=>rings[j].map((_,i)=>{
     const a=P(j,i-1),b=P(j,i+1),lo=P(max(0,j-1),i),hi=P(min(rings.length-1,j+1),i)
     const s=b.map((v,k)=>v-a[k]),u=hi.map((v,k)=>v-lo[k])
     const m=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],l=hypot(...m)
     return l>1e-6?m.map(v=>v/l):[0,1,0]
    }))
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
     const o=look(i,j-1)
     if(!o)continue
     const per=o.per||1,u0=i%per/per,u1=u0+1/per,[v0,v1]=o.v||[0,1],i1=(i+1)%n
     // Seen from outside the ring runs from right to left.
     const q=[[j-1,i,1-u0,v0],[j,i,1-u0,v1],[j,i1,1-u1,v1],[j-1,i1,1-u1,v0]]
     for(const k of [0,1,2,0,2,3]){const [a,b,u,v]=q[k];put(rings[a][b],N[a][b],spot(o.cell||'white',u,v),o.color??0xffffff,o.gloss,o.shade)}
    }
   }
   const ring=(r,y,n,turn=0)=>Array.from({length:n},(_,i)=>{const t=turn+i/n*2*PI;return [r*cos(t),y,r*sin(t)]})
   // Level lid or walls on an outline [x,z].
   const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2
   function lid(p,y,color,o={}){
    for(const f of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])){
     const [a,b,c]=f.map(i=>p[i]),up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0
     for(const q of up?[a,b,c]:[a,c,b])put([q[0],typeof y==='function'?y(...q):y,q[1]],[0,1,0],spot(o.cell||'white',.5,.5),color,o.gloss)
    }
   }
   function walls(p,lo,hi,look){
    const q=area(p)>0?p:[...p].reverse(),h=(f,a)=>typeof f==='function'?f(...a):f
    q.forEach((a,i)=>{
     const b=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]),o=look(l,i,a,b)
     if(!o||l<.05)return
     const n=o.wide?max(1,round(l/o.wide)):1,m=o.tall?max(1,round((h(hi,a)-h(lo,a))/o.tall)):1
     // The outline runs from right to left for someone outside.
     const at=(t,s)=>{const c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],y0=h(lo,a)+(h(lo,b)-h(lo,a))*t,y1=h(hi,a)+(h(hi,b)-h(hi,a))*t;return [c[0],y0+(y1-y0)*s,c[1]]}
     for(let k=0;k<n;k++)for(let j=0;j<m;j++)quad(at((k+1)/n,j/m),at(k/n,j/m),at(k/n,(j+1)/m),at((k+1)/n,(j+1)/m),o)
    })
   }
   // Upright post with square section.
   const post=(x,z,w,lo,hi,color,o={})=>{
    const p=[[x-w/2,z-w/2],[x+w/2,z-w/2],[x+w/2,z+w/2],[x-w/2,z+w/2]]
    walls(p,lo,hi,()=>({color,...o}));lid(p,hi,color,o)
   }
   function finish(){
    const g=new T.Group()
    g.name=name;g.position.set(cx,base,cz)
    for(const d of lists)if(d.position.length){
     const b=new T.BufferGeometry()
     for(const [k,s] of [['position',3],['normal',3],['uv',2],['color',3]])b.setAttribute(k,new T.Float32BufferAttribute(d[k],s))
     g.add(new T.Mesh(b,d.m))
    }
    root.add(g)
    return g
   }
   return {base,quad,skin,ring,lid,walls,post,finish}
  }

  // --- Circus: 24 pylons lean out from the ground, bend over the wall and run on into the dome.
  {
   const {quad,skin,ring,lid,walls,finish}=body('Circus',CIRCUS),N=24,S=4,n=N*S,L=1.5
   // The main entrance looks south, away from the service wings; its bay is in the middle there.
   const FRONT=PI/2+.05,turn=FRONT-PI/N,WHITE=0xeae7de,at=(r,y,t)=>[r*cos(t),y,r*sin(t)]
   const loop=(r,y)=>ring(r,y,n,turn)
   // Terrace with its steps.
   for(const [r,lo,hi] of [[44,-3,.5],[42.8,.5,1],[41.6,1,L]])skin([ring(r,lo,64),ring(r,hi,64)],()=>({color:0xb7b0a4}))
   for(const [r,y,q] of [[44,.5,42.8],[42.8,1,41.6],[41.6,L,28]])skin([ring(r,y,64),ring(q,y,64)],()=>({color:0xc2bbae}))
   skin([loop(31,L),loop(31,L+3.2)],()=>({cell:'doors',per:S}))
   // Pale tray, panjara, blank band and the gables at the foot of the dome.
   skin([loop(31,L+3.1),loop(33.6,L+3.7),loop(34.3,L+4.7)],()=>({color:WHITE,shade:.93}))
   skin([loop(34.3,L+4.7),loop(34.3,L+7.9)],()=>({cell:'lattice',per:S}))
   skin([loop(34.9,L+7.8),loop(34.9,L+10.4)],()=>({color:WHITE}))
   skin([loop(34.3,L+7.8),loop(34.9,L+7.8)],()=>({color:WHITE,shade:.7}))
   skin([loop(34.9,L+10.4),loop(33.2,L+12.4)],()=>({cell:'teeth',per:S}))
   const dome=[],R=k=>33.2+(7-33.2)*k,Y=k=>L+12.4+10.4*(1-(1-k)**1.75)
   for(let k=0;k<=8;k++)dome.push(loop(R(k/8),Y(k/8)))
   skin(dome,(i,j)=>({cell:'roof',per:S,v:[j/8,(j+1)/8]}))
   // Lantern with the name.
   const top=Y(1)
   skin([loop(6.2,top-.4),loop(6.2,top+1.3)],()=>({color:0x4f98b4}))
   skin([loop(6.2,top+1.3),loop(7.3,top+1.5)],()=>({color:WHITE,shade:.7}))
   skin([ring(7.3,top+1.5,n,FRONT-PI/4),ring(7.6,top+4.6,n,FRONT-PI/4)],()=>({cell:'letters',per:n/2}))
   skin([loop(7.6,top+4.6),loop(6.6,top+4.6),loop(6.4,top+3.6),loop(.01,top+4.4)],()=>({color:0x7fb7c9}))
   for(let i=0;i<N;i++){
    const t=turn+i/N*2*PI,W=.62,side=(p,s)=>[p[0]-sin(t)*W*s,p[1],p[2]+cos(t)*W*s]
    // Section across the pylon, outer and inner line.
    const outer=[at(33.1,0,t),at(36.4,L+9.6,t),at(36.2,L+10.8,t),at(30.6,L+14.5,t),at(29.6,L+14.4,t)],inner=[at(31.2,0,t),at(34.2,L+7,t),at(34,L+10.5,t),at(31.2,L+12.6,t),at(29.6,L+13.2,t)]
    for(let k=1;k<5;k++){
     const [a,b,c,d]=[outer[k-1],outer[k],inner[k-1],inner[k]],low=k===1
     quad(side(a,1),side(a,-1),side(b,-1),side(b,1),{color:WHITE})
     const paint=low?{cell:'mosaic'}:{color:WHITE,shade:.92}
     quad(side(c,1),side(a,1),side(b,1),side(d,1),paint)
     quad(side(a,-1),side(c,-1),side(d,-1),side(b,-1),paint)
    }
    quad(side(outer[4],1),side(outer[4],-1),side(inner[4],-1),side(inner[4],1),{color:WHITE})
   }
   // Screen over the entrance and the picture beside it.
   const flat=(t,cell,w,lo,hi,r)=>{
    const p=(s,y)=>{const a=at(r,y,t);return [a[0]+sin(t)*w/2*s,y,a[2]-cos(t)*w/2*s]}
    quad(p(-1,lo),p(1,lo),p(1,hi),p(-1,hi),{cell})
    for(const s of [-1,1]){const a=p(s,lo),b=p(s,hi),i=q=>[q[0]-cos(t)*1.4,q[1],q[2]-sin(t)*1.4];s<0?quad(i(a),a,b,i(b),{color:WHITE}):quad(a,i(a),i(b),b,{color:WHITE})}
    quad(p(-1,hi),p(1,hi),[p(1,hi)[0]-cos(t)*1.6,hi,p(1,hi)[2]-sin(t)*1.6],[p(-1,hi)[0]-cos(t)*1.6,hi,p(-1,hi)[2]-sin(t)*1.6],{color:WHITE})
   }
   flat(FRONT,'screen',7.6,L+4.2,L+10.4,35.6)
   flat(FRONT-2*PI/N,'poster',7.2,L+4.6,L+10.2,35.5)
   for(const [h,q] of WINGS){
    const p=q.map(a=>[a[0]-CIRCUS[0],a[1]-CIRCUS[1]])
    walls(p,-3,0,()=>({color:0xb9b2a5}));walls(p,0,h,()=>({cell:'windows',wide:12,tall:3.6}));lid(p,h,0xa9a69e)
   }
   finish()
  }

  // --- Banking Association: two glass wings folded round a glass cylinder that carries a round
  // hall and a spire; at its foot a disc on columns. Local x is the front, towards the avenue.
  {
   const {quad,skin,ring,lid,walls,post,finish}=body('Banking Association',BANK),n=48,H=66,STONE=0xdcd9cf
   const loop=(r,y)=>ring(r,y,n)
   // Low house behind the tower.
   const rear=[[-36,-22.4],[-26.8,-22.4],[-26.8,22.4],[-36,22.4]]
   walls(rear,-2,0,()=>({color:0xbdb8ac}));walls(rear,0,14.4,()=>({cell:'windows',wide:12,tall:3.6}));lid(rear,14.4,0xaaa79f)
   walls(TOWER,-2,H,(l,i,a,b)=>{
    const x=(a[0]+b[0])/2
    if(x>-1)return null
    return hypot(b[0]-a[0],b[1]-a[1])<5?{cell:'stone'}:x>-6?{cell:'glass',gloss:true,wide:15}:{cell:'stone',wide:4.6}
   })
   lid(TOWER,H,0x9b9c99)
   walls(TOWER,H,H+1.3,l=>({color:STONE}))
   // Dark notch beside the cylinder, cut to a point at three quarters of the height.
   for(const s of [-1,1]){
    const p=(u,y)=>[-6.1+6.4*u+.12,y,s*(21.6-13.6*u)+s*.1]
    const q=[p(.62,13),p(.8,13),p(.8,51),p(.62,46.5)]
    s<0?quad(q[1],q[0],q[3],q[2],{color:0x4a5d67}):quad(q[0],q[1],q[2],q[3],{color:0x4a5d67})
   }
   skin([loop(7.2,12),loop(7.2,71)],i=>({cell:'glass',gloss:true,per:16}))
   // Round hall: flaring underside, stone lip, windows, roof edge, dome of glass.
   skin([loop(7.2,69.5),loop(8.4,71.6),loop(9.5,73.3),loop(9.8,74.4),loop(9.8,76.4)],()=>({color:STONE}))
   skin([loop(9.2,76.4),loop(9.2,80.4)],()=>({cell:'drum',gloss:true,per:6}))
   skin([loop(9.8,76.4),loop(9.2,76.4)],()=>({color:STONE}))
   skin([loop(9.2,80.4),loop(9.7,80.5),loop(9.7,81.7),loop(5.6,82.2)],()=>({color:STONE}))
   skin([loop(5.6,82.2),loop(5.1,83.7),loop(3.7,85),loop(1.4,85.8),loop(.9,86)],()=>({cell:'drum',gloss:true,per:6}))
   skin([loop(.9,86),loop(.6,87),loop(1.1,87.8),loop(.5,88.6),loop(.3,89.4),loop(.05,92.6)].map(r=>r.filter((_,i)=>i%6===0)),()=>({color:0xdedfda}))
   // Disc over the entrance and the glass cone on it.
   skin([loop(16.2,-1),loop(16.2,10.6)],()=>({cell:'hall',gloss:true,per:8}))
   skin([loop(16.2,10.4),loop(22.4,11.3),loop(23.2,12.2),loop(23,13),loop(17,13.4)],()=>({color:0xcfccc3}))
   skin([loop(17,13.4),loop(7.2,20)],()=>({cell:'drum',gloss:true,per:3}))
   for(let i=0;i<16;i++){const t=(i+.5)/16*2*PI;if(cos(t)>-.45)post(20.4*cos(t),20.4*sin(t),1.1,-1,11.2,STONE)}
   // Stone gate with the doors.
   const gate=[[14,-6],[19.6,-6],[19.6,6],[14,6]]
   walls(gate,-1,9.6,()=>({color:0xcdbfa8}));lid(gate,9.6,0xb9ad98)
   quad([19.7,0,3.8],[19.7,0,-3.8],[19.7,5.4,-3.8],[19.7,5.4,3.8],{cell:'doors'})
   skin([loop(26,-2),loop(26,.5),loop(16,.5)],()=>({color:0xb9b3a7}))
   finish()
  }

  // --- Humo Arena: a metal egg that widens upwards over a glass storey, on a raised deck.
  {
   const {quad,skin,lid,walls,post,finish}=body('Humo Arena',HUB),M=144,D=6.5
   // Even points along a smooth curve through the outline, turning from east to south.
   const p=EGG.map(a=>[a[0]-HUB[0],a[1]-HUB[1]]),q=p.length,fine=[]
   for(let i=0;i<q;i++)for(let s=0;s<12;s++){
    const [a,b,c,d]=[-1,0,1,2].map(k=>p[(i+k+q)%q]),t=s/12
    fine.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)))
   }
   if(fine.reduce((s,a,i)=>{const b=fine[(i+1)%fine.length];return s+a[0]*b[1]-b[0]*a[1]},0)<0)fine.reverse()
   const long=[0]
   for(let i=1;i<=fine.length;i++){const a=fine[i-1],b=fine[i%fine.length];long.push(long[i-1]+hypot(b[0]-a[0],b[1]-a[1]))}
   const egg=[]
   for(let i=0,k=1;i<M;i++){
    const s=i/M*long.at(-1)
    while(long[k]<s)k++
    const a=fine[k-1],b=fine[k%fine.length],t=(s-long[k-1])/(long[k]-long[k-1]||1)
    egg.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
   }
   const out=egg.map((_,i)=>{const a=egg[(i+M-3)%M],b=egg[(i+3)%M],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]})
   const loop=(o,y)=>egg.map((a,i)=>[a[0]+out[i][0]*o,y,a[1]+out[i][1]*o])
   // Deck, its white rail and the glass storey.
   skin([loop(14,-4),loop(14,D-1.2)],(i)=>i%12<8?{color:0x9d9a94}:{color:0x4a4f51})
   skin([loop(14,D-1.2),loop(14.5,D-1),loop(14.5,D+.9),loop(14.1,D+.9)],()=>({color:0xdfe0dd}))
   skin([loop(14.1,D+.9),loop(14.1,D)],()=>({color:0xc9c9c4}))
   skin([loop(14.1,D),loop(-15,D)],()=>({color:0xb5b1a9}))
   skin([loop(-15,D),loop(-15,11.6)],()=>({cell:'hall',gloss:true,per:3}))
   skin([loop(-15,11.2),loop(-12.5,11)],()=>({color:0x7b8286}))
   // Hull: ribbed sheets, a dark strip of louvres along the shoulder.
   const hull=[[-12.5,11],[-8.6,13.2],[-4.6,16],[-1.4,19.2],[-.2,21.4],[0,22.8]].map(a=>loop(...a))
   skin(hull,(i,j)=>({cell:'ribs',gloss:true,per:2,color:[0xb0b4b6,0xbfc3c5,0xd0d3d4,0xdee0e0,0xe8e9e8][j]}))
   const shoulder=[[0,22.8],[-.7,24.2],[-2.4,25.6],[-5.4,27]].map(a=>loop(...a))
   skin(shoulder,(i,j)=>j===1&&i%36>5?{cell:'louvre',per:2}:{cell:'ribs',gloss:true,per:2,color:0xdfe2e3})
   // Roof: rings drawn in towards the hub, in lighter and darker bands.
   const rim=shoulder.at(-1),shares=[1,.92,.82,.8,.68,.54,.52,.4,.28,.26,.14,.03]
   const roof=shares.map(f=>rim.map(a=>[a[0]*f,27+13*(1-f**1.9),a[2]*f]))
   const tint=[0xe6e9ea,0xdfe3e4,0x8f979c,0xa9b0b4,0xa4abb0,0x858d92,0xdde1e2,0xd6dadc,0x8f979c,0xb0b6ba,0xa9b0b4]
   skin(roof,(i,j)=>({cell:'sheet',gloss:true,per:2,color:tint[j]}))
   const hub=roof.at(-1)
   skin([hub,hub.map(a=>[a[0]*.9,a[1]+.8,a[2]*.9]),hub.map(a=>[a[0]*.01,a[1]+1,a[2]*.01])],()=>({color:0xc3c8ca}))
   // The bird on the long side that looks south-east.
   {
    let k=0,best=-9
    out.forEach((o,i)=>{const s=-hypot(egg[i][0]-(341-HUB[0]),egg[i][1]-(1041-HUB[1]));if(s>best){best=s;k=i}})
    const [nx,nz]=out[k],P=(s,o,y)=>[egg[k][0]+nx*o-nz*s*-1,y,egg[k][1]+nz*o+nx*s*-1],w=5.2
    quad(P(-w,-6.4,12.6),P(w,-6.4,12.6),P(w,1.1,22.4),P(-w,1.1,22.4),{cell:'bird'})
   }
   // Wide stairs down to the square in the south-east.
   const stair=out.map((o,i)=>o[1]>.35&&o[0]>.3&&egg[i][1]>38)
   skin([loop(30,-1),loop(30,.3),loop(14.6,D)],(i,j)=>stair[i]&&(j?{cell:'steps',per:2}:{color:0xa9a59c}))
   // Low halls to the east. Their roofs climb away from the deck.
   const halls=HALLS.map(a=>[a[0]-HUB[0],a[1]-HUB[1]])
   const height=(x,z)=>{let d=1e9;for(const a of egg)d=min(d,hypot(a[0]-x,a[1]-z));return D+1+min(6,max(0,d-14)*.16)}
   walls(halls,-3,height,()=>({cell:'hall',wide:14}))
   lid(halls,height,0xd3d7d8,{gloss:true})
   // Light masts on the square.
   for(const [x,z] of [[356,1078],[404,1046],[452,1006],[462,936]]){
    post(x-HUB[0],z-HUB[1],.5,-2,27,0x8b9296)
    walls([[-1.6,-1.6],[1.6,-1.6],[1.6,1.6],[-1.6,1.6]].map(a=>[a[0]+x-HUB[0],a[1]+z-HUB[1]]),26.2,27,()=>({color:0x5f666a}))
   }
   finish()
  }
  scene.add(root)
  return root
 }
 // Ground without guessed trees; the square before the circus is open, so it is seen from the street.
 const taken=[circle(CIRCUS,45),[[-376,-820],[-468,-820],[-456,-655],[-404,-655]],...WINGS.map(w=>w[1]),circle(BANK,27),[[-898,500],[-888,500],[-888,546],[-898,546]],EGG.map(a=>{const l=hypot(a[0]-328,a[1]-973);return [a[0]+(a[0]-328)/l*18,a[1]+(a[1]-973)/l*18]}),HALLS]
 return {stands,build,taken}
})()
