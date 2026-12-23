// Ordinary buildings that line the avenues of the Toshkent City Claude map, first row only.
// Outlines © OpenStreetMap contributors (ODbL). Storeys, heights and looks were read off street
// photographs of 2026; the tagged heights (mostly 13.6 m) are guesses and are not used.
const tashkentBlocks={
 // Left out on purpose: a building is skipped when its outline holds one of these points.
 // Everything inside the park is left out as well.
 skip:[
  // Built in their own files.
  [330.8,513.4,'Nest One'],[91.9,299.2,'Hilton'],[-204.7,476.6,'Bomi'],[-124.4,469.9,'SQB'],[-200.3,391,'Asaka'],[-126.2,314.1,'Aloqa'],
  [82,425,'Congress Hall'],[371,46,'Tashkent City Mall'],[434.3,-76.1,'Summit'],[354,224.6,'Fairmont and Residence'],[-50,173,'Planetarium'],
  // Built by another chat.
  [-360,466,'Palace of Peoples’ Friendship'],[188,459,'Opera'],
  // Not built for now.
  [639,-274,'TV tower'],[610,274,'Conservatory'],[616,24,'Olympic Committee'],[648,-344,'Youth Theatre'],[657,-434,'Navoiy monument']
 ],
 // Look of every building, found by a point inside its outline. The last pair [x,shift] moves the
 // corners within 3 m of x, where the mapped outline would stand on a driveway.
 navoiy:[
  [-300,-527,'terrace'],[-196,-516,'terrace'],[-96,-506,'terrace'],[5,-497,'terrace'],[122,-486,'terrace'],[226,-477,'terrace'],[328,-467,'terrace'],[430,-457,'terrace'],
  [-550,-652,'brick'],[-360,-624,'ministry'],[-305,-620,'white'],[-228,-650,'theatre'],[-145,-600,'institute'],[-45,-597,'panel'],
  [2,-590,'shop',[10.8,-1.5]],[20,-600,'canteen',[15.5,1.2]],[160,-578,'college'],[355,-572,'ashlar'],[437,-565,'yellow'],[470,-546,'yellow'],[520,-545,'arcade'],[600,-541,'energy'],[640,-540,'energy']
 ]
}

function buildTashkentBlocks({T,kit,buildings,surface}){
 const {hypot,atan2,PI,max,min,round,abs,floor,cos,sin}=Math
 const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}

 // --- Drawing helpers for the facades. Metres, y upwards.
 const blocksWindow=(p,x,y,w,h,{frame='#eceae2',glass='#7f96a3',panes=2,bar=.07}={})=>{
  p.wall(x-.09,y-.09,w+.18,h+.18,frame)
  const q=w/panes
  for(let i=0;i<panes;i++)p.glass(x+i*q+bar/2,y,q-bar,h,glass,.45,.16)
 }
 // Opening with a round or a pointed head; gloss 1 is glass, 0 a wall.
 const blocksArch=(p,x,y,w,h,colour,gloss=0,pointed=false)=>{
  const r=w/2,spring=y+h-(pointed?w*.8:r)
  for(const [g,c] of [[p.a,colour],[p.b,gloss?'#fff':'#000']]){
   g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x,spring)
   if(pointed){g.quadraticCurveTo(x+w*.06,y+h-w*.24,x+r,y+h);g.quadraticCurveTo(x+w*.94,y+h-w*.24,x+w,spring)}
   else g.arc(x+r,spring,r,PI,0,true)
   g.lineTo(x+w,y);g.closePath();g.fill()
  }
 }
 const blocksText=(p,text,x,y,height,colour,wide)=>{
  const g=p.a
  g.save();g.translate(x,y);g.scale(1,-1);g.fillStyle=colour;g.font='700 '+height+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,0,0,wide);g.restore()
 }
 const blocksCooler=(p,x,y)=>{p.wall(x,y,.8,.55,'#d9d8d2');p.wall(x+.14,y+.08,.4,.38,'#8d908f')}
 // Stone joints and a little weathering.
 const blocksStone=(p,w,h,c,line,dx,dy,brick=false)=>{
  p.wall(0,0,w,h,c)
  for(let i=0;i<w*h*.7;i++){p.a.fillStyle=p.random()<.5?'rgba(255,255,255,.07)':'rgba(40,30,20,.05)';p.a.fillRect(p.random()*w,p.random()*h,.4+p.random()*1.2,.3+p.random()*.8)}
  if(!line)return
  p.a.fillStyle=line
  for(let y=dy;y<h;y+=dy)p.a.fillRect(0,y,w,.035)
  for(let y=0,k=0;y<h;y+=dy,k++)for(let x=brick&&k%2?dx/2:0;x<w;x+=dx)p.a.fillRect(x,y,.035,dy)
 }
 const TILE='#dfe8ec',GRANITE='#bb8b77'
 // bay: length of wall that ends where it began; w: width of the picture.
 const styles={
  // Seven-storey terraces of 2012: arched stained glass every 21 m, two windows on both sides.
  terrace:{bay:21,w:21,h:17.5,tint:0xe4f0f7,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,TILE,'#c5d2d9',1.05,1.01)
   for(const x of [4,6.6,13.05,15.65])for(let k=0;k<5;k++){blocksWindow(p,x,.4+3.02*k,1.35,1.5,{frame:'#5b4338',glass:'#74828c'});if(p.random()<.2)blocksCooler(p,x+1.45,.5+3.02*k)}
   for(const c of [0,w]){
    blocksArch(p,c-2.3,0,4.6,15.2,'#eef3f5')
    blocksArch(p,c-1.85,0,3.7,14.7,'#4d6179',1)
    for(let y=1.9;y<12;y+=3.02)p.wall(c-1.85,y,3.7,.75,'#33435a')
    for(let x=-1.85;x<1.9;x+=1.23)p.wall(c+x-.04,0,.08,13,'#2c3540')
    for(let y=.4;y<13.4;y+=1.5)p.wall(c-1.85,y,3.7,.07,'#2c3540')
   }
   p.wall(0,15.35,w,.16,'#f4f7f8')
   for(let x=.2;x<w;x+=.75)p.wall(x,15.85,.28,.62,'#8b9aa5')
   p.wall(0,16.85,w,.65,'#f0f4f5')
  }},
  podium:{bay:21,w:21,h:9.2,paint:({signs})=>(p,w,h)=>{
   blocksStone(p,w,h,GRANITE,'#a67765',1.4,.92)
   p.wall(0,0,w,.5,'#8f6353')
   signs.forEach(([name,board,ink],i)=>{
    const x=3.4+i*7.6
    blocksWindow(p,x,.7,6.4,3.2,{frame:'#4b3b35',glass:'#667985',panes:4})
    p.wall(x-.1,4.15,6.6,1,board);blocksText(p,name,x+3.2,4.63,.72,ink,6)
    blocksWindow(p,x,5.4,6.4,2.5,{frame:'#4b3b35',glass:'#8a9da5',panes:4})
   })
   p.wall(0,8.35,w,.14,'#96695a');p.wall(0,8.75,w,.45,'#c99b87')
  }},
  portal:{bay:5.6,w:5.6,h:9.8,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,GRANITE,'#a67765',.93,.9)
   blocksArch(p,.55,0,4.5,8.6,'#cfa390')
   blocksArch(p,.95,0,3.7,8.15,'#a97a68')
   blocksArch(p,1.2,5.1,3.2,2.75,'#5c707c',1)
   for(const x of [2.2,3.35])p.wall(x,5.1,.07,2.6,'#43352f')
   blocksWindow(p,1.25,.35,3.1,3.7,{frame:'#3c302c',glass:'#4e5c64',panes:3})
   p.wall(1.1,4.25,3.4,.75,'#2f2b2a')
   for(const x of [.6,4.6])p.wall(x,.4,.4,5.2,'#d3a895')
   p.wall(0,0,w,.35,'#8f6353');p.wall(0,9.1,w,.7,'#cda08c')
  }},
  // Eight-level brick and concrete slab block of the seventies.
  brick:{bay:17,w:17,h:20.4,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#b8a382','rgba(110,88,60,.28)',.5,.16,true)
   for(const x of [0,9.4]){
    p.wall(x,0,4.4,h,'#d0c3a5')
    for(let k=0;k<6;k++){
     const y=.85+3.05*k,t=['#eeeeea','#eeeeea','#9b8468','#5d6a72'][floor(p.random()*4)]
     blocksWindow(p,x+.2,y,4,1.5,{frame:t,glass:'#7f9db3',panes:6,bar:.1})
     p.wall(x,y-1.02,4.4,.05,'#a99b7e')
     if(p.random()<.45)blocksCooler(p,x+.4+p.random()*2.8,y-.78)
    }
    for(let i=0;i<3;i++)p.wall(x+1.35+i*.7,18.95,.32,.75,'#4a4336')
   }
   for(let k=0;k<6;k++){
    const y=.55+3.05*k
    if(k<2){p.wall(4.9,y,4,2.5,'#ae9874');blocksWindow(p,6.3,y+.6,1.1,1.2,{glass:'#5f6e76'});continue}
    p.wall(4.75,y,4.3,2.6,'#574c3d')
    blocksWindow(p,5.2,y+.2,1.1,2.1,{glass:'#5f6e76'});blocksWindow(p,7.3,y+.5,1.3,1.6,{glass:'#6a7f8c'})
    p.wall(4.6,y-.22,4.6,.24,'#c6b897')
    for(let x=4.7;x<9.1;x+=.24)p.wall(x,y,.05,1.1,'#4a4339')
    p.wall(4.6,y+1.08,4.6,.08,'#4a4339')
   }
   p.wall(0,20.05,w,.35,'#8f8268')
  }},
  brickShop:{bay:17,w:17,h:4.9,sets:2,paint:({set=0})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#777672')
   ;[[['BANK','#1f9a52','#fff'],['LIBOSLAR','#c9558f','#fff'],['KITOBLAR','#3b2a68','#f1c24b']],[['TELEFONLAR','#2c2f35','#fff'],['ZARGARLIK','#7a2340','#f0d9a0'],['OPTIKA','#dcdad2','#23507e']]][set].forEach(([name,board,ink],i)=>{
    const x=.4+i*5.6
    blocksWindow(p,x,.6,3,2.7,{frame:'#30343a',glass:'#55636d',panes:3});blocksWindow(p,x+3.5,.1,1.3,3.2,{frame:'#30343a',glass:'#4a5760',panes:1})
    p.wall(x-.2,3.6,5.3,1.1,board);blocksText(p,name,x+2.4,4.12,.75,ink,4.8)
   })
   p.wall(0,0,w,.1,'#55534e')
  }},
  // Ministry of 1950s: rusticated red arcade below, cream storeys above.
  ministry:{bay:3.5,w:14,h:14,tint:0xfff0cc,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e6d3a0','#cdb985',1.75,.58,true)
   for(let i=0;i<4;i++)for(let k=0;k<4;k++){
    const x=i*3.5+1,y=.95+k*3.4,s=k===3?1.45:1.9
    p.wall(x-.2,y-.22,1.9,.14,'#f3f0e6')
    blocksWindow(p,x,y,1.5,s,{frame:'#f1efe8',glass:'#5d7988'})
    if(p.random()<.4)blocksCooler(p,x+1.7,y)
   }
   p.wall(0,0,w,.3,'#f4f1e8');p.wall(0,10.35,w,.3,'#f4f1e8');p.wall(0,13.45,w,.55,'#f4f1e8')
  }},
  redArcade:{bay:3.5,w:14,h:4.5,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#a84a3a',null)
   for(let y=0,k=0;y<h;y+=.62,k++){for(let x=k%2?-.6:0;x<w;x+=1.17){p.wall(x+.05,y+.05,1.06,.52,k%3?'#b65544':'#ac4d3d');p.wall(x+.05,y+.05,1.06,.07,'#7e3226')}}
   for(let i=0;i<4;i++){
    const x=i*3.5+.35
    blocksArch(p,x,0,2.8,4.4,'#f0ece2',0,true);blocksArch(p,x+.12,0,2.56,4.2,'#8f3b2d',0,true)
    blocksArch(p,x+.5,.4,1.8,3.35,'#48565e',1,true)
    for(let q=.1;q<1.8;q+=.42)p.wall(x+.5+q,.4,.05,2.3,'#e8e6df')
    p.wall(x+.5,2,1.8,.06,'#e8e6df')
   }
  }},
  // Chamfered corner of the ministry: a deep niche with two columns.
  ministryCorner:{bay:14,w:14,h:14,tint:0xfff0cc,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e6d3a0','#cdb985',1.75,.58,true)
   p.wall(3.2,.6,7.6,9.5,'#f4f1e8');p.wall(3.7,.6,6.6,9,'#b9a879')
   for(const x of [4.7,6.4,8.1])for(const y of [1,3.8,6.7])blocksWindow(p,x,y,1.2,y===6.7?1.7:1.9,{glass:'#4d6a7b'})
   p.wall(6,6,2,.75,'#f1eee4')
   for(const x of [3.9,9.2]){p.wall(x,.6,.9,8.9,'#e9e6dd');p.wall(x+.62,.6,.28,8.9,'#c9c5b9');p.wall(x-.15,8.9,1.2,.6,'#f6f4ee')}
   for(const x of [4.2,5.9,7.6,9.3])blocksWindow(p,x-.45,11.2,1.3,1.5,{glass:'#4d6a7b'})
   p.wall(0,0,w,.3,'#f4f1e8');p.wall(0,10.35,w,.3,'#f4f1e8');p.wall(0,13.45,w,.55,'#f4f1e8')
  }},
  white:{bay:3.4,w:13.6,h:15.2,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e5ddd2',null)
   for(let i=0;i<4;i++)for(let k=0;k<4;k++){blocksWindow(p,i*3.4+.95,.75+k*3.45,1.5,1.85,{glass:'#6f8796'});if(p.random()<.3)blocksCooler(p,i*3.4+2.55,.8+k*3.45)}
   p.wall(0,14.05,w,.12,'#c7bcae')
   for(let x=.34;x<w;x+=.68){blocksArch(p,x-.26,14.2,.52,.62,'#b7ab9c');blocksArch(p,x-.15,14.28,.3,.42,'#efe9e0')}
   p.wall(0,14.92,w,.28,'#f1ece4')
  }},
  whiteArcade:{bay:3.4,w:13.6,h:3.5,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#ad5038',null)
   for(let i=0;i<4;i++){blocksArch(p,i*3.4+.4,0,2.6,3.2,'#f2eee6');blocksArch(p,i*3.4+.62,0,2.16,2.95,'#a34a34');blocksWindow(p,i*3.4+1.05,.8,1.3,1.35,{glass:'#5b6c76'})}
   p.wall(0,3.3,w,.2,'#efeae1')
  }},
  // Institute: lancet windows joined by a white moulding, medallions, lace parapet.
  institute:{bay:6.4,w:12.8,h:17,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#d2c6b6',null)
   p.wall(0,0,w,1,'#a9614c')
   for(let j=0;j<2;j++){
    const o=j*6.4
    for(const x of [0,5.9])p.wall(o+x,1,.5,8.6,'#eef0f1')
    for(const c of [1.75,4.65]){
     blocksArch(p,o+c-1.15,8.3,2.3,4.1,'#eef1f3',0,true);blocksArch(p,o+c-.95,8.3,1.9,3.8,'#d2c6b6',0,true)
     blocksArch(p,o+c-.7,8.9,1.4,2.7,'#6b8494',1,true);p.wall(o+c-.04,8.9,.08,2.4,'#eceae2')
     blocksWindow(p,o+c-.7,1.7,1.4,2.4,{glass:'#68777d'})
     for(let q=.15;q<1.4;q+=.25)p.wall(o+c-.7+q,1.7,.04,2.4,'#dcd8cd')
     blocksWindow(p,o+c-.7,5.3,1.4,1.9,{glass:'#6b8494'})
     blocksWindow(p,o+c-.6,12.9,1.2,1.4,{glass:'#7f9db0'})
    }
    for(const [r,c] of [[.62,'#eef1f3'],[.46,'#a9bcc8'],[.28,'#eef1f3']])for(const [g,f] of [[p.a,c],[p.b,'#000']]){g.fillStyle=f;g.beginPath();g.arc(o+3.2,12.35,r,0,7);g.fill()}
   }
   for(let x=.4;x<w;x+=.8){p.wall(x-.07,15.1,.14,.9,'#eef0f1');for(const [r,c] of [[.36,'#eef0f1'],[.2,'#9fb0ba']]){p.a.fillStyle=c;p.a.beginPath();p.a.arc(x,16.4,r,0,7);p.a.fill()}}
  }},
  // Large-panel housing with ribbons of glazed balconies.
  panel:{bay:12,w:12,h:19,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#d9d2be','rgba(120,110,90,.35)',3,3)
   for(let k=0;k<6;k++){
    const y=k*3
    p.wall(.3,y+.15,5.1,1,['#cfc7b1','#c9bfa6','#ddd6c4'][floor(p.random()*3)])
    blocksWindow(p,.4,y+1.2,4.9,1.45,{frame:['#efeee8','#efeee8','#8a6f52'][floor(p.random()*3)],glass:'#6f8590',panes:6,bar:.1})
    for(const x of [6.4,9.3]){blocksWindow(p,x,y+1,1.6,1.5,{glass:'#6c808b',panes:2});if(p.random()<.45)blocksCooler(p,x+1.7,y+.9)}
   }
   for(const x of [0,5.6,8.55])p.wall(x,0,.22,18.2,'#c3baa3')
   p.wall(0,18.15,w,.85,'#cdc5b0');p.wall(0,18.8,w,.2,'#9d9684')
  }},
  panelShop:{bay:12,w:12,h:3.9,sets:2,paint:({set=0})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#8f8a7e')
   ;[[['KAFE','#c8342b','#fff'],['NON','#2c2f35','#fff']],[['MARKET','#b8472f','#fff'],['GULLAR','#e4e0d4','#2f6b3c']]][set].forEach(([name,board,ink],i)=>{
    const x=.3+i*6
    blocksWindow(p,x,.3,5.4,2.3,{frame:'#3a3c3e',glass:'#5d6a70',panes:4})
    p.wall(x-.1,2.75,5.6,.95,board);blocksText(p,name,x+2.7,3.2,.7,ink,5)
   })
  }},
  // Two shops side by side: 18 m of black glazing, 13 m of blue mirror glass.
  shops:{bay:31,w:31,h:12,paint:()=>(p,w,h)=>{
   p.wall(0,0,18,h,'#dddcd8')
   for(const [y,q] of [[5.2,3.1],[8.7,2.7]])for(let i=0;i<3;i++)blocksWindow(p,.7+i*5.7,y,5.2,q,{frame:'#24272b',glass:'#39434c',panes:3})
   blocksWindow(p,.7,.3,16.6,3.3,{frame:'#2b2e31',glass:'#4c5962',panes:9})
   p.wall(.3,3.75,17.4,1.2,'#d65a29');blocksText(p,'SAVDO MARKAZI',9,4.33,.9,'#fff',15)
   for(const x of [0,17.5])p.wall(x,0,.5,8.4,'#9b5439')
   p.wall(18,0,13,h,'#3a5f96')
   for(let y=3.9;y<8.7;y+=1.2)for(let x=18;x<31;x+=1.3)p.glass(x+.04,y+.04,1.22,1.12,'#4a86d0',.35,0)
   blocksWindow(p,18.4,.2,12.2,3,{frame:'#33363a',glass:'#56626a',panes:7})
   p.wall(18,3.25,13,1.3,'#26282c');blocksText(p,'MILLIY TAOMLAR',24.5,3.9,.9,'#ee3b2c',12)
  }},
  // College: brick-red basement, arched first floor, white pilaster strips.
  college:{bay:4.4,w:17.6,h:19.2,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e8d19c','#d3bb84',2.2,.65,true)
   blocksStone({...p,wall:(x,y,a,b,c)=>p.wall(x,y,a,b,c)},w,2.6,'#a9583c','#8f4730',1.1,.52,true)
   for(let i=0;i<4;i++){
    const x=i*4.4
    p.wall(x,2.6,.45,14.9,'#f3f0e7');p.wall(x+3.95,2.6,.45,14.9,'#f3f0e7')
    blocksWindow(p,x+1.5,.8,1.4,1,{glass:'#4f5b60'})
    blocksArch(p,x+1.2,3.3,2,3.05,'#f3f0e7');blocksArch(p,x+1.4,3.5,1.6,2.6,'#6d8390',1);p.wall(x+2.16,3.5,.08,2.4,'#eceae2')
    for(const [y,q] of [[7.5,2],[11.1,2],[14.5,1.7]]){p.wall(x+1.2,y-.25,2,.15,'#f3f0e7');blocksWindow(p,x+1.4,y,1.6,q,{glass:'#6d8390'});if(p.random()<.35)blocksCooler(p,x+3.05,y)}
   }
   p.wall(0,2.55,w,.25,'#f3f0e7');p.wall(0,6.75,w,.2,'#f3f0e7');p.wall(0,17.3,w,.5,'#f3f0e7')
   for(let x=.2;x<w;x+=.88)p.wall(x,18.2,.4,.4,'#f3f0e7')
  }},
  ashlar:{bay:4,w:16,h:18.5,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#ebe7d9','#d2cdbd',1.6,.56,true)
   p.wall(0,0,w,1.8,'#b26d4f');p.wall(0,1.75,w,.12,'#8f543b')
   for(let i=0;i<4;i++){
    const x=i*4+1.2
    blocksWindow(p,x,2.9,1.6,2.3,{glass:'#5f7a78'})
    p.wall(x-.3,7,2.2,.2,'#f6f3ea');blocksWindow(p,x,7.3,1.6,2.8,{glass:'#5f7a78'});p.wall(x-.35,10.35,2.3,.35,'#f6f3ea')
    p.wall(x-.2,12.1,2,.15,'#f6f3ea');blocksWindow(p,x,12.3,1.6,2.1,{glass:'#5f7a78'})
   }
   p.wall(0,6,w,.25,'#f6f3ea');p.wall(0,15.6,w,.25,'#f6f3ea')
   for(let x=.2;x<w;x+=.8)p.wall(x,17.3,.4,.35,'#d8d3c3')
   p.wall(0,17.7,w,.8,'#f3f0e6')
  }},
  // Three-storey fronts of the fifties; the tint tells one from another.
  stucco:{bay:3.6,w:14.4,h:13.6,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#f4eedc','#ddd5bf',1.8,.6,true)
   p.wall(0,0,w,.9,'#8d8a80')
   for(let i=0;i<4;i++){
    const x=i*3.6+1.05
    for(const [y,q] of [[1.7,2],[5.7,2],[9.3,1.9]]){
     p.wall(x-.22,y-.24,1.94,.16,'#fbf8ef');blocksWindow(p,x,y,1.5,q,{frame:'#7b5b43',glass:'#61747c'})
     if(p.random()<.4)blocksCooler(p,x+1.62,y+.1)
    }
    p.wall(x-.25,7.85,2,.28,'#fbf8ef')
   }
   p.wall(0,4.55,w,.25,'#fbf8ef');p.wall(0,11.9,w,.25,'#fbf8ef');p.wall(0,12.9,w,.7,'#fbf8ef')
  }},
  arcade:{bay:4.8,w:14.4,h:4.6,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e3cfa2','#cdb98c',1.2,.58,true)
   p.wall(0,0,w,.7,'#7a4a34')
   for(let i=0;i<3;i++){
    const x=i*4.8+.6
    blocksArch(p,x-.15,.2,3.9,4,'#f3e9cf');blocksArch(p,x,.2,3.6,3.85,'#39414a',1)
    for(const q of [1.2,2.4])p.wall(x+q-.04,.2,.08,3.6,'#5a3c2a')
    p.wall(x,2.35,3.6,.09,'#5a3c2a')
   }
  }},
  // West end of the corner house: a tall arched window over dark shop glazing.
  hall:{bay:17.6,w:17.6,h:17.5,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e2cfa4','#cdb98c',1.76,.58,true)
   blocksWindow(p,.5,.2,16.6,3.9,{frame:'#22262a',glass:'#39434a',panes:8})
   p.wall(0,4.3,w,.4,'#f1e6c9')
   blocksArch(p,6.3,5,5,8.2,'#f3e9cf');blocksArch(p,6.6,5.2,4.4,7.7,'#4b5e6a',1)
   for(const x of [8,9.5])p.wall(x,5.2,.1,7.4,'#3a2e28')
   for(const y of [7.2,9.2,10.8])p.wall(6.6,y,4.4,.1,'#3a2e28')
   for(const x of [1.1,3.5,12.8,15.2]){for(const y of [5.8,9.6])blocksWindow(p,x,y,1.4,2.1,{frame:'#5a4234',glass:'#56666e'});blocksArch(p,x+.2,14.4,1,1.7,'#56666e',1)}
   for(const x of [6.6,8.3,10])blocksArch(p,x+.1,14.4,1,1.7,'#56666e',1)
   p.wall(0,13.7,w,.25,'#f1e6c9');p.wall(0,16.8,w,.7,'#f1e6c9')
  }},
  // Gate tower of the energy company; the gate itself stays shut.
  gate:{bay:14,w:14,h:14.6,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#ece5cd','#d3cab0',1.4,.6,true)
   blocksArch(p,3.6,0,6.8,7.4,'#f8f4e6');blocksArch(p,4,0,6,6.9,'#7f8d92')
   for(let x=4.2;x<10;x+=.38)p.wall(x,0,.09,4.6,'#2c2f31')
   for(const y of [.3,2.4,4.6])p.wall(4,y,6,.11,'#2c2f31')
   p.wall(4.6,8,4.8,.25,'#f8f4e6');for(let x=4.7;x<9.4;x+=.42)p.wall(x,8.25,.2,.75,'#f8f4e6');p.wall(4.6,9,4.8,.16,'#f8f4e6')
   blocksWindow(p,6.2,9.2,1.6,2.4,{frame:'#7b5b43',glass:'#61747c'})
   for(const x of [1.1,11.4])for(const y of [2,5.6,9.4])blocksWindow(p,x,y,1.5,2,{frame:'#7b5b43',glass:'#61747c'})
   p.wall(0,12.6,w,.3,'#f8f4e6');p.wall(0,13.9,w,.7,'#f8f4e6')
  }},
  // Drama theatre: tall glazing behind the colonnade, arches and brackets above it.
  drama:{bay:6.2,w:12.4,h:10.9,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#ece9e2')
   for(const x of [1.2,7.4]){for(let i=0;i<3;i++)for(let y=0;y<9.9;y+=1.65)p.glass(x+i*1.27+.04,y+.05,1.2,1.55,'#4a7894',.35,0);p.wall(x-.14,0,.14,10,'#cbc8c0');p.wall(x+3.81,0,.14,10,'#cbc8c0')}
  }},
  frieze:{bay:6.2,w:6.2,h:5.9,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#f0eee8')
   for(const [r,c] of [[2.55,'#cfccc4'],[2.4,'#f5f3ee'],[2.1,'#d9d6ce']])for(const g of [p.a]){g.fillStyle=c;g.beginPath();g.ellipse(3.1,.2,r,r*.62,0,0,PI);g.fill()}
   p.wall(0,2.4,w,.14,'#cfccc4')
   for(let x=.75;x<5.5;x+=.34){p.wall(x,2.9,.2,1.1,'#c5c2ba');p.wall(x,3.75,.24,.3,'#a9a69e')}
   for(const x of [0,5.65])p.wall(x,0,.55,4.6,'#fbfaf6')
   for(let x=.1;x<w;x+=.31)p.wall(x,5.05,.16,.35,'#c9c6be')
   p.wall(0,5.5,w,.4,'#fbfaf6')
  }},
  roof:{bay:20,w:20,h:20,paint:()=>p=>{
   p.wall(0,0,20,20,'#8f8f8c')
   for(let i=0;i<14;i++)p.wall(p.random()*17,p.random()*17,1+p.random()*3,1+p.random()*3,p.random()<.5?'#9a9a96':'#83837f')
  }}
 }
 const signs=[
  [['DORIXONA','#1d6b45','#fff'],['KITOBLAR','#26282c','#fff']],
  [['SUG‘URTA','#20407e','#fff'],['ATELYE','#26282c','#ecd9a4']]
 ]
 // A drawing part for every third of the map, so the ones behind the camera are skipped.
 const parts=new Map()
 const sheet=x=>{
  const k=max(0,min(2,floor((x+660)/440)))
  if(!parts.has(k))parts.set(k,kit.building({name:'Blocks',x:0,y:0,z:0,yaw:0,styles}))
  return parts.get(k)
 }
 const skipped=p=>tashkentBlocks.skip.some(([x,z])=>inside(p,x,z))||tashkentData.parks.some(q=>inside(q,...p[0]))

 function put(plot,kind,trim){
  // Outline without its closing point, turned so that outside is on the left hand of [-dz, dx].
  let ring=plot.p.slice(0,-1).map(q=>[q[0],q[1]])
  if(ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a[0]*b[1]-b[0]*a[1]},0)>0)ring.reverse()
  ring=ring.filter((a,i)=>{const b=ring[(i+1)%ring.length];return hypot(a[0]-b[0],a[1]-b[1])>.35})
  if(trim)ring=ring.map(q=>abs(q[0]-trim[0])<3?[q[0]+trim[1],q[1]]:q)
  // Points on a straight wall only cut it into pieces.
  ring=ring.filter((q,i)=>{const a=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length],t=atan2(b[1]-q[1],b[0]-q[0])-atan2(q[1]-a[1],q[0]-a[0]);return abs(atan2(sin(t),cos(t)))>.05})
  const part=sheet(ring.reduce((s,q)=>s+q[0],0)/ring.length),{wall}=part
  // The evening sun of the map burns pale walls out, so all colours are taken down a little.
  const dim=c=>new T.Color(c).multiplyScalar(.78).getHex()
  const quad=(a,b,c,d,o={})=>part.quad(a,b,c,d,{...o,colour:dim(o.colour??0xffffff)}),block=(x,y,z,w,h,d,colour,turn)=>part.block(x,y,z,w,h,d,dim(colour),turn)
  const south=kind==='terrace'?-1:1
  const edge=(a,b)=>{
   const w=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w
   return {a,b,w,dx,dz,nx:-dz,nz:dx,turn:atan2(-dz,dx),front:dx*south>.7,at:(t,o=0)=>[a[0]+dx*t-dz*o,a[1]+dz*t+dx*o]}
  }
  const edges=p=>p.map((a,i)=>edge(a,p[(i+1)%p.length]))
  // The ground floor meets the higher end of the street front; the lower end shows a plinth.
  const reach=e=>(e.a[1]+e.b[1]-.09*(e.a[0]+e.b[0]))/2*south,streets=edges(ring).filter(e=>e.front),nearest=max(...streets.map(reach))
  const front=streets.filter(e=>reach(e)>nearest-14).sort((a,b)=>a.a[0]-b.a[0]),level=front.flatMap(e=>[surface(...e.a),surface(...e.b)])
  const base=max(...level)-.35*(max(...level)-min(...level))

  // --- Shapes
  // Wall over an edge showing the picture from u0 to u1 (metres along it) and from v0 up.
  function panel(e,lo,hi,style,u0,u1,{tint,v0=0,options={}}={}){
   const s=styles[style],m=wall([style,options],s.w),V=y=>(v0+y-lo)/s.h,A=e.a,B=e.b
   quad([A[0],base+lo,A[1]],[B[0],base+lo,B[1]],[B[0],base+hi,B[1]],[A[0],base+hi,A[1]],
    {uv:[[u0/s.w,V(lo)],[u1/s.w,V(lo)],[u1/s.w,V(hi)],[u0/s.w,V(hi)]],layer:m.layer,colour:tint??s.tint,normals:Array(4).fill([e.nx,0,e.nz])})
  }
  const plain=(e,lo,hi,colour)=>quad([e.a[0],base+lo,e.a[1]],[e.b[0],base+lo,e.b[1]],[e.b[0],base+hi,e.b[1]],[e.a[0],base+hi,e.a[1]],{colour})
  // Whole number of bays on every wall; returns too short for one stay blank.
  let turn=0
  function facade(e,lo,hi,style,opts={},blank=0xd8d2c4){
   const s=styles[style],n=round(e.w/s.bay)
   if(e.w<s.bay*.6)return plain(e,lo,hi,blank)
   if(s.sets){
    // Neighbouring shops carry different names.
    const k=max(1,n)
    for(let i=0;i<k;i++)panel(edge(e.at(e.w*i/k),e.at(e.w*(i+1)/k)),lo,hi,style,0,s.bay,{...opts,options:{set:i%s.sets}})
    return
   }
   const from=(turn++*3%round(s.w/s.bay))*s.bay
   panel(e,lo,hi,style,from,from+max(1,n)*s.bay,opts)
  }
  // Pattern that runs on round a many-sided outline.
  function wrap(p,lo,hi,style){
   const all=edges(p),total=all.reduce((s,e)=>s+e.w,0),bay=styles[style].bay,k=round(total/bay)*bay/total
   let u=0
   for(const e of all){panel(e,lo,hi,style,u*k,(u+e.w)*k);u+=e.w}
  }
  // Outline moved outwards by d.
  const grow=(p,d)=>p.map((q,i)=>{
   const e=edge(p[(i+p.length-1)%p.length],q),f=edge(q,p[(i+1)%p.length]),k=d/max(.35,1+e.nx*f.nx+e.nz*f.nz)
   return [q[0]+(e.nx+f.nx)*k,q[1]+(e.nz+f.nz)*k]
  })
  // Ledge round an outline.
  function band(p,y,h,depth,colour){
   const q=grow(p,depth)
   p.forEach((a,i)=>{
    const j=(i+1)%p.length,b=p[j],A=q[i],B=q[j],lo=base+y,hi=lo+h
    quad([A[0],lo,A[1]],[B[0],lo,B[1]],[B[0],hi,B[1]],[A[0],hi,A[1]],{colour})
    quad([a[0],lo,a[1]],[b[0],lo,b[1]],[B[0],lo,B[1]],[A[0],lo,A[1]],{colour})
    quad([A[0],hi,A[1]],[B[0],hi,B[1]],[b[0],hi,b[1]],[a[0],hi,a[1]],{colour})
   })
  }
  function roof(p,y,colour){
   const m=wall(['roof'],20),points=p.map(q=>new T.Vector2(q[0],q[1]))
   for(const f of T.ShapeUtils.triangulateShape(points,[])){
    let [a,b,c]=f.map(i=>p[i])
    if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)[b,c]=[c,b]
    quad(...[a,b,c,c].map(q=>[q[0],base+y,q[1]]),{uv:[a,b,c,c].map(q=>[q[0]/20,q[1]/20]),layer:m.layer,colour,normals:Array(4).fill([0,1,0])})
   }
  }
  const plinth=(p,colour)=>{for(const e of edges(p))plain(e,-5,.02,colour)}
  // Box on a wall: t metres along it, y is its middle.
  const box=(e,t,y,o,w,h,d,colour)=>{const [x,z]=e.at(t,o);block(x,base+y,z,w,h,d,colour,e.turn)}
  // Rectangle on a wall, `out` metres in front of it and `deep` metres into the building.
  const slab=(e,t0,t1,out,deep)=>[e.at(t0,out),e.at(t1,out),e.at(t1,-deep),e.at(t0,-deep)]
  function column([x,z],lo,hi,r,colour){
   const p=[...Array(9)].map((_,i)=>{const a=i*PI/4;return [cos(a),-sin(a)]})
   for(let i=0;i<8;i++){
    const a=p[i],b=p[i+1],n=q=>[q[0],0,q[1]],v=(q,y,s)=>[x+q[0]*r*s,base+y,z+q[1]*r*s]
    quad(v(a,lo,1),v(b,lo,1),v(b,hi,.86),v(a,hi,.86),{colour,normals:[n(a),n(b),n(b),n(a)]})
   }
  }
  // Solid walls: boxes just inside every edge, cut short because the camera test ignores their turn.
  function solids(p,thick=2.4){
   for(const e of edges(p)){
    if(e.w<2.3)continue
    const n=Math.ceil(e.w/16),long=e.w/n,flat=abs(e.dx)>abs(e.dz)
    for(let i=0;i<n;i++){
     const [x,z]=e.at((i+.5)*long,-thick/2)
     buildings.push({x,z,y:base+10,h:40,w:flat?long:thick,d:flat?thick:long,angle:flat?atan2(-e.dz*Math.sign(e.dx),abs(e.dx)):atan2(e.dx*Math.sign(e.dz),abs(e.dz))})
    }
   }
  }
  // Plain body: one wall style, or two when the street front has its own ground floor.
  function body(p,h,style,{ground,low=0,tint,blank,cornice=0xf1ede2,depth=.7,thick=.55,cover,foot=0x8a7f74,shops}={}){
   plinth(p,foot)
   for(const e of edges(p)){
    if(ground&&(e.front||!shops)){facade(e,0,low,ground,{},blank);facade(e,low,h,style,{tint,v0:shops?low:0},blank)}
    else if(ground){facade(e,0,low,style,{tint},blank);facade(e,low,h,style,{tint},blank)}
    else facade(e,0,h,style,{tint},blank)
   }
   band(p,h-.1,thick,depth,cornice)
   roof(p,h+.05,cover)
  }

  const make={
   terrace(){
    const all=edges(ring),long=all.reduce((a,b)=>b.w>a.w?b:a),i=all.indexOf(long),low=9.2,top=26.7,step=1.2
    plinth(ring,0x8f6353)
    for(const e of all)if(e!==long)facade(e,0,low,'podium',{options:{signs:signs[0]}},0xbb8b77)
    // The storeys above stand back from the shops.
    const upper=ring.map(q=>[...q]),j=(i+1)%ring.length
    upper[i]=long.at(0,-step);upper[j]=long.at(long.w,-step)
    const n=long.w>95?5:4,gap=21,end=(long.w-(n-1)*gap)/2
    const face=edge(upper[i],upper[j]),cut=(t0,t1)=>edge(face.at(t0),face.at(t1))
    // An arch falls on every whole 21 m of the picture, for the shops too.
    for(let k=-1;k<n;k++){
     const t0=k<0?0:end+k*gap,t1=k===n-1?long.w:end+(k+1)*gap,u0=k<0?gap-end:0,u1=k===n-1?end:gap,q=edge(long.at(t0),long.at(t1))
     panel(cut(t0,t1),low,top,'terrace',u0,u1)
     panel(q,0,low,'podium',u0,u1,{options:{signs:signs[(k+2)%2]}})
     // Chamfered bay between some of the arches.
     const bay=n===5?k===1||k===2:k===0||k===2
     if(!bay)continue
     const p=[[7.5,0],[8.2,1],[12.8,1],[13.5,0]].map(([t,o])=>face.at(t0+t,o))
     for(const [s,a,b] of [[0,8.6,9.8],[1,3,7.6],[2,8.6,9.8]])panel(edge(p[s],p[s+1]),low,top,'terrace',a,b)
     roof([p[0],p[1],p[2],p[3]],top)
     box(face,t0+10.5,top+.1,.6,5.6,.5,1.6,0xf0f4f5)
    }
    for(let k=0;k<n;k++){
     const t=end+k*gap,q=edge(long.at(t-2.8,.5),long.at(t+2.8,.5)),h=9.8
     panel(q,0,h,'portal',0,5.6)
     for(const [a,b] of [[long.at(t-2.8,-.6),q.a],[q.b,long.at(t+2.8,-.6)]])plain(edge(a,b),0,h,0xb18270)
     roof([q.a,q.b,long.at(t+2.8,-.6),long.at(t-2.8,-.6)],h,0xc99b87)
     for(let s=0;s<3;s++)box(long,t,.1-s*.16,1+s*.35,4.6+s*.5,.16,1.2,0xa58576)
     plain(edge(long.at(t-2.8,.5),long.at(t+2.8,.5)),-2,.02,0x8f6353)
    }
    for(const e of edges(upper))if(hypot(e.a[0]-face.a[0],e.a[1]-face.a[1])>.01)e.w<4?panel(e,low,top,'terrace',8.6,9.8):facade(edge(e.a,e.b),low,top,'terrace')
    roof(ring,low);roof(upper,top)
    band(ring,low-.25,.35,.25,0xc99b87);band(upper,top-.35,.5,.55,0xf0f4f5)
    // One box is enough for a straight slab.
    const mid=long.at(long.w/2,-9.2)
    kit.solid(buildings,{x:mid[0],z:mid[1],y:base+10,w:long.w,h:40,d:19.4,yaw:atan2(long.dz,-long.dx),parts:7})
    return 26.7
   },
   brick(){
    body(ring,25.3,'brick',{ground:'brickShop',low:4.9,blank:0xb8a382,cornice:0x9b8d70,depth:.25,foot:0x7d7a74})
    for(const e of edges(ring))if(e.w>12)box(e,e.w/2,4.95,.35,e.w,.25,.9,0x4c4a48)
    return 25.3
   },
   ministry(){
    const low=4.5,h=18.5,all=edges(ring)
    plinth(ring,0x8f3b2d)
    // The chamfer between the two long wings.
    const corner=all.filter(e=>e.w>9&&e.w<17&&e.nx<-.3&&e.nz>.3),wing=e=>e.w>12&&e.nz>-.5&&!corner.includes(e)
    for(const e of all){
     facade(e,0,low,'redArcade',{},0xa84a3a)
     if(!corner.includes(e))facade(e,low,h,'ministry',{},0xe6d3a0)
     if(!wing(e))continue
     const n=round(e.w/3.5),q=e.w/n
     for(let i=1;i<n-1;i+=3)for(const y of [low+3.75,low+7.15]){
      const t=(i+.5)*q
      box(e,t,y,.55,2.9,.22,1.1,0xf1eee4);box(e,t,y+.55,1.02,2.9,.8,.12,0xe9e5da)
      for(const s of [-1.3,1.3])box(e,t+s,y+1.6,1,.26,3.1,.26,0xf1eee4)
     }
    }
    if(corner.length){
     const c=edge(corner[0].a,corner.at(-1).b)
     panel(edge(c.at(0,.08),c.at(c.w,.08)),low,h,'ministryCorner',0,14)
     for(const t of [.31,.69])column(c.at(c.w*t,.55),low+.6,low+9.1,.5,0xf1eee4)
     box(c,c.w/2,low+.45,.6,c.w*.56,.3,1.2,0xf1eee4)
    }
    band(ring,h-.1,.5,1.15,0xf1ede2);roof(ring,h+.35,0xb0aca4)
    return h
   },
   white(){
    body(ring,18.7,'white',{ground:'whiteArcade',low:3.5,blank:0xe5ddd2,cornice:0xf1ece4,depth:.3,thick:.4,foot:0x9a4a35})
    const e=front.reduce((a,b)=>b.w>a.w?b:a)
    box(e,e.w/2,19.4,-.2,4.6,1.9,.7,0xf1ece4)
    return 18.7
   },
   theatre(){
    const deck=4.5,cap=15.4,h=21.3,hall=grow(ring,-3)
    plinth(ring,0x8d5442)
    for(const e of edges(ring))plain(e,0,deck,0xb0705b)
    wrap(ring,cap,h,'frieze')
    band(ring,deck-.3,.3,.3,0xc98e78)
    roof(ring,deck,0xc9a596)
    wrap(hall,deck,cap,'drama')
    // Underside of the ring that rests on the columns.
    ring.forEach((a,i)=>{const j=(i+1)%ring.length,b=ring[j],c=hall[j],d=hall[i];quad([d[0],base+cap,d[1]],[c[0],base+cap,c[1]],[b[0],base+cap,b[1]],[a[0],base+cap,a[1]],{colour:0xd8d5cd})})
    band(ring,h-.2,.6,.5,0xfbfaf6);roof(ring,h+.2)
    let gone=3
    for(const e of edges(grow(ring,-.9))){
     for(;gone<e.w;gone+=6.2)if(e.at(gone)[1]>-692){
      const c=e.at(gone)
      column(c,deck,cap-1.2,.62,0xf1efe9);block(c[0],base+cap-.75,c[1],1.5,1.5,1.5,0xfbfaf6,e.turn);block(c[0],base+deck+.3,c[1],1.5,.6,1.5,0xe2dfd7,e.turn)
     }
     gone-=e.w
    }
    // Steps up to the colonnade, on the street side.
    const steps=11,mid=ring.reduce((a,b)=>b[1]>a[1]?b:a)
    for(let i=0;i<steps;i++){const y=deck*(steps-i)/steps;block(mid[0]-3,base+y/2-1,mid[1]-1+i*.62,17,y+2,2.4,i%2?0xc08a76:0xb87f6b)}
    for(const s of [-1,1])block(mid[0]-3+s*9.2,base+deck/2-.8,mid[1]+1.4,1.6,deck+1.8,6.4,0xb0705b)
    buildings.push({x:mid[0]-3,z:mid[1]+2.2,y:base+1,w:20,h:7,d:6.4})
    return h
   },
   institute(){body(ring,17,'institute',{blank:0xd2c6b6,cornice:0xeef0f1,depth:.25,thick:.4,foot:0xa9614c});return 17},
   panel(){
    body(ring,22.9,'panel',{ground:'panelShop',low:3.9,blank:0xd9d2be,cornice:0xc3bba6,depth:.3,thick:.35})
    const e=front.reduce((a,b)=>b.w>a.w?b:a)
    box(e,e.w/2,3.95,.9,e.w,.18,1.9,0xb9b2a0)
    return 22.9
   },
   shop(){shopFront(12,0,18,0xd4d2cc);return 12},
   canteen(){shopFront(8.7,18,31,0xcfcabc);return 8.7},
   college(){
    const h=19.2
    body(ring,h,'college',{blank:0xe8d19c,cornice:0xf3f0e7,depth:1,thick:.6,cover:0xb87a66,foot:0x8f4730})
    // The two street corners rise above the wings under a heavier cornice.
    const ends=front.filter(e=>e.w>15&&e.w<25)
    for(const e of ends){const p=slab(e,-.1,e.w+.1,.1,18);for(const q of edges(p))plain(q,h,h+1.9,0xe8d19c);band(p,h+1.7,.6,1.3,0xf3f0e7);roof(p,h+2.25,0xb87a66)}
    // Portico: square piers, doors and wide steps.
    const gate=front.reduce((a,b)=>abs(b.w-41.7)<abs(a.w-41.7)?b:a)
    for(let i=0;i<8;i++){box(gate,2+i*(gate.w-4)/7,9.4,1.6,1.5,17.4,1.5,0xe7d8b0);if(i<7)box(gate,2+(i+.5)*(gate.w-4)/7,3.6,.1,2.6,3.4,.25,0x5b3526)}
    box(gate,gate.w/2,18.6,1.5,gate.w,1.5,2.4,0xf3f0e7)
    for(let i=0;i<8;i++)box(gate,gate.w/2,1.6-i*.24,1.7+i*.38,gate.w,.26,3.4,i%2?0xb9a595:0xc8b5a4)
    const c=gate.at(gate.w/2,1.5)
    kit.solid(buildings,{x:c[0],z:c[1],y:base+10,w:gate.w,h:40,d:3.6,yaw:gate.turn,parts:5})
    return h+1.9
   },
   ashlar(){
    const h=18.5
    body(ring,h,'ashlar',{blank:0xebe7d9,cornice:0xf3f0e6,depth:.9,thick:.6,foot:0x9a5a40})
    // The middle steps forward with half columns and the main door.
    const centre=front.filter(e=>e.a[0]>342&&e.b[0]<364)
    if(centre.length){
     const c=edge(centre[0].a,centre.at(-1).b)
     for(let i=0;i<6;i++)box(c,c.w*(i+.5)/6,9.8,.35,.95,14.6,.9,0xf6f3ea)
     box(c,c.w/2,3.3,.6,2.6,3.6,.3,0x6d4028);box(c,c.w/2,17.4,.4,c.w,1.6,1.1,0xf6f3ea)
     for(let i=0;i<5;i++)box(c,c.w/2,1.2-i*.27,1+i*.36,9+i*.7,.28,2.2,0xb98468)
    }
    return h
   },
   yellow(){body(ring,13.6,'stucco',{ground:'arcade',low:4.6,shops:true,tint:0xf2dfa8,blank:0xe8d6a4,depth:.9,cover:0xa99a90});return 13.6},
   arcade(){
    body(ring,13.6,'stucco',{ground:'arcade',low:4.6,shops:true,tint:0xeedcb0,blank:0xe2cfa4,cover:0xa99a90})
    // Taller west end.
    const e=front.reduce((a,b)=>b.w>a.w?b:a),p=slab(e,.1,17.7,.5,11.5)
    edges(p).forEach((q,i)=>i?facade(q,0,17.5,'stucco',{tint:0xeedcb0},0xe2cfa4):panel(q,0,17.5,'hall',0,17.6))
    band(p,17.3,.5,.6,0xf1e6c9);roof(p,17.6)
    return 17.5
   },
   energy(){
    body(ring,13.5,'stucco',{tint:0xf6eed6,blank:0xeae2cb,depth:.9,cover:0xb8705c})
    // Gate tower at the west end of the main house and the gable over its door.
    if(ring.some(q=>q[0]>690)){
     const e=edge(front[0].a,front.find(q=>q.b[0]>630).b),p=slab(e,1,15,.45,9)
     edges(p).forEach((q,i)=>i?plain(q,0,14.6,0xece5cd):panel(q,0,14.6,'gate',0,14))
     band(p,14.4,.5,.7,0xf8f4e6);roof(p,14.7,0xb8705c)
     const g=front.reduce((a,b)=>b.w>a.w?b:a),mid=g.w/2,P=(t,y,o)=>{const q=g.at(t,o);return [q[0],base+y,q[1]]}
     quad(P(mid-9,13.8,.9),P(mid+9,13.8,.9),P(mid,17,.9),P(mid,17,.9),{colour:0xece5cd,normals:Array(4).fill([g.nx,0,g.nz])})
     quad(P(mid-9.8,13.8,1.3),P(mid,17.2,1.3),P(mid,17.2,-7),P(mid-9.8,13.8,-7),{colour:0xb8705c})
     quad(P(mid,17.2,1.3),P(mid+9.8,13.8,1.3),P(mid+9.8,13.8,-7),P(mid,17.2,-7),{colour:0xb8705c})
    }
    return 14.6
   }
  }
  // Glazed street front, plain render on the other sides.
  function shopFront(h,u0,u1,colour){
   plinth(ring,0x77736c)
   for(const e of edges(ring))e.front&&e.w>5&&reach(e)>nearest-14?panel(e,0,h,'shops',u0,u1):e.w>9?facade(e,0,h,'stucco',{tint:colour},colour):plain(e,0,h,colour)
   band(ring,h-.05,.35,.2,0xe4e2dd);roof(ring,h)
  }
  const height=make[kind]()
  if(kind!=='terrace')solids(ring)
  return {kind,base,height,slope:max(...level)-min(...level)}
 }

 const built=[]
 for(const [x,z,kind,trim] of tashkentBlocks.navoiy){
  const plot=tashkentData.buildings.find(b=>inside(b.p,x,z))
  // A changed outline in fresh map data leaves a gap rather than a broken game.
  if(!plot||skipped(plot.p)){console.warn('Blocks: no outline at',x,z);continue}
  built.push({at:[x,z],...put(plot,kind,trim)})
 }
 for(const part of parts.values())part.finish()
 return built
}
