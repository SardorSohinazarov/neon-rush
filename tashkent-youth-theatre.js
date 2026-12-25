// Youth Theatre of Uzbekistan, in one building with the Navoiy Literature Museum (Navoiy street 55).
// Outline and wing heights © OpenStreetMap contributors (ODbL). The street front, its courtyard
// and the heights of the main block follow photographs, scaled by the 41.6 m between the wings.
// No photographs were found of the long side arms, the ends of the wings and the hall behind:
// those are plain walls in the same manner. Uses saroyGround and saroyCopies of tashkent-saroy.js.
function buildTashkentYouthTheatre({T,kit,buildings,surface}){
 // Middle of the front between the wings; x east, z south, y from the floor of the portico.
 const X=651.9,Z=-369.2,yaw=-.0912,cos=Math.cos(yaw),sin=Math.sin(yaw),STAIR=1.75
 const world=(x,z)=>[X+x*cos+z*sin,Z-x*sin+z*cos],base=surface(...world(0,-17))+.3+STAIR,land=(x,z)=>surface(...world(x,z))-base
 const BAY=41.6/15,IN=20.8,OUT=34.66,WHITE=0xeeebe2,YELLOW=0xd8b05a,DARK=0x23211f,STONE=0x6f6d6a,TIN=0x94968f
 const ashlar=(p,w,h)=>{p.wall(0,0,w,h,'#d8b05a');for(let y=.45;y<h;y+=.45)p.wall(0,y,w,.025,'#c09a48')}
 const pane=(p,x,y,w,h,n=2,rows=2)=>{
  p.wall(x-.09,y-.09,w+.18,h+.18,'#d9d3c0')
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++)p.glass(x+i*w/n+.03,y+j*h/rows+.03,w/n-.06,h/rows-.06,'#6d7f88',.45,.12)
 }
 const styles={
  // Three storeys of one bay between the white pilasters.
  lower:{h:10.7,paint:()=>(p,w,h)=>{ashlar(p,w,h);for(const [y,k] of [[.95,1.6],[4.45,2.1],[8.05,1.45]])pane(p,w/2-.72,y,1.44,k)}},
  // Top storey: narrow window in a carved frame.
  upper:{h:3.8,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#d8b05a')
   const x=w/2-.95,y=.25,W=1.9,H=3.2
   p.wall(x,y,W,H,'#eae6da')
   for(let i=0;i<9;i++)for(const q of [y+.08,y+H-.26])p.wall(x+.08+i*.2,q,.12,.18,'#c9c3b3')
   for(let j=0;j<15;j++)for(const q of [x+.08,x+W-.24])p.wall(q,y+.1+j*.2,.16,.12,'#c9c3b3')
   p.wall(x+.33,y+.33,W-.66,H-.66,'#d8b05a');pane(p,w/2-.4,y+.55,.8,2.1)
  }},
  // Frieze with a small vent, white ledge, open brackets under the cornice.
  attic:{h:2.5,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#d8b05a');p.wall(w/2-.12,.45,.24,.38,'#4c4639');p.wall(0,1.2,w,.16,'#eeebe2')
   p.wall(0,1.36,w,.95,'#b98f42');for(const x of [0,w/2])p.wall(x,1.36,.26,.95,'#eeebe2');p.wall(0,2.3,w,.2,'#eeebe2')
  }},
  // Back of the portico: glazing over reliefs, doors or notice boards below.
  porch:{h:10.7,paint:({door})=>(p,w,h)=>{
   ashlar(p,w,h)
   pane(p,.28,7.7,w-.56,1.9,4,2);pane(p,.28,4.6,w-.56,2.2,3,2)
   if(door==='side')pane(p,.4,.5,w-.8,3,3,2)
   else{
    p.wall(w/2-.6,3.1,1.2,1.2,'#eae6da');p.wall(w/2-.45,3.25,.9,.9,'#bdb7a8');p.wall(w/2-.25,3.4,.5,.55,'#e4e0d4')
    if(door){p.wall(w/2-.75,0,1.5,2.7,'#5a3a22');for(const x of [-.6,.08])p.glass(w/2+x,.9,.52,1.5,'#4c5a60',.4,0)}
    else{p.wall(w/2-.55,1.9,1.1,.65,'#23262a');p.wall(w/2-.8,.4,1.6,1.1,'#c89f4c')}
   }
  }},
  arm:{h:3.2,paint:()=>(p,w,h)=>{ashlar(p,w,h);pane(p,w/2-.72,.85,1.44,1.7)}},
  plain:{h:3.6,paint:()=>ashlar},
  board:{h:4.2,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#6f716b');p.wall(0,0,.03,h,'#5d5f5a')}}
 }
 const {root,quad,wall,flat,block,band,curve,cap,sign,finish}=kit.building({name:'Youth Theatre',x:X,y:base,z:Z,yaw,styles}),ground=saroyGround(T,root,-20)
 // Wall from a to b, left to right for someone outside, with n equal bays.
 function panel(a,b,lo,hi,style,n=1,options={}){
  const m=wall([style,options],Math.hypot(b[0]-a[0],b[1]-a[1])/n),v=(hi-lo)/styles[style].h
  quad([a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]],{uv:[[0,0],[n,0],[n,v],[0,v]],layer:m.layer})
 }
 const around=([x0,x1,z0,z1])=>({n:[[x1,z0],[x0,z0]],s:[[x0,z1],[x1,z1]],e:[[x1,z1],[x1,z0]],w:[[x0,z0],[x0,z1]]})
 function mass(box,lo,hi,style,bay,sides='nsew',cornice=.45){
  const [x0,x1,z0,z1]=box
  for(const s of sides){const [a,b]=around(box)[s],w=Math.hypot(b[0]-a[0],b[1]-a[1]);panel(a,b,lo,hi,style,Math.max(1,Math.round(w/bay)))}
  flat(box,hi+.3)
  for(const z of [z0,z1])block((x0+x1)/2,hi+.15,z,x1-x0+cornice*2,.35,cornice*2,WHITE)
  for(const x of [x0,x1])block(x,hi+.15,(z0+z1)/2,cornice*2,.35,z1-z0+cornice*2,WHITE)
 }
 const footing=([x0,x1,z0,z1],to=0)=>block((x0+x1)/2,to/2-3,(z0+z1)/2,x1-x0+.3,to+6,z1-z0+.3,DARK)

 // --- Main block.
 const P=3.5*BAY,main=[-OUT,OUT,0,15.8]
 for(const s of [-1,1]){const a=s>0?IN:-P,b=s>0?P:-IN;panel([a,0],[b,0],0,10.7,'lower',4)}
 for(let i=0;i<7;i++)panel([P-i*BAY,3],[P-(i+1)*BAY,3],0,10.7,'porch',1,{door:i===0||i===6?'side':i>1&&i<5})
 panel([-P,3],[-P,0],0,10.7,'plain');panel([P,0],[P,3],0,10.7,'plain')
 flat([-P,P,0,3],10.7,false,YELLOW)
 for(const s of ['e','w']){const [a,b]=around(main)[s];panel(a,b,0,10.7,'lower',6)}
 panel([-OUT,15.8],[OUT,15.8],0,10.7,'lower',25)
 for(const [s,n] of [['n',25],['s',25],['e',6],['w',6]]){const [a,b]=around(main)[s];panel(a,b,10.7,14.5,'upper',n);panel(a,b,14.5,17,'attic',n)}
 flat(main,17.05);footing(main)
 for(const [z,s] of [[0,-1],[15.8,1]]){
  block(0,10.55,z+s*.3,2*OUT+1.2,.35,.8,WHITE);block(0,17,z+s*.25,2*OUT+1,.22,.9,WHITE)
  for(let i=0;i<=25;i++)block(-OUT+i*2*OUT/25,12.65,z+s*.08,.56,3.75,.2,WHITE)
 }
 for(const s of [-1,1]){block(s*(OUT+.3),10.55,7.9,.8,.35,15.8,WHITE);block(s*(OUT+.25),17,7.9,.9,.22,15.8,WHITE)}
 // Ledge broken forward over every column.
 for(let i=0;i<=15;i++)block(-IN+i*BAY,10.62,-.55,1.5,.3,.9,WHITE)
 // Board with the name.
 for(const [a,b] of [[[11.6,.9],[-11.6,.9]],[[-11.6,3.4],[11.6,3.4]]])panel(a,b,17,21.2,'board',16)
 panel([11.6,3.4],[11.6,.9],17,21.2,'board',2);panel([-11.6,.9],[-11.6,3.4],17,21.2,'board',2);flat([-11.6,11.6,.9,3.4],21.2,true,TIN)
 sign(g=>{
  g.fillStyle='#f4f4ef';g.textAlign='center';g.font='600 92px Arial,sans-serif'
  g.fillText('ALISHER NAVOIY NOMIDAGI',512,112,860);g.fillText('DAVLAT ADABIYOT MUZEYI',512,222,860)
 },0,19.45,.6,3.8,'n')

 // --- Columns of the portico and pilasters, all with the same capital.
 const columns=[],plinths=[],capitals=[]
 const order=(x,z,round)=>{
  if(round)columns.push([x,.9,z,0,1,8.4,1]);else block(x,5.1,z,.62,8.4,.34,WHITE)
  plinths.push([x,0,z,Math.PI/4,1,.95,round?1:.8]);capitals.push([x,9.3,z,Math.PI/4,1,1,round?1:.8])
  block(x,10.24,z,.5,.5,.5,WHITE)
 }
 for(let i=0;i<8;i++)order(P-i*BAY,-.25,true)
 for(const s of [-1,1]){
  for(let i=1;i<4;i++)order(s*(P+i*BAY),-.12)
  for(let i=0;i<4;i++)order(s*(IN+.6+i*(OUT-IN-1.2)/3),-11.7)
 }

 // --- Wings with a half-round porch on the courtyard side.
 for(const s of [-1,1]){
  const box=s>0?[IN,OUT,-11.6,0]:[-OUT,-IN,-11.6,0],cx=s*IN,cz=-5.8
  mass(box,0,10.7,'lower',2.9,'ew');panel(...around(box).n,0,10.7,'lower',3);footing(box)
  block(s*(IN+OUT)/2,11.25,-6.5,OUT-IN+.1,1,10.2,YELLOW);block(s*(IN+OUT)/2,11.8,-6.5,OUT-IN+.7,.18,10.8,WHITE)
  const arc=r=>{const out=[];for(let i=0;i<=14;i++){const a=(i/14-.5)*Math.PI,nx=-s*Math.cos(a),nz=s*Math.sin(a);out.push({x:cx+nx*r,z:cz+nz*r,nx,nz,s:r*i/14*Math.PI})}return out}
  curve(arc(2.75),5.8,7.4,null,YELLOW)
  band(arc(2.75),5.8,.3,.2,WHITE);band(arc(2.75),7.3,.18,.18,WHITE);cap(arc(2.75),7.3,STONE)
  // The ceiling is seen from below.
  const under=arc(2.75);for(let i=1;i<under.length;i++)quad([cx,5.8,cz],[under[i-1].x,5.8,under[i-1].z],[under[i].x,5.8,under[i].z],[cx,5.8,cz],{colour:YELLOW,normals:Array(4).fill([0,-1,0])})
  curve(arc(3.1),-3,0,null,DARK);cap(arc(3.1),.01,STONE)
  for(const a of [-1.2,-.42,.42,1.2])columns.push([cx-s*Math.cos(a)*2.4,0,cz+s*Math.sin(a)*2.4,0,.66,5.8,.66])
 }

 // --- Side arms, their southern legs and corner pavilions, and the hall behind.
 // The ground falls away to the west, which shows one storey more there.
 const W=-3.4,E=-.2,TOP=6.2
 mass([-79.1,-OUT,-4.4,12.3],W,TOP,'arm',2.9);mass([-79.1,-64.4,12.3,34],W,TOP,'arm',2.9,'sew')
 mass([-77.8,-70.8,-4.8,2],W,TOP+3.2,'arm',2.9)
 mass([OUT,73.9,-4.6,11],E,TOP,'arm',2.9);mass([60.5,74.4,11,26.4],E,TOP,'arm',2.9,'sew')
 mass([66.4,73.5,-5,2],E,TOP+3.2,'arm',2.9)
 for(const b of [[-79.1,-OUT,-4.4,12.3],[-79.1,-64.4,12.3,34]])footing(b,W);for(const b of [[OUT,73.9,-4.6,11],[60.5,74.4,11,26.4]])footing(b,E)
 const hall=[-22.7,13.2,15.8,64]
 mass(hall,0,7.4,'plain',6,'sew');footing(hall)
 for(let z=20;z<64;z+=5.4)for(const x of [-22.8,13.3])block(x,3.7,z,.3,7.4,.7,WHITE)

 // --- Terrace, wide stairs between dark granite blocks, paved court.
 block(0,-2,-2.3,2*IN,4,4.6,STONE)
 for(const s of [-1,1])block(s*(13+IN)/2,-2,-6.3,IN-13,4,3.4,DARK)
 for(let i=0;i<9;i++)block(0,-2.2-(i+1)*.175/2+.1,-4.6-i*.36-.18,26,4.4-(i+1)*.175,.36,i%2?0x77756f:0x6b6964)
 block(0,-STAIR-1.5,-12.4,2*IN+4,3,9.2,0x8f8a83)
 for(let i=0;i<3;i++)block(0,-STAIR-1.5-(i+1)*.14,-17.2-i*.4,2*IN+4,3,.4,0x7b7872)
 for(const x of [10.4,12.6]){for(let i=0;i<4;i++)block(x,-.6-i*.5,-4.8-i*1,.05,1.9,.05,0xb9bcbe)}
 ground.rect(-24,24,-20.7,-18.3,land,0xa39c90)
 ground.finish()
 finish()
 const white=new T.MeshStandardMaterial({color:WHITE,roughness:.8}),black=new T.MeshStandardMaterial({color:DARK,roughness:.4})
 saroyCopies(T,root,new T.CylinderGeometry(.35,.42,1,14,1,true).translate(0,.5,0),white,columns)
 saroyCopies(T,root,new T.CylinderGeometry(.5,.78,1,4,1).translate(0,.5,0),black,plinths)
 saroyCopies(T,root,new T.CylinderGeometry(.82,.42,.75,4,1).translate(0,.375,0),white,capitals)

 const solid=([x0,x1,z0,z1],lo,hi)=>{const [x,z]=world((x0+x1)/2,(z0+z1)/2);kit.solid(buildings,{x,z,y:base+(lo+hi)/2,w:x1-x0,h:hi-lo,d:z1-z0,yaw,parts:Math.ceil((x1-x0)/9)})}
 solid(main,-6,17);solid([-IN,IN,-8,0],-5,-.2);solid([-IN-2,IN+2,-17,-8],-5,-STAIR);solid(hall,-6,7.4)
 for(const s of [-1,1])solid(s>0?[IN,OUT,-11.6,0]:[-OUT,-IN,-11.6,0],-6,11.5)
 solid([-79.1,-OUT,-4.4,12.3],-7,TOP);solid([-79.1,-64.4,12.3,34],-7,TOP);solid([OUT,73.9,-4.6,11],-6,TOP);solid([60.5,74.4,11,26.4],-6,TOP)
}
