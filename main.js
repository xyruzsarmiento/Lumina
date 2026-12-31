import '@fontsource-variable/manrope/index.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './style.css'
import {createElement,Play,SlidersHorizontal,ArrowLeft,ArrowRight,Maximize,Minimize,MousePointerClick,X,Menu,Check,ArrowUpRight} from 'lucide'
import {launch, audioToggle, setAuto} from './particles.js'
import {createGame} from './game.js'
const $=s=>document.querySelector(s)
function icon(el,shape,size=18){
 const node=createElement(shape,{width:size,height:size,'stroke-width':1.65})
 if(shape===Play)node.setAttribute('fill','currentColor')
 el.querySelector('svg')?.remove()
 el.prepend(node)
}
for(let i=0;i<24;i++)$('.brand svg').innerHTML+='<path transform="rotate('+i*15+')" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" d="M0 4V'+(i%2?12:17)+' M0 '+(i%2?15:20)+'v.2"/>'
icon($('#start'),Play,16);icon($('.actions .glass'),SlidersHorizontal)
icon($('#prev'),ArrowLeft,20);icon($('#next'),ArrowRight,20);icon($('#full'),Maximize)
icon($('#menu'),Menu);icon($('#close'),X);icon($('.hint'),MousePointerClick,19)
const dialog=$('dialog'),names=['Putok ni Manoy','Super Manoy','Puppytok','Super Esmeringhoy']
let current=0,playing=false
let game
try{game=createGame()}catch(error){console.error(error)}
let fpv=!!game
function preview(){if(fpv){game.ignite();return}launch(innerWidth*(innerWidth<700?.54:.7),innerHeight*.35,current)}
function select(i,animate=true){
 if(game?.busy)return
 current=(i+4)%4
 $('.selector strong').textContent=names[current]
 $('.steps').innerHTML=names.map((_,n)=>'<i class="'+(n===current?'current':'')+'"></i>').join('')
 $('.sky').style.filter=['none','sepia(1) saturate(2.7)','hue-rotate(-80deg)','hue-rotate(55deg)'][current]
 document.querySelectorAll('#choices button').forEach((b,n)=>icon(b,n===current?Check:ArrowUpRight))
 game?.choose(current)
 if(animate&&!fpv)preview()
}
names.forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>{dialog.close();select(i)}
 $('#choices').append(b)
})
select(0,false)
$('#prev').onclick=()=>select(current-1)
$('#next').onclick=()=>select(current+1)
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==b.dataset.panel)
 if(!dialog.open)dialog.showModal()
})
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
}
$('#test').onclick=()=>{dialog.close();preview()}
function show(on){
 playing=on
 document.body.classList.toggle('playing',on)
 $('main').inert=on
 setAuto(on?()=>current:null)
}
$('#start').onclick=()=>show(true)

function mode(first){
 if(game?.busy)return
 show(false)
 fpv=first&&!!game
 document.body.classList.toggle('fpv',fpv)
 $('#stage').hidden=!fpv
 $('#swap').textContent=fpv?'Show mode':'First person'
 $('#watch').classList.toggle('active',!fpv)
 $('#experience').classList.toggle('active',fpv)
 if(!game){
  for(const id of ['#experience','#swap','#ignite'])$(id).style.display='none'
 }
 dialog.close()
}
mode(fpv)
$('#swap').onclick=()=>mode(!fpv)
$('#watch').onclick=()=>mode(false)
$('#experience').onclick=$('#home').onclick=()=>mode(true)
$('#stop').onclick=()=>show(false)
$('#ignite').onclick=()=>game.ignite()
$('#sound').onclick=()=>{
 const on=audioToggle()
 $('#sound').setAttribute('aria-pressed',on)
 $('#sound span:last-child').textContent=on?'Sound on':'Sound off'
 if(on&&!fpv)preview()
}
if(!document.fullscreenEnabled)$('#full').style.display='none'
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{
 icon($('#full'),document.fullscreenElement?Minimize:Maximize)
 $('#full').ariaLabel=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'
}
document.addEventListener('click',e=>{
 if(!e.target.closest('button,dialog')&&!dialog.open)fpv?game.ignite():launch(e.clientX,e.clientY,current)
})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(fpv&&e.code==='KeyE'&&!e.repeat)game.ignite()
 if(e.key==='Escape'&&playing)show(false)
 if(e.key==='ArrowRight')select(current+1)
 if(e.key==='ArrowLeft')select(current-1)
 if(e.code==='Space'&&!e.target.closest('button'))preview()
})


