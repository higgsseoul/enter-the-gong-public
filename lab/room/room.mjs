import {createGongMix,scoreKey} from '../../space/enter-the-gong/theme-review/gong.mjs?v=20261224180130138';
import {rooms,words} from './words.mjs?v=20261224180130138';
const $=id=>document.getElementById(id),canvas=$('view'),calm=matchMedia('(prefers-reduced-motion: reduce)');
let lang='ko';try{lang=localStorage.getItem('gong-language')||'ko'}catch{}
const L=words[lang]??words.ko;document.documentElement.lang=words[lang]?lang:'ko';
const VOID=14;
const views={
 sound:{src:'/photos/bbd55795c650530a4cbcc26771815b3a8e248d52930c4f23062ac19e8f1b9685.jpg',focus:[.5,.7]},
 silence:{src:'/photos/a8ad67887f5dcacd3abce5f4bf87ee91db9da252aea024500be7792274bab053.jpg',focus:[.34,.55]}, // an instrument held, not played
};
let room='sound',touched=0,answered=false,readyAt=0;

// ---- gong
let audio,mix,loading,muted=false;
try{muted=localStorage.getItem('etg.audio.muted')==='1'}catch{}
const label=()=>{const on=!muted&&!!mix;$('sound').textContent=on?L.off:L.on;$('sound').setAttribute('aria-pressed',String(on))};
async function wake(){
 if(muted)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  const run=audio.resume();
  loading??=fetch('/space/enter-the-gong/theme-review/audio/giant-gong-long.mp3').then(r=>{if(!r.ok)throw Error('gong');return r.arrayBuffer()}).then(b=>audio.decodeAudioData(b));
  const [,sample]=await Promise.all([run,loading]);
  if(!muted&&!mix){mix=createGongMix(audio,sample,{pitch:-12,weight:.91,space:.91,tail:30,sustain:true,key:scoreKey});mix.quiet(room==='silence'?1:0)}
 }catch{loading=null}
 label();
}
function ring(x,y){
 if(room!=='sound')return;
 const reach=Math.min(1,Math.hypot(x-.5,y-.5)*1.7);
 mix?.hit(x,undefined,{power:.74,rate:reach>.62?1.5:1,hz:1100*Math.pow(4.4,reach),clear:true});
}
$('sound').onclick=async()=>{
 if(mix&&!muted){muted=true;mix.mute();mix=null;label()}else{muted=false;await wake()}
 try{localStorage.setItem('etg.audio.muted',muted?'1':'0')}catch{}
};
document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume()});

// ---- picture
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
const vertex=`#version 300 es
out vec2 at;void main(){at=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(at*2.-1.,0.,1.);at.y=1.-at.y;}`;
const fragment=`#version 300 es
precision highp float;
uniform sampler2D pic;uniform vec4 fit,rip[6];uniform vec2 view;uniform float time,ring,still,shown;
in vec2 at;out vec4 color;
vec3 img(vec2 p){return texture(pic,clamp(p,.002,.998)*fit.xy+fit.zw).rgb;}
void main(){
 float a=view.x/view.y;vec2 push=vec2(0.);float light=0.;
 // Each strike travels outward; what is still ringing keeps the whole picture trembling.
 for(int i=0;i<6;i++){vec4 r=rip[i];if(r.w<=0.)continue;
  vec2 e=(at-r.xy)*vec2(a,1.);float d=length(e)+.0001,f=d-r.z*.42;
  float w=sin(f*52.)*exp(-f*f*70.)*r.w*exp(-r.z*.75)*smoothstep(0.,.12,r.z);light+=w;push+=e/d*w;}
 vec2 q=(at-vec2(.5,.62))*vec2(a,1.);float d=length(q);
 vec2 o=(push*.034+q/(d+.05)*sin(d*70.-time*9.)*ring*.0035)*(1.-still);o.x/=a;
 vec3 c=vec3(img(at-o*1.16).r,img(at-o).g,img(at-o*.86).b);
 c=mix(c,c*c*(3.-2.*c),.35)*.92+vec3(1.,.72,.4)*max(0.,light)*.34;
 vec2 e=min(at,1.-at);float v=smoothstep(0.,.2,e.y)*smoothstep(0.,.16,e.x*a);v*=v*(3.-2.*v)*shown;
 color=vec4(mix(vec3(.027,.02,.039),c,v),1.);
}`;
let at={};
function build(){
 const p=gl.createProgram();
 for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(p,s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);gl.bindVertexArray(gl.createVertexArray());at={};
 for(const n of ['fit','rip','view','time','ring','still','shown'])at[n]=gl.getUniformLocation(p,n);
}
function open(view){
 return view.ready??=(async()=>{
  const im=new Image();im.src=view.src;await im.decode();
  const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
  c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  view.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,view.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  view.aspect=c.width/c.height;
 })().catch(e=>{view.ready=null;throw e});
}
function cover({aspect,focus:[fx,fy]}){
 const a=canvas.width/canvas.height,x=Math.min(1,a/aspect),y=Math.min(1,aspect/a);
 return [x,y,Math.min(1-x,Math.max(0,fx-x/2)),Math.min(1-y,Math.max(0,fy-y/2))];
}
const waves=[];
const wave=(x,y,power)=>{waves.unshift({x,y,power,age:0});waves.length=Math.min(6,waves.length)};

// ---- touch
let finger=null;
canvas.addEventListener('pointerdown',e=>{
 if(finger||e.button!==0)return;canvas.setPointerCapture(e.pointerId);
 const b=canvas.getBoundingClientRect();finger={id:e.pointerId,x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height,due:!mix};
 touched||=performance.now();
 if(room==='sound'){wave(finger.x,finger.y,1);if(mix)ring(finger.x,finger.y)}
});
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,async e=>{
 if(finger?.id!==e.pointerId)return;const {x,y,due}=finger;finger=null;
 if(k==='pointerup'&&due&&!muted){await wake();ring(x,y)} // sound opens when the finger lifts
});

// ---- rooms
async function enter(next,push){
 room=rooms.includes(next)?next:'sound';const t=L[room],other=rooms[1-rooms.indexOf(room)];
 if(push)history.replaceState(null,'','#'+room);
 $('ask').textContent=t.ask;$('how').textContent=t.how;$('found').textContent='';$('found').classList.remove('on');
 $('other').textContent=L[other].ask+' →';$('other').onclick=()=>enter(other,true);$('back').textContent=L.back;
 canvas.setAttribute('role','button');canvas.setAttribute('aria-label',t.ask);canvas.tabIndex=0;canvas.dataset.room=room;
 waves.length=0;touched=0;answered=false;readyAt=0;$('error').textContent='';mix?.quiet(room==='silence'?1:0);
 try{await open(views[room]);if($('ask').textContent===t.ask)readyAt=performance.now()}catch{$('error').textContent=L.fail}
 open(views[other]).catch(()=>{});
}
canvas.addEventListener('keydown',async e=>{
 if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();touched||=performance.now();
 if(room==='sound'){wave(.5,.6,1);if(!mix)await wake();ring(.5,.6)}
});
addEventListener('hashchange',()=>{if(location.hash.slice(1)!==room)enter(location.hash.slice(1))});
function answer(){answered=true;$('found').textContent=L[room].found;requestAnimationFrame(()=>requestAnimationFrame(()=>$('found').classList.add('on')))}

function resize(){
 const b=canvas.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,innerWidth<900?2:1.5);
 canvas.width=Math.max(1,Math.round(b.width*k));canvas.height=Math.max(1,Math.round(b.height*k));
}
let last=0,loud=0;const data=new Float32Array(24);
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-last)/1000||0);last=now;const view=views[room];
 if(!readyAt||!view.tex)return;
 // The first answer comes while the gong is still ringing; the second only after the Void has passed.
 if(!answered&&touched&&now-touched>(room==='sound'?2600:VOID*1000))answer();
 for(const w of waves)w.age+=dt;while(waves.length&&waves.at(-1).age>7)waves.pop();
 if(room==='sound'&&!touched&&!calm.matches&&now-readyAt>3500&&!waves.length)wave(.5,.55,.4); // a silent hint
 loud+=((room==='sound'&&mix?mix.level():0)-loud)*.3;
 data.fill(0);waves.forEach((w,i)=>data.set([w.x,w.y,w.age,w.power],i*4));
 gl.viewport(0,0,canvas.width,canvas.height);gl.bindTexture(gl.TEXTURE_2D,view.tex);
 gl.uniform4fv(at.fit,cover(view));gl.uniform4fv(at.rip,data);gl.uniform2f(at.view,canvas.width,canvas.height);
 gl.uniform1f(at.time,now/1000%1000);gl.uniform1f(at.ring,Math.min(1,loud));gl.uniform1f(at.still,calm.matches||room==='silence'?1:0);
 gl.uniform1f(at.shown,calm.matches?1:Math.min(1,(now-readyAt)/1800));
 gl.drawArrays(gl.TRIANGLES,0,3);canvas.dataset.ring=loud.toFixed(3);
}
if(gl){
 build();new ResizeObserver(resize).observe(canvas);resize();requestAnimationFrame(frame);
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{for(const v of Object.values(views)){v.ready=null;v.tex=null}build();enter(room)});
}else $('error').textContent=L.fail;
label();enter(location.hash.slice(1)||'sound');
