// Packs a picture into the DXT5 blocks that desktop graphics cards read directly: a quarter of the memory.
// Every block of 4 by 4 pixels keeps two colours and two alphas, and for each pixel its place between them.
// pixels: Uint32Array of n by n, red in the lowest byte. Returns four words for each block.
const tashkentPack=(()=>{
 const five=v=>v<<3|v>>2,six=v=>v<<2|v>>4
 // For one flat tone: the two ends whose blend at one third comes closest to it.
 const flat=(count,wide)=>Array.from({length:256},(_,v)=>{
  let best=[0,0],error=1e9
  for(let a=0;a<count;a++)for(let b=0;b<count;b++){
   const e=Math.abs((2*wide(a)+wide(b))/3-v)*100+Math.abs(a-b)
   if(e<error){error=e;best=[a,b]}
  }
  return best
 })
 let tables
 const R=new Uint8Array(16),G=new Uint8Array(16),B=new Uint8Array(16),A=new Uint8Array(16),step=new Uint8Array(16)
 const clamp=v=>v<0?0:v>255?255:v
 const pack565=(r,g,b)=>Math.round(clamp(r)*31/255)<<11|Math.round(clamp(g)*63/255)<<5|Math.round(clamp(b)*31/255)
 // The nearest of the four tones for each pixel. Returns the squared error; the places go to `step`.
 function place(c0,c1){
  const r0=five(c0>>11),g0=six(c0>>5&63),b0=five(c0&31),r=five(c1>>11)-r0,g=six(c1>>5&63)-g0,b=five(c1&31)-b0,l=r*r+g*g+b*b
  let error=0
  for(let i=0;i<16;i++){
   const x=R[i]-r0,y=G[i]-g0,z=B[i]-b0
   let t=l?Math.round((x*r+y*g+z*b)/l*3):0
   t=t<0?0:t>3?3:t
   step[i]=t
   const u=x-r*t/3,v=y-g*t/3,w=z-b*t/3
   error+=u*u+v*v+w*w
  }
  return error
 }
 function colours(out,o){
  let mr=0,mg=0,mb=0
  for(let i=0;i<16;i++){mr+=R[i];mg+=G[i];mb+=B[i]}
  mr/=16;mg/=16;mb/=16
  let rr=0,rg=0,rb=0,gg=0,gb=0,bb=0
  for(let i=0;i<16;i++){const r=R[i]-mr,g=G[i]-mg,b=B[i]-mb;rr+=r*r;rg+=r*g;rb+=r*b;gg+=g*g;gb+=g*b;bb+=b*b}
  // Direction in which the colours differ most.
  let x=rr>=gg&&rr>=bb?rr:gg>=bb?rg:rb,y=rr>=gg&&rr>=bb?rg:gg>=bb?gg:gb,z=rr>=gg&&rr>=bb?rb:gg>=bb?gb:bb
  for(let k=0;k<4;k++){
   const a=x*rr+y*rg+z*rb,b=x*rg+y*gg+z*gb,c=x*rb+y*gb+z*bb,m=Math.max(Math.abs(a),Math.abs(b),Math.abs(c))||1
   x=a/m;y=b/m;z=c/m
  }
  let low=Infinity,high=-Infinity,p=0,q=0
  for(let i=0;i<16;i++){const d=R[i]*x+G[i]*y+B[i]*z;if(d<low){low=d;p=i}if(d>high){high=d;q=i}}
  let c0=pack565(R[q],G[q],B[q]),c1=pack565(R[p],G[p],B[p]),error=place(c0,c1)
  // Ends that suit all pixels best with the places found, kept only if they are better.
  for(let k=0;k<2&&error>48;k++){
   let aa=0,ab=0,bb=0,ar=0,ag=0,az=0,br=0,bg=0,bz=0
   for(let i=0;i<16;i++){const b=step[i]/3,a=1-b;aa+=a*a;ab+=a*b;bb+=b*b;ar+=a*R[i];ag+=a*G[i];az+=a*B[i];br+=b*R[i];bg+=b*G[i];bz+=b*B[i]}
   const det=aa*bb-ab*ab
   if(Math.abs(det)<1e-6)break
   const d0=pack565((ar*bb-br*ab)/det,(ag*bb-bg*ab)/det,(az*bb-bz*ab)/det),d1=pack565((br*aa-ar*ab)/det,(bg*aa-ag*ab)/det,(bz*aa-az*ab)/det),e=place(d0,d1)
   if(e>=error){place(c0,c1);break}
   c0=d0;c1=d1;error=e
  }
  // Places 0, 1/3, 2/3, 1 have the codes 0, 2, 3, 1.
  let bits=0
  for(let i=15;i>=0;i--)bits=bits<<2|(step[i]===0?0:step[i]===3?1:step[i]+1)
  out[o+2]=c0|c1<<16;out[o+3]=bits
 }
 function alphas(out,o){
  let low=255,high=0
  for(let i=0;i<16;i++){if(A[i]<low)low=A[i];if(A[i]>high)high=A[i]}
  // Eight steps from high to low, three bits each: 24 bits for every two rows.
  let first=0,second=0
  if(high>low)for(let i=7;i>=0;i--){
   const code=a=>{const t=Math.round((a-low)*7/(high-low));return t===7?0:t===0?1:8-t}
   first=first<<3|code(A[i]);second=second<<3|code(A[i+8])
  }
  out[o]=high|low<<8|(first&0xffff)<<16
  out[o+1]=first>>>16|second<<8
 }
 return (pixels,n)=>{
  tables??=[flat(32,five),flat(64,six)]
  const side=Math.max(1,n>>2),out=new Uint32Array(side*side*4)
  for(let by=0,o=0;by<side;by++)for(let bx=0;bx<side;bx++,o+=4){
   const start=by*4*n+bx*4
   if(n>=4){
    // Facades repeat a lot: the same block as in the row or column before is copied.
    let above=by>0,beside=bx>0,plain=true
    const one=pixels[start]
    for(let y=0;y<4&&(above||beside||plain);y++)for(let x=0,i=start+y*n;x<4;x++,i++){
     const v=pixels[i]
     if(above&&v!==pixels[i-4*n])above=false
     if(beside&&v!==pixels[i-4])beside=false
     if(plain&&v!==one)plain=false
    }
    if(above||beside){
     const from=above?o-side*4:o-4
     out[o]=out[from];out[o+1]=out[from+1];out[o+2]=out[from+2];out[o+3]=out[from+3]
     continue
    }
    if(plain){
     const [r0,r1]=tables[0][one&255],[g0,g1]=tables[1][one>>>8&255],[b0,b1]=tables[0][one>>>16&255],a=one>>>24
     out[o]=a|a<<8;out[o+1]=0;out[o+2]=r0<<11|g0<<5|b0|(r1<<11|g1<<5|b1)<<16;out[o+3]=0xaaaaaaaa
     continue
    }
   }
   for(let i=0;i<16;i++){
    const v=pixels[n>=4?start+(i>>2)*n+(i&3):(i>>2)%n*n+(i&3)%n]
    R[i]=v;G[i]=v>>>8;B[i]=v>>>16;A[i]=v>>>24
   }
   alphas(out,o);colours(out,o)
  }
  return out
 }
})()
