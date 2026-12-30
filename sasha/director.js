import {cover} from './cover.js'
import {gsap,ScrollTrigger} from './engine.js'
import {studio} from './studio.js?v=7'
import {game} from './record.js'
gsap.registerPlugin(ScrollTrigger)
const el=q=>document.querySelector(q)
const root=document.documentElement
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const contents=el('#contents')
game()
cover(el('#detail'))
el('#chapters').onclick=()=>{
 contents.showModal()
 root.style.overflow='hidden'
 el('#chapters').ariaExpanded='true'
}
contents.onclick=e=>{
 if(e.target.closest('a,button')||e.target===contents)contents.close()
}
contents.onclose=()=>{
 root.style.overflow=''
 el('#chapters').ariaExpanded='false'
}
let audio
const sound=el('#audio')
sound.onclick=()=>{
 audio??=new AudioContext()
 audio.resume()
 const on=sound.ariaPressed!=='true'
 sound.ariaPressed=String(on)
 sound.querySelector('span').textContent=on?'on':'off'
}
function knock(){
 if(!audio||sound.ariaPressed!=='true')return
 // Short impact, then the quieter resonances of the board.
 const t=audio.currentTime
 const buffer=audio.createBuffer(1,Math.ceil(.012*audio.sampleRate),audio.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=.24*Math.exp(-i/samples.length*7)*(Math.random()*2-1)
 const hit=audio.createBufferSource()
 hit.buffer=buffer;hit.connect(audio.destination);hit.start()
 for(const [freq,level,decay] of [[311,.083,.15],[742,.12,.064],[1620,.13,.042],[3478,.08,.037],[5320,.035,.02]]){
  const voice=audio.createOscillator(),gain=audio.createGain()
  voice.frequency.value=freq
  gain.gain.setValueAtTime(level,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+decay)
  voice.connect(gain);gain.connect(audio.destination)
  voice.start(t);voice.stop(t+decay)
 }
}
function controls(){
 const controls=el('#controls'),play=el('#play'),reverse=el('#reverse')
 let cursor=0,engaged=false,playing=false,dir=1,request,prior,focusMove=false
 const length=()=>el('#overture').offsetHeight-el('.frame').offsetHeight
 const max=()=>root.scrollHeight-innerHeight
 const jump=top=>window.scrollTo({top,behavior:'instant'})
 function display(){
  const atTop=scrollY<4,atEnd=scrollY>=max()-2
  controls.classList.toggle('active',!atTop||playing)
  controls.classList.toggle('away',!engaged&&!playing&&scrollY>length()*.95&&!atEnd)
  play.ariaPressed=String(playing)
  reverse.ariaPressed=String(dir<0)
  const text=playing?'Pause':atTop?'Play the story':atEnd?'Replay':dir===-1?'Play backward':'Resume'
  if(play.lastElementChild.textContent!==text)play.lastElementChild.textContent=text
  el('.progress').style.strokeDashoffset=1-scrollY/max()
 }
 function pause(){
  cancelAnimationFrame(request)
  playing=false;display()
 }
 function tick(now){
  if(!playing)return
  const dt=Math.min(500,Math.max(0,now-prior))
  prior=now
  const limit=length()
  const speed=scrollY<limit?limit/12300:innerHeight/6200
  const destination=focusMove&&dir>0?limit*.69:dir===1?max():0
  cursor+=dir*speed*dt
  let next=cursor
  const done=dir>0?next>=destination:next<=destination
  if(done)next=destination
  jump(next)
  if(done){focusMove=false;pause()}
  else request=requestAnimationFrame(tick)
 }
 function run(){
  if(playing)cancelAnimationFrame(request)
  if(scrollY>=max()-2&&dir===1)jump(0)
  if(scrollY<2&&dir===-1)dir=1
  cursor=scrollY;engaged=true;playing=true;prior=performance.now();display()
  request=requestAnimationFrame(tick)
 }
 play.onclick=()=>{if(playing)pause();else run()}
 reverse.onclick=()=>{dir*=-1;focusMove=false;run()}
 el('.replay').onclick=()=>{
  focusMove=true;dir=1;jump(0);run()
 }
 for(const type of ['pointerdown','touchstart','wheel','keydown']){
  addEventListener(type,event=>{
   if(type!=='wheel'&&event.target.closest?.('#controls,#audio')&&(!event.key||[' ','Enter'].includes(event.key)))return
   if(playing)pause()
   engaged=false;focusMove=false;dir=1;display()
  },{passive:true,capture:true})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 addEventListener('scroll',display,{passive:true})
 display()
}
function editorial(){
 root.classList.add('motion')

 const track=gsap.timeline({scrollTrigger:{trigger:'#craft',start:'top top',end:'bottom bottom',scrub:.4}})
 track.fromTo('.kaya',{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)',duration:1,ease:'power2.inOut'},.22)
 track.from('.kaya article',{opacity:0,x:42,duration:.36},1)
 gsap.from('.years span',{opacity:.15,y:12,stagger:.07,duration:.38,scrollTrigger:{trigger:'.years',start:'top 90%'}})
}
const set=el('#set')
function init(){
 const {cpu,update}=studio(el('#set canvas'))
 root.classList.add('film')
 const state={entry:0,p:0,end:false,pan:0,lift:0}
 const canvas=el('#set canvas')
 function draw(){
  state.entry=state.end?1:Math.min(1,state.p/.16)
  canvas.style.opacity=state.end?1:Math.min(1,state.p/.075)
  update({...state})
 }
 draw()
 if(!cpu&&matchMedia('(pointer:fine)').matches){
  addEventListener('pointermove',e=>{
   if(!state.p||state.p>.2)return
   gsap.to(state,{pan:.095*(e.clientX/innerWidth-.5),lift:.034*(e.clientY/innerHeight-.5),duration:1.55,overwrite:true,onUpdate:draw})
  })
 }
 const sequence=gsap.timeline({scrollTrigger:{trigger:'#overture',start:'top top',end:'bottom bottom',scrub:cpu?true:.28}})
 sequence.to({}, {duration:1,onUpdate:function(){
  const p=this.progress()
  if(state.p<.61&&p>=.61)knock()
  state.p=p;draw()
 }},0).to('.mast,.index,.scroll',{autoAlpha:0,y:-22,duration:.095,ease:'power2.out'},0)
 .to('.cover',{autoAlpha:0,duration:.16,ease:'power2.inOut'},0)
 .to('.move',{opacity:1,duration:.05},.575)
 .to('.move',{opacity:0,duration:.13},.73)
 .to(set,{opacity:.02,duration:.18},.82)
 ScrollTrigger.create({trigger:'#finale',start:'top bottom',end:'top top',onUpdate:self=>{
  state.end=self.progress>0
  set.classList.toggle('end',state.end)
  set.style.opacity=.02+.98*self.progress
  draw()
 },onLeaveBack:()=>{state.end=false;set.classList.remove('end');draw()}})
 controls()
 ScrollTrigger.refresh()
}
function theme(){
 const y=el('header').offsetHeight/2
 const within=id=>{
  const r=el(id).getBoundingClientRect()
  return r.top<=y&&r.bottom>y
 }
 const light=scrollY<innerHeight*(root.classList.contains("film") ? .19 : 1)||within('#player')||within('#legacy')
 root.classList.toggle('paper',light)
 root.classList.toggle('opening',scrollY<innerHeight*.12)
}
theme()
addEventListener('scroll',theme,{passive:true})
addEventListener('resize',theme)
if(!reduced)editorial()
function fallback(){
 el('#set canvas').hidden=true
 el('#audio').hidden=true
 el('.replay').hidden=true
 root.classList.remove('film')
 root.classList.add('static')
}
if(reduced)fallback()
else try{init()}catch(e){console.warn(e);fallback()}
