// The green city bus of Tashkent: Mercedes-Benz Conecto LF, 12 m, three doors. Modelled from photographs
// of buses in the city; the main sizes are those of the real one, the rest is measured off the photographs.
// Forward is -Z, the doors are on the right (+X). tashkent-traffic.js drives it.
// kind: 0 paint, 1 glass, 2 matt, 3 metal, 4 tail lamp, 5 gloss in its own colour, 6 lit sign, 7 headlamp;
// +.25 is an indicator.
function tashkentBusModel(T,{number,lines,lit}){
 const {hypot,min,max,abs,sqrt,sin,cos,PI}=Math
 const LONG=11.95,HALF=1.275,TOP=2.95,LOW=.3,ROUND=.2,SILL=1.24,FRONT=-3.27,REAR=2.575,RADIUS=.48
 const paint=(kind,hex)=>({kind,c:new T.Color(hex)})
 const GREEN=paint(5,0x5fbd06),WHITE=paint(5,0xe9ecec),BLACK=paint(5,0x15171a),GLASS=paint(1,0),RUBBER=paint(2,0x111213),DARK=paint(2,0x08090a),SEAM=paint(2,0x2f5a0c)
 const GREY=paint(5,0x70777b),RAIL=paint(5,0x9fb3b0),SHADE=paint(5,0x4c5558),SILVER=paint(3,0xc4c9cc),LAMP=paint(7,0xdfe8ee),AMBER=paint(5.25,0xe07a12),RED=paint(4,0xa80d12)
 // Letters of the signs, seven rows of five dots.
 const FONT={0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'eh161he',4:'26aiv22',5:'vgu11he',6:'68guhhe',7:'v124888',8:'ehhehhe',9:'ehhf12c',A:'ehhvhhh',C:'ehggghe',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',G:'ehgnhhf',H:'hhhvhhh',I:'e44444e',K:'hikokih',L:'ggggggv',M:'hrllhhh',O:'ehhhhhe',P:'uhhuggg',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',Y:'hhha444',Z:'v1248gv',"'":'4480000','-':'000e000',' ':'0000000'}

 // Half of the outline seen from above, from the middle of the front to the middle of the back.
 const outline=[]
 for(let i=0;i<=20;i++){const x=i/20*1.06;outline.push([x,-LONG/2+.07*(x/1.06)**2])}
 for(let i=1;i<=14;i++){const a=i/14*PI/2;outline.push([1.06+.215*sin(a),-LONG/2+.07+.3*(1-cos(a))])}
 for(let i=0;i<=14;i++){const a=i/14*PI/2;outline.push([1.075+.2*cos(a),LONG/2-.03-.22*(1-sin(a))])}
 for(let i=1;i<=10;i++){const x=1.075*(1-i/10);outline.push([x,LONG/2-.03*(x/1.075)**2])}
 const run=[0]
 for(let i=1;i<outline.length;i++)run.push(run[i-1]+hypot(outline[i][0]-outline[i-1][0],outline[i][1]-outline[i-1][1]))
 const END=run.at(-1),along=(s,k)=>{const q=min(END,abs(s));let i=1;while(i<run.length-1&&run[i]<q)i++;const t=(q-run[i-1])/(run[i]-run[i-1]);return outline[i-1][k]+(outline[i][k]-outline[i-1][k])*t}
 const find=(k,v,from,to)=>{for(let i=from;i<to;i++){const a=outline[i][k],b=outline[i+1][k];if((v-a)*(v-b)<=0&&a!==b)return run[i]+(run[i+1]-run[i])*(v-a)/(b-a)}return v}
 // The same place along the outline for a point on the front, a side and the back.
 const ahead=x=>Math.sign(x)*find(0,min(1.274,abs(x)),0,34)
 const beside=z=>find(1,z,0,49)
 const behind=x=>Math.sign(x)*(END-find(0,min(1.274,abs(x)),35,outline.length-1))
 // The skin: s along the outline (right side positive), y up.
 function smooth(s,y){
  const e=.004,sign=s<0?-1:1,a=max(0,abs(s)-e),b=min(END,abs(s)+e)
  const tx=along(b,0)-along(a,0),tz=along(b,1)-along(a,1),l=hypot(tx,tz)||1,nx=tz/l,nz=-tx/l
  // Rounded into the roof, drawn in a little under the bumpers; the windscreen leans back.
  const up=max(0,y-(TOP-ROUND)),inset=ROUND-sqrt(max(0,ROUND*ROUND-up*up))+max(0,.42-y)*.25
  const lean=nz<0?-nz*(max(0,y-1)*.055-(y<.56?.035:max(0,.6-y)*.9)):-max(0,nz)*(y<.66?-.03:max(0,y-1.4)*.03)
  return [sign*(along(s,0)-nx*inset),y,along(s,1)-nz*inset+lean]
 }
 const met=new Map()
 function normalAt(s,y){
  const k=Math.round(s*1e5)*1e6+Math.round(y*1e5)
  if(!met.has(k))met.set(k,slope(s,y))
  return met.get(k)
 }
 function slope(s,y){
  const e=.012,a=smooth(max(-END,s-e),y),b=smooth(min(END,s+e),y),c=smooth(s,max(LOW,y-e)),d=smooth(s,min(TOP-.002,y+e))
  const u=b.map((v,i)=>v-a[i]),v=d.map((q,i)=>q-c[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
  return n.map(q=>-q/l)
 }

 // Cut a convex shape out of a list of convex pieces and give it its own paint.
 const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2
 function half(p,a,b,keep){
  const out=[],side=q=>keep*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))
  p.forEach((q,i)=>{
   const r=p[(i+1)%p.length],m=side(q),n=side(r)
   if(m>=0)out.push(q)
   if(m*n<0){const t=m/(m-n);out.push([q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t])}
  })
  return out.length>2&&abs(area(out))>2e-6?out:null
 }
 function cut(pieces,shape,m){
  if(area(shape)<0)shape=[...shape].reverse()
  const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys)
  return pieces.flatMap(q=>{
   if(q.p.every(p=>p[0]<=x0)||q.p.every(p=>p[0]>=x1)||q.p.every(p=>p[1]<=y0)||q.p.every(p=>p[1]>=y1))return [q]
   const out=[]
   let rest=q.p
   for(let i=0;i<shape.length&&rest;i++){
    const a=shape[i],b=shape[(i+1)%shape.length],off=half(rest,a,b,-1)
    if(off)out.push({...q,p:off})
    rest=half(rest,a,b,1)
   }
   if(!rest)return [q]
   if(m)out.push({...q,p:rest,m})
   return out
  })
 }

 function build(level){
  const fine=level===0,near=level<2,v=[],index=[],ORIGIN=[0,0,0,0]
  const corner=(p,n,m,axle)=>v.push([...p,...n,m.c.r,m.c.g,m.c.b,m.kind,...axle])-1
  // Every polygon faces the way its normals point.
  function face(points,normals,m,axle=ORIGIN){
   const [a,b,c]=[points[0],points[1],points[2]],u=b.map((q,i)=>q-a[i]),w=c.map((q,i)=>q-a[i])
   const turn=(u[1]*w[2]-u[2]*w[1])*normals[0][0]+(u[2]*w[0]-u[0]*w[2])*normals[0][1]+(u[0]*w[1]-u[1]*w[0])*normals[0][2]
   const id=points.map((p,i)=>corner(p,normals[i],m,axle))
   for(let i=1;i<id.length-1;i++)index.push(id[0],id[turn<0?i+1:i],id[turn<0?i:i+1])
  }
  function box(m,x,y,z,w,h,d,{top=1,tilt=0,back=null}={}){
   const at=(i,j,k)=>{const q=j>0?top:1,a=i*w/2*q,b=j*h/2,c=k*d/2*q;return [x+a*cos(tilt)-b*sin(tilt),y+a*sin(tilt)+b*cos(tilt),z+c]}
   for(const [n,q] of [[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]]],[[0,1,0],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]]]])
    face(q.map(p=>at(...p)),q.map(()=>n),n[2]>0&&back||m)
  }

  // --- The skin, cut along the corners first so that they are round.
  const bend=[8,5,3,2][level],S=[0]
  for(const x of near?[.4,.75,1.06]:[1.06])S.push(ahead(x))
  for(let i=1;i<=bend;i++)S.push(run[20]+(run[34]-run[20])*i/bend)
  for(let i=0;i<=bend;i++)S.push(run[35]+(run[49]-run[35])*i/bend)
  S.push(END)
  const grid=[...S.slice(1).reverse().map(s=>-s),...S]
  const rows=[LOW,...near?[.42,.56,.6,.66]:[],1,...[[.35,.6,.82,.95],[.45,.8],[.7],[]][level].map(t=>TOP-ROUND+ROUND*t),TOP-.002]
  rows.splice(rows.indexOf(1)+1,0,TOP-ROUND)
  const nodes=grid.map(s=>rows.map(y=>smooth(s,y)))
  const place=(s,y,i,j)=>{
   const a=(s-grid[i])/(grid[i+1]-grid[i]),b=(y-rows[j])/(rows[j+1]-rows[j])
   return [0,1,2].map(k=>(nodes[i][j][k]*(1-a)+nodes[i+1][j][k]*a)*(1-b)+(nodes[i][j+1][k]*(1-a)+nodes[i+1][j+1][k]*a)*b)
  }
  let skin=[]
  for(let i=0;i<grid.length-1;i++)for(let j=0;j<rows.length-1;j++)skin.push({i,j,m:GREEN,p:[[grid[i],rows[j]],[grid[i+1],rows[j]],[grid[i+1],rows[j+1]],[grid[i],rows[j+1]]]})
  const put=(m,shape)=>{skin=cut(skin,shape,m)}
  const front=(m,shape)=>put(m,shape.map(([x,y])=>[ahead(x),y]))
  const back=(m,shape)=>{put(m,shape.map(([x,y])=>[END-behind(x),y]));put(m,shape.map(([x,y])=>[-END-behind(x),y]))}
  const side=(m,sign,shape)=>put(m,shape.map(([z,y])=>[sign*beside(z),y]))
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
  const disc=(x,y,r,n=10,q=r)=>Array.from({length:n},(_,i)=>[x+r*cos((i+.5)/n*2*PI),y+q*sin((i+.5)/n*2*PI)])

  // --- Both sides. White bands run down the sides and over the edge of the roof.
  side(WHITE,1,[[-.15,.2],[-.95,.2],[-.22,SILL],[-.15,SILL]])
  side(WHITE,-1,[[-1.55,SILL],[-.1,SILL],[.78,.2],[-.68,.2]])
  side(WHITE,-1,[[3.8,SILL],[5.3,SILL],[5.7,.75],[5.7,.2],[4.5,.2]])
  for(const [sign,a,b] of [[1,-5.2,-3.7],[1,1.7,3],[-1,-2.9,-1.6],[-1,3,4.1]])side(WHITE,sign,[[a,2.7],[b,2.7],[b-.2*sign,3],[a-.2*sign,3]])
  if(near)for(const sign of [1,-1]){
   side(SEAM,sign,rect(-5.55,.555,5.7,.565))
   for(const z of [-2.35,-1.45,1.55,3.2,5.68])side(SEAM,sign,rect(z,.3,z+.012,SILL))
  }
  for(const sign of [1,-1]){
   side(BLACK,sign,[[-5.52,2.74],[5.5,2.74],[5.6,2.66],[5.6,SILL],[-5.6,SILL],[-5.62,2.6]])
   // Round the pillar the black reaches down to the edge of the windscreen.
   side(BLACK,sign,[[-5.62,1.3],[-5.6,1.02],[-5.52,.95],[-5.2,.95],[-5.02,SILL],[-5.02,1.3]])
  }
  const doors=[[-5.33,-4.07],[-.15,1.1],[3.3,4.55]]
  const pane=(sign,a,b,vent=false)=>{
   side(GLASS,sign,rect(a,SILL+.05,b,vent?2.02:2.36))
   if(vent){if(near)side(GREY,sign,rect(a,2.04,b,2.4));side(GLASS,sign,rect(a+.03,2.07,(a+b)/2-.015,2.37));side(GLASS,sign,rect((a+b)/2+.015,2.07,b-.03,2.37))}
  }
  // Right: three double doors with windows between them.
  if(level<3){
   for(const [a,b,vent] of [[-3.95,-2.62,true],[-2.55,-1.35,false],[-1.28,-.25,false],[1.2,1.72,false],[1.79,3.2,true],[4.65,5.5,false]])pane(1,a,b,vent)
   pane(-1,-5.0,-4.3);pane(-1,-5.5,-5.1)
   for(const [a,b,vent] of [[-4.15,-2.8,false],[-2.73,-1.4,true],[-1.33,0,true],[.07,1.4,true],[1.47,2.8,true],[2.87,3.9,true],[3.97,4.75,false]])pane(-1,a,b,vent)
   if(near)for(let y=1.35;y<2.4;y+=fine?.075:.15)side(DARK,-1,rect(4.9,y,5.5,y+(fine?.045:.08)))
  }
  for(const [a,b] of doors){
   side(BLACK,1,rect(a,.36,b,2.46));side(GREY,1,rect(a,.2,b,.36))
   if(level>2)continue
   const c=(a+b)/2
   for(const [p,q,way] of [[a+.07,c-.035,1],[c+.035,b-.07,-1]]){
    side(GLASS,1,rect(p,.5,q,2.36))
    if(fine)for(const y of [1,1.45]){const [u,w]=way>0?[p+.06,q-.1]:[q-.06,p+.1];side(RAIL,1,[[u,y+.42],[u+way*.035,y+.42],[w+way*.035,y],[w,y]])}
   }
   if(near)side(DARK,1,rect(c-.012,.36,c+.012,2.46))
  }
  if(fine){
   for(const sign of [1,-1])for(const z of [-4,-2.55,-.3,1.9,3.24,5.62])if(sign<0||!doors.some(d=>z>d[0]&&z<d[1]))side(AMBER,sign,rect(z,.62,z+.07,.68))
  }
  // Wheel arches: a rubber edge round an opening.
  for(const sign of [1,-1])for(const z of [FRONT,REAR]){
   const n=[14,10,6,5][level],arch=r=>[[z-r,.2],...Array.from({length:n+1},(_,i)=>[z-r*cos(i/n*PI),RADIUS+.02+r*sin(i/n*PI)]),[z+r,.2]]
   if(near)side(RUBBER,sign,arch(.62))
   side(null,sign,arch(.565))
   const x=sign*(HALF-.005),deep=sign*.62,p=arch(.565).map(q=>[q[0],max(LOW+.01,q[1])])
   for(let i=1;i<p.length;i++){
    const [a,b]=[p[i-1],p[i]],na=[0,RADIUS-a[1],z-a[0]],nb=[0,RADIUS-b[1],z-b[0]]
    face([[x,a[1],a[0]],[deep,a[1],a[0]],[deep,b[1],b[0]],[x,b[1],b[0]]],[na,na,nb,nb].map(q=>{const l=hypot(...q);return q.map(t=>t/l)}),DARK)
   }
   face(p.map(q=>[deep,q[1],q[0]]),p.map(()=>[sign,0,0]),DARK)
  }

  // --- Front: a deep windscreen under the sign, white on the door side, a V down to the star.
  front(WHITE,[[1.27,1.1],[1.27,.86],[1.19,.545],[.13,.545],[.38,1.1]])
  put(WHITE,[[ahead(1.1),.9],[beside(-5.6),1.02],[beside(-5.66),2.05],[ahead(1.1),1.9]])
  put(WHITE,[[ahead(1.18),.6],[beside(-5.58),.9],[beside(-5.58),1.04],[ahead(1.1),1.04]])
  front(BLACK,[[-1.06,2.83],[1.06,2.83],[1.12,2.77],[1.14,1.16],[1.02,1],[.4,.955],[-.4,.955],[-1.02,1],[-1.14,1.16],[-1.12,2.77]])
  front(GLASS,[[-1.09,2.46],[1.09,2.46],[1.1,1.24],[.98,1.14],[-.98,1.14],[-1.1,1.24]])
  if(level<3){front(SHADE,rect(-.93,1.98,-.04,2.3));front(SHADE,rect(.1,1.98,.66,2.3))}
  // Crease from the corners of the windscreen to the grille.
  if(near)for(const s of [1,-1])front(s>0?GREY:SEAM,[[s*1.03,.985],[s*1.015,.985],[s*.74,.56],[s*.755,.56]])
  front(near?DARK:SEAM,rect(-1.2,.535,1.2,.548))
  for(const s of [1,-1]){
   front(SILVER,[[s*.72,.56],[s*1.262,.575],[s*1.25,.73],[s*.86,.75]])
   if(near)for(const x of [.855,1.005]){front(DARK,disc(s*x,.65,.071));front(LAMP,disc(s*x,.65,.045,8))}
   else front(LAMP,rect(s*.86,.6,s*1.08,.7))
   if(near)front(DARK,disc(s*1.15,.65,.068));front(AMBER,near?disc(s*1.15,.65,.045,8):rect(s*1.1,.59,s*1.24,.71))
   if(near){front(GREY,disc(s*1,.43,.062));front(LAMP,disc(s*1,.43,.042,8));front(DARK,disc(s*.46,.44,.12,8,.032))}
  }
  if(near){front(BLACK,disc(0,.665,.108,16));front(SILVER,disc(0,.665,.1,16));front(BLACK,disc(0,.665,.084,16))}
  front(WHITE,rect(-.26,.375,.26,.487))

  // --- Back: one dark window, lamps on the corners, a step above the bumper.
  back(BLACK,[[-.98,2.8],[.98,2.8],[1.03,2.74],[1.03,1.42],[-1.03,1.42],[-1.03,2.74]])
  back(GLASS,rect(-.96,1.5,.96,2.72))
  back(near?DARK:SEAM,rect(-1.2,.652,1.2,.664))
  back(WHITE,rect(-.26,.49,.26,.602))
  for(const s of [1,-1]){
   const lamp=(m,a,b,slant=0)=>back(m,[[s*1.085,a],[s*1.255,a],[s*1.255,b-slant],[s*1.085,b]])
   lamp(DARK,.74,1.24,.13);lamp(RED,.755,1.225,.13)
   lamp(WHITE,.86,.92);lamp({...AMBER},.935,.995)
   if(near){
    back(paint(5,0x7e1013),rect(s*.86,.4,s*.97,.53))
    for(let i=0;i<3;i++){const x=s*(.62+i*.11);back(GREY,[[x,.68],[x+s*.05,.68],[x+s*.09,.725],[x+s*.04,.725]]);back(GREY,[[x+s*.04,.725],[x+s*.09,.725],[x+s*.05,.77],[x,.77]])}
   }
  }
  // The board on the front: white with dark letters, or lit letters on black.
  if(!lit)front(paint(5,0xd8dde6),rect(-.68,2.51,.68,2.73))
  for(const q of skin)face(q.p.map(([s,y])=>place(s,y,q.i,q.j)),q.p.map(([s,y])=>normalAt(s,y)),q.m)

  // --- Small things that lie on the skin, seen from close by only.
  const spot=(s,y,off)=>{
   let i=0,j=0
   while(i<grid.length-2&&grid[i+1]<s)i++
   while(j<rows.length-2&&rows[j+1]<y)j++
   const n=normalAt(s,y);return {p:place(s,y,i,j).map((q,k)=>q+n[k]*off),n}
  }
  const lay=(m,shape,off=.006)=>{const q=shape.map(([s,y])=>spot(s,y,off));face(q.map(a=>a.p),q.map(a=>a.n),m)}
  // x is the middle; the text reads from the outside. to: turns a place on the face into one on the outline.
  function write(text,x,y,h,m,to,way,wide=1){
   const d=h/7,w=d*wide
   let at=x-way*(text.length*6-1)*w/2
   for(const letter of text){
    [...FONT[letter]].forEach((c,r)=>{
     const bits=parseInt(c,32)
     for(let i=0;i<5;i++)if(bits>>4-i&1){
      let k=i
      while(k<4&&bits>>3-k&1)k++
      const a=at+way*i*w,b=at+way*(k+1)*w,top=y+h/2-r*d
      lay(m,[[to(a),top-d],[to(b),top-d],[to(b),top],[to(a),top]])
      i=k
     }
    })
    at+=way*6*w
   }
  }
  const rearward=x=>x<0?-(END-behind(-x)):END-behind(x)
  if(fine){
   const m=lit?paint(6,0xbfe4ff):paint(5,0x23265c)
   write(number,.68-number.length*.075,2.62,lit?.2:.17,m,ahead,-1,.8)
   lines.forEach((t,i)=>write(t,-.19,2.67-i*.1,.06,m,ahead,-1,min(1,.88/(t.length*6*.06/7))))
   write('01 '+number.padStart(3,'0')+' TAA',0,.43,.07,DARK,ahead,-1,.85)
   write('01 '+number.padStart(3,'0')+' TAA',0,.546,.07,DARK,rearward,1,.85)
   write(number,0,2.5,.17,paint(6,0xbfe4ff),rearward,1)
   // Three points of the star.
   for(const a of [PI/2,PI/2+2*PI/3,PI/2+4*PI/3]){const c=cos(a),n=sin(a);lay(SILVER,[[-n*.016,.665+c*.016],[c*.09,.665+n*.09],[n*.016,.665-c*.016]])}
   const stroke=(a,b,w)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*w,y=(b[0]-a[0])/l*w;lay(DARK,[[ahead(a[0]-x),a[1]-y],[ahead(b[0]-x),b[1]-y],[ahead(b[0]+x),b[1]+y],[ahead(a[0]+x),a[1]+y]],.025)}
   for(const [a,b,w] of [[[1,1.1],[.55,1.2],.011],[[.55,1.2],[0,1.24],.011],[[.7,1.06],[.5,1.21],.014],[[-.1,1.24],[-.5,1.2],.011],[[-.5,1.2],[-.95,1.08],.011],[[-.15,1.05],[-.45,1.21],.014]])stroke(a,b,w)
  }

  // --- Roof, with the air conditioner and the hatches; dark underneath.
  let roof=[]
  const rim=S.map(s=>smooth(s,TOP-.002))
  for(let i=1;i<rim.length;i++){const a=rim[i-1],b=rim[i],p=[[a[0],a[2]],[b[0],b[2]],[-b[0],b[2]],[-a[0],a[2]]].filter((q,k,l)=>!k||hypot(q[0]-l[k-1][0],q[1]-l[k-1][1])>1e-4);if(p.length>2&&abs(area(p))>1e-6)roof.push({p,m:GREEN})}
  roof=cut(roof,[[1.3,-5.4],[1.3,-3.9],[-1.3,-1.4],[-1.3,-2.7]],WHITE);roof=cut(roof,[[1.3,1.5],[1.3,2.8],[-1.3,4.3],[-1.3,3.2]],WHITE)
  for(const q of roof)face(q.p.map(([x,z])=>[x,TOP-.002,z]),q.p.map(()=>[0,1,0]),q.m)
  box(GREEN,0,TOP+.1,3.95,1.5,.22,1.7,{top:.86})
  if(near)for(const z of [-3.1,.6])box(GREY,0,TOP+.025,z,.8,.07,.8,{top:.93})
  face([[-1.2,.33,-5.7],[1.2,.33,-5.7],[1.2,.33,5.7],[-1.2,.33,5.7]],Array(4).fill([0,-1,0]),DARK)

  // Dark behind the skin, so that no daylight shows between its pieces.
  if(near)for(const [y0,y1,z0,z1] of [[1.12,2.84,-5.5,5.6],[.36,1.12,-5.5,-3.9],[.36,1.12,-2.64,1.94],[.36,1.12,3.2,5.6]])box(DARK,0,(y0+y1)/2,(z0+z1)/2,2.42,y1-y0,z1-z0)

  // --- Mirrors on arms, like ears.
  for(const s of [1,-1]){
   const z=s>0?-5.94:-5.8,y=s>0?2.2:2.12
   box(BLACK,s*1.45,y,z,.23,.5,.12,{back:GLASS})
   if(near){box(BLACK,s*1.4,y+.3,z+.02,.05,.2,.05,{tilt:s*.25});box(BLACK,s*1.27,y+.4,z+.13,.32,.045,.05);box(BLACK,s*1.17,y+.4,z+.25,.05,.045,.26)}
  }

  // --- Wheels: white steel rims, bulging at the front and hollow at the back.
  const n=[24,14,9,6][level],HUB=paint(5,0xd3d6d6),HOLE=paint(2,0x26282a),TYRE=paint(2,0x1a1b1c)
  for(const s of [1,-1])for(const z of [FRONT,REAR]){
   const lead=z<0,out=s*1.215,axle=[s*1.06,RADIUS,z,lead?2:1]
   // Radius and depth from the outside, inwards to outwards.
   const tyre=[[.3,.035],[.41,0],[RADIUS-.02,.02],[RADIUS,.06],[RADIUS,lead?.29:.56]]
   const hub=lead?[[0,-.035],[.1,-.03],[.115,.0],[.2,.02],[.27,.075],[.3,.035]]:[[0,.1],[.1,.1],[.115,.16],[.2,.17],[.265,.15],[.3,.035]]
   const ring=(list,m)=>{for(let k=1;k<list.length;k++)for(let i=0;i<n;i++){
    const [a,b]=[list[k-1],list[k]],l=hypot(b[0]-a[0],b[1]-a[1])
    const at=(q,j)=>[out-s*q[1],RADIUS+q[0]*sin(j/n*2*PI),z+q[0]*cos(j/n*2*PI)],nr=(b[1]-a[1])/l,nx=(b[0]-a[0])/l,dir=j=>[s*nx,nr*sin(j/n*2*PI),nr*cos(j/n*2*PI)]
    const p=[at(a,i),at(b,i),at(b,i+1),at(a,i+1)],q=[dir(i),dir(i),dir(i+1),dir(i+1)]
    if(!a[0]){p.pop();q.pop();p.splice(0,1);q.splice(0,1);p.unshift(at(a,i));q.unshift(dir(i))}
    face(p,q,m,axle)
   }}
   ring(tyre,TYRE)
   ring(level>1?[[0,.03],[.3,.035]]:hub,HUB)
   if(fine)for(let i=0;i<8;i++){
    const a=i/8*2*PI,x=out-s*(lead?.036:.155),o=(r,t)=>[x-s*(lead?(r-.235)*.75:0),RADIUS+r*sin(a+t),z+r*cos(a+t)]
    face([o(.215,-.09),o(.255,-.09),o(.255,.09),o(.215,.09)],Array(4).fill([s,0,0]),HOLE,axle)
   }
  }

  const g=new T.BufferGeometry(),take=(from,size)=>new T.BufferAttribute(Float32Array.from(v.flatMap(r=>r.slice(from,from+size))),size)
  g.setAttribute('position',take(0,3));g.setAttribute('normal',take(3,3));g.setAttribute('color',take(6,3));g.setAttribute('kind',take(9,1));g.setAttribute('axle',take(10,4))
  g.setIndex(index)
  return g
 }
 return {size:[HALF*2,TOP,LONG],front:FRONT,rear:REAR,radius:RADIUS,shapes:[0,1,2,3].map(build)}
}
