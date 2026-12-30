import {position,xy,record} from './score.js'

// A detail from the same game as the film. Keep the last move in frame
// while the outer intersections spill past the edges of the page.
export function cover(canvas) {
 const stones=position(103)
 const last=record[102].slice(0,2)
 const ctx=canvas.getContext('2d')
 function render(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const d=Math.min(devicePixelRatio,2)
  canvas.width=w*d; canvas.height=h*d
  const unit=Math.max(w/8,h/9)
  const x0=w*.61,y0=h*.55
  ctx.setTransform(unit*d,0,0,unit*d,x0*d,y0*d)
  ctx.strokeStyle='#dcc19766'
  ctx.lineWidth=1/unit
  ctx.beginPath()
  for(let i=-10;i<=8;i++){
   ctx.moveTo(-10,i);ctx.lineTo(8,i)
   ctx.moveTo(i,-10);ctx.lineTo(i,8)
  }
  ctx.stroke()
  ctx.fillStyle='#dcc197'
  for(const x of [-7,-1,5])for(const y of [-7,-1,5]){
   ctx.beginPath();ctx.arc(x,y,.055,0,7);ctx.fill()
  }
  // Draw in row order so the lower stones occlude the shadows above.
  for(const [code,white] of [...stones].sort(([a],[b])=>a.charCodeAt(1)-b.charCodeAt(1))){
   const [x,y]=xy(code).map(i=>i-10)
   if(Math.abs(x*unit+x0-w/2)>w/2+unit||Math.abs(y*unit+y0-h/2)>h/2+unit)continue
   ctx.save()
   ctx.translate(x,y)
   ctx.beginPath();ctx.arc(0,0,.473,0,7)
   ctx.fillStyle='#000000'
   for(const [blur,offset,strength] of [[.135,.12,.37],[.045,.04,.48]]){
    ctx.shadowColor='rgba(0,0,0,'+strength+')'
    ctx.shadowOffsetX=offset*unit*d*.64
    ctx.shadowOffsetY=offset*unit*d
    ctx.shadowBlur=blur*unit*d
    ctx.fill()
   }
   ctx.shadowColor='transparent'
   const gloss=ctx.createRadialGradient(-.2,-.26,0,-.08,-.09,.59)
   const colors=white?['#ffffff','#fffefa','#f4f1e7','#ded8ca','#b3ac9d','#eee6d4']:
    ['#94918b','#555451','#242423','#151514','#090908','#514e48']
   colors.forEach((c,i)=>gloss.addColorStop([0,.18,.43,.69,.88,1][i],c))
   ctx.fillStyle=gloss;ctx.fill()
   if(!white){ctx.strokeStyle='#dcc19755';ctx.lineWidth=1/unit;ctx.stroke()}
   if(code===last){
    ctx.strokeStyle='#ff6140';ctx.lineWidth=.039
    ctx.beginPath();ctx.arc(0,0,.14,0,7);ctx.stroke()
   }
   ctx.restore()
  }
 }
 new ResizeObserver(render).observe(canvas)
 render()
}
