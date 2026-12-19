import * as T from './engine.js'
import {position,xy,record} from './score.js'

const vert=`
varying vec3 world,normalWorld,local;
void main(){
 local=position;
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 normalWorld=mat3(m)*normal;
 vec4 point=m*vec4(position,1.);
 world=point.xyz;
 gl_Position=projectionMatrix*viewMatrix*point;
}`

const common=`
varying vec3 world,normalWorld,local;
uniform float timeLight,lightUp,finale,height,reveal;
uniform vec3 centre;
float rand(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(rand(a),rand(a+vec2(1,0)),b.x),mix(rand(a+vec2(0,1)),rand(a+1.),b.x),b.y);
}
float pool(){
 vec2 d=world.xz-centre.xz;
 float slit=d.x*.48+d.y*.88;
 return .07+1.14*exp(-.105*dot(d,d)-.6*slit*slit);
}
const vec3 amber=vec3(1.,.693,.38);
`
const timber=common+`
uniform sampler2D occlusion;
void main(){
 vec2 p=world.xz;
 vec2 uv=(p+.95)/19.9;
 float s=texture2D(occlusion,vec2(uv.x,1.-uv.y)).r;
 vec2 grid=abs(fract(p+.5)-.5);
 float line=min(grid.x,grid.y);
 float gridInk=1.-smoothstep(.007,.009+fwidth(line),line);
 vec2 star=mod(p,6.)-3.;
 gridInk=max(gridInk,1.-smoothstep(.065,.07+fwidth(star.y),length(star)));
 float bend=noise(p*vec2(1.7,.34))*.13+noise(p*vec2(8.,.44))*.017;
 float x=p.x+bend;
 float grain=noise(vec2(36.*x,p.y*.82))*.3+noise(vec2(x*132.,p.y*5.))*.14;
 float fibre=noise(vec2(x*235.,p.y*34.));
 float rings=pow(abs(sin(x*26.+noise(p*1.6)*.6)),9.);
 float patina=.73+grain+.12*fibre-.155*rings+.10*rand(floor(p*670.));
 vec3 base=mix(vec3(.44,.195,.061),vec3(.01,.004,.002),gridInk*.99);
 vec2 delta=p-vec2(10.)-vec2(.36,.79)*height;
 float shape=length(delta*vec2(1.,.8));
 float drop=(1.-smoothstep(.16,.71+.54*height,shape))*.985*exp(-height*1.05);
 vec3 ray=normalize(cameraPosition-world);
 float g=pow(1.-ray.y,3.);
 float glint=g*(.18+grain*.36)*(.52+fibre*.6);
 vec3 c=(base*patina+amber*glint)*pool()*s*(1.-drop);
 float halo=exp(-.51*dot(p-centre.xz,p-centre.xz));
 c*=lightUp*reveal*reveal*(.024+.59*halo);
 gl_FragColor=vec4(c,1.);
}`
const stone=common+`
uniform float shell,backgroundStone;
float panel(float a,float size,float edge){return 1.-smoothstep(size,size+edge,abs(a));}
void main(){
 vec3 n=normalize(normalWorld);
 vec3 eye=normalize(cameraPosition-world);
 float cosine=max(dot(n,eye),0.);
 float fresnel=.038+.962*pow(1.-cosine,5.);
 vec3 ray=reflect(-eye,n);
 float a=atan(ray.x,ray.z)+timeLight;
 vec3 L=normalize(vec3(-.84,.85,-.75));
 float diffuse=max(0.,dot(n,L));
 float grain=rand(floor(local.xz*1450.))+rand(floor(local.xy*1678.))-1.;
 float rough=.119+.002*grain+.14*shell;
 float key=panel(sin((a+2.32)*.5),.14,rough)*panel(ray.y-.52,.052,rough*1.35);
 float ribbon=panel(sin((a-1.82)*.5),.31,rough)*panel(ray.y-.29,.014,rough*1.0);
 float crown=panel(sin((a+1.16)*.5),.23,rough*1.65)*panel(ray.y-.73,.13,rough*2.);
 float kick=exp(-18.*pow(abs(sin(.5*(a-2.85))),2.)-78.*pow(abs(ray.y-.47),2.));
 float window=exp(-22.*pow(abs(sin(.5*(a+2.55))),2.)-16.*pow(abs(ray.y-.54),2.));
 vec3 studio=key*vec3(4.,3.84,3.55)+ribbon*amber*3.1+crown*vec3(1.5,1.52,1.55)+kick*amber*4.+window*vec3(3.2,3.1,2.88);
 studio+=vec3(.15,.16,.18)*smoothstep(.2,.82,ray.y);
 float striation=180.*(local.x+.14*local.y+.3*local.z)+2.*noise(local.xz*12.);
 float pearl=.95+.04*sin(striation)+.023*sin(2.2*striation);
 vec3 body=mix(vec3(.006,.006,.007)*(.6+diffuse*1.45),vec3(1.,.915,.76)*(.3+.81*diffuse+.14*(1.-cosine))*pearl,shell);
 float bounce=clamp(-ray.y,0.,1.);
 vec3 light=studio*(.84+.16*lightUp)*(.85+.035*grain)*min(.37,fresnel);
 vec3 c=(body+amber*bounce*.021)*lightUp+light;
 c*=smoothstep(-.05,.13,world.y)*.86+.14;
 c*=mix(.45+.46*pool(),.9,finale);
 c*=1.+grain*(.018+.038*(1.-shell));
 if(backgroundStone>.5)c*=pow(reveal,4.)*(.018+.18*exp(-.7*dot(world.xz-centre.xz,world.xz-centre.xz)));
 gl_FragColor=vec4(c,1.);
}`

// Analytic occlusion and penumbra baked once for the fixed game position.
function shadeMap(stones){
 const c=document.createElement('canvas')
 c.width=c.height=2048
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,2048,2048)
 g.scale(2048/19.9,2048/19.9)
 function shade(x,y,r,inner,alpha){
  const grad=g.createRadialGradient(x,y,inner,x,y,r)
  grad.addColorStop(0,'rgba(0,0,0,'+alpha+')');grad.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
 }
 for(const s of stones.keys()){
  const [x,y]=xy(s)
  g.save();g.translate(x+.95,y+.95)
  shade(0,0,.68,.05,.97)
  shade(0,0,.39,.17,.98)
  g.rotate(.8);g.scale(1.36,1)
  shade(.21,0,.59,.32,.78)
  g.restore()
 }
 return new T.CanvasTexture(c)
}
const clamp=v=>Math.min(1,Math.max(0,v))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export function studio(canvas){
 const r=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
 const gl=r.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const cpu=!!info&&/swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 r.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,45)
 const stones=position(102)
 const shared={reveal:{value:0},centre:{value:new T.Vector3()},lightUp:{value:1},timeLight:{value:0},height:{value:4},finale:{value:0}}
 function material(code,extra){
  return new T.ShaderMaterial({vertexShader:vert,fragmentShader:code,uniforms:{...shared,...extra}})
 }
 const face=new T.Mesh(new T.PlaneGeometry(19.9,19.9),material(timber,{occlusion:{value:shadeMap(stones)}}))
 face.rotation.x=-Math.PI/2;face.position.set(9,0,9);scene.add(face)
 const outline=[]
 for(let i=0;i<=32;i++){
  const t=Math.PI*i/32
  outline.push(new T.Vector2(.482*Math.sin(t),-.182*Math.cos(t)*(1+.23*Math.sin(t)**2)))
 }
 const lens=new T.LatheGeometry(outline,72)
 const fixtures=new T.Group()
 for(let shade=0;shade<2;shade++){
  const batch=[...stones].filter(pair=>pair[1]===shade)
  const set=new T.InstancedMesh(lens,material(stone,{shell:{value:shade},backgroundStone:{value:1}}),batch.length)
  const pivot=new T.Object3D()
  batch.forEach(([s],i)=>{
   const [x,z]=xy(s)
   pivot.position.set(x,.182,z)
   pivot.rotation.y=i*1.29;pivot.updateMatrix();set.setMatrixAt(i,pivot.matrix)
  })
  fixtures.add(set)
 }
 const player=new T.Mesh(lens,material(stone,{shell:{value:0},backgroundStone:{value:0}}))
 scene.add(fixtures,player)
 const [u,v]=xy(record[102])
 const frame=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const film={rgb:{value:frame.texture},zmap:{value:frame.depthTexture},focus:{value:3},radius:{value:new T.Vector2()},iris:{value:0}}
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:film,
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 p;uniform sampler2D rgb,zmap;uniform float focus,iris;uniform vec2 radius;
 void main(){
  float d=4.5/(45.-44.9*texture2D(zmap,p).r);
  float blur=clamp((abs(d-focus)-.18)*1.12*focus/d,0.,1.);
  vec3 c=texture2D(rgb,p).rgb;
  if(blur>.01){
   for(int j=1;j<=20;j++){
    float a=2.4*float(j);
    c+=texture2D(rgb,p+radius*sqrt(float(j))*blur*vec2(cos(a),sin(a))).rgb;
   }
   c/=21.;
  }
  c*=1.-.86*smoothstep(focus+.4,focus+3.3,d);
  c*=1.-smoothstep(.07,.77,length((p-.5)*vec2(.95,1.22)))*.9;
  c*=mix(.02,1.,smoothstep(.0,.54,iris));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }` })))
 let portrait,raf=0,fence,state
 function fit(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const ratio=Math.min(1.8,devicePixelRatio,Math.sqrt((cpu?670000:2200000)/(w*h)))
  portrait=w/h<.94
  r.setSize(w*ratio,h*ratio,false)
  camera.aspect=w/h
  film.radius.value.set(.0025*h/w,.0025)
  frame.setSize(canvas.width,canvas.height)
 }
 fit()
 function draw(){
  raf=0
  if(fence){
   if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){raf=requestAnimationFrame(draw);return}
   gl.deleteSync(fence)
  }
  const {p,entry,end,pan,lift}=state
  // Follow the same stone from the opening reflection down to Black 103.
  const approach=smooth(p/.61),orbit=smooth((p-.70)/.3)
  const descent=clamp(p/.61)
  const settle=.012*Math.sin(Math.PI*clamp((p-.61)/.042))
  const h=end?0:(portrait?1.84:1.55)*(1-descent**1.32)+settle+.36*(1-entry)
  player.position.set(u,.182+h,v)
  player.rotation.z=end?0:.042*h*(1-entry+.32*Math.sin(p*8))
  player.rotation.x=end?0:-.012*h
  const reveal=smooth((p-.045)/.51)
  fixtures.visible=face.visible=!end&&reveal>0
  shared.reveal.value=reveal
  shared.finale.value=Number(end)
  shared.height.value=h
  shared.centre.value.set(u,0,v)
  camera.fov=portrait?38:29
  camera.updateProjectionMatrix()
  if(end){
   camera.position.set(u,1.36,v+(portrait?4.7:3.4))
   camera.lookAt(u,-.1,v)
   shared.timeLight.value=.25
   shared.lightUp.value=.42
   film.focus.value=portrait?4.64:3.32
  }else{
   const distance=(portrait?4.25:3.42)+.93*approach-.4*orbit-.19*(1-entry)
   const bearing=.46*approach+.66*orbit-.14*(1-entry)+pan
   const elevation=.302+.208*approach-.14*orbit+lift
   const framing=-(portrait?.49:.29)*(1-approach)+.12*approach
   const targetY=.182+h+framing-.19*(1-entry)
   const lateral=distance*Math.cos(elevation)
   camera.position.set(u+Math.sin(bearing)*lateral,targetY+distance*Math.sin(elevation),v+Math.cos(bearing)*lateral)
   camera.lookAt(u,targetY,v)
   shared.timeLight.value=.25+1.15*(1-entry)-.8*approach+.58*orbit+pan*2
   shared.lightUp.value=.42*smooth(entry)+.47*reveal
   film.focus.value=distance-.24+framing*Math.sin(elevation)
  }
  film.iris.value=entry
  r.setRenderTarget(frame);r.render(scene,camera)
  r.setRenderTarget(null);r.render(screen,flat)
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
 }
 const update=values=>{state=values;if(!raf)raf=requestAnimationFrame(draw)}
 const observer=new ResizeObserver(()=>{fit();if(state)update(state)})
 observer.observe(canvas)
 return {update,cpu}
}
