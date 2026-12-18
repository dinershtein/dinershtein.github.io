// European Championship 2014, round 3. Position after White 102.
const b = ['pr', 'fq', 'kq', 'nq', 'ep', 'fp', 'cn', 'jn', 'dm', 'cl', 'el', 'il', 'jl', 'dk', 'ek', 'hk', 'cj', 'fi', 'hi', 'eh', 'gh', 'bg', 'fg', 'ig', 'jg', 'ef', 'gf', 'hf', 'jf', 'lf', 'qf', 'ce', 'ee', 'cd', 'dd', 'fd', 'gd', 'jd', 'kd', 'ld', 'md', 'od', 'cc', 'gc', 'ic', 'jc', 'lc', 'qc', 'bb', 'db', 'ea']
const w = ['dq', 'eq', 'qq', 'dp', 'kp', 'pp', 'qn', 'bm', 'cm', 'bl', 'hl', 'kl', 'bk', 'ck', 'ik', 'jk', 'bj', 'di', 'ii', 'bh', 'dh', 'hh', 'ih', 'dg', 'eg', 'hg', 'df', 'if', 'de', 'ie', 'ke', 'ne', 'ed', 'id', 'nd', 'dc', 'ec', 'fc', 'kc', 'mc', 'oc', 'eb', 'fb', 'gb', 'hb', 'ib', 'jb', 'kb', 'lb']
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
ctx.scale(1.5,1.5)
// Project grid points onto the four corners of the playing surface.
function point(i,j){
 const v=(j+.88)/19.76, t=v/(1.34-.34*v)
 const width=771+264*t
 return [760+6*t+(i-9)*width/19.76,121+629*t,width/19.76]
}
const grid=document.createElementNS('http://www.w3.org/2000/svg','svg')
grid.setAttribute('viewBox','0 0 1536 1024')
grid.setAttribute('aria-hidden','true')
let lines=''
for(let i=0;i<19;i++){
 for(const [x,y,a,d] of [[i,0,i,18],[0,i,18,i]]){
  lines+='M'+point(x,y).slice(0,2)+'L'+point(a,d).slice(0,2)
 }
}
grid.innerHTML='<path d="'+lines+'"/>'
canvas.before(grid)
ctx.fillStyle='#160c03'
for(const i of [3,9,15])for(const j of [3,9,15]){
 const [x,y,s]=point(i,j)
 ctx.beginPath();ctx.ellipse(x,y,s*.087,s*.063,0,0,Math.PI*2);ctx.fill()
}
const pieces=[...b.map(p=>[p,0]),...w.map(p=>[p,1])].sort(([a],[b])=>a.charCodeAt(1)-b.charCodeAt(1))
const stones=['black','white'].map(name=>{const img=new Image();img.src=name+'.webp';return img})
function drawStone(code,color,lift=0,pen=ctx){
 const [x,y,s]=point(code.charCodeAt(0)-97,code.charCodeAt(1)-97)
 pen.save()
 pen.translate(x,y)
 pen.scale(s,s*(.69+(s-39)*.009))
 pen.save()
 pen.translate(.09+.4*lift,.09+.4*lift)
 const shade=pen.createRadialGradient(0,0,.24,0,0,.64+lift*.5)
 shade.addColorStop(0,'#1c0900e6');shade.addColorStop(.45,'#230c00ae');shade.addColorStop(1,'#29100000')
 pen.fillStyle=shade;pen.fillRect(-1.3,-1.3,2.6,2.6)
 pen.restore()
 pen.translate(-.015-lift*.45,-.12-lift*2.7)
 pen.rotate(-.16)
 const r=.507+lift*.1
 pen.drawImage(stones[color],-r,-r,r*2,r*2)
 pen.restore()
}
const sound=document.querySelector('#sound')
let audio
sound.onclick=()=>{
 audio??=new AudioContext()
 audio.resume()
 sound.ariaPressed=String(sound.ariaPressed!=='true')
}
function strike(){
 if(!audio||sound.ariaPressed!=='true')return
 for(const f of [440,1190,2940,4900]){
  const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
  tone.frequency.value=f
  gain.gain.setValueAtTime(.08,t);gain.gain.exponentialRampToValueAtTime(.0001,t+(f<600?.13:.052))
  tone.connect(gain).connect(audio.destination);tone.start();tone.stop(t+.14)
 }
}
let base,placed=false,frame
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function scrollMove(){
 if(!base||placed===(scrollY>5))return
 placed=!placed
 cancelAnimationFrame(frame)
 base.clearRect(650,200,300,400)
 if(!placed)return
 const start=performance.now()
 let hit=false
 function drop(now){
  const t=reduced.matches?1:Math.max(0,Math.min(1,(now-start)/340))
  base.clearRect(650,200,300,400)
  const lift=t<.72?1-(t/.72)**2:.045*Math.sin((t-.72)*Math.PI/.28)
  base.globalAlpha=Math.min(1,6*t)
  drawStone('kk',0,lift,base)
  base.globalAlpha=1
  if(t>=.72&&!hit){strike();hit=true}
  if(t<1)frame=requestAnimationFrame(drop)
 }
 frame=requestAnimationFrame(drop)
}
Promise.all(stones.map(s=>s.decode())).then(()=>{
 for(const p of pieces)drawStone(...p)
 const layer=canvas.cloneNode();canvas.after(layer)
 base=layer.getContext('2d');base.scale(1.5,1.5)
 scrollMove()
})
addEventListener('scroll',scrollMove,{passive:true})
