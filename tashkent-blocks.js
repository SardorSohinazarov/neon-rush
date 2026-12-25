// Avenue frontages, Xadra and the park side of MB City.
// Outlines © OpenStreetMap contributors (ODbL). Storeys, heights and looks were read off street
// photographs of 2026 where visible. Heights behind trees are estimates.
const tashkentBlocks={
 // Approximate roof centres from satellite imagery, aligned to the Uqchi paths.
 // [x,z,half-width,half-depth,cut corner (-1 NW, 1 SW),hotel]
 mbPark:[
  [-246,-150,38,34,0],[-255,-57,38,34,1],[-265,36,38,33,-1],
  [-274,130,38,34,0],[-287,222,38,34,0,true]
 ],
 // Left out on purpose: a building is skipped when its outline holds one of these points.
 // Everything inside the park is left out as well.
 skip:[
  [324.2,-304.35,'Central Plaza'],
  [325.6,-212.3,'Park in Mall'],[313,-168,'Zargar road footprint'],
  [463,-311,'Agrobank'],[459,-266,'Agrobank podium'],[458.5,-213,'Park Inn'],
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
 ],
 // West side from the north, then the east side. {max} cuts an outline off east of that x,
 // [x,shift,z0,z1] moves corners as above but only between z0 and z1: roads pass there.
 // {gate} puts the middle pier of the gate that many metres from its north end, clear of the drive.
 // Olmazor / Botir Zokirov. East side hidden by trees in the street views.
 olmazor:[
  [611,-324,'serviceWing'],[637,-237,'film'],[573,-180,'serviceWing'],[607,-56,'roadPavilion'],
  [391,299,'steppedGlass'],[397,365,'lukoil'],[395,457,'nestOffice']
 ],
 // Zargar 6 to 2. The two low links are double-storey showrooms.
 zargar:[
  [-310,-261,'zFlats'],[-191,-250,'zFlats'],[-90,-240,'zFlats'],
  [-44,-235,'zCars'],[28,-258,'zCourt'],[98,-225,'zCars'],[141,-221,'zFlats']
 ],
 // Xadra. Fenced plots and the middle block below are estimated.
 xadra:[
  [-344,-366,'sportsRoof'],[-344,-405,'shed'],
  [-302,-390,'courtHouse'],[-185,-381,'courtHouse'],[124,-356,'courtHouse'],
  [-20,-365,'courtLow'],[8,-317,'courtHall'],
  [-203,-444,'shed'],[-17,-427,'shed'],[-49,-420,'courtHall'],
  [358,-391,'shed'],[402,-372,'shed']
 ],
 karimov:[
  [-280,637,'archedHouse',[-357,3.2]],[-330,610,'retail'],[-311,610,'retail'],[-286,612,'market'],
  [-230,614,'language'],[-106,621,'bankHall'],[115,632,'economics'],
  [280,635,'kiosk'],[336,645,'hotelGlass'],[375,645,'lobby'],[590,525,'radio']
 ],
 furqat:[
  [-540,-395,'mall'],[-548,-255,'gallery'],[-534,-213,'terraceCafe'],[-599,-170,'artCollege',[-633.5,1.8,-195,-176],[-637.7,-1.6,-180,-160]],[-566,-15,'centre'],[-570,20,'motors'],[-570,75,'fusion'],[-570,100,'bankDark'],[-572,125,'marina'],[-577,150,'greyShop'],[-577,175,'furniture'],[-588,250,'sote'],[-590,325,'everest'],[-622,410,'union'],[-628,455,'alskom'],
  [-360,-370,'diamond'],[-368,-290,'school'],[-388,-70,'neo',{gate:12.6}],[-396,20,'neo',{gate:11.4}],[-420,290,'neo'],[-420,371,'pavilion'],[-418,420,'metroOffice'],[-420,465,'officeTower'],[-370,630,'skyTower',{max:-365}],[-385,700,'longHouse']
 ]
}

function mbParkPlot([x,z,w,d,cut,hotel]){
 const angle=.091,c=Math.cos(angle),s=Math.sin(angle)
 const here=([u,v])=>[x+u*c-v*s,z+u*s+v*c]
 const nw=cut<0?13:0,sw=cut>0?13:0
 const p=[[-w,-d+nw],[-w,d-sw],...(sw?[[-w+sw,d]]:[]),[w,d],[w,-d],...(nw?[[-w+nw,-d]]:[])].map(here)
 const a=hotel?15:19,b=hotel?10:14
 const court=[[-a,-b],[a,-b],[a,b],[-a,b]].map(here)
 return {p:[...p,p[0]],court,here,w,d,cut,hotel}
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
 // White frame, blue panes: one storey of ribbon windows and curtain walls.
 const blocksPanes=(p,x,y,w,h,nx,ny,c,vary=.35)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)p.glass(x+i*w/nx+.04,y+j*h/ny+.04,w/nx-.08,h/ny-.08,c,vary,.04)}
 const blocksNames=[['MARINA','#17181a','#e8e4da'],['ALSKOM','#f2f4f6','#d3262b'],['FUSION 5','#26282b','#d8dadc'],['MEBEL','#e7e9ec','#2d58b8'],['MATRASLAR','#232528','#e7a12c'],['MEHMONXONA','#e4dac4','#27365f'],['INVENTO','#f0f3f4','#1f9a94'],['BANK','#33363c','#ffffff'],['AVTOSALON','#eceef0','#1f3f96'],['TOSHKENT','#0f9455','#ffffff']]
 const TILE='#dfe8ec',GRANITE='#bb8b77'
 // bay: length of wall that ends where it began; w: width of the picture.
 const styles={
  innRoom:{bay:3.6,w:14.4,h:7,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e9dfc9','#dbceb2',1.8,.7)
   for(let i=0;i<4;i++)for(const y of [0,3.5]){
    const x=i*3.6
    p.wall(x,y,.32,3.5,'#fff4db');p.wall(x+.32,y,.08,3.5,'#b5a88e')
    blocksWindow(p,x+.86,y+.35,2.1,2.62,{frame:'#493f36',glass:'#526779',panes:3})
    const rail=i===2?'#40645a':'#d3c4a5'
    for(let j=0;j<10;j++)p.wall(x+.72+j*.26,y+.15,.095,.86,rail)
    p.wall(x+.55,y+.97,2.7,.12,rail);p.wall(x+.42,y,2.98,.2,'#f9ebce')
   }
  }},
  innSign:{bay:12,w:12,h:2.4,paint:()=>p=>{
   p.wall(0,0,12,2.4,'#f3efdf');p.wall(.2,.15,2.1,2.1,'#569f33')
   blocksText(p,'H',1.25,1.19,1.7,'#ffffff',1.8)
   blocksText(p,'Holiday Inn',7.15,1.2,1.65,'#358535',9.2)
  }},
  courtArch:{bay:3.6,w:14.4,h:3.7,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e8dabe')
   for(let x=0;x<w-.1;x+=3.6){
    blocksArch(p,x+.33,.1,2.94,3.41,'#bca784')
    blocksArch(p,x+.49,.17,2.62,3.13,'#514d48',1)
    for(let j=0;j<10;j++)p.wall(x+.53+j*.27,.12,.12,.85,'#ecdfc6')
    p.wall(x+.38,.94,2.84,.14,'#fff2dd')
   }
  }},
  xadra:{bay:5.6,w:16.8,h:6.6,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e1e0dc')
   for(const y of [0,3.3]){
    p.wall(0,y,w,1.03,'#878990')
    for(const x of [.62,4,6.4,10,13.9])blocksWindow(p,x,y+.99,1.5,2.13,{frame:'#383c43',glass:'#6d7b88'})
    p.wall(8.35,y,1.45,3.3,'#a34f30');p.wall(8.24,y,.11,3.3,'#704638')
    p.wall(3.05,y,.52,3.3,'#f4f1ec');p.wall(12.5,y,.56,3.3,'#faf9f6')
    p.wall(0,y,w,.12,'#cacbc9')
   }
  }},
  utility:{bay:6,w:12,h:4.7,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e5d5b8')
   for(const x of [.8,6.8]){
    p.wall(x,0,2.4,3.25,'#4d5155');p.wall(x+.09,.07,2.22,3.07,'#767778')
    for(let i=0;i<9;i++)p.wall(x+.3,2.1+i*.1,1.8,.045,'#353c40')
    p.wall(x+1.18,.05,.05,3.12,'#3f4247')
    p.wall(x+3.1,2.5,1.4,.67,'#53595c')
   }
  }},
  zBalcony:{bay:6,w:18,h:6.6,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e4ded1')
   for(const x of [0,6,12])for(const y of [0,3.3]){
    p.wall(x,y,6,3.3,x===6?'#95563c':'#c8c6be')
    p.wall(x,y+2.75,6,.55,'#857e74')
    blocksWindow(p,x+.65,y+.1,2.65,2.43,{frame:'#413e3c',glass:'#617682',panes:3})
    blocksWindow(p,x+4,y+.88,1.25,1.6,{frame:'#443e3b',glass:'#647381'})
    p.wall(x,y+.12,6,.92,'rgba(71,95,113,.58)')
    for(let j=0;j<6;j++)p.wall(x+j,y,.045,1.1,'#52565a')
    p.wall(x,y+1.04,6,.06,'#343e47');p.wall(x,y,.24,3.3,'#f5f0e7')
    p.wall(x,y,6,.17,'#eee9df')
   }
  }},
  zRetail:{bay:6,w:24,h:18,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#726e68')
   ;['Xalq banki','','COFFEE','Mybank','MARKET','','Elysium','San Remo',
     'The Mart','Puffy','','STUDIO','M COSMETIC','','POWER',''].forEach((s,i)=>{
    const x=i%4*6,y=floor(i/4)*4.5
    blocksWindow(p,x+.35,y+.18,5.3,3.35,{frame:'#34383b',glass:'#52606a',panes:4})
    p.wall(x+.35,y+3.53,5.3,.91,s?['#265449','#254462','#443d37','#903927','#69304c'][i%5]:'#b5ada4')
    if(s)blocksText(p,s,x+3,y+3.95,.52,'#ffffff',4.8)
   })
  }},
  zDealer:{bay:30,w:30,h:8.5,paint:({east})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#5a5755')
   for(let x=0;x<30;x+=6){
    blocksWindow(p,x+.6,.15,5.4,3.98,{frame:'#282d32',glass:'#48555e',panes:4})
    blocksWindow(p,x+.6,4.55,5.4,3.2,{frame:'#343433',glass:'#8796a1',panes:3})
    p.wall(x,4.45,1,4,'#98583d')
   }
   for(const y of [4.2,8.3])p.wall(0,y,w,.22,'#eeeae1')
   for(const [x,s] of (east?[[10,'HYUNDAI']]:[[8,'Toyota Tashkent City'],[23,'PORSCHE']])){
    p.wall(x-4.5,7.15,9,1.15,'#34393f');blocksText(p,s,x,7.69,.65,'#ffffff',8.5)
   }
  }},
  oilSign:{bay:10,w:10,h:2,paint:()=>p=>{
   p.wall(0,0,10,2,'#e5d8c5');p.wall(.3,.24,1.55,1.55,'#bb2032')
   blocksText(p,'LUKOIL',5.9,1,1.55,'#29282c',7.6)
  }},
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
  // Islom Karimov. Pointed window surrounds and continuous vertical ribs.
  pointed:{bay:3.3,w:13.2,h:6.6,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e2d6b9')
   for(let i=0;i<4;i++)for(const y of [0,3.3]){
    const x=i*3.3
    p.wall(x,y,.28,3.3,'#bba989');p.wall(x,y,.13,3.3,'#f9edd5')
    blocksArch(p,x+.47,y+.65,2.6,2.42,'#ae997d')
    blocksWindow(p,x+.62,y+.72,2.3,1.68,{frame:'#eee6d9',glass:i===1?'#526575':'#758798',panes:3})
   }
  }},
  broadcast:{bay:5,w:15,h:16,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#f5e6ca');p.wall(0,0,w,3.1,'#884d39')
   for(const x of [0,5,10]){
    blocksArch(p,x+.52,3.1,4,10.7,'#bca88c');blocksArch(p,x+.77,3.35,3.5,10.1,'#31597a',1)
    p.wall(x+2.46,3.35,.12,10,'#233b53');p.wall(x+.8,10,3.4,.11,'#233b53')
    p.wall(x,3,.38,11.5,'#fff9ed');p.wall(x+.38,3,.13,11.5,'#bcaa90')
   }
  }},
  // --- Furqat street.
  names:{bay:8,w:8,h:16,paint:()=>p=>blocksNames.forEach(([text,board,ink],i)=>{p.wall(0,i*1.6,8,1.6,board);blocksText(p,text,4,i*1.6+.76,1.15,ink,7.2)})},
  // MB City: two storeys of a bay with a stack of balconies between columns.
  neo:{bay:13.2,w:13.2,h:6.7,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e6dbc2','#d9cdb2',2.2,1.12)
   for(const x of [0,4.35,8.1,12.45]){p.wall(x,0,.75,h,'#f3ebd8');p.wall(x+.66,0,.09,h,'#c9bda2')}
   for(let k=0;k<2;k++){
    const y=k*3.35
    p.wall(5.1,y,3,3.35,'#8b7f6c');blocksWindow(p,5.75,y+.15,1.7,2.35,{frame:'#5d4636',glass:'#5b6a72'})
    p.wall(5.1,y+2.75,3,.6,'#efe6d1')
    for(const x of [1.25,2.95,9.35,11.05]){
     p.wall(x-.2,y+.28,1.6,.16,'#f6efdf');p.wall(x-.16,y+2.62,1.52,.24,'#f6efdf')
     blocksWindow(p,x,y+.5,1.2,2.05,{frame:'#5d4636',glass:'#61727b'})
     if(k===(x>8?1:0)){for(let q=0;q<1.5;q+=.17)p.wall(x-.15+q,y+.45,.04,.85,'#25231f');p.wall(x-.15,y+1.28,1.5,.06,'#25231f')}
    }
   }
  }},
  neoShop:{bay:13.2,w:13.2,h:6.3,sets:2,paint:({set=0})=>(p,w,h)=>{
   blocksStone(p,w,h,'#dcc9a2','#c8b48b',1.65,.7,true)
   p.wall(0,0,w,.5,'#a8977a')
   for(const x of [.7,5,9.3]){
    blocksArch(p,x-.3,.2,3.8,5.05,'#efe2c5');blocksArch(p,x,.2,3.2,4.7,'#3d464d',1)
    p.wall(x+1.55,.2,.1,3.3,'#2a2725');p.wall(x,3.05,3.2,.12,'#2a2725')
    p.wall(x+.1,3.2,3,.62,['#26282c','#5c2f2a','#1f3a4a'][(set+round(x))%3])
   }
   p.wall(0,5.75,w,.55,'#f3ebd8');p.wall(0,5.65,w,.1,'#b7a684')
  }},
  // Furniture mall: grey stone panels, glazing between them; the gallery next door has arches.
  mall:{bay:12,w:12,h:12.5,paint:({arched})=>(p,w,h)=>{
   blocksStone(p,w,h,'#c3c5c5','#a9acae',1.5,.95)
   blocksWindow(p,.5,.25,11,3.2,{frame:'#303439',glass:'#4a565e',panes:7})
   p.wall(0,3.6,w,.9,'#5f666d');p.wall(0,3.55,w,.1,'#3a3f44')
   if(arched){
    for(const x of [1.4,5.1,8.8]){blocksArch(p,x-.25,4.9,2.3,4.3,'#dcdedd');blocksArch(p,x,5.1,1.8,3.85,'#4c5a64',1);p.wall(x,7,1.8,.08,'#dcdedd')}
    for(const x of [0,3.9,7.6,11.5])p.wall(x,4.5,.5,5.4,'#d9dbda')
   }else{
    blocksPanes(p,.8,5,10.4,4.3,7,3,'#7d949f');for(const x of [.2,11.3])p.wall(x,4.5,.6,5.4,'#d3d6d6')
   }
   p.wall(0,9.7,w,.25,'#8e979f');p.wall(0,9.95,w,h-9.95,'#a7b2bd')
   for(let x=0;x<w;x+=.75)p.wall(x,9.95,.06,2.3,'#8f9ba7')
   p.wall(0,12.15,w,.35,'#d5d9dc')
  }},
  mallGate:{bay:8,w:8,h:15.4,paint:({blue})=>(p,w,h)=>{
   blocksStone(p,w,h,'#c9cccc','#aeb2b4',1.6,.95)
   if(blue){p.wall(.9,9.2,6.2,5.4,'#6b8ec4');for(let x=.9;x<7.1;x+=.5)p.wall(x,9.2,.06,5.4,'#5678b0')}
   const g=p.a;for(const [q,k,c] of [[g,.45,'#dfe2e2'],[g,0,'#4d5c67'],[p.b,0,'#fff']]){g.save();q.fillStyle=c;q.beginPath();q.moveTo(1.8-k,4.6);q.lineTo(1.8-k,8.2);q.lineTo(3.1-k*.4,10.4+k);q.lineTo(4.9+k*.4,10.4+k);q.lineTo(6.2+k,8.2);q.lineTo(6.2+k,4.6);q.closePath();q.fill();g.restore()}
   for(const x of [3.2,4.75])p.wall(x,4.6,.08,5.4,'#d4d7d7')
   for(const y of [6.4,8.2])p.wall(1.8,y,4.4,.08,'#d4d7d7')
   blocksWindow(p,1,.25,6,3.1,{frame:'#2b2f33',glass:'#46525a',panes:4});p.wall(.7,3.5,6.6,1,'#2c3036')
   p.wall(0,14.8,w,.6,'#dfe2e3')
  }},
  // Shopping centre of 26 m: dark portal with an arch, metal and copper glass, sign at the north end.
  centre:{bay:26,w:26,h:14,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#aeb6bb')
   blocksPanes(p,8,4.4,18,6,15,4,'#a9713c');blocksPanes(p,8,4.4,3.6,6,3,4,'#8195a1')
   blocksWindow(p,8.1,.2,17.8,3.8,{frame:'#2c3034',glass:'#46525a',panes:12})
   for(let x=8;x<26;x+=2.2)p.wall(x,10.6,2.1,3,'#c6cdd1');p.wall(0,13.6,w,.4,'#e0e4e6')
   p.wall(0,0,8,h,'#5d6168');for(let y=1.1;y<h;y+=1.1)p.wall(0,y,8,.04,'#4b4f55')
   blocksArch(p,2,5.2,4,4.6,'#3b3e44');blocksArch(p,2.25,5.2,3.5,4.3,'#a86a35',1)
   blocksWindow(p,.8,.2,6.4,3.4,{frame:'#2c3034',glass:'#46525a',panes:4});p.wall(.4,3.9,7.2,1,'#3d4046')
   p.wall(16.5,6.3,9.3,1.9,'#191b1e');blocksText(p,'POYABZAL OUTLET',21.1,7.2,1,'#fff',8.4)
  }},
  // Car showroom in an ochre frame.
  motors:{bay:20,w:20,h:13,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#b98f3c');p.wall(0,10,w,3,'#c49a45');p.wall(1.8,.8,16.4,8.8,'#5a5d60')
   blocksPanes(p,2.4,5.5,15.2,3.2,8,1,'#6e98a4');blocksPanes(p,2.4,.9,15.2,3.7,8,2,'#53626a');p.wall(1.8,4.7,16.4,.7,'#77797a')
   p.wall(0,0,w,.8,'#6d5a4a')
  }},
  arcadeBank:{bay:6.75,w:13.5,h:13.4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#dfe3e2')
   for(let i=0;i<2;i++){
    const x=i*6.75
    blocksWindow(p,x+.7,.3,5.4,4.2,{frame:'#e9edec',glass:'#2f7a68',panes:4});p.wall(x+.5,4.8,5.8,.9,'#2a5a58')
    blocksArch(p,x+.6,6,5.6,4,'#f2f5f4');blocksArch(p,x+.85,6.1,5.1,3.65,'#4c8088',1);for(const q of [2.1,3.4,4.7])p.wall(x+q,6.1,.09,3.2,'#f2f5f4')
    p.wall(x,0,.5,10.3,'#c3c9c8')
   }
   p.wall(0,10.3,w,.2,'#aab2b1');for(let y=10.6;y<13;y+=.6)p.wall(0,y,w,.05,'#c4cac9')
  }},
  dark:{bay:6.5,w:13,h:11.7,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#4a4e55');for(let y=.9;y<h;y+=.9)p.wall(0,y,w,.03,'#3a3d43')
   for(let i=0;i<2;i++)for(const [y,q] of [[.3,3.2],[4.5,2.6],[7.8,2.3]])blocksWindow(p,i*6.5+.45,y,5.6,q,{frame:'#16181a',glass:'#566570',panes:4})
   p.wall(0,3.75,w,.5,'#303338');p.wall(0,10.7,w,1,'#42464c')
  }},
  // Showrooms behind a light concrete grid.
  grid:{bay:5,w:10,h:13.8,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#b9bdbf')
   for(let i=0;i<2;i++)for(let k=0;k<3;k++){p.wall(i*5+.3,k*4.4+.35,4.4,3.7,'#83898d');blocksPanes(p,i*5+.4,k*4.4+.45,4.2,3.4,3,k?1:2,k?'#5c6d78':'#434f57')}
   for(const y of [4.15,8.55])p.wall(0,y,w,.35,'#cdd1d2');p.wall(0,13.1,w,.7,'#d5d9da')
  }},
  sote:{bay:5.2,w:10.4,h:16.8,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#d8c8a4','#c4b38d',1.3,.7,true)
   for(let i=0;i<2;i++){
    const x=i*5.2+1.6
    p.wall(x-.25,1.8,2.5,.2,'#e8dcc0');blocksPanes(p,x,2.1,2,6.2,2,4,'#586873');p.wall(x-.25,8.4,2.5,.35,'#e8dcc0')
    blocksArch(p,x-.2,10.6,2.4,3.1,'#e8dcc0');blocksArch(p,x,10.8,2,2.7,'#4f6171',1);p.wall(x+.96,10.8,.08,2.5,'#cbbd9c')
   }
   p.wall(0,0,w,1.2,'#a99a7b');p.wall(0,9.6,w,.3,'#e8dcc0');p.wall(0,15,w,.2,'#b5a57f');p.wall(0,15.9,w,.9,'#e8dcc0')
   for(let x=.2;x<w;x+=.65)p.wall(x,15.35,.32,.4,'#b9a983')
  }},
  curtain:{bay:3,w:12,h:13.5,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#c9ced2');blocksPanes(p,0,0,w,3.6,8,2,'#3f4d58');p.wall(0,3.6,w,.35,'#d9dde0');blocksPanes(p,0,3.95,w,7.9,8,6,'#3b6fae',.4);p.wall(0,11.85,w,1.65,'#e6e9eb')
  }},
  glass:{bay:3.2,w:12.8,h:13.6,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#26405f');blocksPanes(p,0,0,w,h,8,8,'#2f66b4',.4)}},
  // White office block with tall sheets of blue glass, one picture for a side.
  alskom:{bay:25,w:25,h:30,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e3e6e9','#d0d4d8',1.6,1)
   blocksPanes(p,2.1,3.6,2,21,2,14,'#2f66b4',.4);blocksPanes(p,6.4,3.6,11.4,21,8,14,'#356cba',.45);blocksPanes(p,20.4,3.6,2.2,21,2,14,'#2f66b4',.4)
   for(const x of [.6,4.6,18.4,23.1])p.wall(x,0,1.2,25.6,'#f1f3f5')
   blocksWindow(p,6.4,.3,11.4,2.8,{frame:'#5c646c',glass:'#46525a',panes:6})
   p.wall(0,25.6,w,.5,'#f6f7f9');p.wall(0,28,w,.25,'#c3c8cd');p.wall(0,29.2,w,.8,'#f6f7f9')
  }},
  // Two storeys of an office slab faced with white tiles; tint for the cream ones.
  ribbon:{bay:6.6,w:13.2,h:6.8,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#e9e5da','#d6d1c4',1.1,.45)
   for(let i=0;i<2;i++)for(let k=0;k<2;k++){
    const x=i*6.6,y=k*3.4
    blocksWindow(p,x+.6,y+.95,3.3,1.65,{glass:'#6b8393',panes:4});blocksWindow(p,x+4.7,y+.95,1.2,1.65,{glass:'#6b8393'})
    if(p.random()<.5)blocksCooler(p,x+3.95,y+.55);if(p.random()<.35)blocksCooler(p,x+5.7,y+.4)
   }
  }},
  // Long housing slab: windows with cut corners in deep frames, ribs between them.
  longHouse:{bay:3.3,w:13.2,h:6.6,paint:()=>(p,w,h)=>{
   blocksStone(p,w,h,'#d9cba9',null)
   for(let i=0;i<4;i++)for(let k=0;k<2;k++){
    const x=i*3.3+.55,y=k*3.3+.6
    for(const [o,c,b] of [[.28,'#efe4c8',0],[.1,'#6b5b45',0],[0,'#6f8b9b',1]])for(const [g,f] of [[p.a,c],[p.b,b?'#fff':'#000']]){g.fillStyle=f;g.beginPath();g.moveTo(x-o,y-o);g.lineTo(x-o,y+1.35);g.lineTo(x+.55-o*.4,y+1.95+o);g.lineTo(x+1.65+o*.4,y+1.95+o);g.lineTo(x+2.2+o,y+1.35);g.lineTo(x+2.2+o,y-o);g.closePath();g.fill()}
    p.wall(x+1.06,y,.08,1.95,'#e4dcc8');if(p.random()<.3)blocksCooler(p,x+.6,y-.6)
   }
   for(let i=0;i<4;i++){p.wall(i*3.3,0,.2,h,'#efe5cb');p.wall(i*3.3+.2,0,.07,h,'#a8987a')}
  }},
  // Grey cladding drawn over with rhombs.
  diamond:{bay:8,w:8,h:11,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#b6bbbf');p.a.strokeStyle='#697077';p.a.lineWidth=.12
   for(let x=-16;x<24;x+=2)for(const s of [-1,1]){p.a.beginPath();p.a.moveTo(x,0);p.a.lineTo(x+s*h/2.75*2,h);p.a.stroke()}
   p.wall(0,0,w,.4,'#6f757a')
  }},
  school:{bay:18,w:18,h:8.9,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#eef0f0');p.wall(0,0,6,h,'#6b7077')
   for(const y of [.8,4.9]){blocksWindow(p,.7,y,4.6,2.3,{frame:'#3b3f45',glass:'#5f8f94',panes:4});for(const x of [7,10.8,14.6])blocksWindow(p,x,y+.2,2.6,1.9,{frame:'#3b3f45',glass:'#5f9298',panes:3})}
   for(const x of [.2,2.9,5.2])p.wall(x,.5,.75,7.3,'#e9a21d')
   p.wall(0,8.2,w,.7,'#565b62');p.wall(0,0,w,.35,'#565b62')
  }},
  schoolHall:{bay:16,w:16,h:13.6,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#6b7077');blocksPanes(p,.6,.4,14.8,2.9,9,1,'#46585e')
   p.wall(.4,3.6,15.2,9.1,'#f0f2f2');blocksPanes(p,1,4.2,9.6,3.4,8,1,'#5f9298');blocksPanes(p,1,8.6,9.6,3.4,8,1,'#5f9298');blocksPanes(p,11.4,3.9,3.8,8.6,4,7,'#2c8f72')
   for(const [x,y] of [[.7,8.2],[3.4,8.2],[6.1,8.2],[8.8,8.2],[2,3.9],[4.8,3.9],[7.5,3.9]])p.wall(x,y,.9,4.2,'#e9a21d')
   p.wall(0,12.8,w,.8,'#50555c')
  }},
  roof:{bay:20,w:20,h:20,paint:()=>p=>{
   p.wall(0,0,20,20,'#8f8f8c')
   for(let i=0;i<10;i++){const c=139+p.random()*9|0;p.wall(i*2,0,2,20,'rgb('+c+','+c+','+(c+1)+')');p.wall(i*2,0,.07,20,'#7c7c79');p.wall(i*2,p.random()*20,2,.07,'#81817d')}
   for(let i=0;i<26;i++)p.wall(p.random()*18,p.random()*18,.6+p.random()*2.6,.5+p.random()*2,'rgba('+(p.random()<.5?'255,250,240':'30,28,26')+',.05)')
  }}
 }
 const signs=[
  [['DORIXONA','#1d6b45','#fff'],['KITOBLAR','#26282c','#fff']],
  [['SUG‘URTA','#20407e','#fff'],['ATELYE','#26282c','#ecd9a4']]
 ]
 // A drawing part for every third of a street, so the ones behind the camera are skipped.
 const parts=new Map()
 const sheet=(street,x,z)=>{
  const k=street+(street==='olmazor'?(z<0?0:1):max(0,min(2,floor(((street==='furqat'?z:x)+660)/440))))
  if(!parts.has(k))parts.set(k,kit.building({name:'Blocks',x:0,y:0,z:0,yaw:0,styles}))
  return parts.get(k)
 }
 const skipped=p=>tashkentBlocks.skip.some(([x,z])=>inside(p,x,z))||tashkentData.parks.some(q=>inside(q,...p[0]))

 function put(plot,kind,trims,street){
  // Outline without its closing point, turned so that outside is on the left hand of [-dz, dx].
  let ring=plot.p.slice(0,-1).map(q=>[q[0],q[1]])
  if(ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a[0]*b[1]-b[0]*a[1]},0)>0)ring.reverse()
  ring=ring.filter((a,i)=>{const b=ring[(i+1)%ring.length];return hypot(a[0]-b[0],a[1]-b[1])>.35})
  for(const trim of trims)ring=ring.map(q=>trim.max?[min(q[0],trim.max),q[1]]:abs(q[0]-trim[0])<3&&q[1]>(trim[2]??-1e9)&&q[1]<(trim[3]??1e9)?[q[0]+trim[1],q[1]]:q)
  if(trims[0]?.max)ring=ring.filter((a,i)=>{const b=ring[(i+1)%ring.length];return hypot(a[0]-b[0],a[1]-b[1])>.35})
  // Points on a straight wall only cut it into pieces.
  ring=ring.filter((q,i)=>{const a=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length],t=atan2(b[1]-q[1],b[0]-q[0])-atan2(q[1]-a[1],q[0]-a[0]);return abs(atan2(sin(t),cos(t)))>.05})
  const middle=[0,1].map(k=>ring.reduce((s,q)=>s+q[k],0)/ring.length),part=sheet(street,...middle),{wall}=part
  // The evening sun of the map burns pale walls out, so all colours are taken down a little.
  const dim=c=>new T.Color(c).multiplyScalar(.78).getHex()
  const quad=(a,b,c,d,o={})=>part.quad(a,b,c,d,{...o,colour:dim(o.colour??0xffffff)}),block=(x,y,z,w,h,d,colour,turn)=>part.block(x,y,z,w,h,d,dim(colour),turn)
  // Direction from the building to its street.
  const along=!['furqat','olmazor','mbPark'].includes(street),north=street==='karimov'?kind!=='radio':kind==='terrace'
  const [sx,sz]=along?[0,north?-1:1]:[street==='mbPark'||middle[0]<(street==='olmazor'?500:-480)?1:-1,0]
  const edge=(a,b)=>{
   const w=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w
   return {a,b,w,dx,dz,nx:-dz,nz:dx,turn:atan2(-dz,dx),front:dx*sz-dz*sx>.7,at:(t,o=0)=>[a[0]+dx*t-dz*o,a[1]+dz*t+dx*o]}
  }
  const edges=p=>p.map((a,i)=>edge(a,p[(i+1)%p.length]))
  // The ground floor meets the higher end of the street front; the lower end shows a plinth.
  const reach=e=>along?(e.a[1]+e.b[1]-.09*(e.a[0]+e.b[0]))/2*sz:(e.a[0]+e.b[0]+.075*(e.a[1]+e.b[1]))/2*sx,streets=edges(ring).filter(e=>e.front),nearest=max(...streets.map(reach))
  const front=streets.filter(e=>reach(e)>nearest-14).sort((a,b)=>along?a.a[0]-b.a[0]:a.a[1]-b.a[1]),level=front.flatMap(e=>[surface(...e.a),surface(...e.b)])
  const base=max(...level)-.35*(max(...level)-min(...level))

  // --- Shapes
  // Wall over an edge showing the picture from u0 to u1 (metres along it) and from v0 up.
  function panel(e,lo,hi,style,u0,u1,{tint,v0=0,fit=false,options={}}={}){
   // fit stretches the picture over the height of the wall.
   const s=styles[style],m=wall([style,options],s.w),V=y=>(v0+y-lo)/(fit?hi-lo:s.h),A=e.a,B=e.b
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
  function roof(p,y,colour,hole){
   const m=wall(['roof'],20),points=q=>new T.Vector2(q[0],q[1]),vertices=hole?p.concat(hole):p
   for(const f of T.ShapeUtils.triangulateShape(p.map(points),hole?[hole.map(points)]:[])){
    let [a,b,c]=f.map(i=>vertices[i])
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
  // One of the painted names on a board in front of a wall, y is its middle.
  function board(e,t,y,h,name,o=.3){
   const m=wall(['names'],8),i=blocksNames.findIndex(q=>q[0]===name),w=h*5,A=e.at(t-w/2,o),B=e.at(t+w/2,o),lo=base+y-h/2,hi=lo+h
   quad([A[0],lo,A[1]],[B[0],lo,B[1]],[B[0],hi,B[1]],[A[0],hi,A[1]],{uv:[[0,i/10],[1,i/10],[1,(i+1)/10],[0,(i+1)/10]],layer:m.layer,normals:Array(4).fill([e.nx,0,e.nz])})
   box(e,t,y,o-.14,w+.1,h+.1,.2,0x4a4d52)
  }
  // Upright block on a slab outline: one style, a ledge and a roof.
  function tower(p,lo,hi,style,{colour=0xe6e2d8,ledge=.5,cover,...opts}={}){
   for(const e of edges(p))facade(e,lo,hi,style,opts,colour)
   band(p,hi-.3,.5,ledge,colour);roof(p,hi+.15,cover)
  }
  const longest=(list=front)=>list.reduce((a,b)=>b.w>a.w?b:a)
  // Steps in front of a wall between two distances along it.
  const steps=(e,t,w,n,colour)=>{for(let i=0;i<n;i++)box(e,t,-.1-i*.17,.4+i*.32,w+i*.4,.2,.9+i*.02,i%2?colour:0xb9b5ad)}
  // One solid block in front of a wall, sides swapped on a north-south one for the camera test.
  const post=(e,t,o,w,h,d)=>{const [x,z]=e.at(t,o),flat=abs(e.dx)>abs(e.dz);buildings.push({x,z,y:base+h/2,h,w:flat?w:d,d:flat?d:w,angle:flat?atan2(-e.dz*Math.sign(e.dx),abs(e.dx)):atan2(e.dx*Math.sign(e.dz),abs(e.dz))})}
  // Without the small steps of curved walls, which are too short for a box.
  const rough=p=>{
   const out=[];let run=0
   p.forEach((q,i)=>{
    const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],before=hypot(q[0]-a[0],q[1]-a[1]),after=hypot(q[0]-b[0],q[1]-b[1])
    run+=before
    if(before>2.3||after>2.3||run>2.4){out.push(q);run=0}
   })
   return out
  }
  // Solid walls: boxes just inside every edge, cut short because the camera test ignores their turn.
  function solids(p,thick=2.4){
   for(const e of edges(p)){
    if(e.w<(kind==='kiosk'? .4:2.3))continue
    const n=Math.ceil(e.w/((kind==='archedHouse'&&e.front)||kind==='roadPavilion'?5:16)),long=e.w/n,flat=abs(e.dx)>abs(e.dz)
    for(let i=0;i<n;i++){
     const [x,z]=e.at((i+.5)*long,-thick/2)
     if(z>690)continue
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

  // Frontage photos show the bank tower over a low hall and the university
  // behind vertical fins. Roof levels obscured by trees are approximate.
  function glazed(h,spacing,stone){
   body(ring,h,'glass',{blank:stone,cornice:stone,depth:.35})
   for(const e of front)if(e.w>6){
    const n=round(e.w/spacing)
    for(let i=0;i<=n;i++)box(e,.5+(e.w-1)*i/n,h/2+2,.18,i===0||i===n?1.05:.28,h-4,.6,stone)
    box(e,e.w/2,4,.5,e.w,.55,1.6,stone)
   }
   return h
  }
  const make={
   parkCourt(){
    const {hotel,court,here,w,d,cut}=plot
    const stone=0xe3d2b3,ivory=0xf3e7cf,low=6.3,upper=hotel?20.3:19.7,h=upper+3.7
    for(const p of [ring,court]){
     plinth(p,0x948671)
     for(const e of edges(p)){
      const shops=p===ring&&!hotel
      facade(e,0,low,shops?'neoShop':'curtain',{},stone)
      facade(e,low,upper,hotel?'innRoom':'neo',{},stone)
      facade(e,upper,h,'courtArch',{},stone)
     }
     band(p,low-.32,.48,.46,ivory);band(p,upper-.2,.32,.33,stone)
     band(p,h-.24,.53,.62,ivory)
    }
    roof(ring,h+.28,hotel?0x786454:0xc7b99d,court)
    // Raised corner sections leave the centre of the courtyard open.
    for(const i of [-1,1])for(const j of [-1,1]){
     if(i<0&&j===cut)continue
     const x=i*(w-11),z=j*(d-9)
     const cap=[[-10,-8],[-10,8],[10,8],[10,-8]].map(([u,v])=>here([x+u,z+v]))
     tower(cap,h+.29,h+3.65,hotel?'innRoom':'neo',{cover:hotel?0x776453:0x615e60,ledge:.78})
    }
    const e=longest(front)
    for(const t of [1.2,3.1,19,e.w-19,e.w-3.1,e.w-1.2]){
     box(e,t,(upper+low)/2,.24,.68,upper-low,.65,ivory)
     box(e,t,upper-.34,.38,1.12,.44,.9,stone)
    }
    if(hotel){
     // Uqchi entrance beside the turnaround. The columns have individual colliders.
     const t=e.w*.74
     box(e,t,6.22,3.1,22,.48,6.6,stone)
     box(e,t,6.63,3.1,13,.36,6.7,ivory)
     for(const u of [t-10,t-5,t+5,t+10]){
      column(e.at(u,5.5),-.6,6,.41,ivory);post(e,u,5.5,.85,12,.85)
      box(e,u,.4,5.5,1.05,1.1,1.05,stone)
     }
     for(const [centre,y,out] of [[t,6.8,6.45],[e.w/2,h+.25,.08]]){
      box(e,centre,y+1.2,out-.16,12.2,2.46,.29,stone)
      panel(edge(e.at(centre-6,out),e.at(centre+6,out)),y,y+2.4,'innSign',0,12)
     }
     box(e,e.w/2,6,-w,30.2,.42,20.2,0x475762)
     for(let i=-14;i<=14;i+=2)box(e,e.w/2+i,6.28,-w,.12,.16,20,0x272e32)
    }
    return h+3.65
   },
   courtLow(){return make.courtHouse()},
   courtHouse(){
    const low=3.8,h=low+(kind==='courtLow'?4:7)*3.3,stone=0xe8e6de
    plinth(ring,0x54545a)
    for(const e of edges(ring)){
     const balcony=e.front&&e.w>8
     facade(e,0,low,'ribbon',{tint:0x807f84},0x62636a)
     facade(e,low,h,balcony?'zBalcony':'xadra',{},stone)
     if(balcony){
      for(let y=low;y<h-.1;y+=3.3)box(e,e.w/2,y,.2,e.w,.2,.52,stone)
      box(e,.72,(low+h)/2,.23,1.35,h-low,.5,0xa85634)
     }
    }
    band(ring,h-.15,.58,.45,stone);roof(ring,h+.43)
    return h+.43
   },
   courtHall(){
    body(ring,10.2,'ribbon',{blank:0xded9cd,depth:.4,cornice:0xa6a39b})
    return 10.2
   },
   shed(){
    body(ring,4.7,'utility',{depth:.21,thick:.24,blank:0xe5d5b8,cornice:0x767574})
    return 4.7
   },
   sportsRoof(){
    // Barrel canopy over the long western court. A single shell spans the short axis.
    const e=longest(edges(ring).filter(q=>q.nx>.8)),opp=edges(ring).find(q=>q.nx<-.8)
    const a=e.a,b=e.b,c=opp.b,d=opp.a
    const cross=(p,q,v)=>[p[0]+v*(q[0]-p[0]),base+4.5+3.6*sin(PI*v),p[1]+v*(q[1]-p[1])]
    const foot=P=>[P[0],base+4.5,P[2]]
    plinth(ring,0x72767a)
    for(const q of edges(ring))plain(q,0,4.5,0x697579)
    for(let i=0;i<12;i++){
     const t=i/12,u=(i+1)/12
     const A=cross(a,c,t),B=cross(b,d,t),C=cross(b,d,u),D=cross(a,c,u)
     quad(A,B,C,D,{colour:i%2?0x296363:0x30696b})
     quad(foot(A),A,D,foot(D),{colour:0x336968})
     quad(foot(C),C,B,foot(B),{colour:0x336968})
    }
    for(let j=0;j<36;j++)plain(edge(e.at(j*e.w/36,.06),e.at((j+1)*e.w/36,.06)),0,3.7,[0xeee8da,0xc35742,0xeab23b,0x457979,0x6b6587][j%5])
    return 8.1
   },
   zCars(){
    plinth(ring,0x59534f)
    for(const e of edges(ring)){
     if(e.front&&e.w>20)panel(e,0,8.5,'zDealer',0,30,{options:{east:middle[0]>0}})
     else facade(e,0,8.5,'curtain')
    }
    band(ring,8.4,.32,.25,0xe7ded2);roof(ring,8.72)
    return 8.72
   },
   zCourt(){return make.zFlats()},
   zFlats(){
    const court=kind==='zCourt',low=4.5,h=low+(court?5:7)*3.3,stone=0xece5d9
    plinth(ring,0x736e65)
    let shop=middle[0]<-260?0:middle[0]<-120?4:middle[0]>100?12:8
    for(const e of edges(ring).sort((a,b)=>a.a[0]-b.a[0])){
     const streetFace=e.front&&reach(e)>nearest-(court?33:8)&&e.w>=5
     if(!streetFace){facade(e,0,h,'ribbon',{tint:0xfff2df});continue}
     const n=max(1,round(e.w/6))
     for(let j=0;j<n;j++,shop++){
      const u=shop%4*6
      panel(edge(e.at(j*e.w/n),e.at((j+1)*e.w/n)),0,low,'zRetail',u,u+6,{v0:floor(shop/4)%4*4.5})
     }
     panel(e,low,h,'zBalcony',0,n*6)
     for(let j=0;j<=n;j++)box(e,.1+j*(e.w-.2)/n,(h+low)/2,.16,.22,h-low,.46,stone)
     for(let y=low;y<h-.1;y+=3.3)box(e,e.w/2,y,.23,e.w,.2,.58,stone)
     if(e.w>10)box(e,.68,(h+low)/2,.28,1.28,h-low,.58,0xa46245)
    }
    band(ring,h-.1,.45,.36,stone);roof(ring,h+.35)
    if(court){
     // The recessed middle remains two floors below the two street wings.
     for(const e of front.filter(e=>e.w>12))tower(slab(e,.5,e.w-.5,-.35,40),h+.35,h+6.95,'zBalcony')
    }
    return court?h+6.95:h+.35
   },
   roadPavilion(){
    // Leave room for the camera at the service road along the north wall.
    ring=ring.map(([x,z])=>[x,z< -60?z+.4:z])
    return make.serviceWing()
   },
   serviceWing(){
    body(ring,4.2,'ribbon',{depth:.28,cornice:0x96928a,blank:0xd3c7ad})
    return 4.2
   },
   film(){
    body(ring,12,'stucco',{tint:0xffe3ae,cornice:0xefe2c5,foot:0x827361})
    band(ring,4,.32,.3,0xe3ca99)
    return 12
   },
   steppedGlass(){
    // Five glazed storeys set back from the low street end.
    body(ring,10.2,'glass',{depth:.2,thick:.3,cornice:0x344655})
    const e=longest(),upper=slab(e,1.4,e.w-1.4,-12,81)
    tower(upper,10.4,27.4,'glass',{ledge:.25,colour:0x384c60})
    for(let i=1;i<5;i++)band(upper,10.4+3.4*i,.23,.22,0x293e53)
    return 27.4
   },
   nestOffice(){
    const stone=0xcabd9f
    body(ring,7.2,'curtain',{depth:1.25,thick:.62,cornice:stone})
    const e=longest()
    for(let i=0;i<=6;i++)box(e,.6+(e.w-1.2)*i/6,3.55,.38,1.1,7.1,.85,stone)
    band(ring,3.55,.25,.45,0x766653)
    return 7.2
   },
   lukoil(){
    const stone=0xe1c9a6,ivory=0xf4e5cb
    body(ring,23.8,'ribbon',{ground:'glass',low:19.8,blank:stone,cornice:ivory,depth:1.25})
    // The street edge has a survey point in the middle of the entrance.
    const e=edge(front[front.length-1].a,front[0].b),c=e.w/2
    for(const t of [1,6,11,e.w-11,e.w-6,e.w-1])box(e,t,10,.32,2,20,.85,stone)
    for(const side of [-1,1]){
     box(e,c+side*9,10,.5,3,20,1.25,stone)
     for(let i=0;i<4;i++){
      const t=c+side*(11.8+i*3.8)
      column(e.at(t,1),.2,17.8,.61,ivory)
      box(e,t,17.8,1,1.85,.65,1.85,ivory)
      box(e,t,1.35,1,1.65,2.7,1.65,stone)
     }
    }
    box(e,c,18.95,.56,e.w,1.85,1.4,stone)
    box(e,c,5,.62,15,1,1.6,ivory)
    band(ring,19.7,.5,.9,ivory);band(ring,23,1.4,1.55,stone)
    panel(edge(e.at(c-5,1.62),e.at(c+5,1.62)),23.15,25.15,'oilSign',0,10)
    return 24.4
   },
   archedHouse(){
    body(ring,33,'pointed',{depth:1.15,cornice:0xe8dcc4})
    band(ring,29.6,.38,.48,0xc2b699)
    return 33
   },
   retail(){body(ring,4.8,'panelShop',{depth:.32});return 4.8},
   market(){
    body(ring,5.6,'dark',{cornice:0xbb2522,depth:.4})
    for(const e of front)box(e,e.w/2,4.65,.18,e.w,2,.5,0xc12823)
    return 5.6
   },
   language(){body(ring,8.9,'school',{cornice:0x373e47});return 8.9},
   bankHall(){
    body(ring,8,'arcade',{ground:'arcade',low:4,blank:0xcab994})
    const e=front.reduce((a,b)=>abs(a.at(a.w/2)[0]+106)<abs(b.at(b.w/2)[0]+106)?a:b)
    const p=slab(e,e.w/2-10,e.w/2+10,-.2,10)
    for(const q of edges(p))facade(q,8,42,'ribbon',{tint:0xe9d6b4})
    band(p,41.8,.65,.45,0xd7c6a8);roof(p,42.45)
    for(const t of [-9,9])box(e,e.w/2+t,25,.1,1.8,34,.8,0xc7b798)
    panel(edge(e.at(e.w/2-7,.18),e.at(e.w/2+7,.18)),0,7.5,'glass',0,14)
    return 42
   },
   economics(){return glazed(27.2,1.65,0xd4c4ac)},
   hotelGlass(){return glazed(57.8,3.2,0xd2d7da)},
   lobby(){return glazed(10.2,5,0xe0ded8)},
   kiosk(){wrap(ring,0,5,'dark');plinth(ring,0x505057);roof(ring,5);return 5},
   radio(){
    plinth(ring,0x804735);wrap(ring,0,16,'broadcast')
    band(ring,3,.32,.4,0xf3ead9);band(ring,14.4,.45,.48,0xe4d6ba)
    band(ring,15.8,.68,.85,0xf5efdf);roof(ring,16.48)
    return 16.48
   },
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
   },
   // --- Furqat street, west side.
   mall(){
    const h=12.5,e=longest()
    plinth(ring,0x77797a);for(const q of edges(ring))facade(q,0,h,'mall',{},0xb9bcbd)
    band(ring,h-.1,.35,.25,0xd5d9dc);roof(ring,h+.05)
    // Pairs of stepped portals that rise over the parapet.
    for(const k of [.17,.5,.83])for(const s of [-1,1]){
     const t=e.w*k+s*4.1,top=s<0?14.6:15.4,p=slab(e,t-4,t+4,1.5,5)
     edges(p).forEach((q,i)=>i?plain(q,0,top,0xbfc2c3):panel(q,0,top,'mallGate',0,8,{fit:true,options:{blue:s>0}}))
     roof(p,top);plain(edge(e.at(t-4,1.5),e.at(t+4,1.5)),-3,0,0x77797a);post(e,t,.4,8,15,2.4)
    }
    for(const k of [.33,.67])steps(e,e.w*k,e.w*.22,4,0xa8a49c)
    board(e,e.w*.29,4.1,1.3,'MATRASLAR');board(e,e.w*.62,11.2,1.5,'MEBEL');board(e,e.w*.7,4.1,1.3,'MEBEL')
    board(e,e.w*.4,h+1.4,1.7,'MEHMONXONA',-.6)
    return 15.4
   },
   gallery(){
    const h=12.3,e=longest(),t=e.w/2,p=slab(e,t-4,t+4,1,5)
    plinth(ring,0x77797a);for(const q of edges(ring))facade(q,0,h,'mall',{fit:true,options:{arched:true}},0xb9bcbd)
    band(ring,h-.1,.35,.25,0xd5d9dc);roof(ring,h+.05)
    edges(p).forEach((q,i)=>i?plain(q,0,14.4,0xbfc2c3):panel(q,0,14.4,'mallGate',0,8,{fit:true,options:{blue:false}}))
    roof(p,14.4);board(e,t+16,h+1.2,1.6,'BANK',-.5);steps(e,t,10,3,0xa8a49c)
    return 14.4
   },
   terraceCafe(){
    const e=longest(),h=10.1,p=slab(e,.6,e.w-.6,1.6,.2)
    body(ring,h,'stucco',{tint:0xe4e8ea,blank:0xd4d8da,cornice:0xe2e6e8,depth:.5,thick:1.1,foot:0x8a8a88})
    panel(edge(e.at(0,.05),e.at(e.w,.05)),0,h,'grid',0,round(e.w/5)*5,{fit:true})
    // Glazed terrace on a low wall.
    plinth(p,0xb9ab93);for(const q of edges(p))facade(q,0,3.7,'panelShop',{fit:true},0x584840)
    band(p,3.5,.5,.6,0xe9e6df);roof(p,3.9,0xd8d5cd)
    post(e,e.w/2,.3,e.w-1.2,5,2.4)
    return h
   },
   // Stands behind trees on every photograph, so height and walls are a guess.
   artCollege(){body(ring,10.6,'ribbon',{tint:0xecdcc0,blank:0xd8c7a8,cornice:0xe9dfca,depth:.35,foot:0x9a8d78});return 10.6},
   centre(){
    const h=14,e=longest(),p=slab(e,0,8,.7,3)
    plinth(ring,0x6b6e72);for(const q of edges(ring))q.front?panel(q,0,h,'centre',0,26):facade(q,0,h,'mall',{fit:true},0xb4b9bc)
    band(ring,h-.1,.4,.45,0xd9dde0);roof(ring,h+.1)
    edges(p).forEach((q,i)=>i?plain(q,0,h+.9,0x5d6168):panel(q,0,h+.9,'centre',0,8,{fit:true}))
    roof(p,h+.9);steps(e,e.w/2,e.w*.8,2,0xa8a49c)
    return h+.9
   },
   motors(){
    const h=13.4,a=front[front.length-1].a,b=front[0].b,c=edge(a[1]>b[1]?a:b,a[1]>b[1]?b:a),cut=20.4
    body(ring,h,'stucco',{tint:0xdfe3e2,blank:0xd3d8d7,cornice:0xdfe3e2,depth:.2,thick:.4,foot:0x6d6a66})
    const south=slab(c,0,cut,.7,8),north=edge(c.at(cut,.35),c.at(c.w,.35))
    edges(south).forEach((q,i)=>i?plain(q,0,12.8,0xb98f3c):panel(q,0,12.8,'motors',0,20,{fit:true}));roof(south,h+.1);band(south,12.7,.6,.1,0xc49a45)
    panel(north,0,h,'arcadeBank',0,27);plinth(south,0x6d5a4a)
    board(c,cut/2,h+1.2,1.7,'AVTOSALON',.2);board(c,cut+18,5.25,1.1,'BANK',.6)
    steps(c,cut*.6,9,3,0x8d7a68)
    return h
   },
   fusion(){
    const e=longest(),h=11.7
    body(ring,h,'dark',{blank:0x33363b,cornice:0x23262a,depth:.6,thick:.35,foot:0x55524d})
    // Two open terraces with awnings.
    for(const y of [4,7.6]){box(e,e.w/2,y,1.1,e.w,.22,2.4,0x24272b);box(e,e.w/2,y+.65,2.2,e.w,.9,.08,0x39434a)}
    box(e,e.w*.5,10.8,1.4,e.w,.18,3,0x1f2225);for(let i=0;i<5;i++)box(e,.4+i*(e.w-.8)/4,5.2,2.1,.24,11,.24,0x24272b)
    board(e,e.w*.72,h+.9,1.5,'FUSION 5',1)
    return h
   },
   bankDark(){const e=longest();body(ring,11.6,'dark',{tint:0xd9dee6,blank:0x4a4d52,cornice:0x5a5e64,depth:.3,thick:.4,foot:0x5d5a55});board(e,e.w*.45,12.7,1.6,'BANK',-.3);return 11.6},
   marina(){const e=longest();body(ring,11.7,'dark',{tint:0xb9b2aa,blank:0x26272a,cornice:0x1c1d1f,depth:.35,thick:.6,foot:0x55524d});board(e,e.w*.5,10.7,1.5,'MARINA',.35);box(e,e.w/2,3.9,1.2,e.w*.7,.2,2.4,0x1c1d1f);return 12.2},
   greyShop(){for(const e of edges(ring))facade(e,0,12.2,'grid',{fit:true},0xb4b8ba);plinth(ring,0x77797a);band(ring,12.1,.4,1.2,0xc9cdd0);roof(ring,12.4);return 12.5},
   furniture(){
    const e=longest()
    for(const q of edges(ring))facade(q,0,14,'grid',{fit:true,tint:0xdfe4ea},0xb4b8ba)
    plinth(ring,0x77797a);band(ring,13.9,.45,1.5,0xa9b0b8);roof(ring,14.3)
    board(e,e.w*.35,15.3,1.5,'MEBEL',.6);board(e,e.w*.55,4.7,1.1,'MEBEL',.4)
    return 14.4
   },
   sote(){
    const h=16.8,e=longest(),t=e.w*.52,p=slab(e,t-7,t+7,2.4,4)
    body(ring,h,'sote',{blank:0xd8c8a4,cornice:0xe8dcc0,depth:.9,thick:.5,foot:0x9a8b6d})
    // Portal: two pairs of piers, dark glass between them, a raised attic.
    for(const q of edges(slab(e,t-4.6,t+4.6,.4,1)))panel(q,0,11.6,'glass',0,9.6,{tint:0x8a97a6})
    for(const o of [-6,-4.6,4.6,6])box(e,t+o,5.8,1.7,1,11.6,1.2,0xd8c8a4)
    for(const q of edges(p))plain(q,11.6,18.3,0xd8c8a4)
    band(p,11.5,.7,.35,0xe8dcc0);band(p,18,.6,.7,0xe8dcc0);roof(p,18.5)
    quad(...[[t-7,2.4],[t-7,-.5],[t+7,-.5],[t+7,2.4]].map(([u,o])=>{const q=e.at(u,o);return [q[0],base+11.6,q[1]]}),{colour:0xb5a684})
    box(e,t,14.7,2.45,2,2,.12,0xc9a14a)
    steps(e,t,13,5,0xa8987a);board(e,e.w*.85,h+1.4,1.6,'MEHMONXONA',-.5)
    post(e,t,1.2,14,18,2.6)
    return 18.5
   },
   everest(){
    // The south-east corner is a quarter of a glass drum.
    const k=ring.reduce((m,q,i)=>q[0]+q[1]>ring[m][0]+ring[m][1]?i:m,0),q=ring[k],a=ring[(k+ring.length-1)%ring.length],b=ring[(k+1)%ring.length],r=9
    const to=p=>{const l=hypot(p[0]-q[0],p[1]-q[1]);return [(p[0]-q[0])/l,(p[1]-q[1])/l]},u=to(a),v=to(b),arc=[...Array(9)].map((_,i)=>{const t=i*PI/16,c=r*(1-sin(t)),d=r*(1-cos(t));return [q[0]+u[0]*c+v[0]*d,q[1]+u[1]*c+v[1]*d]})
    ring=ring.filter((p,i)=>i===k||hypot(p[0]-q[0],p[1]-q[1])>r+.5).flatMap(p=>p===q?arc:[p])
    plinth(ring,0x77797a);let run=0
    for(const e of edges(ring)){if(e.nx>-.5&&e.nz>-.5){panel(e,0,13.5,'curtain',run,run+e.w);run+=e.w}else facade(e,0,13.5,'alskom',{fit:true},0xe3e6e9)}
    band(ring,13.4,.4,.35,0xeef0f2);roof(ring,13.7)
    return 13.8
   },
   union(){body(ring,27,'ribbon',{tint:0xf3e2c2,blank:0xdccdb0,cornice:0xe9dfca,depth:.5,foot:0x9a8d78});return 27},
   alskom(){
    const h=30
    plinth(ring,0x9aa0a6);for(const e of edges(ring))e.w>14?panel(e,0,h,'alskom',0,25):plain(e,0,h,0xe3e6e9)
    band(ring,25.7,.4,.5,0xf4f6f8);band(ring,h-.2,.5,.6,0xf4f6f8);roof(ring,h+.25)
    const e=edges(ring).filter(q=>q.nz>.7).reduce((a,b)=>b.w>a.w?b:a);board(e,e.w/2,h+2.1,3.2,'ALSKOM',-.3)
    return h
   },
   // --- East side.
   diamond(){
    const e=longest(),t=e.w*.42
    plinth(ring,0x6f757a);for(const q of edges(ring))facade(q,0,11,'diamond',{},0xb6bbbf)
    band(ring,10.9,.3,.12,0xcfd3d6);roof(ring,11.1)
    tower(slab(e,t-5,t+5,.9,1),0,10.2,'glass',{colour:0x59636c,ledge:.1,tint:0x8b98a4});plinth(slab(e,t-5,t+5,.9,1),0x6f757a)
    return 11.2
   },
   school(){
    const h=8.9,hall=front.filter(e=>e.w>12&&e.w<20)[0]??longest(),p=slab(hall,-.1,hall.w+.1,.6,20),e=longest()
    body(ring,h,'school',{blank:0xe6e9e9,cornice:0x565b62,depth:.25,thick:.35,foot:0x6b7077})
    edges(p).forEach((q,i)=>i===2?plain(q,h,13.6,0xe6e9e9):panel(q,0,13.6,'schoolHall',0,16));plinth(p,0x6b7077)
    band(p,13.5,.4,.5,0x50555c);roof(p,13.8)
    box(hall,hall.w/2,3.45,1.6,hall.w*.8,.22,3,0x50555c)
    board(e,e.w*.3,h+1.4,1.8,'INVENTO',-.4)
    return 13.8
   },
   // MB City: arcade of shops, six storeys, a higher block with a wide cornice at both ends of
   // each wing and a gate with two arches into the courtyard.
   neo(){
    const low=6.3,mid=26.4,top=30.8,stone=0xe0d1b0,pale=0xefe2c6,wings=front.filter(e=>e.w>25)
    plinth(ring,0xa8977a)
    for(const e of edges(ring)){facade(e,0,low,'neoShop',{},0xdcc9a2);facade(e,low,mid,'neo',{tint:0xf8ead0},stone)}
    band(ring,low-.25,.45,.4,pale);band(ring,mid-.5,.85,.85,pale);roof(ring,mid+.4,0xb9b2a4)
    for(const e of wings){
     const n=round(e.w/13.2),q=e.w/n
     for(const i of [0,n-1]){
      const p=slab(e,i*q-.3,(i+1)*q+.3,.6,13)
      plinth(p,0xa8977a)
      for(const f of edges(p)){panel(f,0,low,'neoShop',0,13.2);panel(f,low,top,'neo',0,13.2,{tint:0xf8ead0})}
      band(p,low-.25,.45,.4,pale);band(p,mid-.3,.4,.35,pale);band(p,top-.4,.5,.8,pale);band(p,top+.1,.45,1.5,pale);roof(p,top+.55,0xb9b2a4)
     }
     for(let i=0;i<n;i++){
      const o=i===0||i===n-1?.6:0,t=(i+.5)*q
      for(let k=0;k<(o?7:6);k++){box(e,t,low+.1+k*3.35,o+.5,3.3,.2,1.1,pale);box(e,t,low+.65+k*3.35,o+1,3.3,.85,.14,0xe9dfca)}
     }
    }
    if(wings.length>1){
     const g=edge(wings[0].b,wings[1].a),pier=2.4,centre=trims[0]?.gate??g.w/2,piers=[pier/2,centre,g.w-pier/2],arches=[0,1].map(i=>({c:(piers[i]+piers[i+1])/2,r:(piers[i+1]-piers[i]-pier)/2})),crown=9,h=11.4,deep=5,at=(t,y,o)=>{const q=g.at(t,o);return [q[0],base+y,q[1]]}
     for(let i=0;i<3;i++){
      const t=piers[i]
      box(g,t,h/2-1,-deep/2,pier,h+2,deep,stone);box(g,t,h/2-.6,.12,pier*.5,h-1.2,.5,pale)
      post(g,t,-deep/2,pier,h,deep)
     }
     for(let i=0;i<2;i++){
      const {c,r}=arches[i],spring=crown-r,N=12,P=k=>{const a=PI-k*PI/N;return [c+cos(a)*r,spring+sin(a)*r]}
      for(let k=0;k<N;k++){
       const [t0,y0]=P(k),[t1,y1]=P(k+1)
       quad(at(t0,y0,0),at(t1,y1,0),at(t1,h,0),at(t0,h,0),{colour:stone})
       quad(at(t1,y1,-deep),at(t0,y0,-deep),at(t0,h,-deep),at(t1,h,-deep),{colour:stone})
       quad(at(t0,y0,-deep),at(t1,y1,-deep),at(t1,y1,0),at(t0,y0,0),{colour:0xcabd9f})
      }
     }
     const p=slab(g,0,g.w,0,deep);band(p,h-.3,.6,.7,pale);roof(p,h+.3,0xb9b2a4)
    }
    return top+.55
   },
   // Low building over the car park, on no photograph.
   pavilion(){body(ring,4,'grid',{blank:0xb4b8ba,cornice:0xc9cdd0,depth:.4,thick:.35,foot:0x77797a});return 4},
   metroOffice(){
    const e=longest(),blank=0xe9e5da
    body(ring,23.8,'ribbon',{blank,cornice:0xf1eee6,depth:.3,thick:.5,foot:0x8b5a48})
    // North end two storeys higher, a stair of blue glass between two blind piers.
    tower(slab(e,-.05,16,.15,14.4),0,28,'ribbon',{colour:blank,ledge:.3})
    for(const [t,w,h] of [[18.5,5,29.2],[30,4,28.6]]){const p=slab(e,t-w/2,t+w/2,.8,9);for(const q of edges(p))plain(q,-2,h,0xe2ded3);roof(p,h)}
    const s=slab(e,21,28,.3,9);for(const q of edges(s))facade(q,0,27.4,'glass',{},0x2f66b4);roof(s,27.4)
    // Bank entrance in red granite.
    for(const o of [-4.4,-1.5,1.5,4.4])box(e,18+o,3.7,3.6,.7,7.4,.7,0x9a5a48)
    box(e,18,8.1,2.2,10.6,1.5,4.2,0x33363c);board(e,18,8.1,1.3,'BANK',4.4);steps(e,18,11,6,0x9a5a48);post(e,18,2,10.6,9,4.6)
    return 29.2
   },
   officeTower(){
    const e=longest(),h=34.5
    body(ring,h,'ribbon',{tint:0xfff4dc,blank:0xe6ddc8,cornice:0xefe8d8,depth:.4,thick:.6,foot:0x8b8578})
    tower(slab(e,1.2,e.w-1.2,.5,2),0,26,'glass',{colour:0x3b6fae,ledge:.15});plinth(slab(e,1.2,e.w-1.2,.5,2),0x8b8578)
    return h
   },
   skyTower(){
    const h=37.8,head=grow(ring,1.1),e=edges(head).filter(q=>q.front).reduce((a,b)=>b.w>a.w?b:a)
    body(ring,34,'ribbon',{tint:0xf0ddb6,blank:0xd9c8a3,cornice:0xe6d8b8,depth:1.1,thick:.3,foot:0x9a8d78})
    for(const q of edges(head))facade(q,34.1,h,'ribbon',{tint:0xf0ddb6},0xd9c8a3)
    band(head,h-.4,.5,.3,0xe6d8b8);roof(head,h+.1)
    board(e,e.w/2,h+2.6,4.2,'TOSHKENT',-.4)
    return h+4.7
   },
   longHouse(){
    const h=26.4
    plinth(ring,0x9a8d78)
    for(const e of edges(ring))e.w>24?facade(e,0,h,'longHouse',{},0xd9cba9):plain(e,0,h,0xcfc1a0)
    band(ring,h-.6,1,.5,0xe9dec2);roof(ring,h+.4)
    return h+.4
   }
  }
  // Glazed street front, plain render on the other sides.
  function shopFront(h,u0,u1,colour){
   plinth(ring,0x77736c)
   for(const e of edges(ring))e.front&&e.w>5&&reach(e)>nearest-14?panel(e,0,h,'shops',u0,u1):e.w>9?facade(e,0,h,'stucco',{tint:colour},colour):plain(e,0,h,colour)
   band(ring,h-.05,.35,.2,0xe4e2dd);roof(ring,h)
  }
  const height=make[kind]()
  if(kind!=='terrace')solids(along&&kind!=='kiosk'&&kind!=='radio'?ring:rough(ring))
  return {kind,base,height,slope:max(...level)-min(...level)}
 }

 const built=[]
 for(const street of ['navoiy','furqat','karimov','olmazor','zargar','xadra'])for(const [x,z,kind,...trims] of tashkentBlocks[street]){
  const plot=tashkentData.buildings.find(b=>inside(b.p,x,z))
  // A changed outline in fresh map data leaves a gap rather than a broken game.
  if(!plot||skipped(plot.p)){console.warn('Blocks: no outline at',x,z);continue}
  built.push({at:[x,z],...put(plot,kind,trims,street)})
 }
 for(const spec of tashkentBlocks.mbPark){
  const plot=mbParkPlot(spec)
  if(!skipped(plot.p))built.push({at:spec.slice(0,2),...put(plot,'parkCourt',[],'mbPark')})
 }
 for(const part of parts.values())part.finish()
 return built
}
