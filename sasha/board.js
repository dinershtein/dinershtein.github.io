const $=s=>document.querySelector(s), canvas=$('canvas'), ctx=canvas.getContext('2d')
const moves='ce pp nq qn od dp pr qq kq dc fd de dd ed cd ec ee df cc fc gd hb bg id ef dg gf'.split(' ').map(m=>[m.charCodeAt(0)-97,m.charCodeAt(1)-97])
const assets=['kaya','black','white'].map(name=>{const img=new Image();img.src=name+'.webp';return img})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let step=0, target=0, start=-1000, frame, audio, ready=false
const mobile=()=>innerWidth<=innerHeight
const pan=[0,0,0,.2,.8,.8,1,1,1,1]
function render(now){
 if(!ready)return
 const w=innerWidth,h=innerHeight,m=mobile(),d=canvas.width/w
 const phase=reduced.matches?1:Math.max(0,Math.min(1,(now-start)/330))
 const ease=phase*phase*(3-2*phase)
 const shift=pan[step-1]??0
 const offset=shift+(pan[step]-shift)*ease
 const size=m?Math.min(w*(.127-.021*offset),h*.062):Math.min(w*(.066-.012*offset),h*.119)
 const angle=m?-.105:.255, squeeze=m?.84:.915
 const cx=m?w*.51:w*.452+size*4.71, cy=m?h*.72:h*.49
 ctx.setTransform(d,0,0,d,0,0)
 ctx.clearRect(0,0,w,h)
 ctx.save()
 ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(size,size*squeeze)
 ctx.translate(-3.65-(m?.74*offset:0),m?-3.65:-3.24)
 const edge=-.91
 ctx.shadowColor='#000';ctx.shadowBlur=40*d;ctx.shadowOffsetX=-12*d
 ctx.fillStyle='#774620';ctx.fillRect(edge-.09,edge+.07,20,20)
 ctx.shadowColor='transparent'
 ctx.drawImage(assets[0],edge,edge,20,20)
 const glow=ctx.createRadialGradient(2,1,1,4,4,10)
 glow.addColorStop(0,'#ffecb456');glow.addColorStop(.52,'#b669220f');glow.addColorStop(1,'#37170077')
 ctx.fillStyle=glow;ctx.fillRect(edge,edge,20,20)
 ctx.lineWidth=.035;ctx.strokeStyle='#ffda91';ctx.strokeRect(edge,edge,20,20)
 ctx.strokeStyle='#392311';ctx.lineWidth=.018;ctx.beginPath()
 for(let n=0;n<19;n++){
  ctx.moveTo(n,0);ctx.lineTo(n,18);ctx.moveTo(0,n);ctx.lineTo(18,n)
 }
 ctx.stroke();ctx.fillStyle='#271704'
 for(let i of [3,9,15])for(let j of [3,9,15]){
  ctx.beginPath();ctx.arc(i,j,.069,0,7);ctx.fill()
 }
 const pos=moves.slice(0,18+step).map(([x,y],i)=>{
  const p=i===17+step?phase:1
  const lift=Math.max(0,1-p*1.6)**1.5 + .035*Math.max(0,Math.sin((p-.625)*Math.PI/.375))
  return {x,y,i,lift,p}
 })
 for(const {x,y,lift} of pos){
  ctx.save();ctx.translate(x+.057+lift*.2,y+.075+lift*.23);ctx.scale(1,.95)
  const shade=ctx.createRadialGradient(0,0,.25,0,0,.65+lift*.2)
  shade.addColorStop(0,'#190b00ed');shade.addColorStop(.44,'#1c0c009e');shade.addColorStop(.7,'#250b0035');shade.addColorStop(1,'#29100000')
  ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(const {x,y,i,lift,p} of pos){
  ctx.save();ctx.translate(x-.022-lift*.22,y-.046-lift*.55);ctx.rotate(-angle)
  const r=.506+lift*.09
  ctx.globalAlpha=Math.min(1,p*6)
  ctx.drawImage(assets[1+i%2],-r,-r*1.04,2*r,2.08*r);ctx.restore()
 }
 ctx.restore()
 if(phase<1)frame=requestAnimationFrame(render)
}
function resize(){
 const d=Math.min(2,devicePixelRatio)
 canvas.width=innerWidth*d;canvas.height=innerHeight*d
 paint()
}
function paint(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
function clickStone(){
 if(!audio||$('#sound').ariaPressed!=='true')return
 const t=audio.currentTime+(reduced.matches?0:.19)
 for(const f of [490,1170,3120,4750]){
  const tone=audio.createOscillator(),gain=audio.createGain()
  tone.frequency.value=f*(step%2?1:.92)
  gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.0001,t+(f<600?.11:.045))
  tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+.13)
 }
}
$('#sound').onclick=e=>{
 audio??=new AudioContext();audio.resume()
 e.currentTarget.ariaPressed=String(e.currentTarget.ariaPressed!=='true')
 clickStone()
}
function update(){
 $('output').textContent='Ход '+(18+step)
 $('output').classList.toggle('black',!!(step%2))
 $('#prev').disabled=!step;$('#next').disabled=step===9
 $('#hint').textContent=step===9?'Сначала':mobile()?'Листайте':'Прокрутите для хода'
 $('#advance svg').style.transform=step===9?'rotate(180deg)':''
 paint()
}
let timer
function advance(){
 clearTimeout(timer)
 if(step===target)return
 const forward=target>step
 step+=forward?1:-1
 start=forward?performance.now():-1000
 if(forward)clickStone()
 update()
 timer=setTimeout(advance,forward?340:130)
}
function seek(n){
 target=Math.min(9,Math.max(0,n))
 scrollTo(0,target*100)
 advance()
}
$('#next').onclick=()=>seek(step+1)
$('#prev').onclick=()=>seek(step-1)
$('#advance').onclick=()=>seek(step===9?0:step+1)
addEventListener('scroll',()=>{
 const n=Math.max(0,Math.min(9,Math.round(scrollY/100)))
 if(n===target)return
 target=n
 if(performance.now()-start>330)advance()
})
addEventListener('keydown',e=>{
 if($('dialog[open]'))return
 if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(e.key)){
  e.preventDefault();seek(step+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
 }
})
for(const b of document.querySelectorAll('[data-open]')){
 const dialog=$('#'+b.dataset.open)
 b.onclick=()=>{dialog.showModal();document.body.style.overflow='hidden'}
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>document.body.style.overflow=''
 dialog.onclick=e=>{if(e.target===dialog&& !dialog.matches(':hover'))dialog.close()}
}
addEventListener('resize',()=>{resize();update()})
history.scrollRestoration='manual'
scrollTo(0,0);update()
Promise.all(assets.map(a=>a.decode())).then(()=>{ready=true;resize()})
