// European Championship 2014, round 3. Position after White 102.
const b = ['pr', 'fq', 'kq', 'nq', 'ep', 'fp', 'cn', 'jn', 'dm', 'cl', 'el', 'il', 'jl', 'dk', 'ek', 'hk', 'cj', 'fi', 'hi', 'eh', 'gh', 'bg', 'fg', 'ig', 'jg', 'ef', 'gf', 'hf', 'jf', 'lf', 'qf', 'ce', 'ee', 'cd', 'dd', 'fd', 'gd', 'jd', 'kd', 'ld', 'md', 'od', 'cc', 'gc', 'ic', 'jc', 'lc', 'qc', 'bb', 'db', 'ea']
const w = ['dq', 'eq', 'qq', 'dp', 'kp', 'pp', 'qn', 'bm', 'cm', 'bl', 'hl', 'kl', 'bk', 'ck', 'ik', 'jk', 'bj', 'di', 'ii', 'bh', 'dh', 'hh', 'ih', 'dg', 'eg', 'hg', 'df', 'if', 'de', 'ie', 'ke', 'ne', 'ed', 'id', 'nd', 'dc', 'ec', 'fc', 'kc', 'mc', 'oc', 'eb', 'fb', 'gb', 'hb', 'ib', 'jb', 'kb', 'lb']
import * as T from './lib.js?v=5'
const {gsap,ScrollTrigger}=T
gsap.registerPlugin(ScrollTrigger)
const qs=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const canvas=qs('canvas'),stage=qs('.stage'),sound=qs('#sound')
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
  gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.0001,t+(f<600?.13:.052))
  tone.connect(gain).connect(audio.destination);tone.start();tone.stop(t+.14)
 }
}
if(!reduced){
 const chapter=qs('#game')
 gsap.from(chapter.querySelectorAll('article > *'),{y:32,opacity:0,stagger:.09,duration:.84,ease:'power2.out',scrollTrigger:{trigger:chapter.querySelector('article'),start:'top 94%'}})
 gsap.from('#game img',{clipPath:'inset(10% 12% 10% 12%)',scale:.95,scrollTrigger:{trigger:chapter,start:'top 92%',end:'top 28%',scrub:.45}})
}
// Floating-point studio environment with a warm window, overhead bounce and a rim strip.
function environment(){
 const data=new Float32Array(512*256*4)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
  const a=(i/512-.5)*Math.PI*2,e=(j/256-.5)*Math.PI
  const x=Math.cos(a)*Math.cos(e),y=Math.sin(e),z=Math.sin(a)*Math.cos(e)
  // Large diffusers, separated by the dark verticals of the studio screens.
  const key=Math.exp(-((y-.51)**2*150+(a+2.32)**4*3.4))*(Math.cos(22*a)>.87?.08:1)*12
  const rim=Math.exp(-((y-.24)**2*730+(a+.44)**4*2.7))*16
  const strip=Math.exp(-((y-.8)**2*90+(a-2.67)**2*6))*3.4
  const ambient=.035+.11*Math.max(y,0)+.21*Math.max(-y,0)
  data.set([ambient+key+rim+strip*.74,ambient*.88+key*.94+rim*.59+strip*.84,ambient*.77+key*.85+rim*.29+strip,1],(j*512+i)*4)
 }
 const map=new T.DataTexture(data,512,256,T.RGBAFormat,T.FloatType)
 map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true
 return map
}
function texture(size){
 const c=document.createElement('canvas')
 c.width=c.height=size
 return c.getContext('2d')
}
function surface(ctx){
 const map=new T.CanvasTexture(ctx.canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
// The film and manual scroll share a single timeline. Input always takes priority.
function playback(trigger){
 const btn=qs('#play'),label=btn.querySelector('span')
 let running=false,id
 function stop(){
  running=false
  cancelAnimationFrame(id)
  btn.ariaPressed='false'
  label.textContent=trigger.progress>.03?'Resume':'Play the move'
 }
 function play(){
  const initial=trigger.progress
  const start=performance.now()
  running=true
  btn.ariaPressed='true'
  label.textContent='Pause'
  function step(now){
   if(!running)return
   const elapsed=Math.max(0,now-start)/10400
   const ratio=Math.min(1,initial+elapsed)
   window.scrollTo({top:Math.round(trigger.start+(trigger.end-trigger.start)*ratio),behavior:'instant'})
   if(ratio<1)id=requestAnimationFrame(step)
   else stop()
  }
  id=requestAnimationFrame(step)
 }
 btn.onclick=()=>running?stop():play()
 for(const type of ['wheel','touchstart','pointerdown','keydown']){
  window.addEventListener(type,e=>{
   if(!running||type!=='wheel'&&btn.contains(e.target)&&(!e.key||[' ','Enter'].includes(e.key)))return
   stop()
  },{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return p=>{
  const next=p>.03?'Resume':'Play the move'
  if(!running&&label.textContent!==next)label.textContent=next
  qs('.meter').style.strokeDashoffset=1-p
 }
}

async function build(){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance'})
 const gl=renderer.getContext()
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 const software=ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.25,40)
 scene.environment=environment()
 scene.environmentIntensity=.66
 const light=new T.SpotLight(0xffddaa,230,32,.52,1,2)
 light.position.set(-4,4,-3);light.target.position.set(1,0,1)
 light.castShadow=true;light.shadow.mapSize.setScalar(software?1024:2048)
 light.shadow.bias=-.00015;light.shadow.normalBias=.008;light.shadow.camera.near=3
 scene.add(light,light.target,new T.HemisphereLight(0xfff6e8,0xffc48a,.44))
 const img=new Image()
 img.src='grain.webp';await img.decode()
 const wood=texture(3072)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  wood.save();wood.translate(1536,1536);wood.scale(i?1:-1,j?1:-1)
  wood.drawImage(img,0,0,1536,1536);wood.restore()
 }
 const toPixel=x=>1536+(x-9)*153.6
 wood.strokeStyle='#21160c';wood.lineWidth=2.8;wood.fillStyle='#160f08'
 for(let i=0;i<19;i++){
  wood.beginPath()
  wood.moveTo(toPixel(i),toPixel(0));wood.lineTo(toPixel(i),toPixel(18))
  wood.moveTo(toPixel(0),toPixel(i));wood.lineTo(toPixel(18),toPixel(i));wood.stroke()
 }
 for(let i of [3,9,15])for(let j of [3,9,15]){
  wood.beginPath();wood.arc(toPixel(i),toPixel(j),11,0,Math.PI*2);wood.fill()
 }
 const map=surface(wood)
 const board=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({map,color:0xd3ad8b,roughness:.55,bumpMap:map,bumpScale:.006}))
 board.rotation.x=-Math.PI/2;board.receiveShadow=true;scene.add(board)
 const curve=[]
 for(let i=0;i<=24;i++){
  const a=Math.PI*i/24
  curve.push(new T.Vector2(.485*Math.sin(a),-.188*Math.cos(a)*(1+.16*Math.sin(a)**2)))
 }
 const geometry=new T.LatheGeometry(software?curve.filter((_,i)=>i%2===0):curve,software?40:60)
 const detail=texture(512)
 const grain=detail.createImageData(512,512)
 for(let i=0;i<grain.data.length;i+=4){
  const n=165+Math.random()*90
  grain.data.set([n,n,n,255],i)
 }
 detail.putImageData(grain,0,0)
 const pores=new T.CanvasTexture(detail.canvas)
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.repeat.set(3,1)
 const slate=new T.MeshPhysicalMaterial({color:0x101114,roughness:.205,roughnessMap:pores,bumpMap:pores,bumpScale:.00013,clearcoat:.13,clearcoatRoughness:.24})
 const ivory=new T.MeshPhysicalMaterial({color:0xfff8ec,roughness:.37,clearcoat:.24,clearcoatRoughness:.22})
 ivory.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n local=position;')
  shader.fragmentShader='varying vec3 local;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float u=local.x+local.y*.16+local.z*.21;
  float v=sin(u*212.+.8*sin(u*39.)+local.z*.55);
  diffuseColor.rgb*=1.-.065*pow(max(v,0.),3.)-.03*cos(u*340.);
  `)
 }
 const shade=texture(128),grad=shade.createRadialGradient(64,64,3,64,64,63)
 grad.addColorStop(0,'#100500');grad.addColorStop(.55,'#190800bf');grad.addColorStop(1,'#18080000')
 shade.fillStyle=grad;shade.fillRect(0,0,128,128)
 const contact=new T.MeshBasicMaterial({map:surface(shade),transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry(1.3,1.3)
 const dummy=new T.Object3D()
 for(const [codes,material] of [[b,slate],[w,ivory]]){
  const set=new T.InstancedMesh(geometry,material,codes.length)
  const under=new T.InstancedMesh(plane,contact,codes.length)
  codes.forEach((code,i)=>{
   const x=code.charCodeAt(0)-106,z=code.charCodeAt(1)-106
   dummy.position.set(x,.188,z);dummy.rotation.set(0,i,0);dummy.updateMatrix()
   set.setMatrixAt(i,dummy.matrix)
   dummy.position.y=.003;dummy.rotation.set(-Math.PI/2,0,0);dummy.updateMatrix()
   under.setMatrixAt(i,dummy.matrix)
  })
  set.castShadow=set.receiveShadow=true;scene.add(set,under)
 }
 const move=new T.Mesh(geometry,slate),shadow=new T.Mesh(plane,contact.clone())
 move.castShadow=move.receiveShadow=true
 shadow.rotation.x=-Math.PI/2;scene.add(move,shadow)
 // Depth-aware lens blur, rendered only when the view changes.
 const target=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,samples:software?0:2,depthTexture:new T.DepthTexture(1,1)})
 const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={frame:{value:target.texture},depth:{value:target.depthTexture},focus:{value:9},pixel:{value:new T.Vector2()}}
 const shader=new T.ShaderMaterial({uniforms,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D frame,depth;
 uniform vec2 pixel;
 uniform float focus;
 void main(){
  float d=10./(40.-texture2D(depth,v).x*39.75);
  float blur=min(1.,max(0.,abs(d-focus)-.19)*.61);
  vec3 c=texture2D(frame,v).rgb;
  if(blur>.025){
   for(int i=1;i<=16;i++){
    float a=float(i)*2.39996;
    c+=texture2D(frame,v+pixel*blur*sqrt(float(i))*vec2(cos(a),sin(a))).rgb;
   }
   c/=17.;
  }
  c*=1.-.88*dot(v-.5,v-.5);
  c*=1.-.68*smoothstep(focus+.7,focus+4.,d);
  c+=.006*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 let mobile,progress=0,previous=0,lastWidth,lastHeight
 const motion={entry:reduced?0:1,pan:0,lift:0,glint:0}
 if(software) motion.entry=0
 // Coalesce updates while the GPU is busy. Keep the latest camera position.
 let fence,pending,restore,fast=false
 function resolution(low){
  if(low===fast)return
  fast=low
  const factor=low?.56:1
  target.setSize(Math.round(canvas.width*factor),Math.round(canvas.height*factor))
 }
 function duringMotion(){
  if(software){
   resolution(true)
   clearTimeout(restore)
   restore=setTimeout(()=>{resolution(false);render()},420)
  }
  render()
 }
 function render(){
  if(pending)return
  if(fence){
   const status=gl.clientWaitSync(fence,0,0)
   if(status===gl.TIMEOUT_EXPIRED){
    pending=requestAnimationFrame(()=>{pending=0;render()})
    return
   }
   gl.deleteSync(fence)
  }
  const p=reduced?.7:progress,approach=ease(p/.6),exit=ease((p-.7)/.3)
  const opening=1-approach
  const intro=motion.entry*opening
  const travel=ease(p/.48)
  const angle=.52+.65*Math.sin(Math.PI*approach)-.31*approach-.64*exit+.32*intro+motion.pan*opening
  const tilt=(mobile?.46:.34)+.18*approach-.24*exit-.085*intro+motion.lift*opening
  const distance=(mobile?5.25:4.15)+1.85*Math.sin(travel*Math.PI)+.73*approach-1.6*exit-.78*intro
  const side=(mobile?-.08:-.91)*(1-travel)+exit*.64
  const forward=(mobile?-.97:-.21)*(1-travel)+exit*.5
  const dx=Math.sin(angle),dz=Math.cos(angle)
  const x=travel+side*dz+forward*dx,z=4-3*travel-side*dx+forward*dz
  scene.environmentRotation.y=.37+.76*intro-.8*approach+.18*motion.glint
  light.position.x=-3.4-1.1*intro+1.6*approach+.32*motion.glint
  light.target.position.set(x+.6,0,z)
  camera.position.set(x+dx*distance*Math.cos(tilt),distance*Math.sin(tilt),z+dz*distance*Math.cos(tilt))
  camera.lookAt(x,0,z)
  camera.rotateZ(-.065*opening+.11*exit)
  const t=Math.max(0,Math.min(1,(p-.055)/.505))
  const height=(mobile?3.12:2.24)*(1-t**1.18)+(p>.56&&p<.605?.027*Math.sin((p-.56)*Math.PI/.045):0)
  move.position.set(1,.188+height,1)
  move.rotation.z=height*.11
  move.rotation.x=-height*.16
  shadow.position.set(1+height*.55,.004,1+height*.4)
  shadow.material.opacity=Math.exp(-height*3.7)
  shadow.scale.setScalar(1+height)
  uniforms.focus.value=distance-.3+(mobile?-.78:-.12)*opening+.83*intro-.45*Math.sin(approach*Math.PI)
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(post,lens)
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
 }
 function resize(){
  const W=stage.clientWidth,H=stage.clientHeight
  if(lastWidth===W&&lastHeight===H)return
  lastWidth=W;lastHeight=H
  const budget=software?640000:W<800?1150000:2100000
  const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(budget/(W*H)))
  mobile=W/H<=.9
  camera.aspect=W/H;camera.fov=mobile?36:29;camera.updateProjectionMatrix()
  renderer.setSize(W*ratio,H*ratio,false)
  target.setSize(canvas.width,canvas.height)
  uniforms.pixel.value.set(.00255*H/W,.00255)
  render()
 }
 resize()
 new ResizeObserver(resize).observe(stage)
 if(!reduced){
  if(!software&&scrollY<3){
   const start=performance.now()
   function enter(now){
    motion.entry=(1-Math.min(1,Math.max(0,now-start)/2950))**2
    render()
    if(motion.entry>0)requestAnimationFrame(enter)
   }
   requestAnimationFrame(enter)
  }
  else motion.entry=0
  if(!software && matchMedia('(pointer:fine)').matches){
   const drift=(pan,lift)=>gsap.to(motion,{pan,lift,duration:1.4,ease:'power2.out',overwrite:'auto',onUpdate:render})
   addEventListener('pointermove',e=>{
    if(progress<.2)drift((e.clientX/innerWidth-.5)*.11,(e.clientY/innerHeight-.5)*.052)
   })
   document.addEventListener('pointerleave',()=>drift(0,0))
  }
  if(!software){
   gsap.to(motion,{glint:1,duration:4.5,ease:'sine.inOut',yoyo:true,repeat:1,onUpdate:()=>{if(motion.entry===0&&progress<.01&&!document.hidden)render()}})
  }
  document.documentElement.classList.add('cinematic')
  ScrollTrigger.refresh()
  const timeline=gsap.timeline({scrollTrigger:{trigger:'#opening',start:'top top',end:'bottom bottom',scrub:software?true:.38}})
  const meter=playback(timeline.scrollTrigger)
  timeline.to({p:0},{p:1,duration:1,ease:'none',onUpdate:function(){
   progress=this.progress();meter(progress)
   if(previous<.56&&progress>=.56)strike()
   previous=progress;if(progress<.999)duringMotion()
  }},0).fromTo('#player',{opacity:0},{opacity:1,duration:.19},.81).to('.name,header,.scroll',{opacity:0,y:-68,duration:.21,ease:'power1.out'},0)
   .to('.shade',{opacity:.24,duration:.32},0)
   .fromTo('#player figure',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.17,ease:'power2.out'},.82)
   .fromTo('#player article',{y:45},{y:0,duration:.16},.84)
   .to('.notation',{opacity:1,y:-8,duration:.09},.53)
   .to('.notation,.transport',{autoAlpha:0,duration:.1},.74)
   .to('.stage',{opacity:0,yPercent:-24,duration:.3,ease:'power1.in'},.7)
   .to('.backdrop',{opacity:.105,filter:'blur(8px)',duration:.27,ease:'power1.inOut'},.73)
 }
}
build().catch(error=>{console.warn(error);document.documentElement.classList.remove("cinematic");canvas.hidden=true;qs('#opening').style.height='100svh';sound.hidden=true})
