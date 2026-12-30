import {cover} from './cover.js?v=12'
import {studio} from './studio.js?v=7'
import {game} from './record.js?v=12'
const el=q=>document.querySelector(q)
const root=document.documentElement
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const contents=el('#contents')
game()
cover(el('#detail'))
el('#chapters').onclick=()=>{
 for(const link of contents.querySelectorAll('nav a')){
  const bounds=el(link.hash).getBoundingClientRect()
  if(bounds.top<=innerHeight/2&&bounds.bottom>innerHeight/2)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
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
 const back=el('#back-game')
 const length=()=>el('#overture').offsetHeight-el('.frame').offsetHeight
 const max=()=>root.scrollHeight-innerHeight
 const jump=top=>window.scrollTo({top,behavior:'instant'})
 function display(){
  const atTop=scrollY<4,atEnd=scrollY>=max()-2
  controls.classList.toggle('active',!atTop||playing)
  if(back.hidden===focusMove)back.hidden=!focusMove
  controls.classList.toggle('away',!engaged&&!playing&&scrollY>length()*.95&&!atEnd)
  play.ariaPressed=String(playing)
  reverse.ariaPressed=String(dir<0)
  const watched=focusMove&&scrollY>=length()*.69-1
  const text=playing?'Pause':atTop?'Play the story':atEnd?'Replay':
    dir===-1?'Play backward':watched?'Continue':engaged?'Resume':'Play'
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
  const speed=scrollY<limit?limit/12300:innerHeight/9000
  const destination=focusMove&&dir>0?limit*.69:dir===1?max():0
  cursor+=dir*speed*dt
  let next=cursor
  const done=dir>0?next>=destination:next<=destination
  if(done)next=destination
  jump(next)
  if(done){dir=1;pause()}
  else request=requestAnimationFrame(tick)
 }
 function run(){
  if(playing)cancelAnimationFrame(request)
  if(scrollY>=max()-2&&dir===1)jump(0)
  if(scrollY<2&&dir===-1)dir=1
  cursor=scrollY;engaged=true;playing=true;prior=performance.now();display()
  request=requestAnimationFrame(tick)
 }
 play.onclick=()=>{
  if(playing)return pause()
  if(focusMove&&scrollY>=length()*.69-1)focusMove=false
  run()
 }
 reverse.onclick=()=>{dir*=-1;focusMove=false;run()}
 el('.replay').onclick=()=>{
  focusMove=true;dir=1;jump(length()*.16);run()
  play.focus({preventScroll:true})
 }
 back.onclick=()=>{
  focusMove=false;engaged=false;pause()
  el('.replay').focus({preventScroll:true})
 }
 for(const type of ['pointerdown','wheel','keydown']){
  addEventListener(type,event=>{
   if(type==='keydown'&&!['Tab','ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Enter'].includes(event.key))return
   if(type!=='wheel'&&event.target.closest?.('#controls,#audio')&&(!event.key||[' ','Enter'].includes(event.key)))return
   if(playing)pause()
   engaged=false;focusMove=false;dir=1;display()
  },{passive:true,capture:true})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 addEventListener('scroll',display,{passive:true})
 display()
}
// Tie the shot directly to the scroll position. A chapter jump must not
// replay the intervening frames or leave the camera catching up.
function init(){
 const set=el('#set'),canvas=el('#set canvas')
 const {update}=studio(canvas)
 const intro=el('#overture'),frame=el('.frame'),finale=el('#finale')
 const cover=el('.cover')
 const labels=document.querySelectorAll('.mast,.index,.scroll')
 root.classList.add('film')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const fade=x=>x*x*(3-2*x)
 let previous=-1,closing=false,shown=false
 function render(){
  const y=scrollY
  const limit=intro.offsetHeight-frame.offsetHeight
  const finaleTop=finale.getBoundingClientRect().top
  const end=finaleTop<innerHeight
  const visible=y<intro.offsetHeight||end
  set.style.visibility=visible?'visible':'hidden'
  const p=clamp(y/limit)
  if(previous<.61&&previous>=0&&p>=.61&&p<.82)knock()
  if(p!==previous){
   const text=1-fade(clamp(p/.14))
   for(const label of labels){
    label.style.opacity=text
    label.style.visibility=text?'visible':'hidden'
   }
   cover.style.opacity=1-fade(clamp(p/.16))
  }
  // The board leaves with the opening, so there is no empty screen
  // between the last frame of the move and the biography.
  if(visible){
   const offset=end?finaleTop:Math.min(0,limit-y)
   set.style.transform='translateY('+offset+'px)'
   if(!shown||p!==previous||end!==closing){
    const entry=end?1:clamp(p/.16)
    canvas.style.opacity=entry
    update({p,entry,end,pan:0,lift:0})
   }
  }
  shown=visible
  closing=end
  previous=p
 }
 render()
 addEventListener('scroll',render,{passive:true})
 addEventListener('resize',render)
 controls()
}
function fallback(){
 el('#set canvas').hidden=true
 el('#audio').hidden=true
 el('.replay').hidden=true
 root.classList.remove('film')
 root.classList.add('static')
}
if(reduced)fallback()
else try{init()}catch(e){console.warn(e);fallback()}
