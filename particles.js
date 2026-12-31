// Perspective-projected shells. Coordinates use CSS pixels and time is in seconds.
const ctx=document.querySelector('canvas').getContext('2d')
const control=id=>document.getElementById(id).value
const rnd=Math.random, tau=2*Math.PI
const shells=[],stars=Array.from({length:130},()=>[rnd(),rnd(),rnd(),rnd()*6])
let w,h,clock=0,last=0,auto=null,next=0,ac,enabled=false,noise
function resize(){
 w=innerWidth;h=innerHeight
 const ratio=Math.min(devicePixelRatio,1.6,Math.sqrt(3500000/(w*h)))
 ctx.canvas.width=w*ratio;ctx.canvas.height=h*ratio
 ctx.setTransform(ratio,0,0,ratio,0,0)
 ctx.globalCompositeOperation='lighter'
}
resize()
window.addEventListener('resize',resize)
export function audioToggle(){
 if(!ac){
  ac=new AudioContext()
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=rnd()*2-1
 }
 enabled=!enabled
 if(enabled)ac.resume()
 else ac.suspend()
 return enabled
}
function boom(){
 const t=ac.currentTime
 for(const delay of [0,.16,.37]){
  const src=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter()
  src.buffer=noise
  filter.frequency.setValueAtTime(delay?350:2400,t+delay)
  filter.frequency.exponentialRampToValueAtTime(75,t+delay+.32)
  gain.gain.setValueAtTime(delay?.17:.65,t+delay)
  gain.gain.exponentialRampToValueAtTime(.001,t+delay+1.65)
  src.connect(filter).connect(gain).connect(ac.destination);src.start(t+delay)
 }
}
export function setAuto(fn){auto=fn;next=clock}
export function launch(x,y,type,instant=false,layer=1){
 const hue=(layer<1?35:Number(control('color')||[276,38,198,333][type]))
 const radius=(instant?1.23*layer:1)*Math.min(w*.38,h*.32)*(.69+rnd()*.37)*control('size')/100
 const points=[],count=layer<1?66:w<650?112:178
 for(let i=0;i<count;i++){
  const ring=type===2&&i<count*.82
  const a=i*2.399963,z=ring?0:rnd()*2-1
  const r=Math.sqrt(1-z*z)*(ring?1:.64+rnd()*.41)
  const v=Math.sin(a)*r
  points.push({x:Math.cos(a)*r,y:ring?v*.65:v,z:ring?v*.76:z,
   life:1.15+rnd()*1.35,phase:rnd()*6,color:i%6===0?'#ffce89':'hsl('+(hue+rnd()*28-14)+' 100% '+(60+rnd()*25)+'%)'})
 }
 shells.push({x,y,type,radius,points,hue,layer,instant,start:clock+(instant?0:.52),origin:x+(rnd()-.5)*100})
 if(shells.length>10)shells.shift()
}
function glow(x,y,r,color,alpha){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function draw(s,t){
 if(t<0){
  const f=1+t/.52
  const x=s.origin+(s.x-s.origin)*f,y=s.y+(h*.84-s.y)*(1-f)**1.55
  const g=ctx.createLinearGradient(x,y,s.origin,h*.84)
  g.addColorStop(0,'#fff7db');g.addColorStop(1,'transparent')
  ctx.globalAlpha=1;ctx.strokeStyle=g;ctx.lineWidth=1.6
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(s.origin,h*.84);ctx.stroke()
  glow(x,y,10,'#ffbb73',1);return
 }
 if(!s.lit){s.lit=true;if(s.layer===1)celebrateNewYear();if(enabled&&s.layer===1)boom()}
 const hue='hsl('+s.hue+' 95% 61%)'
 glow(s.x,s.y,s.radius*.94,hue,.28*Math.exp(-t*1.5))
 glow(s.x,s.y,60,'white',Math.exp(-t*7))
 const fall=s.type===3?.34:s.type===0?.22:.12
 const stretch=s.type===3?.65:1
 const trail=s.type===1?.27:.53
 const positions=[]
 for(let j=0;j<=6;j++){
  const age=Math.max(0,t-trail*j/6)
  positions.push([1-Math.exp(-age*2.3),fall*age*age])
 }
 for(const p of s.points){
  if(t>p.life)continue
  const fade=Math.min(1,(p.life-t)*1.6)*(.76+.24*Math.sin(t*23+p.phase))
  ctx.strokeStyle=p.color
  ctx.lineWidth=1.3+p.z*.5
  ctx.globalAlpha=fade*.92
  ctx.beginPath()
  for(let j=0;j<=6;j++){
   const [d,drop]=positions[j]
   const k=s.radius/(1-.28*p.z*d)
   const x=s.x+p.x*d*k*stretch,y=s.y+(p.y*d+drop)*k
   if(!j){
    ctx.moveTo(x,y)
    const size=(14+6*p.z)*(1+Math.exp(-t*3))
    ctx.drawImage(sprite(s.hue),x-size/2,y-size/2,size,size)
   }else{
    ctx.lineTo(x,y)
    if(j%2 && p.phase>2)ctx.fillRect(x,y,1.25,1.25)
   }
  }
  ctx.stroke()
  ctx.lineWidth*=3.1
  ctx.globalAlpha=fade*.14
  ctx.stroke()
 }
 if(s.instant)return
 ctx.fillStyle=hue
 for(let i=0;i<55;i++){
  ctx.globalAlpha=.24*(1-i/55)*Math.exp(-t)
  ctx.fillRect(s.x+(rnd()-.5)*s.radius*.5,h*(.84+i*.003),rnd()*32,1.5)
 }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function frame(now){
 requestAnimationFrame(frame)
 if(!auto&&!shells.length&&now-last<33)return
 clock+=Math.min(.17,(now-last)/1000);last=now
 ctx.clearRect(0,0,w,h)
 if(auto&&clock>=next){
  launch(w*(.14+rnd()*.72),h*(.16+rnd()*.35),auto())
  next=clock+(.55+rnd()*.55)*100/control('pace')
 }
 if(!reduced.matches&&!document.body.classList.contains('fpv')){
  ctx.fillStyle='#ffe1c2'
  for(const [x,y,r,a] of stars){
   ctx.globalAlpha=.45+.42*Math.sin(clock*1.7+a)
   ctx.fillRect(x*w+Math.sin(clock+a)*3,((y*h-clock*5*r)%h+h)%h*.8,r*2,r*2)
  }
 }
 for(let i=shells.length-1;i>=0;i--){
  const s=shells[i],age=clock-s.start
  if(age>2.7)shells.splice(i,1)
  else draw(s,age)
 }
}
requestAnimationFrame(frame)
const spriteCache=new Map()
function sprite(hue){
 if(spriteCache.has(hue))return spriteCache.get(hue)
 const tile=document.createElement('canvas')
 tile.width=tile.height=48
 const c=tile.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24)
 g.addColorStop(0,'white')
 g.addColorStop(.09,'#fff8e5')
 g.addColorStop(.2,'hsla('+hue+',100%,72%,.68)')
 g.addColorStop(.48,'hsla('+hue+',100%,55%,.22)')
 g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(0,0,48,48)
 spriteCache.set(hue,tile)
 return tile
}

export function cue(kind){
 if(!enabled)return
 const [duration,frequency,end,volume]={
  click:[.065,5500,1400,.5],fuse:[1,4800,3100,.092],lift:[1.52,1800,120,.41]
 }[kind]
 const t=ac.currentTime,src=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter()
 src.buffer=noise
 filter.type='bandpass'
 filter.frequency.setValueAtTime(frequency,t)
 filter.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.setValueAtTime(volume,t)
 gain.gain.exponentialRampToValueAtTime(.001,t+duration)
 src.connect(filter).connect(gain).connect(ac.destination);src.start(t);src.stop(t+duration)
}


function celebrateNewYear(){
 const greeting=document.getElementById('new-year')
 if(greeting.getAnimations().length)return
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 greeting.animate([
  {opacity:0,transform:still?'none':'scale(.78)'},
  {opacity:1,transform:'none',offset:.15},
  {opacity:1,transform:'none',offset:.78},
  {opacity:0,transform:still?'none':'translateY(-12px)'}
 ],{duration:2700,easing:'ease-out'})
}
