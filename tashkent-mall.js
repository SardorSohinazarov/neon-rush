// Tashkent City Mall with its three towers: Summit (offices), Fairmont and Residence.
// Outlines © OpenStreetMap contributors (ODbL). The tower heights on the map (119, 128, 115 m)
// agree with cameras solved from the architect's photographs; the mall is about 24 m, not the
// 12 m on the map. Facades follow photographs by eye.

// Walls along any outline, on top of the shared kit. Points are [x,z]; walls run left to right
// for someone looking at them from outside.
function mallTools(T,part){
 const {quad,wall}=part,WIDE=30
 const minus=(a,b)=>[a[0]-b[0],a[1]-b[1]],size=v=>Math.hypot(v[0],v[1])
 // Outward normal of a wall from a to b.
 const out=(a,b)=>{const d=minus(b,a),l=size(d)||1;return [-d[1]/l,d[0]/l]}
 const span=path=>path.slice(1).reduce((s,p,i)=>s+size(minus(p,path[i])),0)
 // Moves an outline outwards (or inwards when negative) and keeps its corners sharp.
 function shift(path,by,closed=false){
  const n=path.length
  return path.map((p,i)=>{
   const a=closed||i?path[(i+n-1)%n]:null,b=closed||i<n-1?path[(i+1)%n]:null
   const u=a?out(a,p):out(p,b),v=b?out(p,b):u,k=by/Math.max(.35,1+u[0]*v[0]+u[1]*v[1])
   return [p[0]+(u[0]+v[0])*k,p[1]+(u[1]+v[1])*k]
  })
 }
 // The piece of a path between two distances from its start.
 function piece(path,from,to){
  const r=[];let s=0
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],l=size(minus(b,a)),at=d=>[a[0]+(b[0]-a[0])*(d-s)/l,a[1]+(b[1]-a[1])*(d-s)/l]
   if(s+l>from+1e-6&&s<to-1e-6){if(!r.length)r.push(at(Math.max(from,s)));r.push(at(Math.min(to,s+l)))}
   s+=l
  }
  return r
 }
 // style: [name,width of one repeat,height where the picture starts]; once stretches it over the path.
 function skin(path,lo,hi,style,{colour,once=false}={}){
  const m=style&&wall([style[0]],Math.min(WIDE,style[1])),total=span(path);let s=0
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],l=size(minus(b,a)),w=once?total:style?style[1]:1,o={colour}
   if(m){
    const v=y=>once?(y-lo)/(hi-lo):(y-style[2])/m.h
    o.layer=m.layer;o.uv=[[s/w,v(lo)],[(s+l)/w,v(lo)],[(s+l)/w,v(hi)],[s/w,v(hi)]]
   }
   quad([a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]],o)
   s+=l
  }
 }
 // Level face over an outline, looking up or down.
 function deck(ring,y,style,{colour,up=true}={}){
  const m=style&&wall([style[0]],style[1])
  for(const f of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(p[0],p[1])),[])){
   let [a,b,c]=f.map(i=>ring[i])
   if(((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0)!==up)[b,c]=[c,b]
   const uv=[a,b,c,c].map(p=>m?[p[0]/style[1],p[1]/m.h]:[0,0]),n=Array(4).fill([0,up?1:-1,0])
   quad([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[c[0],y,c[1]],{uv,layer:m?m.layer:undefined,colour,normals:n})
  }
 }
 const loop=ring=>[...ring,ring[0]]
 // Solid slab or box over an outline.
 function prism(ring,lo,hi,{side,top,colour,under}={}){
  skin(loop(ring),lo,hi,side,{colour:side?undefined:colour})
  deck(ring,hi,top,{colour:top?undefined:colour})
  if(under!==undefined)deck(ring,lo,null,{colour:under,up:false})
 }
 // Straight bar between two points in space, w across and h deep.
 function bar(a,b,w,h,colour){
  const l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=-(b[2]-a[2])/l*w/2,nz=(b[0]-a[0])/l*w/2,o={colour}
  const p=(q,k,y)=>[q[0]+nx*k,q[1]+y,q[2]+nz*k]
  quad(p(a,1,0),p(b,1,0),p(b,1,h),p(a,1,h),o);quad(p(b,-1,0),p(a,-1,0),p(a,-1,h),p(b,-1,h),o)
  quad(p(a,1,h),p(b,1,h),p(b,-1,h),p(a,-1,h),o);quad(p(a,-1,0),p(b,-1,0),p(b,1,0),p(a,1,0),o)
  quad(p(a,-1,0),p(a,1,0),p(a,1,h),p(a,-1,h),o);quad(p(b,1,0),p(b,-1,0),p(b,-1,h),p(b,1,h),o)
 }
 function column(x,z,lo,hi,r,colour,foot=r){
  const n=10,at=(i,q)=>{const a=-i/n*Math.PI*2;return [x+Math.cos(a)*q,z+Math.sin(a)*q]}
  for(let i=0;i<n;i++){
   const [a,b,c,d]=[at(i,foot),at(i+1,foot),at(i+1,r),at(i,r)]
   quad([a[0],lo,a[1]],[b[0],lo,b[1]],[c[0],hi,c[1]],[d[0],hi,d[1]],{colour,normals:[a,b,b,a].map(p=>[(p[0]-x)/foot,0,(p[1]-z)/foot])})
  }
 }
 return {out,span,shift,piece,skin,deck,prism,bar,column,loop}
}
// Physics walls standing just inside a path given in world metres. Boxes keep their short side
// along the nearer axis, because the camera test ignores rotation.
function mallWalls(kit,buildings,path,y,thick=6){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=Math.min(thick,l),n=Math.ceil(l/12)
  const upright=Math.abs(dz)>Math.abs(dx),turn=upright?Math.atan2(dx,dz):Math.atan2(-dz,dx)
  const angle=Math.atan2(Math.sin(2*turn),Math.cos(2*turn))/2
  for(let k=0;k<n;k++){
   const s=(k+.5)/n,box={x:a[0]+dx*s+dz/l*t/2,z:a[1]+dz*s-dx/l*t/2,y:y+8,h:36,angle}
   buildings.push(upright?{...box,w:t,d:l/n}:{...box,w:l/n,d:t})
  }
 }
}
// Lettering and logos are painted into a facade layer, so they cost no extra draw call.
function mallText(p,text,x,y,height,colour,font='Georgia,serif',weight=500){
 for(const [g,c] of [[p.a,colour],[p.b,'#000']]){
  g.save();g.translate(x,y);g.scale(1,-1)
  g.font=weight+' '+height+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c
  g.fillText(text,0,0);g.restore()
 }
}
// Curtain wall glass: smooth panes, without the shade of a deep window.
function mallGlass(p,x,y,w,h,colour,vary=.12){
 p.wall(x,y,w,h,colour)
 p.a.fillStyle='rgba(10,24,38,'+(p.random()*vary).toFixed(3)+')';p.a.fillRect(x,y,w,h)
 p.b.fillStyle='#fff';p.b.fillRect(x,y,w,h)
}
// The mark of the mall: two slim stems that open outwards at the top.
function mallMark(p,x,y,h,colour){
 for(const [g,c] of [[p.a,colour],[p.b,'#000']]){
  g.strokeStyle=c
  for(const s of [-1,1])for(const k of [0,1]){
   g.lineWidth=h*.035
   g.beginPath();g.moveTo(x+s*h*(.05+k*.06),y);g.lineTo(x+s*h*(.05+k*.06),y+h*.62)
   g.quadraticCurveTo(x+s*h*(.06+k*.07),y+h*(.98-k*.08),x+s*h*(.36+k*.02),y+h*(.95-k*.13));g.stroke()
  }
 }
}

function buildTashkentMall({T,kit,buildings,surface}){
 const X=371,Z=46,base=surface(X,Z)
 // Levels above the middle of the site; the ground climbs 4.5 m from north to south.
 const FOOT=-6,LIP=3.5,PANEL=20,TOP=25.5,GARDEN=18,DRUM=29
 const WHITE=0xe9e9e6,DARK=0x45464a,STEEL=0x9b9ea1
 const here=p=>p.map(([x,z])=>[x-X,z-Z])
 const triangle=(g,a,b,c,fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.fill()}
 const panes=(p,w,h,q,rows,glass,frame,vary=.14)=>{
  const n=Math.round(w/q),k=w/n
  let y=0
  for(const r of rows){for(let i=0;i<n;i++)mallGlass(p,i*k,y,k,r,glass,vary);y+=r}
  y=0
  for(const r of rows){p.wall(0,y-.05,w,.1,frame);y+=r}
  for(let i=0;i<=n;i++)p.wall(i*k-.05,0,.1,h,frame)
 }
 // Triangular grid; paint is called with the corners of each triangle.
 const grid=(w,h,s,r,paint)=>{
  for(let j=0;j<Math.round(h/r);j++)for(let i=-1;i<=w/s;i++){
   const x=(i+(j&1)/2)*s,y=j*r
   paint([x,y],[x+s,y],[x+s/2,y+r],true,i,j);paint([x+s,y],[x+s*1.5,y+r],[x+s/2,y+r],false,i,j)
  }
 }
 const styles={
  // White triangular panels, some of them folded out into pyramids.
  folded:{h:12.6,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e6e6e3')
   const lit=new Set()
   for(let k=0;k<9;k++){const i=p.random()*10|0,j=p.random()*6|0;for(let m=0;m<4;m++)lit.add((i+(m&1))%10+':'+(j+(m>>1))%6)}
   grid(w,h,2.4,2.1,(a,b,c,up,i,j)=>{
    const g=p.a,m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]
    if(lit.has((i+10)%10+':'+j)){
     triangle(g,a,b,m,up?'#a9a9a8':'#c9c9c7');triangle(g,b,c,m,up?'#d2d2cf':'#b3b3b1');triangle(g,c,a,m,'#f6f6f3')
    }
    g.strokeStyle='rgba(120,122,124,.45)';g.lineWidth=.05
    g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.closePath();g.stroke()
   })
  }},
  // Grey cladding with tapering pale shards in staggered tiers.
  shards:{h:24,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#77706a')
   for(let i=0;i<w/3;i++)for(let k=0;k<4;k++)if(p.random()<.5)p.wall(i*3,k*6,3,6,p.random()<.5?'#6c6560':'#827b75')
   for(let k=0;k<4;k++)for(let i=0;i<24;i++){
    if(p.random()<.12)continue
    const q=w/24,x=i*q+p.random()*.4,y=k*6+p.random()*2-1,t=5+p.random()*2.6,down=p.random()<.5,a=.25,b=.88
    const c=p.random()<.7?'#c9c5be':'#544f4b',g=p.a
    g.fillStyle=c;g.beginPath()
    g.moveTo(x,y);g.lineTo(x+(down?a:b),y);g.lineTo(x+(down?b:a),y+t);g.lineTo(x,y+t);g.fill()
   }
   for(let k=1;k<4;k++)p.wall(0,k*6-.03,w,.06,'#6d6864')
  }},
  upper:{h:7,paint:()=>(p,w,h)=>panes(p,w,h,2.5,[1,3.8,2.2],'#7f9fbd','#4c5963')},
  hall:{h:16,paint:()=>(p,w,h)=>panes(p,w,h,2.5,[2,2,2,2,2,2,2,2],'#86a8b8','#4a5358')},
  lobby:{h:9.5,paint:()=>(p,w,h)=>{
   panes(p,w,h,3,[2.8,3.2,3.5],'#5f7078','#2f3336',.35)
   for(let i=0;i<w/3;i++)if(p.random()<.4){p.a.fillStyle='rgba(255,214,150,.5)';p.a.fillRect(i*3+.2,2.9,2.6,2.9)}
   for(let i=0;i<w;i+=12)p.wall(i,0,1.1,h,'#494b4e')
  }},
  diamonds:{h:13.6,paint:()=>(p,w,h)=>{
   const c=['#e3e8e4','#8fa69b','#a3a5a6','#7b9488','#cfd6d1'],seen={}
   grid(w,h,4,3.4,(a,b,d,up,i,j)=>{
    const k=(i+Math.round(w/4))%Math.round(w/4)+':'+j+up
    triangle(p.a,a,b,d,seen[k]??=c[p.random()*c.length|0])
   })
  }},
  tiles:{h:12,paint:()=>(p,w,h)=>{
   const c=['#b98d6e','#d9cfc4','#8e8580','#c6a68c','#6f6a68','#e4e0da']
   for(let y=0;y<h;y+=1.2)for(let x=0;x<w;x+=2)p.wall(x,y,2,1.2,c[p.random()*c.length|0])
  }},
  clay:{h:12,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#a5694c');for(let x=0;x<w;x+=.6)p.wall(x,0,.2,h,'#80503a')}},
  // Dark metal shingles round the entrances.
  shingles:{h:8,paint:()=>(p,w,h)=>{
   for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
    const v=46+p.random()*16|0
    p.wall((i+(j&1)/2)*.8,j*.4,.8,.4,'rgb('+v+','+v+','+(v+6)+')');p.wall((i+(j&1)/2)*.8,j*.4,.8,.05,'#2f3032')
   }
  }},
  ribs:{h:12,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#d9d9d5');for(let x=0;x<w;x+=1)p.wall(x,0,.28,h,'#a9aaa8')}},
  // Uzbek flag on the corner screens.
  flag:{h:6.5,paint:()=>(p,w)=>{
   p.wall(0,0,w,1.85,'#1fa23c');p.wall(0,1.85,w,.18,'#c8303a');p.wall(0,2.03,w,1.94,'#f4f7fb');p.wall(0,3.97,w,.18,'#c8303a')
   for(let x=0;x<w;x+=1)p.wall(x,4.15,1.02,2.35,p.random()<.5?'#2a8fdc':'#3a9de6')
  }},
  crescent:{h:6.5,paint:()=>(p,w)=>{
   p.wall(0,0,w,1.85,'#1fa23c');p.wall(0,1.85,w,.18,'#c8303a');p.wall(0,2.03,w,1.94,'#f4f7fb');p.wall(0,3.97,w,.18,'#c8303a')
   p.wall(0,4.15,w,2.35,'#2a8fdc')
   const g=p.a,dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
   dot(1.9,5.07,.72,'#fff');dot(2.2,5.07,.66,'#2a8fdc')
   for(let r=0;r<3;r++)for(let i=0;i<3+r;i++)dot(5.4-i*.62,4.55+(2-r)*.52,.13,'#fff')
  }},
  advert:{h:9,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#26282b')
   for(let i=0;i<60;i++)p.wall(.7+i*(w-1.4)/60,.7,(w-1.4)/60+.02,h-1.4,'hsl('+(184+i*.45)+',62%,'+(62-Math.abs(i-30)*.5)+'%)')
   mallText(p,'TASHKENT CITY MALL',w/2,h*.52,2.1,'#fff')
  }},
  // The other screens: a film still, and a dark one that only carries the mark.
  film:{h:12,paint:()=>(p,w,h)=>{
   const g=p.a,f=g.createLinearGradient(0,0,w,h)
   for(const [i,c] of [[0,'#e8825c'],[.45,'#f3c08c'],[.6,'#5fb6cf'],[1,'#2a6fb4']])f.addColorStop(i,c)
   p.wall(0,0,w,h,'#fff');g.fillStyle=f;g.fillRect(0,0,w,h)
   for(let i=0;i<14;i++){g.fillStyle='rgba(255,255,255,'+(p.random()*.22).toFixed(2)+')';g.beginPath();g.arc(p.random()*w,p.random()*h,1+p.random()*3,0,7);g.fill()}
  }},
  screen:{h:9,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#26282b');p.wall(.6,.6,w-1.2,h-1.2,'#2d3a4c');mallMark(p,w*.3,h*.24,h*.52,'#e8eef4');mallMark(p,w*.7,h*.24,h*.52,'#e8eef4')}},
  // Entrance glass with the name of the mall, on the same grid of panes as the hall.
  named:{h:14,paint:()=>(p,w,h)=>{
   panes(p,w,h,2.5,Array(7).fill(2),'#86a8b8','#4a5358')
   mallMark(p,w/2,6.8,5.6,'#eef0f1')
   mallText(p,'TASHKENT',w/2,5.4,1.9,'#eef0f1');mallText(p,'CITY MALL',w/2,3.4,1.9,'#eef0f1')
  }},
  dome:{h:4,paint:()=>(p,w,h)=>{for(let i=0;i<2;i++)for(let k=0;k<2;k++)p.glass(i*2,k*2,2,2,'#79b0c2',.2,0);p.wall(0,0,w,.14,'#dfe5e6');p.wall(0,2,w,.14,'#dfe5e6');p.wall(0,0,.14,h,'#dfe5e6');p.wall(2,0,.14,h,'#dfe5e6')}},
  louvre:{h:6,paint:()=>(p,w,h)=>{p.glass(0,0,w,h,'#39495a',.1,0);for(let x=0;x<w;x+=2)p.wall(x,0,.55,h,'#8d8f92')}},
  deck:{h:20,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#a3a19c')
   for(let i=0;i<500;i++){const v=140+p.random()*40|0;p.wall(p.random()*w,p.random()*h,.6,.6,'rgb('+v+','+v+','+(v-4)+')')}
  }},
  garden:{h:20,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#aaa59b')
   for(let i=0;i<16;i++)p.wall(p.random()*15,p.random()*17,2+p.random()*4,1+p.random()*2.4,p.random()<.6?'#56713a':'#6f8447')
  }}
 }
 const part=kit.building({name:'Tashkent City Mall',x:X,y:base,z:Z,yaw:0,styles}),{quad,block,random,finish}=part
 const {out,span,shift,piece,skin,deck,prism,bar,column,loop}=mallTools(T,part)
 // Outline, side by side: the north front curves in towards the Summit tower.
 const NORTH=[[404.9,-74.2],[387,-76.1],[369.3,-78.2],[353.5,-80.9],[338.3,-84.7],[324,-89.6],[310.3,-95.1]]
 const WEST1=[[310.3,-95.1],[306.7,-61.4],[298.8,11.2]],WEST2=[[291.8,78.9],[282.3,174.2]]
 const SOUTH=[[282.3,174.2],[379,182.8],[435.9,188]]
 const EAST2=[[435.9,188],[440.8,139.8],[440.6,81.1]],EAST1=[[445.2,31.4],[454.3,-12.7],[459,-44.8],[460,-57.7]]
 const [north,west1,west2,south,east2,east1]=[NORTH,WEST1,WEST2,SOUTH,EAST2,EAST1].map(here)
 const folded=['folded',24,LIP],shards=['shards',30,FOOT],lobby=['lobby',24,FOOT],roof=['deck',20]

 // --- North-west corner: panels and screens float over a recessed glass lobby.
 const OPEN=60,GATE=29
 const front=[...piece(north,GATE,span(north)),...piece(west1,0,OPEN).slice(1)],back=shift(front,-5)
 skin(front,LIP,PANEL,folded)
 skin(piece(west1,OPEN,span(west1)),FOOT,PANEL,folded)
 skin(back,FOOT,LIP,lobby)
 for(let i=1;i<front.length;i++){
  const [a,b,c,d]=[front[i-1],front[i],back[i],back[i-1]]
  quad([d[0],LIP-1.1,d[1]],[c[0],LIP-1.1,c[1]],[b[0],LIP-1.1,b[1]],[a[0],LIP-1.1,a[1]],{colour:0x37383b})
 }
 // Reveals where the recess ends.
 for(const [p,q] of [[back[0],front[0]],[front.at(-1),back.at(-1)]])skin([q,p],FOOT,LIP,null,{colour:WHITE})
 const lip=shift(front,.9)
 skin(lip,LIP-1.1,LIP,null,{colour:DARK})
 for(let i=1;i<lip.length;i++)quad([lip[i-1][0],LIP,lip[i-1][1]],[lip[i][0],LIP,lip[i][1]],[front[i][0],LIP,front[i][1]],[front[i-1][0],LIP,front[i-1][1]],{colour:DARK})
 const flagWest=shift(piece(west1,0,52),.18)
 skin(shift(piece(north,GATE+1,span(north)),.18),LIP,LIP+6.5,['flag',30,LIP])
 skin(piece(flagWest,0,12),LIP,LIP+6.5,['crescent',12,LIP]);skin(piece(flagWest,12,52),LIP,LIP+6.5,['flag',30,LIP])
 // Entrance in the crook between the corner and the Summit tower.
 const gate=piece(north,0,GATE)
 skin(gate,FOOT,TOP,['hall',30,FOOT])
 skin(shift(piece(gate,5,22.5),.12),0,14,['named',17.5,0],{once:true})

 // --- Plain sides.
 skin(west2,FOOT,PANEL,shards);skin(east2,FOOT,PANEL,shards);skin(east1,FOOT,PANEL,folded)
 const framed=(path,from,to,lo,hi,show)=>{
  const p=piece(path,from,to)
  skin(shift(p,.35),lo,hi,[show,30,lo],{once:true})
  for(const y of [lo-.3,hi])for(let i=1;i<p.length;i++){const q=shift(p,.25);bar([q[i-1][0],y,q[i-1][1]],[q[i][0],y,q[i][1]],.7,.3,0x26282b)}
 }
 framed(west2,24,68,.8,9.2,'advert');framed(east2,40,84,2.4,10.8,'hall');framed(east1,8,42,2.4,10.6,'screen')
 // Shutter of the underground car park, where its lane meets the wall.
 skin(shift(piece(east1,42.8,49.2),.2),FOOT,2.6,null,{colour:0x3a3d40})
 // South side along the hotel street.
 const P0=48,P1=95
 skin(piece(south,0,P0),LIP+1.5,PANEL,['diamonds',24,LIP+1.5]);skin(piece(south,0,P0),FOOT,LIP+1.5,lobby)
 skin(piece(south,P1,122),LIP+1.5,PANEL,['tiles',12,LIP]);skin(piece(south,122,span(south)),LIP+1.5,PANEL,['clay',12,LIP])
 skin(piece(south,P1,span(south)),FOOT,LIP+1.5,lobby)
 {
  const p=piece(south,P0,P1),o=shift(p,3),n=out(p[0],p.at(-1)),deep=q=>[q[0]-n[0]*1.5,q[1]-n[1]*1.5]
  const run=piece(o,3.2,span(o)-3.2),inner=run.map(q=>[q[0]-n[0]*4.5,q[1]-n[1]*4.5]),sh=['shingles',8,FOOT]
  skin(piece(o,0,3.2),FOOT,TOP+1.4,sh);skin(piece(o,span(o)-3.2,span(o)),FOOT,TOP+1.4,sh)
  skin(run,TOP-1.4,TOP+1.4,sh)
  skin([p[0],o[0]],FOOT,TOP+1.4,sh);skin([o.at(-1),p.at(-1)],FOOT,TOP+1.4,sh)
  skin([run[0],inner[0]],FOOT,TOP-1.4,sh);skin([inner.at(-1),run.at(-1)],FOOT,TOP-1.4,sh)
  skin(inner,FOOT,TOP-1.4,['hall',30,FOOT])
  skin(shift(piece(inner,5,22.5),.1),0,14,['named',17.5,0],{once:true})
  deck([...o,...[...p].reverse().map(deep)],TOP+1.4,roof)
  deck([...run,...[...inner].reverse()],TOP-1.4,null,{colour:0x3a3b3e,up:false})
 }

 // --- Entrance halls in the middle of the long sides: a dark canopy that folds down into a
 // leaning wall at its southern end, tall columns, and two glass fronts stepping back.
 function portal(A,B,flip){
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=flip?uz:-uz,nz=flip?-ux:ux
  // s runs from the white wing to the grey one, o outwards.
  const at=(s,o)=>[A[0]+ux*s+nx*o,A[1]+uz*s+nz*o]
  const face=(s0,s1,o)=>flip?[at(s1,o),at(s0,o)]:[at(s0,o),at(s1,o)],across=(s,o0,o1,south)=>south!==flip?[at(s,o0),at(s,o1)]:[at(s,o1),at(s,o0)]
  const E=L-3,sh=['shingles',8,FOOT],HI=TOP+1.6,LO=TOP-1
  skin(face(0,E,-6),FOOT,12,['hall',30,FOOT])
  const end=flip?E-2.5*Math.round((E-25)/2.5):27.5;skin(face(end-17.5,end,-5.85),-2,12,['named',17.5,0],{once:true})
  deck([at(0,-6),at(E,-6),at(E,-13),at(0,-13)],12,['garden',20])
  skin(face(0,E,-13),12,LO,['hall',30,12])
  // Rail of the terrace.
  skin(face(0,E,-5.95),12,13.1,null,{colour:0xa8bcc4})
  // Ends of both wings, seen inside the hall.
  skin(across(0,0,-13,true),FOOT,TOP,folded)
  // Leaning wall: its outer edge moves in towards the foot.
  const foot=2.2,lean=8,y0=FOOT,y1=HI
  for(const south of [false,true]){
   const s=south?L-.05:E,p=(o,y)=>{const q=at(s,o);return [q[0],y,q[1]]},w=part.wall(['shingles'],8),uv=(o,y)=>[o/8,(y-FOOT)/8]
   const c=[[-13,y0],[foot,y0],[lean,y1],[-13,y1]]
   if(south===flip)c.reverse()
   quad(...c.map(q=>p(...q)),{uv:c.map(q=>uv(...q)),layer:w.layer})
  }
  {const p=(s,o,y)=>{const q=at(s,o);return [q[0],y,q[1]]},w=part.wall(['shingles'],8),c=[p(E,foot,y0),p(L,foot,y0),p(L,lean,y1),p(E,lean,y1)]
   if(flip)[c[0],c[1],c[2],c[3]]=[c[1],c[0],c[3],c[2]]
   quad(...c,{uv:[[0,0],[.4,0],[.4,4],[0,4]],layer:w.layer})}
  // Canopy.
  let ring=[at(4,lean),at(E,lean),at(E,-15),at(4,-15)]
  if(flip)ring.reverse()
  prism(ring,LO,HI,{side:sh,top:roof,under:0x57534f})
  for(const [s,o] of [[9,6],[24,6],[9,-3]])column(...at(s,o),FOOT,LO,.65,0xc9cfd6)
  // Screen beside the leaning wall.
  skin(face(E-15,E-1.5,-1),1,13,['film',13.5,1],{once:true});skin(face(E-15,E-1.5,-1.4).reverse(),1,13,null,{colour:DARK})
  for(const s of [E-15,E-1.5])skin(across(s,-1,-1.4,s>E-9),1,13,null,{colour:DARK})
  return {at,E,L,foot}
 }
 const pw=portal(west1.at(-1),west2[0],false),pe=portal(east1[0],east2.at(-1),true)

 // --- Roofs. A garden street runs round the middle of the building.
 deck([...here([[404.1,-61.4]]),...north,...west1.slice(1),pw.at(0,-13),pw.at(pw.L,-13),...west2,...south.slice(1),...east2.slice(1),pe.at(pe.L,-13),pe.at(0,-13),...east1,...here([[457.8,-58.1]])],GARDEN,['garden',20])
 // Glass storey over each wing.
 const wings=[
  [...north.slice(0,-1),...here([[318.4,-91.8],[311.6,-59],[306.4,-59.4],[298.8,11.2],[313,12.4],[325.5,-28.8],[326.7,-37.3],[354.6,-34.5],[367.8,-56.8],[382.5,-48.3],[404.1,-54.5]])],
  [...west2,...south.slice(1),...east2.slice(1),...here([[427.3,80],[418.7,163],[381.3,164.6],[312.8,157.8],[303.8,80]])],
  [...here([[431.6,30.4]]),...east1,...here([[439.2,-46.4]])]
 ]
 for(const w of wings){
  const r=shift(w,-.35,true)
  skin(loop(r),GARDEN,TOP,['upper',30,GARDEN]);deck(r,TOP,roof)
  const e=shift(w,-.1,true)
  skin(loop(e),TOP-.35,TOP+.45,null,{colour:0x6e767c});skin(loop(shift(w,-.6,true)).reverse(),TOP,TOP+.45,null,{colour:0x8b9196})
  for(let i=0;i<e.length;i++){const j=(i+1)%e.length,q=shift(w,-.6,true);quad([e[i][0],TOP+.45,e[i][1]],[e[j][0],TOP+.45,e[j][1]],[q[j][0],TOP+.45,q[j][1]],[q[i][0],TOP+.45,q[i][1]],{colour:0x8b9196})}
 }
 // Ledge along the top of the panels, and the corner terrace with its steel pergola.
 for(const p of [piece(north,GATE,span(north)),west1,west2,south,east2,east1])
  for(let i=1;i<p.length;i++){const q=shift(p,-.6);quad([p[i-1][0],PANEL,p[i-1][1]],[p[i][0],PANEL,p[i][1]],[q[i][0],PANEL,q[i][1]],[q[i-1][0],PANEL,q[i-1][1]],{colour:WHITE})
   skin([q[i],q[i-1]],GARDEN,PANEL,null,{colour:WHITE})}
 {
  const [a,b]=here([[310.6,-93.6],[307,-60.6]]),d=[b[0]-a[0],b[1]-a[1]]
  for(let i=0;i<=8;i++){const x=a[0]+d[0]*i/8,z=a[1]+d[1]*i/8;bar([x-.6,TOP-.5,z],[x+7.4,TOP-.5,z+.6],.22,.4,0x5b5f63)}
  for(let k=0;k<13;k++)bar([a[0]-.4+k*.55,TOP-.1,a[1]],[b[0]-.4+k*.55,TOP-.1,b[1]],.16,.2,0x6d7276)
 }

 // --- The drum over the atrium, with louvred glass on its slopes and a glass dome on top.
 const drum=here([[400.9,-25],[362.3,-28.3],[355,-10.2],[349.3,8.4],[344.6,28],[341.6,47.5],[340.2,72.3],[340.7,87],[342.9,105.3],[346,123.7],[371.1,126.1],[398,128.7],[402.7,77.5],[405.1,52],[406.1,33.4],[405.9,14.9],[404,-4.9]])
 skin(loop(drum),GARDEN,DRUM,['ribs',12,GARDEN]);deck(shift(drum,-.5,true),DRUM-.6,roof)
 skin(loop(shift(drum,-.5,true)).reverse(),DRUM-.6,DRUM,null,{colour:WHITE})
 {const i0=shift(drum,-.5,true);drum.forEach((p,i)=>{const j=(i+1)%drum.length;quad([p[0],DRUM,p[1]],[drum[j][0],DRUM,drum[j][1]],[i0[j][0],DRUM,i0[j][1]],[i0[i][0],DRUM,i0[i][1]],{colour:WHITE})})}
 for(const ring of [
  [[398.5,-22.6],[364,-25.6],[357.2,-9],[350.5,20.6],[364.4,22.2],[366.3,6.2],[382,7.8],[380.5,23.6],[403.6,25.6],[403.6,14.9],[401.8,-4.9]],
  [[363.9,75],[342.6,73.2],[343,87],[345.2,105],[348,121.6],[359.6,122.8]],
  [[400.4,78],[375.6,76],[371.4,123.6],[396,126]]
 ])prism(here(ring),DRUM-.6,DRUM+3.4,{side:['ribs',12,DRUM],top:roof})
 // Louvred slopes: inner and outer edges of each stretch.
 for(const [inner,outer] of [
  [[[362.3,-28.3],[355,-10.2],[349.3,8.4],[344.6,28],[343.1,37.8]],[[345.2,-28.6],[339.3,-12.6],[334.2,3.5],[330.3,20],[327.2,38.1]]],
  [[[340.9,56.3],[340.2,72.3],[340.7,87],[342.9,105.3],[346,123.7]],[[324.1,56.1],[324.6,73.1],[325.7,90.1],[327.7,107.2],[330.9,123.8]]],
  [[[398,128.7],[402.7,77.5],[405.1,52],[405.9,14.9],[404,-4.9],[400.9,-25]],[[412,136.3],[416.1,97.1],[419.2,57.6],[421,15.9],[419.6,-3.3],[416.3,-23.1]]]
 ]){
  const a=here(outer),b=here(inner),m=part.wall(['louvre'],12),hi=25.5,lo=19;let s=0
  for(let i=1;i<a.length;i++){
   const l=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1])
   quad([a[i-1][0],lo,a[i-1][1]],[a[i][0],lo,a[i][1]],[b[i][0],hi,b[i][1]],[b[i-1][0],hi,b[i-1][1]],{uv:[[s/12,0],[(s+l)/12,0],[(s+l)/12,1],[s/12,1]],layer:m.layer})
   s+=l
  }
  skin(a,GARDEN,lo,null,{colour:0x6e767c})
  const [p,q,r,t]=[a[0],b[0],a.at(-1),b.at(-1)],o={colour:0xc7c9c8}
  quad([q[0],GARDEN,q[1]],[p[0],GARDEN,p[1]],[p[0],lo,p[1]],[q[0],hi,q[1]],o);quad([r[0],GARDEN,r[1]],[t[0],GARDEN,t[1]],[t[0],hi,t[1]],[r[0],lo,r[1]],o)
 }
 function dome(x,z,rx,rz,turn,foot,rise){
  const [cx,cz]=here([[x,z]])[0],m=part.wall(['dome'],4),c=Math.cos(turn),s=Math.sin(turn),n=28,k=5
  const p=(i,j)=>{
   const a=-i/n*Math.PI*2,e=j/k*Math.PI/2,r=Math.cos(e),u=Math.cos(a)*r,v=Math.sin(a)*r,y=Math.sin(e)
   const g=[u/rx,y/rise,v/rz],l=Math.hypot(...g)
   return {at:[cx+u*rx*c-v*rz*s,foot+y*rise,cz+u*rx*s+v*rz*c],n:[(g[0]*c-g[2]*s)/l,g[1]/l,(g[0]*s+g[2]*c)/l],uv:[u*rx/4,v*rz/4]}
  }
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
   const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)]
   quad(...q.map(o=>o.at),{uv:q.map(o=>o.uv),normals:q.map(o=>o.n),layer:m.layer})
  }
  for(let i=0;i<n;i++){const a=p(i,0).at,b=p(i+1,0).at;quad([a[0],foot-1,a[2]],[b[0],foot-1,b[2]],b,a,{colour:WHITE})}
 }
 dome(373,50.8,27.4,12,.07,DRUM+.3,4.6)
 dome(343,138.3,7.8,7.8,0,GARDEN+1,2.6)
 prism(here([[361.1,133.7],[359.6,149],[392.5,152.3],[394.1,137]]),GARDEN,GARDEN+3,{side:['upper',30,GARDEN],top:roof})
 // Plant on the roofs.
 const spots=[[322,-70],[340,-66],[352,-55],[309,-20],[312,-5],[390,-65],[293,100],[297,120],[291,150],[320,168],[350,171],[405,176],[430,120],[432,150],[446,0],[448,-25]]
 for(const [x,z] of spots)for(let k=0;k<3;k++){const q=here([[x+random()*7-3.5,z+random()*7-3.5]])[0];block(q[0],TOP+.7,q[1],1.6+random()*2,1.4,1.3+random()*1.5,k?0xb4b6b7:0x86898b)}
 for(let k=0;k<14;k++){const a=k/14*6.28,q=here([[374+Math.cos(a)*24,50+Math.sin(a)*19]])[0];block(q[0],DRUM+.1,q[1],2.2,1.4,1.7,k&1?0x8b8e90:0xb9bbbb)}
 // Trees of the roof garden.
 for(const [x,z] of [[318,30],[316,48],[320,60],[314,92],[319,120],[330,140],[424,40],[423,62],[338,-32],[424,100]])
  for(let k=0;k<3;k++){const q=here([[x+random()*3-1.5,z+random()*3-1.5]])[0];block(q[0],GARDEN+1.4+k*.9,q[1],2.6-k*.5,1.5,2.6-k*.5,k&1?0x4f6b34:0x5d7a3d)}

 // --- White folded canopy over the northern entrance.
 {
  const y=q=>surface(...q)-base,G=y([395,-95])
  const F=here([[378,-93],[384.5,-98],[401,-98.5],[414,-100],[425,-101],[470,-101.5]]),B=here([[378.5,-77.3],[384.5,-76.6],[401,-75],[411.6,-92],[425,-93.6],[466,-91.3]])
  const hf=[G,11.6,6.6,9.4,6.4,5.6].map((h,i)=>i?G+h:G-.5),hb=[7.6,8.6,7.6,7.4,6.4,5.6].map(h=>G+h)
  for(let i=1;i<F.length;i++){
   const p=(q,h,k)=>[q[0],h+k,q[1]],[a,b,c,d]=[[F[i-1],hf[i-1]],[F[i],hf[i]],[B[i],hb[i]],[B[i-1],hb[i-1]]]
   const tri=(u,v,w,k,colour)=>quad(p(...u,k),p(...v,k),p(...w,k),p(...w,k),{colour})
   tri(b,a,d,.5,WHITE);tri(b,d,c,.5,WHITE);tri(a,b,d,0,0xb3b5b8);tri(b,c,d,0,0xb3b5b8)
   quad(p(...b,0),p(...a,0),p(...a,.5),p(...b,.5),{colour:WHITE})
  }
  const e=[[F.at(-1),hf.at(-1)],[B.at(-1),hb.at(-1)]]
  quad([e[1][0][0],e[1][1],e[1][0][1]],[e[0][0][0],e[0][1],e[0][0][1]],[e[0][0][0],e[0][1]+.5,e[0][0][1]],[e[1][0][0],e[1][1]+.5,e[1][0][1]],{colour:WHITE})
  // Side of the leg that comes down to the paving.
  quad([B[0][0],G-.5,B[0][1]],[F[0][0],G-.5,F[0][1]],[F[0][0],hf[0]+.5,F[0][1]],[B[0][0],hb[0]+.5,B[0][1]],{colour:WHITE})
  for(const [x,z] of [[401,-96.5],[424.5,-99.5],[446,-100],[467,-100]]){
   column(...here([[x,z]])[0],G-1,G+(x<430?6.4:5.7),.75,WHITE,.4)
   buildings.push({x,z,y:base+G+3,w:.9,h:8,d:.9})
  }
  mallWalls(kit,buildings,[[379.5,-78],[379,-93]],base,1)
 }
 finish()

 const world=p=>p.map(([x,z])=>[x+X,z+Z])
 mallWalls(kit,buildings,world(gate),base)
 mallWalls(kit,buildings,world(back),base)
 mallWalls(kit,buildings,world(piece(west1,OPEN,span(west1))),base)
 for(const p of [west2,south,east2,east1])mallWalls(kit,buildings,world(p),base)
 mallWalls(kit,buildings,world(shift(piece(south,P0,P1),3)),base,3)
 for(const [p,flip] of [[pw,false],[pe,true]]){
  const f=[p.at(0,-6),p.at(p.E,-6)],end=[p.at(p.E,-6),p.at(p.E,p.foot)]
  mallWalls(kit,buildings,world(flip?f.reverse():f),base)
  mallWalls(kit,buildings,world(flip?end.reverse():end),base,3)
  for(const [s,o] of [[9,6],[24,6],[9,-3]]){const [x,z]=world([p.at(s,o)])[0];buildings.push({x,z,y:base+8,w:1.2,h:30,d:1.2})}
 }
}

// Offices: two glass slabs, slid past each other, with a slot of balconies between them.
function buildTashkentSummit({T,kit,buildings,surface}){
 const X=434.3,Z=-76.1,yaw=-.0614,base=surface(X,Z),floor=3.95
 const BRONZE=0x6f665f,PALE=0xd9d6cf,STONE=0xb9b1a8,CLEAR=106,NORTH=119,CORE=113.5,LOW=109.5,HIGH=118
 const styles={
  glass:{h:floor*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.5),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){
    mallGlass(p,i*q,k*floor,q,1,'#84aec3');mallGlass(p,i*q,k*floor+1,q,floor-1,'#8fbdd4')
    if(p.random()<.05)p.wall(i*q+q-.28,k*floor+1.1,.24,2.6,'#33434d')
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#64808c')
   for(let k=0;k<4;k++){p.wall(0,k*floor-.04,w,.08,'#64808c');p.wall(0,k*floor+.96,w,.07,'#64808c')}
  }},
  crown:{h:13,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#aa9f94')
   const n=Math.round(w/1.5),q=w/n
   for(let i=0;i<n;i++){p.wall(i*q,0,.12,h,'#776e65');p.wall(i*q+q*.5,0,.06,h,'#8e847a')}
   for(const y of [4.3,8.7])p.wall(0,y,w,.07,'#857b72')
  }},
  named:{h:13,paint:()=>(p,w,h)=>{
   styles.crown.paint()(p,w,h)
   mallText(p,'SUMMIT',w/2,7.6,5.2,'#4a413b','Arial,sans-serif',400)
  }},
  stone:{h:floor*2,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#9c9188')
   for(let y=0;y<h;y+=floor/2)p.wall(0,y,w,.05,'#948a82')
   for(let x=0;x<w;x+=1.5)p.wall(x,0,.05,h,'#948a82')
  }},
  balcony:{h:floor,paint:()=>(p,w,h)=>{
   p.glass(0,0,w,h,'#3a474e',.2,0);p.wall(0,h-.7,w,.7,'#d8d5d0')
  }}
 }
 const part=kit.building({name:'Summit',x:X,y:base,z:Z,yaw,styles}),{quad,wall,face,flat,block,volume,onWall,length,finish}=part
 // North slab with the tall stone crown.
 const a=[-23,29.6,-16.5,-3.6],b=[-29.2,24.6,3.7,16.5],core=[-19.5,21,-5,5]
 for(const s of 'new')face(s,a,-6,CLEAR,['glass'])
 face('s',a,-6,NORTH,['stone'])
 for(const s of 'we')face(s,a,CLEAR,NORTH,['crown'])
 {
  // The name on the north side.
  const m=wall(['named'],30),n=wall(['crown'],13),z=a[2]
  quad([20,CLEAR,z],[-10,CLEAR,z],[-10,NORTH,z],[20,NORTH,z],{layer:m.layer})
  for(const [e,w] of [[29.6,20],[-10,-23]])quad([e,CLEAR,z],[w,CLEAR,z],[w,NORTH,z],[e,NORTH,z],{uv:[[0,0],[(e-w)/13,0],[(e-w)/13,1],[0,1]],layer:n.layer})
 }
 flat(a,NORTH)
 for(let i=0;i<=6;i++)for(const d of [-.45,.45])onWall('n',a,(length('n',a)-1.4)*i/6+.7+d,(CLEAR-6)/2,.26,CLEAR+6,.6,BRONZE)
 // Stone pier beside the slot on the end walls.
 for(const s of 'we')onWall(s,a,s==='w'?length(s,a)-.9:.9,(NORTH-6)/2,1.8,NORTH+6,.35,PALE)

 // South slab: a glass parapet that climbs from west to east.
 for(const s of 'we')face(s,b,-6,s==='w'?LOW:HIGH,['glass'])
 face('n',b,-6,LOW,['stone'])
 {
  const m=wall(['glass'],length('s',b)),z=b[3],v=y=>(y+6)/m.h
  quad([b[0],-6,z],[b[1],-6,z],[b[1],HIGH,z],[b[0],LOW,z],{uv:[[0,0],[m.n,0],[m.n,v(HIGH)],[0,v(LOW)]],layer:m.layer})
  quad([b[1],LOW-3,z-.3],[b[0],LOW-3,z-.3],[b[0],LOW,z-.3],[b[1],HIGH,z-.3],{colour:0x9fb6ba})
  quad([b[1]-.3,LOW-3,b[2]],[b[1]-.3,LOW-3,z],[b[1]-.3,HIGH,z],[b[1]-.3,HIGH,b[2]],{colour:0x9fb6ba})
  quad([b[1],LOW,b[2]],[b[1]-.3,LOW,b[2]],[b[1]-.3,HIGH,b[2]],[b[1],HIGH,b[2]],{colour:PALE})
  // Pale piers between the bays of the south side.
  for(let i=1;i<6;i++){const u=i/6,x=b[0]+(b[1]-b[0])*u,t=LOW+(HIGH-LOW)*u;block(x,(t-6)/2,z+.2,.95,t+6,.4,PALE)}
 }
 flat(b,LOW-3)
 for(const s of 'we')onWall(s,b,s==='w'?.35:length(s,b)-.35,(LOW-6)/2,.7,LOW+6,.5,PALE)
 for(let i=0;i<9;i++)block(-26+i*2.2,LOW-1.6,13.6,1.8,2.6,1.8,i&1?0x54703a:0x66823f)

 // Slot: a stone wall with groups of balconies.
 volume(core,-6,CORE,{any:['stone']})
 for(const [y0,n] of [[floor,3],[floor*8,3],[floor*14,4],[floor*22,6]])for(let k=0;k<n;k++)for(const s of [-1,1]){
  const y=y0+k*floor,x=s<0?-21.2:23
  if(y+floor>CORE)continue
  block(x,y+.25,s<0?.05:-.7,3.6,.5,s<0?7.2:8.6,0xdad6d0);block(s<0?-22.9:24.7,y+1.05,s<0?.05:-.7,.08,1.1,s<0?7.2:8.6,0x8fb0ba)
  const m=wall(['balcony'],7.2),p=s<0?[[-19.55,-3.6],[-19.55,3.7]]:[[21.05,3.6],[21.05,-5]]
  quad([p[0][0],y+.5,p[0][1]],[p[1][0],y+.5,p[1][1]],[p[1][0],y+floor,p[1][1]],[p[0][0],y+floor,p[0][1]],{layer:m.layer})
 }
 block(4,CORE+1.4,0,14,2.8,6,0xe6e4df);block(-2,NORTH+.8,-10,9,1.6,4,0x9da0a1);block(14,NORTH+.8,-10,6,1.6,5,0xb7b9b9)
 // Cleaning crane.
 block(22,NORTH+1.6,-11,.6,3.2,.6,0xc9cccc);block(18,NORTH+3.3,-11,10,.5,.5,0xc9cccc)
 finish()
 const c=Math.cos(yaw),n=Math.sin(yaw)
 for(const [x0,x1,z0,z1] of [a,b,core]){
  const x=(x0+x1)/2,z=(z0+z1)/2
  kit.solid(buildings,{x:X+x*c+z*n,z:Z-x*n+z*c,y:base+10,w:x1-x0,h:40,d:z1-z0,yaw,parts:4})
 }
}

// Fairmont hotel and the Residence tower on their shared podium.
function buildTashkentFairmont({T,kit,buildings,surface}){
 const X=354,Z=224.6,yaw=-.0955,base=surface(X,Z)
 const WHITE=0xeceae6,PALE=0xd2cdc6,FOOT=-6,DECK=22,SKIRT=25,HOTEL=128,HOME=115,f=3.6,r=3.4
 const styles={
  hotel:{h:f*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.4),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){
    mallGlass(p,i*q,k*f,q,.9,'#6d9cbd');mallGlass(p,i*q,k*f+.9,q,f-.9,'#7dabcd',.16)
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.03,0,.06,h,'#587a90')
   for(let k=0;k<4;k++)p.wall(0,k*f-.05,w,.1,'#587a90')
  }},
  // Guest rooms to the north and west: a vent stands open here and there.
  rooms:{h:f*4,paint:()=>(p,w,h)=>{
   styles.hotel.paint()(p,w,h)
   const n=Math.round(w/2.8),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++)if(p.random()<.45)p.wall(i*q+.2,k*f+1.1,.55,2.1,p.random()<.6?'#2e4350':'#d5dee2')
  }},
  homes:{h:r*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/2.75),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){
    mallGlass(p,i*q,k*r,q,r,'#6a93ab')
    p.wall(i*q+.95,k*r+.7,1.1,2.3,'#e1e5e6');p.glass(i*q+1.07,k*r+.82,.86,2.06,'#3f5a6b',.3,.15)
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#596a74')
   for(let k=0;k<4;k++)p.wall(0,k*r-.05,w,.1,'#596a74')
  }},
  dark:{h:r*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.4),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++)mallGlass(p,i*q,k*r,q,r,'#4a6780',.2)
   for(let i=0;i<=n;i++)p.wall(i*q-.03,0,.06,h,'#3c4f5d')
   for(let k=0;k<4;k++)p.wall(0,k*r-.06,w,.12,'#3c4f5d')
  }},
  crown:{h:17,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#b9b4ad')
   const n=Math.round(w/.7),q=w/n
   for(let i=0;i<n;i++)p.wall(i*q,0,q*.35,h,'#8d8881')
   p.wall(0,h/2,w,.07,'#a59f97')
  }},
  script:{h:17,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#c6c1ba')
   for(let i=0;i<=8;i++)p.wall(i*w/8-.03,0,.06,h,'#b9b3aa')
   for(let k=0;k<5;k++)p.wall(0,k*h/5,w,.05,'#b9b3aa')
   mallText(p,'Fairmont',w/2,9.6,2.9,'#2f2c2a','"Segoe Script","Brush Script MT",cursive',700)
   mallText(p,'TASHKENT',w/2,6.1,1.3,'#2f2c2a')
  }},
  residence:{h:12,paint:()=>(p,w,h)=>{
   styles.crown.paint()(p,w,h)
   mallText(p,'RESIDENCE',w/2,6.3,3,'#3a3531')
  }},
  bar:{h:4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/3.4),q=w/n
   for(let i=0;i<n;i++)p.glass(i*q,0,q,h,'#4f6f86',.3,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.2,0,.4,h,'#d8d4cd')
  }},
  // One bay of the street front: shops, a window and a gilded screen of pyramids.
  bay:{h:28,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#eceae6')
   for(let i=0;i<4;i++)for(let k=0;k<3;k++)p.glass(i*w/4,k*3.5,w/4,3.5,p.random()<.2?'#b99c6a':'#5b767c',.35,0)
   for(let i=0;i<=4;i++)p.wall(i*w/4-.06,0,.12,10.5,'#383d3f')
   p.wall(0,6.9,w,.14,'#383d3f')
   const l=1.1,m=w-2.2
   for(let i=0;i<6;i++)p.glass(l+i*m/6,12.2,m/6,5,'#6f9cb6',.35,0)
   for(let i=0;i<=6;i++)p.wall(l+i*m/6-.04,12.2,.08,5,'#4a5c66')
   p.wall(l,14.6,m,.08,'#4a5c66')
   const g=p.a,t=(c,...q)=>{g.fillStyle=c;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[2],q[3]);g.lineTo(q[4],q[5]);g.fill()}
   for(let i=0;i<8;i++)for(let k=0;k<7;k++){
    const u=m/8,v=1.15,x=l+i*u,y=17.4+k*v,cx=x+u/2,cy=y+v/2
    t('#8f7a4f',x,y,x+u,y,cx,cy);t('#c9b27e',x+u,y,x+u,y+v,cx,cy);t('#eadcae',x+u,y+v,x,y+v,cx,cy);t('#b39c69',x,y+v,x,y,cx,cy)
   }
  }},
  curtain:{h:28,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.5),q=w/n
   for(let k=0;k<8;k++)for(let i=0;i<n;i++)mallGlass(p,i*q,k*3.5,q,3.5,'#8fbcb0')
   for(let i=0;i<=n;i++)p.wall(i*q-.04,0,.08,h,'#dfe6e2')
   for(let k=0;k<8;k++)p.wall(0,k*3.5-.04,w,.08,'#c5d2cd')
  }},
  stripes:{h:28,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e5dccb')
   for(let i=0;i<4;i++){for(let k=0;k<8;k++)p.glass(i*w/4+.5,k*3.5,w/8,3.5,'#41627f',.3,0);p.wall(i*w/4+.5+w/16-.05,0,.1,h,'#2f4354')}
  }},
  poster:{h:28,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#f0eeea');p.wall(1.2,8,w-2.4,17,'#5f8f9a')
   const g=p.a
   for(const [x,y,s,c] of [[.5,18,2.6,'#e7d9c4'],[.42,14,2.2,'#d9785f'],[.62,12,1.7,'#f2efe8'],[.4,20.5,1.5,'#2f4b57']]){g.fillStyle=c;g.beginPath();g.arc(w*x,y,s,0,7);g.fill()}
  }},
  lower:{h:20,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.6),q=w/n
   for(let k=0;k<5;k++)for(let i=0;i<n;i++)p.glass(i*q,k*4,q,4,'#587a80',.35,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.04,0,.08,h,'#2f3a3d')
   for(let k=0;k<5;k++)p.wall(0,k*4-.05,w,.1,'#2f3a3d')
  }},
  ribbed:{h:7,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#eceae6');for(let x=0;x<w;x+=.75)p.wall(x,0,.2,h,'#bcbab6')}}
 }
 const part=kit.building({name:'Fairmont Tashkent and Residence',x:X,y:base,z:Z,yaw,styles})
 const {quad,wall,face,flat,block,volume,onWall,length,rounded,curve,band,cap,finish}=part
 // Panel on a long side: u0 and u1 are local x.
 const panel=(side,u0,u1,lo,hi,style,from,z)=>{
  const m=wall([style],Math.abs(u1-u0)),v=y=>(y-from)/m.h,[l,k]=side==='s'?[u0,u1]:[u1,u0]
  quad([l,lo,z],[k,lo,z],[k,hi,z],[l,hi,z],{uv:[[0,v(lo)],[m.n,v(lo)],[m.n,v(hi)],[0,v(hi)]],layer:m.layer})
 }

 // --- Podium.
 const x0=-58,x1=81.5,hz=13.5
 for(const [a,b,n] of [[x0,0,5],[26,x1,5]])for(let i=0;i<n;i++)panel('n',a+(b-a)*i/n,a+(b-a)*(i+1)/n,FOOT,DECK,'bay',FOOT,-hz)
 panel('n',0,26,FOOT,DECK-3,'curtain',FOOT,-hz+1.5)
 flat([0,26,-hz,-hz+1.5],DECK-3)
 for(const [x,s] of [[0,1],[26,-1]]){const q=[[x,-hz+1.5],[x,-hz]];if(s<0)q.reverse();quad([q[0][0],FOOT,q[0][1]],[q[1][0],FOOT,q[1][1]],[q[1][0],DECK,q[1][1]],[q[0][0],DECK,q[0][1]],{colour:WHITE})}
 panel('s',x0,-48,FOOT,DECK,'poster',FOOT,hz);panel('s',-48,-26,FOOT,DECK-3.5,'stripes',FOOT,hz)
 panel('s',-26,62,FOOT,DECK-3.5,'curtain',FOOT,hz)
 const cream={colour:0xe9dfcd}
 quad([62,FOOT,hz],[x1,FOOT,hz],[x1,DECK,hz],[62,DECK,hz],cream);quad([x1,FOOT,hz],[x1,FOOT,-hz],[x1,DECK,-hz],[x1,DECK,hz],cream)
 {const m=wall(['curtain'],18),x=x1+.08;quad([x,FOOT,9],[x,FOOT,-9],[x,DECK-3.5,-9],[x,DECK-3.5,9],{uv:[[0,0],[1,0],[1,24.5/m.h],[0,24.5/m.h]],layer:m.layer})}
 quad([-48,DECK-3.5,hz],[62,DECK-3.5,hz],[62,DECK,hz],[-48,DECK,hz],{colour:WHITE})
 flat([x0,x1,-hz+1.5,hz],DECK);flat([x0,0,-hz,-hz+1.5],DECK);flat([26,x1,-hz,-hz+1.5],DECK)
 for(const z of [hz,-hz])block((x0+x1)/2,DECK+.5,z-Math.sign(z)*.2,x1-x0,1,.5,WHITE)
 block(x1-.2,DECK+.5,0,.5,1,hz*2,WHITE)
 // Continuous canopy over the shops.
 block((x0+x1)/2,4.95,-hz-1.7,x1-x0,.55,3.4,WHITE);block((x0+x1)/2,4.6,-hz-1.6,x1-x0-.4,.2,3.1,0x3b3d3f)
 // Garden between the towers.
 for(let i=0;i<26;i++)block(4+part.random()*20,DECK+.9,-9+part.random()*19,2+part.random()*2,1.6+part.random()*1.6,2+part.random()*2,i%4?0x587539:0x74803f)

 // Rounded west end: shops, an open terrace, and the pool above it.
 const end=(west,east,half,r)=>{
  const path=[{x:east,z:-half,nx:0,nz:-1,s:0}],arc=(z,from)=>{for(let i=0;i<=8;i++){const a=from-i/8*Math.PI/2,c=Math.cos(a),n=Math.sin(a);path.push({x:west+r+c*r,z:z+n*r,nx:c,nz:n,s:0})}}
  arc(r-half,-Math.PI/2);arc(half-r,Math.PI);path.push({x:east,z:half,nx:0,nz:1,s:0})
  for(let i=1;i<path.length;i++)path[i].s=path[i-1].s+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z)
  return path
 }
 const lower=end(-82,x0,hz,9),recess=end(-78.5,x0,hz-3,7),pool=end(-75,x0+2,hz-.9,8.5),shut=q=>[...q,{...q[0]}]
 curve(lower,FOOT,13.4,['lower']);band(lower,3.4,1.5,.35,WHITE);band(lower,10.9,2.6,.45,WHITE);cap(shut(lower),13.45,0xb7aa98)
 band(lower,13.5,1,.02,0xa9c0c4)
 curve(recess,13.4,16.4,['lower'])
 curve(pool,16.4,22.8,['ribbed']);band(pool,22.6,.45,.25,WHITE);cap(shut(pool),22.9,0xb39a78)
 // Underside of the pool deck, which overhangs the terrace.
 for(let i=1;i<pool.length;i++){const a=pool[i-1],b=pool[i];quad([-60,16.4,0],[b.x,16.4,b.z],[a.x,16.4,a.z],[a.x,16.4,a.z],{colour:0xd8d4cc,normals:Array(4).fill([0,-1,0])})}
 quad([-73.6,23,8.5],[-66,23,8.5],[-66,23,-8.5],[-73.6,23,-8.5],{colour:0x2fa3ad})
 for(let i=0;i<6;i++){block(-63.6,24.6,-9+i*3.6,2.2,.12,2.2,0xf0ece2);block(-63.6,23.8,-9+i*3.6,.1,1.6,.1,0xcfcac0)}
 for(let i=0;i<8;i++)block(-79+i%2*2.4,14.2,-7+i*2,1.3,.9,1.3,0x6f655a)

 // Hotel drive on the south side.
 block(38.5,6.1,hz+4.7,47,.7,9.4,WHITE);block(38.5,6.55,hz+4.7,45.5,.25,8,0x5f6b35)
 const posts=[17,27.5,38.5,49.5,60]
 for(const x of posts)block(x,0,hz+8.4,.7,12,.7,WHITE)

 // --- Fairmont tower.
 const h=[-54.1,1.5,-11.5,10.7],skirt=rounded(30.2,13.3,4,-26.3,-.3,5,2)
 curve(skirt,DECK-.5,SKIRT,null,WHITE);cap(skirt,SKIRT,0xc9c5bd);band(skirt,DECK+1,.35,.12,0xa9a7a3)
 const C=111,S=107
 for(const s of 'nw')face(s,h,SKIRT-1,s==='w'?S:C,['rooms'])
 for(const s of 'se')face(s,h,SKIRT-1,C,['hotel'])
 face('w',h,S,C,['bar'])
 for(const s of 'senw')face(s,h,C,HOTEL,['crown'])
 onWall('w',h,length('w',h)/2,S,length('w',h),.5,.25,PALE);onWall('w',h,length('w',h)/2,C,length('w',h),.6,.3,PALE)
 // Name on the south side, on a smooth panel between two white fins; the initial faces west.
 panel('s',-33,-15,C,HOTEL,'script',C,h[3]+.25)
 for(const x of [-33,-15])block(x,C+7.5,h[3]+.4,.7,16.5,.8,WHITE)
 // Corner piers and the long joint in the south side.
 for(const [x,z] of [[h[0],h[3]],[h[0],h[2]],[h[1],h[3]],[h[1],h[2]]])block(x,(SKIRT+HOTEL)/2,z,.7,HOTEL-SKIRT,.7,WHITE)
 for(const x of [-43.4,-8.6])block(x,(SKIRT+HOTEL)/2,h[3]+.15,.6,HOTEL-SKIRT,.45,WHITE)
 // Staggered light fins.
 for(let i=0;i<9;i++)for(let k=0;k<6;k++){const y=SKIRT+5+k*14+(i%3)*3.6;if(y+8<C)block(-40+i*3.55,y+4.4,h[3]+.25,.32,8.8,.5,0xe4e3df)}
 for(const x of [-46,-36,-26,-16,-6])block(x,C+5,h[2]-.2,.55,11,.5,0xb3aea6)
 volume([-49,-3,-7.5,7],HOTEL-.2,HOTEL+.3,{any:['bar']})
 // Helipad and lift room.
 block(-22,HOTEL+4.2,0,17,.5,13,0x4d7a5c)
 for(const x of [-29,-22,-15])for(const z of [-5,5])block(x,HOTEL+2,z,.4,4,.4,0x6b6f70)
 block(-37,HOTEL+2,0,6,4.4,7,0x8d9294)
 for(let i=0;i<7;i++)block(-44+i*6,HOTEL+1.1,-9.8,.15,2.6,.15,0x5b5f61)
 block(-26,HOTEL+2.4,-9.8,36,.15,.15,0x5b5f61)

 // --- Residence tower.
 const t=[26.4,80.6,-11.6,11.2],K=103,low=rounded(27.6,12.2,2,53.5,-.2,4,2)
 curve(low,DECK-.5,DECK+1.6,null,WHITE);cap(low,DECK+1.6,0xb9b5ad)
 for(const s of 'nw')face(s,t,DECK,K,['homes'])
 for(const s of 'se')face(s,t,DECK,K,['dark'])
 for(const s of 'new')face(s,t,K,HOME,['crown'])
 panel('s',t[0],41,K,HOME,'crown',K,t[3]);panel('s',41,67,K,HOME,'residence',K,t[3]);panel('s',67,t[1],K,HOME,'crown',K,t[3])
 flat(t,HOME)
 for(const s of 'sn'){const n=20;for(let i=0;i<=n;i++)onWall(s,t,.15+(length(s,t)-.3)*i/n,(DECK+K)/2,.24,K-DECK,s==='s'?.5:.35,s==='s'?0xaeb7bd:0xc6cbcd)}
 for(let i=0;i<=6;i++)onWall('w',t,.15+(length('w',t)-.3)*i/6,(DECK+K)/2,.2,K-DECK,.35,0xaeb7bd)
 for(const s of 'senw')onWall(s,t,length(s,t)/2,K,length(s,t)+.4,.4,.3,0x4a4d50)
 block(53,HOME+1.4,0,20,2.8,9,0x9ea1a2);block(66,HOME+2.4,3,.8,4.8,.8,0xc8a22c);block(62,HOME+4.8,3,10,.6,.6,0xc8a22c)
 finish()

 const c=Math.cos(yaw),n=Math.sin(yaw)
 for(const [a,b,w] of [[-82,-78,16],[-79,-75.5,22],[-76.5,x1,hz*2]])
  kit.solid(buildings,{x:X+(a+b)/2*c,z:Z-(a+b)/2*n,y:base+10,w:b-a,h:40,d:w,yaw,parts:Math.ceil((b-a)/14)})
 for(const x of posts){const z=hz+8.4;buildings.push({x:X+x*c+z*n,z:Z-x*n+z*c,y:base+3,w:.8,h:12,d:.8,angle:yaw})}
}
