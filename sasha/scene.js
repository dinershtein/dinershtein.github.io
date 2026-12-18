// European Championship 2014, round 3. Position after White 102.
const b = ['pr', 'fq', 'kq', 'nq', 'ep', 'fp', 'cn', 'jn', 'dm', 'cl', 'el', 'il', 'jl', 'dk', 'ek', 'hk', 'cj', 'fi', 'hi', 'eh', 'gh', 'bg', 'fg', 'ig', 'jg', 'ef', 'gf', 'hf', 'jf', 'lf', 'qf', 'ce', 'ee', 'cd', 'dd', 'fd', 'gd', 'jd', 'kd', 'ld', 'md', 'od', 'cc', 'gc', 'ic', 'jc', 'lc', 'qc', 'bb', 'db', 'ea']
const w = ['dq', 'eq', 'qq', 'dp', 'kp', 'pp', 'qn', 'bm', 'cm', 'bl', 'hl', 'kl', 'bk', 'ck', 'ik', 'jk', 'bj', 'di', 'ii', 'bh', 'dh', 'hh', 'ih', 'dg', 'eg', 'hg', 'df', 'if', 'de', 'ie', 'ke', 'ne', 'ed', 'id', 'nd', 'dc', 'ec', 'fc', 'kc', 'mc', 'oc', 'eb', 'fb', 'gb', 'hb', 'ib', 'jb', 'kb', 'lb']
import * as T from './lib.js'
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
if(!reduced)for(const el of document.querySelectorAll('#game article')){
 gsap.from(el,{y:38,opacity:0,duration:.85,scrollTrigger:{trigger:el,start:'top 94%'}})
}
// Floating-point studio environment with a warm window, overhead bounce and a rim strip.
function environment(){
 const data=new Float32Array(512*256*4)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
  const a=(i/512-.5)*Math.PI*2,e=(j/256-.5)*Math.PI
  const x=Math.cos(a)*Math.cos(e),y=Math.sin(e),z=Math.sin(a)*Math.cos(e)
  const key=Math.exp(-((x+.73)**2*12+(y-.5)**2*38+(z+.44)**2*6))*15
  const rim=Math.exp(-((x-.6)**2*5+(y-.22)**2*180+(z+.77)**2*12))*6
  const ambient=.08+.16*Math.max(y,0)+.16*Math.max(-y,0)
  data.set([ambient+key+rim,ambient*.88+key*.82+rim*.59,ambient*.77+key*.6+rim*.34,1],(j*512+i)*4)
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
async function build(){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.25,40)
 scene.environment=environment()
 scene.environmentIntensity=.66
 const light=new T.SpotLight(0xffdeac,360,32,.87,1,2)
 light.position.set(-4,6,-6);light.target.position.set(1,0,1)
 light.castShadow=true;light.shadow.mapSize.set(2048,2048)
 light.shadow.bias=-.00015;light.shadow.normalBias=.008;light.shadow.camera.near=3
 scene.add(light,light.target,new T.HemisphereLight(0xfff6e8,0xffd5a5,.78))
 const img=new Image()
 img.src='grain.webp';await img.decode()
 const wood=texture(3072)
 wood.drawImage(img,0,0,3072,3072)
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
 const board=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({map,color:0xd3a47e,roughness:.67,bumpMap:map,bumpScale:.0018}))
 board.rotation.x=-Math.PI/2;board.receiveShadow=true;scene.add(board)
 const curve=[]
 for(let i=0;i<=24;i++){
  const a=Math.PI*i/24
  curve.push(new T.Vector2(.485*Math.sin(a),-.188*Math.cos(a)*(1+.16*Math.sin(a)**2)))
 }
 const geometry=new T.LatheGeometry(curve,52)
 const shell=texture(1024)
 for(let j=0;j<1024;j++){
  const k=231+4*Math.sin(j*.39)+2*Math.cos(j*.85)+3*Math.sin(j*.07)
  shell.fillStyle='rgb('+k+','+(k-4)+','+(k-13)+')';shell.fillRect(0,j,1024,1)
 }
 const slate=new T.MeshStandardMaterial({color:0x121113,roughness:.25})
 const ivory=new T.MeshPhysicalMaterial({map:surface(shell),roughness:.34,clearcoat:.32,clearcoatRoughness:.29})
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
 const target=new T.WebGLRenderTarget(1,1,{samples:2,depthTexture:new T.DepthTexture(1,1)})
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
  float blur=min(1.,max(0.,abs(d-focus)-.27)*.46);
  vec3 c=texture2D(frame,v).rgb;
  if(blur>.025){
   for(int i=1;i<=16;i++){
    float a=float(i)*2.39996;
    c+=texture2D(frame,v+pixel*blur*sqrt(float(i))*vec2(cos(a),sin(a))).rgb;
   }
   c/=17.;
  }
  c*=1.-.88*dot(v-.5,v-.5);
  c*=1.-.55*smoothstep(focus+1.,focus+5.,d);
  c+=.006*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 let mobile,progress=0,previous=0,lastWidth,lastHeight
 const gl=renderer.getContext()
 const ext=gl.getExtension("WEBGL_debug_renderer_info")
 const software=ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const motion={entry:reduced?0:1,pan:0,lift:0}
 if(software) motion.entry=0
 function render(){
  const p=reduced?.7:progress,approach=ease(p/.6),exit=ease((p-.7)/.3)
  const opening=1-approach
  const intro=motion.entry*opening
  const angle=1.14-.76*approach-.42*exit+.16*intro+motion.pan*opening
  const tilt=(mobile?.46:.39)+.15*approach-.16*exit-.04*intro+motion.lift*opening
  const distance=(mobile?7.3:6.25)-1.12*approach-.9*exit+.72*intro
  const side=(mobile?-.88:-1.68)*opening+exit*1.12
  const forward=(mobile?-1.6:-.86)*opening+exit*.96
  const dx=Math.sin(angle),dz=Math.cos(angle)
  const x=1+side*dz+forward*dx,z=1-side*dx+forward*dz
  camera.position.set(x+dx*distance*Math.cos(tilt),distance*Math.sin(tilt),z+dz*distance*Math.cos(tilt))
  camera.lookAt(x,0,z)
  camera.rotateZ(-.105*opening+.065*exit)
  const t=Math.max(0,Math.min(1,(p-.055)/.505))
  const height=(mobile?2.91:1.95)*(1-t**1.18)+(p>.56&&p<.605?.027*Math.sin((p-.56)*Math.PI/.045):0)
  move.position.set(1,.188+height,1)
  move.rotation.z=height*.075
  shadow.position.set(1+height*.55,.004,1+height*.4)
  shadow.material.opacity=Math.exp(-height*3.7)
  shadow.scale.setScalar(1+height)
  uniforms.focus.value=distance-.24+(mobile?-.68:.06)*opening+1.24*intro-.45*Math.sin(approach*Math.PI)
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(post,lens)
 }
 function resize(){
  const W=stage.clientWidth,H=stage.clientHeight
  if(lastWidth===W&&lastHeight===H)return
  lastWidth=W;lastHeight=H
  const budget=software?760000:W<800?1150000:2100000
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
    motion.entry=(1-Math.min(1,Math.max(0,now-start)/2250))**3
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
  document.documentElement.classList.add('cinematic')
  ScrollTrigger.refresh()
  const timeline=gsap.timeline({scrollTrigger:{trigger:'#opening',start:'top top',end:'bottom bottom',scrub:software?true:.38}})
  timeline.to({p:0},{p:1,duration:1,ease:'none',onUpdate:function(){
   progress=this.progress()
   if(previous<.56&&progress>=.56)strike()
   previous=progress;if(progress<.999)render()
  }},0).fromTo('#player',{opacity:0},{opacity:1,duration:.19},.81).to('.name,header,.scroll',{opacity:0,y:-68,duration:.21,ease:'power1.out'},0)
   .to('.shade',{opacity:.12,duration:.32},0)
   .to('.stage',{opacity:0,yPercent:-24,duration:.3,ease:'power1.in'},.7)
   .to('.backdrop',{opacity:.105,filter:'blur(8px)',duration:.27,ease:'power1.inOut'},.73)
 }
}
build().catch(error=>{console.warn(error);document.documentElement.classList.remove("cinematic");canvas.hidden=true;qs('#opening').style.height='100svh';sound.hidden=true})
