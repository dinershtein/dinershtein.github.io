import {xy,record,position} from './score.js'

export function game(){
 const paper=document.querySelector('#diagram')
 const ctx=paper.getContext('2d')
 const slider=document.querySelector('#seek')
 const next=document.querySelector('#next'),prev=document.querySelector('#prev')
 const axis='ABCDEFGHJKLMNOPQRST'
 const wood=document.createElement('canvas')
 wood.width=1060;wood.height=1060
 const g=wood.getContext('2d')
 for(let x=0;x<1060;x++){
  const a=0.1+0.07*Math.sin(.28*x)+Math.random()*.15
  g.fillStyle='rgba(68,28,5,'+a+')'
  g.fillRect(x,0,1,1060)
 }
 const coord=i=>80+50*i
 function draw(){
  const n=Number(slider.value)
  ctx.fillStyle='#be8956';ctx.fillRect(0,0,1060,1060)
  if(wood.width){
   ctx.globalAlpha=.49;ctx.drawImage(wood,0,0,1060,1060);ctx.globalAlpha=1
  }
  ctx.fillStyle=ctx.strokeStyle='#311f0c'
  ctx.lineWidth=1.65;ctx.font='22px Manrope, sans-serif';ctx.textAlign='center'
  ctx.beginPath()
  for(let k=0;k<19;k++){
   const a=coord(k)
   ctx.moveTo(a,80);ctx.lineTo(a,980);ctx.moveTo(80,a);ctx.lineTo(980,a)
   ctx.fillText(axis[k],a,48);ctx.fillText(axis[k],a,1025)
   ctx.fillText(19-k,37,a+8);ctx.fillText(19-k,1023,a+8)
  }
  ctx.stroke()
  for(const i of [3,9,15])for(const j of [3,9,15]){
   ctx.beginPath();ctx.arc(coord(i),coord(j),6,0,7);ctx.fill()
  }
  const last=record[n-1]?.slice(0,2)
  let caption='Opening position'
  for(const [code,white] of position(n)){
   const [x,y]=xy(code)
   ctx.save();ctx.translate(coord(x),coord(y))
   const grad=ctx.createRadialGradient(-9,-12,1,1,4,30)
   grad.addColorStop(0,white?'#fff':'#514c47')
   grad.addColorStop(.7,white?'#e6dfce':'#100f0f')
   grad.addColorStop(1,white?'#b4a694':'#060504')
   ctx.fillStyle=grad;ctx.shadowColor='#220e00b5';ctx.shadowBlur=6;ctx.shadowOffsetY=4
   ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill()
   if(code===last){
    caption='Move '+n+' / 199  ·  '+(white?'White':'Black')+' '+axis[x]+(19-y)
    ctx.shadowColor='transparent';ctx.strokeStyle=white?'#201812':'#f8db97'
    ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.stroke()
   }
   ctx.restore()
  }
  prev.disabled=n===0;next.disabled=n===record.length
  document.querySelector('output').textContent=caption
  slider.setAttribute('aria-valuetext',caption)
  paper.setAttribute('aria-label','Go board. '+caption)
 }
 next.onclick=()=>{slider.stepUp();draw()}
 prev.onclick=()=>{slider.stepDown();draw()}
 slider.oninput=draw
 draw()
}
