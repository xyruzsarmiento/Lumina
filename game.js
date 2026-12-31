import * as T from 'three'
import {launch,cue} from './particles.js'
const $=s=>document.querySelector(s)
const V=(...args)=>new T.Vector3(...args)
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const stage=$('#stage'), hand=$('#hand'), flame=$('#flame'), backdrop=$('#alpine')
const shellColors=[0x8136da,0xc55810,0x167be0,0xdf2052]
function texture(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
function wood(c){
 c.fillStyle='#664239';c.fillRect(0,0,1024,256)
 for(let i=0;i<9500;i++){
  c.fillStyle=Math.random()<.5?'#210d0880':'#bd85613d'
  c.fillRect(Math.random()*1190-166,Math.random()*256,Math.random()*170,Math.random()*1.8)
 }
}
function label(c){
 c.fillStyle='#fff';c.fillRect(0,0,1024,1024)
 c.fillStyle='#cdc3ed'
 for(let i=0;i<860;i++){
  c.fillRect(Math.random()*1024,Math.random()*1024,Math.random()*7,Math.random()*7)
 }
 c.strokeStyle='#b0a1d5';c.lineWidth=10
 for(let i=-1;i<8;i++){
  c.beginPath();c.moveTo(0,i*172);c.lineTo(1024,i*172-460);c.stroke()
 }
}
export function createGame(){
 const renderer=new T.WebGLRenderer({canvas:$('#world'),alpha:true,antialias:true})
 const camera=new T.PerspectiveCamera(54,1,.025,160),scene=new T.Scene()
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.4,...extra})
 const brass=mat(0xffb751,{metalness:.42,roughness:.24}),iron=mat(0x252136,{metalness:.56})
 const pine=mat(0xffffff,{map:texture(1024,256,wood),roughness:.78})
 const cap=mat(shellColors[0],{roughness:.32})
 const paper=mat(shellColors[0],{map:texture(1024,1024,label),roughness:.29})
 function mesh(parent,geometry,material,x,y,z){
  const obj=new T.Mesh(geometry,material)
  parent.add(obj);obj.position.set(x,y,z);return obj
 }
 const cyl=(parent,material,r,height,y,x=0,z=0,top=r)=>mesh(parent,new T.CylinderGeometry(top,r,height,48),material,x,y,z)
 const box=(parent,material,w,h,d,x,y,z)=>mesh(parent,new T.BoxGeometry(w,h,d),material,x,y,z)
 const path=(parent,material,points,r)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),36,r,8),material,0,0,0)
 const light=(color,n,d,x,y,z)=>{
  const l=new T.PointLight(color,n,d)
  scene.add(l);l.position.set(x,y,z);return l
 }
 scene.add(new T.HemisphereLight(0xffeaff,0x9177cd,1.15))
 light(0xb4a0ff,4,5,-1.2,2.2,-.65)
 light(0xffedd4,1.45,4,-.65,1.8,1.1)
 light(0xb7a2ff,2.6,4,1,1.6,-.4)
 const sparkLight=light(0xff8626,0,2,0,0,0)
 // Pier planks, mooring posts and brass lamps
 for(let i=0;i<18;i++){
  const plank=box(scene,pine,3.7,.11,.235,0,-.055,-2.22+i*.24)
  if(i%2)plank.rotation.y=Math.PI
 }
 const glowTex=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.14,'#ffffffbb');g.addColorStop(.47,'#ffffff35');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function glow(parent,size,color){
  const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  s.scale.setScalar(size);parent.add(s);return s
 }
 for(const side of [-1,1]){
  const x=1.59*side
  for(const z of [-2.09,-.24,1.61]){
   cyl(scene,pine,.093,.94,.39,x,z)
   for(const y of [.69,.73,.77,.86])cyl(scene,y===.86?iron:brass,.099,.032,y,x,z)
   if(z>0)continue
   path(scene,mat(0x98755b),[V(x,.74,z),V(x,.49,z+.93),V(x,.74,z+1.85)],.022)
   cyl(scene,iron,.115,.065,.92,x,z)
   cyl(scene,new T.MeshBasicMaterial({color:0xffdb8a}),.079,.21,1.05,x,z)
   cyl(scene,iron,.13,.095,1.2,x,z,.038)
   for(let j=0;j<4;j++)cyl(scene,iron,.008,.25,1.05,x+.08*Math.sin(j*1.57),z+.08*Math.cos(j*1.57))
   glow(scene,.91,0xff8726).position.set(x,1.05,z+.1)
   light(0xff8133,2.8,2.8,x,1.1,z)
  }
 }
 cyl(scene,iron,.31,.12,.06)
 cyl(scene,iron,.075,.82,.48)
 for(const y of [.16,.75,.88])cyl(scene,brass,.082,.026,y)
 const rocket=new T.Group();scene.add(rocket)
 cyl(rocket,iron,.039,.37,.815)
 cyl(rocket,paper,.116,.49,1.225)
 cyl(rocket,cap,.158,.265,1.605,0,0,.004)
 cyl(rocket,brass,.161,.024,1.474)
 cyl(rocket,brass,.023,.045,1.717,0,0,.002)
 for(const y of [.99,1.032,1.411,1.45])cyl(rocket,brass,.118,y===.99?.032:.011,y)
 const emblem=texture(512,640,c=>{
  c.translate(256,255);c.strokeStyle='#ffe197';c.lineWidth=9
  for(let i=0;i<24;i++){
   c.rotate(Math.PI/12);c.beginPath();c.moveTo(0,40);c.lineTo(0,i%2?135:192);c.stroke()
   c.fillStyle='#fff1ae';c.beginPath();c.arc(0,i%2?164:220,7,0,7);c.fill()
  }
  c.font='bold 58px Georgia';c.textAlign='center';c.fillText('PUTOK NI',0,303);c.fillText('MANOY',0,368)
 })
 mesh(rocket,new T.CylinderGeometry(.117,.117,.218,48,1,true,-.85,1.7),new T.MeshBasicMaterial({map:emblem,transparent:true}),0,1.225,0)
 const cord=new T.CatmullRomCurve3([V(.073,1.066,.075),V(.171,1.085,.081),V(.251,1.015,.09),V(.326,1.009,.1)])
 const fuse=mesh(rocket,new T.TubeGeometry(cord,64,.009,8),mat(0xd69f58),0,0,0)
 const ember=glow(scene,.1,0xff7c21)
 const sparks=Array.from({length:40},()=>glow(scene,.025,0xffb945))
 const trail=Array.from({length:40},()=>glow(scene,.12,0xff9935))
 const stars=[]
 for(let i=0;i<5200;i++)stars.push(Math.random()*130-65,15+Math.random()*70,Math.random()*120-70)
 const starGeo=new T.BufferGeometry()
 starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 scene.add(new T.Points(starGeo,new T.PointsMaterial({size:.075,color:0xbebcfe,transparent:true,opacity:.67})))
 let slowFrames=0,w,h,time=0,t=-1,prev=0,style=0,targetX=0,targetY=0,x=0,y=0
 function resize(){
  w=innerWidth;h=innerHeight
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(2200000/(w*h))))
  renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.fov=w<h?63:54;camera.updateProjectionMatrix()
 }
 resize();window.addEventListener('resize',resize)
 window.addEventListener('pointermove',e=>{
  targetX=e.clientX/w-.5;targetY=e.clientY/h-.5
 })
 const flight=a=>a<=0?0:9*a**3
 function frame(now){
  requestAnimationFrame(frame)
  if(stage.hidden){prev=now;return}
  const elapsed=(now-prev)/1000
  const dt=Math.min(.17,elapsed);prev=now;time+=dt
  if(elapsed>.042 && elapsed<1.5)slowFrames++
  else slowFrames=Math.max(0,slowFrames-1)
  if(slowFrames>8 && renderer.getPixelRatio()>.72){
   renderer.setPixelRatio(Math.max(.7,renderer.getPixelRatio()*.8))
   slowFrames=0
  }
  const before=t
  if(t>=0)t+=dt
  const passed=n=>before<n&&t>=n
  if(passed(.27))cue('click')
  if(passed(.78))cue('fuse')
  if(passed(1.78))cue('lift')
  if(passed(3.47))launch(w*.5,h*.41,style,true)
  if(passed(3.78))launch(w*.5,h*.41,style,true,.56)
  if(passed(4.08))launch(w*.5,h*.41,style,true,.32)
  if(t>6.98){t=-1;document.body.classList.remove('busy')}
  const rise=flight(t-1.78),follow=smooth(t,1.77,2.26)*(1-smooth(t,5.8,6.98))
  rocket.visible=t<3.47||t>5.86
  const altitude=t>5.86?0:rise
  rocket.position.set(0,altitude,-altitude*.26)
  const settle=1-smooth(t,0,.54)+smooth(t,5.8,6.98)
  x+=(targetX-x)*dt*5;y+=(targetY-y)*dt*5
  camera.position.set(x*.115*settle,1.43+Math.sin(time*1.6)*.006,1.69-.106*smooth(t,0,.63)*(1-smooth(t,.94,1.68)))
  const pitch=-.155-y*.072*settle+Math.sin(time*1.3)*.003
  const tracked=Math.atan2(Math.min(43,rise)-.12,1.69+Math.min(43,rise)*.26)-.09
  camera.rotation.set(pitch+(tracked-pitch)*follow,-x*.047*settle,0,'YXZ')
  camera.updateMatrixWorld()
  backdrop.style.transform='translate3d('+(-x*1.5*settle)+'%,'+((camera.rotation.x+.155)*77)+'%,0)'
  const reach=smooth(t,0,.79)*(1-smooth(t,.93,1.45))
  const hide=smooth(t,1.27,1.93)*(1-smooth(t,6.35,6.98))
  const end=cord.getPointAt(1).project(camera)
  const handSize=Math.min(h*.68,w*.94)
  const hx=w*(w<h?.717:.742)+(end.x*.5+.5-(w<h?.717:.742))*w*reach
  const base=w<h?.67:.615
  const hy=h*(base+hide*.6)+Math.sin(time*2)*4+((.5-end.y*.5-base)*h+handSize*.075)*reach
  hand.style.width=handSize+'px'
  hand.style.transform='translate3d('+(hx-handSize*.267)+'px,'+(hy-handSize*.106)+'px,0)'
  flame.hidden=t<.27||t>1.17
  const burn=smooth(t,.78,1.78)
  fuse.geometry.setDrawRange(0,Math.floor((1-burn)*64)*48)
  const pos=cord.getPointAt(1-burn)
  const active=t>=.78&&t<1.78
  sparkLight.position.copy(pos);sparkLight.position.z+=.062
  sparkLight.intensity=active?.13+Math.random()*.15:t>=1.78&&t<2.2?2*(1-smooth(t,1.78,2.2)):reach*.11
  ember.position.copy(pos);ember.visible=active
  sparks.forEach((s,i)=>{
   s.visible=active
   if(!active)return
   const f=(time*4+i*.611)%1
   s.position.copy(pos).add(V(Math.sin(i*27)*f*.15,Math.cos(i*27)*f*.15-f*f*.093,.03*f))
   s.material.opacity=1-f
  })
  trail.forEach((s,i)=>{
   const a=t-1.78-i*.018
   s.visible=a>0&&a<1.69
   if(!s.visible)return
   const u=flight(a),d=i/40
   s.position.set(Math.sin(i*78)*d*.08,1+u,-u*.26+.06)
   s.scale.setScalar((.27+u*.023)*(1-d))
   s.material.opacity=1-d
  })
  renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
 return {
  get busy(){return t>=0},
  choose(n){style=n;paper.color.setHex(shellColors[n]);cap.color.copy(paper.color)},
  ignite(){if(t<0){t=0;document.body.classList.add('busy')}}
 }
}

