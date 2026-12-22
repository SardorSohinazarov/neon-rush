// Fully digital cluster: central tachometer with gear, speed and shift lights.
function drawCluster(g,{parked,rpm,redline,gear,manual,speed,boost,brake,time}){
 const W=1024,H=440,cx=512,cy=236,R=182
 g.fillStyle='#04060b';g.fillRect(0,0,W,H)
 g.textAlign='center';g.textBaseline='middle'
 const max=Math.ceil(redline/1000)*1000,start=Math.PI*.8,sweep=Math.PI*1.4,at=n=>start+sweep*n/max
 g.lineWidth=22;g.strokeStyle='#121b27'
 g.beginPath();g.arc(cx,cy,R,start,start+sweep);g.stroke()
 g.strokeStyle='#6d1420';g.beginPath();g.arc(cx,cy,R,at(redline),start+sweep);g.stroke()
 const hot=rpm>redline-300
 g.strokeStyle=hot?'#ff3b44':'#48e9e4'
 g.beginPath();g.arc(cx,cy,R,start,at(Math.min(rpm,max)));g.stroke()
 for(let n=0;n<=max/1000;n++){
  const a=at(n*1000),c=Math.cos(a),s=Math.sin(a)
  g.strokeStyle=n*1000>=redline?'#ff5a62':'#e8f5ff';g.lineWidth=4
  g.beginPath();g.moveTo(cx+c*(R-17),cy+s*(R-17));g.lineTo(cx+c*(R-32),cy+s*(R-32));g.stroke()
  g.fillStyle=g.strokeStyle;g.font='bold 27px Arial';g.fillText(n,cx+c*(R-53),cy+s*(R-53))
 }
 const a=at(Math.min(rpm,max))
 g.strokeStyle='#ffffff';g.lineWidth=6
 g.beginPath();g.moveTo(cx+Math.cos(a)*(R-36),cy+Math.sin(a)*(R-36));g.lineTo(cx+Math.cos(a)*(R+12),cy+Math.sin(a)*(R+12));g.stroke()
 g.fillStyle=hot?'#ff4a52':'#ffffff';g.font='900 104px Arial';g.fillText(Math.round(speed*3.6),cx,cy-12)
 g.fillStyle='#7f98a9';g.font='bold 22px Arial';g.fillText('km/h',cx,cy+50)
 g.fillStyle='#57fff5';g.font='italic 900 62px Arial';g.fillText(parked?'P':(gear?(manual?'M':'D')+gear:'R'),cx-4,cy+106)
 g.fillStyle='#fff';g.font='900 112px Arial';g.fillText(parked?'P':gear||'R',220,206)
 g.fillStyle='#7f98a9';g.font='bold 26px Arial';g.fillText(parked?'PARK':manual?'MANUAL':'AUTO',220,280)
 const bar=(y,label,value,color)=>{
  g.fillStyle='#7f98a9';g.font='bold 22px Arial';g.textAlign='left';g.fillText(label,710,y)
  g.fillStyle='#16202d';g.fillRect(710,y+18,160,13)
  g.fillStyle=color;g.fillRect(710,y+18,160*Math.max(0,Math.min(1,value)),13);g.textAlign='center'
 }
 bar(148,(boost*profile.bar).toFixed(1)+' BAR',boost,'#48e9e4');bar(218,'TORMOZ',brake,'#ff4a52');g.fillStyle='#cdefff';g.font='italic bold 34px Arial';g.fillText(profile===profiles.agera?'CHIMERA':profile===profiles.malibu?'MALIBU':'G 63',783,320)
 for(let i=0;i<10;i++){
  const on=rpm>redline*(.68+i*.031)&&(!hot||time%.12<.07)
  g.fillStyle=on?(i<4?'#3dff7c':i<7?'#ffd23d':'#ff353f'):'#141a24'
  g.beginPath();g.arc(cx-162+i*36,22,11,0,7);g.fill()
 }
}
