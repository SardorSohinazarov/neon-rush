// Models the figure of Alisher Navoiy and writes tashkent-navoi.data.js. Run: node build-navoi.cjs
const fs=require('fs'),T=require('./three.min.js')

// The bronze figure, 3 m tall, modelled after a close photograph taken from the front: a distance
// function (negative inside) turned into a mesh. Coordinates are those of someone facing it:
// u to the right, v up, w towards the viewer. The back is an estimate.
function navoiFigure(){
 const {abs,min,max,sin,cos,atan2,hypot,exp,PI,floor}=Math
 const clamp=(x,a,b)=>max(a,min(b,x)),ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
 const join=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4},cut=(a,b,k)=>-join(-a,b,k)
 // Rounded crests with narrow valleys, -1 to 0, one per unit of t.
 const crest=t=>{return -((.5+.5*cos(2*PI*t))**1.7)}
 const ball=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c);return k<1e-6?-min(a,b,c):k*(k-1)/hypot(x/(a*a),y/(b*b),z/(c*c))}
 // Tapered limb; t runs from 0 to 1 along it.
 let t=0
 const limb=(x,y,z,[ax,ay,az],[bx,by,bz],r0,r1)=>{
  const X=bx-ax,Y=by-ay,Z=bz-az
  t=clamp(((x-ax)*X+(y-ay)*Y+(z-az)*Z)/(X*X+Y*Y+Z*Z),0,1)
  return hypot(x-ax-t*X,y-ay-t*Y,z-az-t*Z)-r0-(r1-r0)*t
 }
 const table=(rows,v)=>{
  let i=1;while(i<rows.length-1&&rows[i][0]<v)i++
  const a=rows[i-1],b=rows[i],k=clamp((v-a[0])/(b[0]-a[0]),0,1)
  // Smooth curve through the rows.
  const o=rows[max(0,i-2)],e=rows[min(rows.length-1,i+1)],h=b[0]-a[0]
  return a.map((q,j)=>{
   const m=(b[j]-o[j])/(b[0]-o[0])*h,n=(e[j]-q)/(e[0]-a[0])*h
   return (1+2*k)*(1-k)**2*q+k*(1-k)**2*m+k*k*(3-2*k)*b[j]+k*k*(k-1)*n
  })
 }
 // Height, middle, half width, half depth.
 const BODY=[[0,0,.515,.43],[.3,0,.48,.395],[.8,-.02,.42,.34],[1.2,-.045,.38,.305],[1.65,-.065,.34,.265],[1.85,-.065,.345,.26],[2.05,-.055,.375,.255],[2.2,-.04,.395,.24],[2.31,-.02,.35,.215],[2.4,0,.25,.18],[2.47,.012,.165,.15],[2.56,.015,.135,.135]]
 // Height and the two edges of the open coat.
 const OPEN=[[0,-.35,.34],[.5,-.31,.29],[1.1,-.22,.2],[1.5,-.185,.13],[1.75,-.175,.085],[2.1,-.17,.08],[2.35,-.15,.095],[2.5,-.12,.12]]
 function body(u,v,w){
  if(v>2.62)return .3
  const [,c,a,b]=table(BODY,v),x=u-c,q=atan2(x/a,w/b),r=hypot(x/a,w/b),low=1-ease(.9,2.1,v)
  const [,l,o]=table(OPEN,v),edge=min(u-l,o-u),inside=w>0?ease(-.018,.024,edge):0
  // Heavy folds of the coat fan out towards the hem; the robe under it hangs in finer pleats.
  const drift=.35*sin(v*1.3+1),coat=(.008+.05*low)*crest(q*1.75+drift+.2)+(.002+.014*low)*crest(q*4.1-v*.35)+.014*crest((x+.12*v)*7.5)*ease(1.4,1.8,v)*(1-ease(2.2,2.4,v))*ease(0,.1,w)
  const pleat=v<1.66?(.01+.03*low)*crest((u+.07)/(.085+.1*low)+.5):.003*crest((u+.045)*5+.5)
  let d=(r-1)*min(a,b)*1.02-coat*(1-inside)
  d+=inside*(.05-pleat+.012*ease(2.2,2.45,v))
  // The turned edge of the coat is a soft roll.
  if(w>0)d-=.013*exp(-(((edge+.022)/.026)**2))
  // Sash: two bands wound across each other.
  if(inside>0&&v>1.6&&v<1.84){const s=ease(1.605,1.635,v)*(1-ease(1.795,1.825,v)),k=ease(-.02,.02,u+.05-(v-1.71)*.5);d-=inside*s*(.036+.012*k+.011*((1-k)*crest((v+.12*u)/.05)+k*crest((v-.75*u)/.055)))}
  d=max(d,.03-v)
  return max(d,v-2.49)
 }
 function clothes(u,v,w){
  let d=body(u,v,w)
  // Stand-up collar.
  if(v>2.1&&v<2.75){const x=u-.015,z=w+.005,y=v-2.44+.1*z,r=hypot(x,z)-.152-.12*max(0,-y),q=abs(atan2(x,z)),shell=hypot(max(0,abs(y)-.05),r)-.017;d=join(d,max(shell,(.6-q)*.15),.035)}
  // Bent arm on the left, its sleeve gathered at the elbow.
  let s=limb(u,v,w,[-.325,2.235,-.01],[-.42,1.95,.08],.138,.145)
  s-=.02*crest(t*2.3+w*3.2+u*2)*ease(.05,.6,t)
  let f=limb(u,v,w,[-.42,1.95,.08],[-.165,2.16,.335],.145,.088)
  f-=.021*crest(t*3.3+(v-2.05)*3-w*1.5)*(1-ease(.75,1.05,t))*ease(-.1,.2,t)
  s=join(s,f,.09)
  // Wide cuff, hollow.
  let rim=limb(u,v,w,[-.21,2.12,.291],[-.14,2.185,.36],.088,.108);const end=((u+.15)*.26+(v-2.17)*.235+(w-.35)*.255)/.434
  s=max(s,end)
  rim=max(rim,end);rim=cut(rim,limb(u,v,w,[-.18,2.147,.32],[-.10,2.22,.4],.062,.08),.008);s=join(s,rim,.03)
  d=join(d,s,.06)
  // Hanging arm on the right with crescent folds round the elbow.
  let g=limb(u,v,w,[.29,2.2,-.01],[.42,1.84,.02],.142,.122)
  g-=.018*crest(t*1.5+u*2.4)*ease(.2,.7,t)
  let h=limb(u,v,w,[.42,1.84,.02],[.455,1.49,.16],.122,.1)
  h-=.024*crest(t*4+.25-(u-.42)*2.4+.25*sin(t*5))*(1-ease(.85,1.05,t))*ease(-.1,.12,t)
  h=max(h,1.475-v+(w-.16)*.3);h=cut(h,limb(u,v,w,[.455,1.5,.165],[.46,1.4,.2],.06,.065),.01)
  d=join(d,join(g,h,.08),.05)
  // Shoes.
  for(const s of [-1,1])d=min(d,max(-v,ball(u-s*.22+.02,v-.02,w-.36,.07,.06,.1)))
  return d
 }
 // Hands and the book; k is the softness between fingers.
 function hands(u,v,w){
  const v0=v;v+=.035;u+=.008
  let d=limb(u,v,w,[-.17,2.18,.325],[-.125,2.32,.335],.043,.036)
  d=join(d,ball(u+.115,v-2.365,w-.335,.046,.058,.036),.03)
  for(let i=0;i<4;i++){
   const y=2.425-i*.029,x=-.128+i*.004
   d=join(d,limb(u,v,w,[x-.012,y-.012,.352],[x+.028,y+.004,.378],.0165,.0155),.009)
   d=join(d,limb(u,v,w,[x+.028,y+.004,.378],[x+.062,y-.006,.348],.0155,.013),.007)
  }
  d=join(d,limb(u,v,w,[-.135,2.36,.32],[-.105,2.455,.318],.019,.014),.012)
  v=v0;u-=.008
  // The other hand from above, thumb over the cover and fingers under it.
  d=min(d,limb(u,v,w,[.455,1.5,.165],[.445,1.42,.215],.042,.042))
  d=join(d,ball(u-.44,v-1.395,w-.235,.045,.06,.05),.03)
  d=join(d,limb(u,v,w,[.42,1.435,.255],[.355,1.405,.305],.019,.015),.014)
  for(let i=0;i<4;i++)d=join(d,limb(u,v,w,[.452-i*.004,1.375-i*.012,.265-i*.03],[.36,1.325-i*.004,.265-i*.036],.018,.015),.01)
  return d
 }
 const place=(x,y,z)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(x,y,z,'YXZ')).transpose().elements
 const turned=(m,x,y,z)=>[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z]
 const BOOK=place(.95,-.15,-.55)
 function book(u,v,w){
  const [x,y,z]=turned(BOOK,u-.325,v-1.375,w-.245),box=(a,b,c)=>max(abs(x)-a,abs(y)-b,abs(z)-c)
  return min(max(box(.13,.04,.095),.027-abs(y)),box(.12,.034,.086)-.002,max(hypot(y,x+.115)-.04,abs(z)-.095))
 }
 // Head: turned to the left and bowed a little, in its own axes from the middle of the skull.
 const HEAD=place(.12,-.36,-.06),TURBAN=place(-.2,0,-.2)
 function head(u,v,w){
  const G=1.1,[x,y,z]=turned(HEAD,(u+.005)/G,(v-2.715)/G,(w-.05)/G),X=abs(x)
  let d=ball(x,y-.035,z+.02,.122,.165,.15)
  d=join(d,ball(x,y+.065,z-.04,.1,.125,.1),.05)
  d=join(d,ball(X-.066,y+.03,z-.085,.034,.03,.034),.035)
  // Brow, eyes with lids, nose.
  d=join(d,limb(X,y,z,[.012,.026,.137],[.078,.034,.108],.013,.011),.018)
  d=cut(d,ball(X-.042,y-.002,z-.146,.028,.017,.024),.018)
  d=join(d,ball(X-.043,y-.001,z-.107,.024,.0155,.021),.004)
  d=join(d,limb(X,y,z,[.022,.008,.126],[.066,.007,.109],.0055,.005),.004)
  d=join(d,limb(x,y,z,[0,.028,.139],[0,-.044,.17],.0115,.0165),.016)
  d=join(d,ball(X-.0165,y+.05,z-.152,.0125,.011,.016),.009)
  // Hollow cheeks, ears.
  d=cut(d,ball(X-.1,y+.085,z-.1,.026,.04,.03),.04)
  d=min(d,ball(X-.122,y+.018,z+.012,.014,.042,.026))
  // Beard with strands, whiskers up to the ears, lips and moustache.
  const strand=.0045*crest(x*42+y*9)+.003*crest(x*75-y*22)
  let b=ball(x,y+.128,z-.083,.077,.07,.066);b=join(b,ball(x,y+.172,z-.092,.042,.042,.038),.04)
  b=join(b,limb(X,y,z,[.106,-.012,.022],[.07,-.125,.075],.021,.036),.03)-strand
  d=join(d,b,.012)
  d=cut(d,ball(x,y+.083,z-.168,.034,.012,.03),.012)
  d=join(d,limb(X,y,z,[0,-.091,.142],[.02,-.0885,.136],.0085,.006),.005)
  d=join(d,limb(X,y,z,[.004,-.071,.157],[.036,-.082,.139],.0115,.0105),.006)
  d=join(d,limb(X,y,z,[.036,-.082,.139],[.062,-.112,.112],.0105,.006),.006)
  // Neck.
  d=join(d,limb(u,v,w,[.015,2.36,-.01],[.01,2.62,.02],.1,.09)/G,.03)
  // Turban: slanting coils round a pointed cap, lower at the back.
  const [p,q,r]=turned(TURBAN,x,y-.14,z+.025),a=atan2(p,r)
  let c=ball(p-.006,q+.008,r,.178,.118,.192)
  c-=.0095*crest((q+.3*p+.022*sin(2*a+.6)+.012*sin(3*a))/.043+.3)
  c=max(c,-q-.09)
  c=join(c,ball(p+.01,q-.07,r,.115,.095,.122)-.003*crest(a*1.6),.03)
  c=join(c,ball(p-.125,q-.055,r+.1,.034,.028,.045),.015)
  return G*join(d,c,.004)
 }
 const all=(u,v,w)=>min(clothes(u,v,w),hands(u,v,w),book(u,v,w),head(u,v,w))

 // Surface nets: one vertex in every cell the surface passes, pulled onto it.
 function mesh(field,[u0,u1,v0,v1,w0,w1],h){
  const n=[u1-u0,v1-v0,w1-w0].map(q=>Math.ceil(q/h)+1),[A,B,C]=n,value=new Float32Array(A*B*C).fill(1),id=(i,j,k)=>i+A*(j+B*k),S=4
  // Whole blocks far from the surface are not sampled.
  for(let k=0;k<C;k+=S)for(let j=0;j<B;j+=S)for(let i=0;i<A;i+=S){
   const m=field(u0+(i+S/2)*h,v0+(j+S/2)*h,w0+(k+S/2)*h)
   if(abs(m)>S*h*1.5+.03){if(m<0)for(let c=k;c<min(C,k+S);c++)for(let b=j;b<min(B,j+S);b++)value.fill(-1,id(i,b,c),id(min(A,i+S),b,c));continue}
   for(let c=k;c<min(C,k+S);c++)for(let b=j;b<min(B,j+S);b++)for(let a=i;a<min(A,i+S);a++)value[id(a,b,c)]=field(u0+a*h,v0+b*h,w0+c*h)
  }
  const cell=new Int32Array(A*B*C).fill(-1),position=[],normal=[],colour=[],index=[]
  const corner=[];for(let c=0;c<2;c++)for(let b=0;b<2;b++)for(let a=0;a<2;a++)corner.push([a,b,c])
  const edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
  for(let k=0;k<C-1;k++)for(let j=0;j<B-1;j++)for(let i=0;i<A-1;i++){
   const f=corner.map(([a,b,c])=>value[id(i+a,j+b,k+c)])
   let x=0,y=0,z=0,m=0
   for(const [a,b] of edges)if(f[a]<0!==f[b]<0){const s=f[a]/(f[a]-f[b]),p=corner[a],q=corner[b];x+=p[0]+(q[0]-p[0])*s;y+=p[1]+(q[1]-p[1])*s;z+=p[2]+(q[2]-p[2])*s;m++}
   if(!m)continue
   let u=u0+(i+x/m)*h,v=v0+(j+y/m)*h,w=w0+(k+z/m)*h,e=h*.3,g
   for(let pass=0;pass<2;pass++){
    g=[field(u+e,v,w)-field(u-e,v,w),field(u,v+e,w)-field(u,v-e,w),field(u,v,w+e)-field(u,v,w-e)]
    const l=hypot(...g)||1,d=field(u,v,w)*2*e/l
    g=g.map(q=>q/l)
    if(!pass){const s=clamp(d,-h*.5,h*.5);u-=g[0]*s;v-=g[1]*s;w-=g[2]*s}
   }
   cell[id(i,j,k)]=position.length/3
   position.push(-u,v,-w);normal.push(-g[0],g[1],-g[2])
   // Hollows are dark, surfaces open to the rain are worn lighter.
   let open=0;for(const r of [.02,.05,.1])open+=clamp(field(u+g[0]*r,v+g[1]*r,w+g[2]*r)/r,0,1)/3
   const tone=(.3+.7*open)*(.86+.3*max(0,g[1]));colour.push(tone,tone,tone)
  }
  const quad=(a,b,c,d,flip)=>flip?index.push(a,c,b,a,d,c):index.push(a,b,c,a,c,d)
  for(let k=1;k<C-1;k++)for(let j=1;j<B-1;j++)for(let i=1;i<A-1;i++){
   const s=value[id(i,j,k)]<0
   if(s!==value[id(i+1,j,k)]<0)quad(cell[id(i,j-1,k-1)],cell[id(i,j,k-1)],cell[id(i,j,k)],cell[id(i,j-1,k)],!s)
   if(s!==value[id(i,j+1,k)]<0)quad(cell[id(i-1,j,k-1)],cell[id(i-1,j,k)],cell[id(i,j,k)],cell[id(i,j,k-1)],!s)
   if(s!==value[id(i,j,k+1)]<0)quad(cell[id(i-1,j-1,k)],cell[id(i,j-1,k)],cell[id(i,j,k)],cell[id(i-1,j,k)],!s)
  }
  return {position,normal,colour,index}
 }
 const near={position:[],normal:[],colour:[],index:[]}
 for(const [field,box,h] of [[clothes,[-.68,.68,-.06,2.66,-.52,.56],.0235],[head,[-.3,.3,2.34,3.12,-.32,.36],.0108],[hands,[-.27,-.02,2.1,2.48,.22,.44],.0095],[(...p)=>min(hands(...p),book(...p)),[.12,.56,1.18,1.56,.04,.44],.0115]]){
  const part=mesh(field,box,h),first=near.position.length/3
  for(const k of ['position','normal','colour'])for(const q of part[k])near[k].push(q)
  for(const q of part.index)near.index.push(q+first)
 }
 return [near,mesh(all,[-.7,.7,-.05,3.15,-.55,.6],.055)]
}

// Heights 0 to 3.2 m fill 16 bits; normals and shade take a byte each.
const pack=({position,normal,colour,index})=>{
 const n=position.length/3,b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),shade=Uint8Array.from(colour,q=>Math.round(Math.min(1,q)*255))
 if(n>65535)throw Error('too many points')
 console.log(n,'points',index.length/3,'triangles')
 return {position:b64(Int16Array.from(position,q=>Math.round(q*10000))),normal:b64(Int8Array.from(normal,q=>Math.round(q*127))),shade:b64(shade),index:b64(Uint16Array.from(index))}
}
fs.writeFileSync(__dirname+'/tashkent-navoi.data.js','// Built by build-navoi.cjs: near and far version of the bronze figure.\nconst navoiFigureData='+JSON.stringify(navoiFigure().map(pack))+'\n')
