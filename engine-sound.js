// Engine sound, worked out from how the engine is built. Every cylinder fires on its own, the pulses
// travel down the exhaust of their bank, echo in it and pass the silencer. This is done once while
// loading, for several speeds of the engine with the throttle open and closed. While driving, the
// finished loops are only mixed. How a car sounds is set by `sound` in profiles.js:
//  level          loudness outside the car
//  banks          0..1, how differently the two halves of a V engine sound: the burble
//  rough          0..1, how unevenly the cylinders fire, most of all at idle
//  pulse          length of one firing pulse in ms: short is sharp, long is dull
//  pipe, ring     length of the exhaust in metres and how much it echoes, 0..1
//  tones          what the exhaust stresses: [Hz, sharpness, dB]
//  air            0..1, rushing gas between the pulses
//  bright         where the treble ends in Hz: [throttle closed, open]
//  drive          how hard the sound is pressed: growl
//  turbo          whistle and rush 0..1, from..to Hz, dump: the hiss when the throttle closes
//  crackle        rate: pops per second after lifting off, deep: their pitch in Hz, level
//  shift          cut: how far the sound drops during a gear change, thump: the knock with it
//  cabin          the same engine from the driver's seat: cut in Hz, gain, boom [Hz, dB]
const engineSoundRate=32000
function engineLoop(profile,rpm,open){
 const s=profile.sound,rate=engineSoundRate,cylinders=profile.cylinders,TAU=2*Math.PI
 let seed=1000+Math.round(rpm)*2+(open?1:0)
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 // Whole turns of the engine, so that the end runs into the beginning.
 const cycles=Math.max(8,Math.ceil(rpm/120*.9)),length=Math.round(cycles*120/rpm*rate)
 const halves=[new Float32Array(length),new Float32Array(length)]
 // Which half of a V8 with a cross-plane crank fires next. The uneven order makes the burble.
 const order=cylinders===8?[0,1,0,0,1,0,1,1]:Array(cylinders).fill(0)
 const rev=rpm/profile.redline,loose=s.rough*(1.25-rev)
 let fixed=17
 const own=order.map(()=>((fixed=fixed*16807%2147483647)/2147483647-.5)*2)
 const decay=s.pulse*(open?1:1.5)*(1.15-.4*rev)*rate/1000,span=Math.min(length,Math.ceil(decay*11))
 for(let c=0;c<cycles;c++)for(let i=0;i<cylinders;i++){
  const at=(c+(i+.10*loose*own[i]+.10*loose*(random()-.5))/cylinders)/cycles*length
  const force=(1+.45*s.rough*own[i]+.7*loose*(random()-.5))*(open?1:.55)
  const first=Math.ceil(at),target=halves[order[i]]
  let hiss=0
  for(let n=0;n<span;n++){
   const t=(n+first-at)/decay
   // Pressure shoots up, falls away and swings a little below zero.
   const push=t*Math.exp(1-t)-.32*(t*.36)**2*Math.exp(2-t*.72)
   hiss+=.55*(random()*2-1-hiss)
   target[(first+n)%length]+=force*(push+s.air*(open?1.2:.7)*hiss*t*Math.exp(1-t*.62))
  }
 }
 // Echo in the pipe. Twice around, so that the loop starts with its own echo already there.
 const out=new Float32Array(length)
 halves.forEach((x,half)=>{
  if(half&&cylinders<8)return
  const delay=Math.max(2,Math.round(2*s.pipe*(half?1+.16*s.banks:1)/520*rate)),line=new Float32Array(delay),gain=half?1-.45*s.banks:1
  let low=0,p=0
  for(let n=0;n<2*length;n++){
   low+=.42*(line[p]-low)
   const y=x[n%length]-s.ring*low
   line[p]=y;p=(p+1)%delay
   if(n>=length)out[n-length]+=y*gain
  }
 })
 // Filters, again with one round to settle.
 function filter(b0,b1,b2,a1,a2){
  let x1=0,x2=0,y1=0,y2=0
  const source=out.slice()
  for(let n=0;n<2*length;n++){
   const x=source[n%length],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2
   x2=x1;x1=x;y2=y1;y1=y
   if(n>=length)out[n-length]=y
  }
 }
 const low=(hz,q)=>{const w=TAU*Math.min(hz,rate*.45)/rate,c=Math.cos(w),a=Math.sin(w)/(2*q),k=1+a;filter((1-c)/2/k,(1-c)/k,(1-c)/2/k,-2*c/k,(1-a)/k)}
 const high=(hz,q)=>{const w=TAU*hz/rate,c=Math.cos(w),a=Math.sin(w)/(2*q),k=1+a;filter((1+c)/2/k,-(1+c)/k,(1+c)/2/k,-2*c/k,(1-a)/k)}
 const peak=(hz,q,db)=>{const A=10**(db/40),w=TAU*hz/rate,c=Math.cos(w),a=Math.sin(w)/(2*q),k=1+a/A;filter((1+a*A)/k,-2*c/k,(1-a*A)/k,-2*c/k,(1-a/A)/k)}
 const even=()=>{let e=0;for(const v of out)e+=v*v;return 1/Math.sqrt(e/length||1)}
 high(28,.7)
 for(const tone of s.tones)peak(...tone)
 const press=s.drive*(open?1:.6)*even()
 for(let n=0;n<length;n++)out[n]=Math.tanh(out[n]*press)
 low(s.bright[open?1:0]*(.55+.45*rev),.65)
 high(24,.7)
 const k=.3*even()
 for(let n=0;n<length;n++)out[n]*=k
 // The length was rounded to whole samples: the true speed of the loop.
 return {data:out,rpm:cycles*120*rate/length}
}
function createEngineSound(profile){
 const s=profile.sound,idle=profile.idle,redline=profile.redline
 const steps=Math.max(3,Math.ceil(Math.log(redline/idle)/Math.log(1.36))),bands=[]
 for(let i=0;i<=steps;i++){
  const rpm=idle*(redline/idle)**(i/steps)
  bands.push([false,true].map(open=>engineLoop(profile,rpm,open)))
 }
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 let audio=null,out,cabin,boom,body,cut,room,wet,noise,whistle,whistleGain,rush,rushGain
 let lastLoad=0,lastShift=0,lastGear=1,lifted=9,nextPop=0,lastDump=-9,peak=0,flare=0,before=0
 const node=(type,set={})=>{
  const n=audio['create'+type]()
  for(const [k,v] of Object.entries(set))if(n[k] instanceof AudioParam)n[k].value=v;else n[k]=v
  return n
 }
 // The room is where the engine and the tyres echo when the car is in an underpass.
 function start(context,noiseBuffer){
  audio=context;noise=noiseBuffer
  const now=audio.currentTime
  out=node('Gain',{gain:0})
  const limiter=node('DynamicsCompressor',{threshold:-9,knee:8,ratio:8,attack:.002,release:.12})
  cut=node('Gain');cabin=node('BiquadFilter',{type:'lowpass',frequency:14000,Q:.5});boom=node('BiquadFilter',{type:'peaking',frequency:s.cabin.boom[0],Q:1,gain:0});body=node('Gain')
  cut.connect(cabin).connect(boom).connect(body).connect(out).connect(limiter).connect(audio.destination)
  room=node('Gain');wet=node('Gain',{gain:0})
  const seconds=2.1,impulse=audio.createBuffer(2,Math.round(audio.sampleRate*seconds),audio.sampleRate)
  for(let c=0;c<2;c++){
   const d=impulse.getChannelData(c)
   let low=0
   for(let n=0;n<d.length;n++){
    const t=n/audio.sampleRate
    // Treble dies first between concrete walls.
    low+=(.5*Math.exp(-t*2.4)+.05)*(Math.random()*2-1-low)
    d[n]=low*Math.exp(-t*3.1)*Math.min(1,t/.012)
   }
   for(const [t,a] of [[.017,.5],[.033,.42],[.051,.3],[.078,.24]])d[Math.round((t+.004*c)*audio.sampleRate)]+=a
  }
  const convolver=audio.createConvolver()
  convolver.buffer=impulse
  out.connect(room);room.connect(wet).connect(convolver).connect(limiter)
  // All loops start together and always keep to the same engine speed, so their pulses coincide.
  for(const band of bands)for(const loop of band){
   const buffer=audio.createBuffer(1,loop.data.length,engineSoundRate)
   buffer.copyToChannel(loop.data,0)
   loop.source=node('BufferSource',{buffer,loop:true,playbackRate:idle/loop.rpm})
   loop.gain=node('Gain',{gain:0})
   loop.source.connect(loop.gain).connect(cut)
   loop.source.start(now+.02)
  }
  whistle=node('Oscillator',{frequency:s.turbo.from});whistleGain=node('Gain',{gain:0})
  whistle.connect(whistleGain).connect(cabin);whistle.start()
  const air=node('BufferSource',{buffer:noise,loop:true})
  rush=node('BiquadFilter',{type:'bandpass',frequency:s.turbo.from,Q:1.4});rushGain=node('Gain',{gain:0})
  air.connect(rush).connect(rushGain).connect(cabin);air.start()
 }
 // A burst of noise: a pop of the exhaust or the hiss of the blow-off valve.
 function burst(t,{type,from,to=from,Q=1,level,rise=.002,fall}){
  const source=node('BufferSource',{buffer:noise}),filter=node('BiquadFilter',{type,Q}),gain=node('Gain',{gain:0})
  filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+rise+fall)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+rise);gain.gain.exponentialRampToValueAtTime(.0001,t+rise+fall)
  source.connect(filter).connect(gain).connect(cabin)
  source.start(t,Math.random()*1.5,rise+fall+.05)
 }
 function thump(t,level){
  const o=node('Oscillator'),gain=node('Gain',{gain:0})
  o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.11)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.006);gain.gain.exponentialRampToValueAtTime(.0001,t+.17)
  o.connect(gain).connect(cabin);o.start(t);o.stop(t+.2)
 }
 function pop(t,strength){
  const deep=s.crackle.deep*(.75+Math.random()*.6)
  burst(t,{type:'lowpass',from:deep*3.2,to:deep,Q:2.5,level:s.crackle.level*strength,fall:.045+Math.random()*.05})
 }
 return {
  bands,start,
  get room(){return room},
  get level(){return out},
  // The engine catches and settles.
  ignite(){flare=1;lastLoad=lastShift=peak=0;lastGear=1;lifted=9},
  silence(time=.02){out?.gain.setTargetAtTime(0,audio.currentTime,time)},
  update(engine,{inside=false,covered=false,muted=false}={}){
   if(!audio)return
   const t=audio.currentTime,dt=clamp(t-before,0,.1),at=(param,value,time)=>param.setTargetAtTime(value,t,time)
   before=t
   flare*=Math.exp(-dt*3.2)
   const calm=1-clamp((engine.rpm-idle)/900,0,1)
   // Idle hunts a little; a rough engine more.
   const rpm=engine.rpm*(1+calm*s.rough*(.035*Math.sin(t*5.3)+.025*Math.sin(t*12.1))+.55*flare)
   const load=engine.limit?0:Math.max(engine.throttle,.5*flare),rev=clamp(rpm/redline,0,1.05)
   const place=clamp(Math.log(rpm/idle)/Math.log(redline/idle),0,1)*steps
   const open=clamp(load*1.25,0,1)
   bands.forEach((band,i)=>{
    const share=Math.max(0,1-Math.abs(place-i))
    band.forEach((loop,k)=>{
     at(loop.source.playbackRate,rpm/loop.rpm,.025)
     at(loop.gain.gain,share*(k?open:1-open),.03)
    })
   })
   // Loudness follows the gas that goes through the engine.
   const level=s.level*(.05+.075*rev+.15*load*(.45+.55*rev)+.05*flare)
   const shifting=engine.shift>0&&lastLoad>.25
   at(cut.gain,engine.limit?.35:shifting?1-s.shift.cut:1,shifting||engine.limit?.008:.028)
   at(out.gain,muted?0:1,.045)
   at(body.gain,level*(inside?s.cabin.gain:1),.04)
   at(cabin.frequency,inside?s.cabin.cut*(.8+.4*load):14000,.08)
   at(boom.gain,inside?s.cabin.boom[1]:0,.1)
   at(wet.gain,covered?.85:0,covered?.18:.35)
   // Turbo.
   const boost=engine.boost,spin=clamp(boost*(.45+.65*rev),0,1)
   at(whistle.frequency,s.turbo.from+(s.turbo.to-s.turbo.from)*spin,.07)
   at(whistleGain.gain,s.turbo.whistle*.32*spin**1.6,.06)
   at(rush.frequency,(s.turbo.from+(s.turbo.to-s.turbo.from)*spin)*.62,.07)
   at(rushGain.gain,s.turbo.rush*.55*spin**1.4,.06)
   peak=Math.max(boost,peak*Math.exp(-dt*3))
   lifted=load>.2?0:lifted+dt
   const dump=strength=>{
    if(t-lastDump<.25||!s.turbo.dump||muted)return
    lastDump=t
    burst(t,{type:'bandpass',from:4600,to:1500,Q:.8,level:s.turbo.dump*1.5*strength,rise:.012,fall:.16+.24*strength})
   }
   if(lastLoad>.45&&load<=.45&&!engine.limit&&peak>.35)dump(peak)
   if(engine.shift>lastShift+.01&&load>.45&&!muted){
    if(engine.gear>lastGear){dump(.45*boost);if(rev>.55)pop(t+.02,1.1)}
    if(s.shift.thump)thump(t+.01,s.shift.thump*(.5+.5*load))
   }
   // Unburnt fuel goes off in the hot exhaust for a moment after lifting off.
   if(!muted&&s.crackle.rate&&load<.12&&lifted>.06&&lifted<1.5&&rev>.38&&t>nextPop){
    pop(t+.01,(.35+.65*Math.random())*clamp((rev-.25)*1.6,0,1)*(1-lifted/1.7))
    nextPop=t+(.25+1.5*Math.random())/s.crackle.rate
   }
   lastLoad=load;lastShift=engine.shift;lastGear=engine.gear
  }
 }
}
