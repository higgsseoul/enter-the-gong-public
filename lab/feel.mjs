// The rooms you touch: wind, gong, void. The same grains stand as reeds, lie as sand on a gong, and close into one white point.
import {createGongMix,scoreKey} from '../space/enter-the-gong/theme-review/gong.mjs?v=20261226063032813';
const $=id=>document.getElementById(id),canvas=$('view'),dots=[...document.querySelectorAll('nav button')],calm=matchMedia('(prefers-reduced-motion: reduce)');
let tongue='ko';try{tongue=localStorage.getItem('gong-language')||'ko'}catch{}
const [NAMES,SOUND]={en:[['Wind','Gong','Void'],'Sound'],ja:[['風','銅鑼','空白'],'音'],'zh-Hans':[['风','锣','空'],'声音'],ru:[['Ветер','Гонг','Пустота'],'Звук']}[tongue]??[['바람','징','공백'],'소리'];
document.documentElement.lang=tongue;dots.forEach((d,i)=>d.setAttribute('aria-label',NAMES[i]));$('sound').setAttribute('aria-label',SOUND);
const WIND=0,GONG=1,VOID=2,GUSTS=8;
// Real figures of a round plate with a free rim: how many lines cross it, and how tightly the rings lie. Near the middle few, at the rim many.
const FIGURES=[[0,7.016],[1,8.536],[2,9.969],[3,11.346],[4,12.682],[5,13.987],[6,11.735]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(v,to,dt,rate)=>v+(to-v)*(1-Math.exp(-dt*rate));

// ---- sound
let audio,mix,wind,loading,muted=false;
try{muted=localStorage.getItem('etg.audio.muted')==='1'}catch{}
const label=()=>$('sound').setAttribute('aria-pressed',String(!muted&&!!mix));
function air(c){ // moving air: low breath, and a little of the dry leaves above it
 const n=c.sampleRate*6,b=c.createBuffer(2,n,c.sampleRate);
 for(let s=0;s<2;s++){const d=b.getChannelData(s);let v=0;for(let i=0;i<n;i++){v+=(Math.random()*2-1-v)*.22;d[i]=v}
  for(let i=0,k=c.sampleRate;i<k;i++){const f=i/k;d[i]=d[i]*Math.sqrt(f)+d[n-k+i]*Math.sqrt(1-f)}}
 const src=c.createBufferSource(),out=c.createGain(),low=c.createBiquadFilter(),leaf=c.createBiquadFilter(),leaves=c.createGain(),cut=c.createBiquadFilter();
 src.buffer=b;src.loop=true;src.loopEnd=5;low.type='lowpass';low.frequency.value=260;low.Q.value=-3;leaf.type='bandpass';leaf.frequency.value=1700;leaf.Q.value=.5;leaves.gain.value=0;cut.type='highpass';cut.frequency.value=70;out.gain.value=0;
 src.connect(low).connect(out);src.connect(leaf).connect(leaves).connect(out);out.connect(cut).connect(c.destination);src.start();
 return {blow(v,t=.25){const at=c.currentTime;out.gain.setTargetAtTime(.16+v*2.6,at,t);low.frequency.setTargetAtTime(230+v*560,at,t);leaves.gain.setTargetAtTime(v*v*.30,at,t)},
  rest(){out.gain.setTargetAtTime(0,c.currentTime,.7)},end(){out.gain.setTargetAtTime(0,c.currentTime,.05);src.stop(c.currentTime+.4)}};
}
async function wake(){
 if(muted||document.hidden)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});
  const run=audio.resume();
  loading??=fetch('/space/enter-the-gong/theme-review/audio/giant-gong-long.mp3').then(r=>{if(!r.ok)throw Error('gong');return r.arrayBuffer()}).then(b=>audio.decodeAudioData(b));
  const [,sample]=await Promise.all([run,loading]);
  if(!muted&&!mix){mix=createGongMix(audio,sample,{pitch:-12,weight:.91,space:.91,tail:30,sustain:true,key:scoreKey});wind=air(audio)}
 }catch{loading=null}
 label();
}
$('sound').onclick=async()=>{
 if(mix&&!muted){muted=true;mix.mute();wind.end();mix=wind=null;label()}else{muted=false;await wake()}
 try{localStorage.setItem('etg.audio.muted',muted?'1':'0')}catch{}
};
document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume()});

// ---- picture
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const COUNT=Math.min(innerWidth,innerHeight)<600?100000:160000,EYE=3.2;
const common=`#version 300 es
precision highp float;precision highp int;
const float PI=3.14159265,EYE=3.2;
uint mixer(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h(uint id,uint s){return float(mixer(id*31u+s*0x9e3779b9u)>>8)/16777216.;}
uniform float aspect,time,since,open_,loud,plate,reeds;uniform vec3 room;
uniform vec4 finger;`; // x, y, pressed 0..1, seconds held
const sim=common+`
in vec3 pos,vel;out vec3 p_,v_;
uniform float dt;uniform vec2 stir;uniform vec4 gust[${GUSTS}];uniform float dir[${GUSTS}];uniform vec4 figure;uniform vec2 turn;uniform int now_;uniform float jolt;
float J(float n,float x){float s=0.;for(int i=0;i<12;i++){float t=(float(i)+.5)*PI/12.;s+=cos(n*t-x*sin(t));}return s/12.;}
float still(vec2 q){return J(figure.x,figure.y*length(q))*cos(figure.x*(atan(q.y,q.x)-figure.z))*2.6;} // how far the metal moves here
vec3 reed(uint id,out float plume,out float push){
 uint k=uint(h(id,1u)*reeds)+7u;float far=pow(h(k,11u),1.15),D=mix(1.75,6.4,far),b=h(id,2u),c=h(id,3u);
 float x=(h(k,12u)-.5)*2.*(aspect+.35)*D/EYE,H=.60+.92*pow(h(k,13u),1.5);x+=.20*sin(x*2.3+D*1.7)+.13*sin(x*5.3-D*2.9);plume=step(.34,b);
 float u=plume>.5?.72+.28*c:.74*c;
 vec2 at=vec2(x,-.62+H*.7)*EYE/D; // where this reed is seen
 float lean=(h(k,14u)-.5)*.34+.10+.085*sin(time*.62+x*.9+D*.7)+.03*sin(time*1.9+h(k,15u)*6.3);push=0.;
 for(int i=0;i<${GUSTS};i++){vec4 g=gust[i];if(g.w<=0.)continue;
  float d=length(at-g.xy),front=g.z*.62,w=exp(-pow((d-front)/(.20+g.z*.12),2.))*smoothstep(0.,.10,g.z)+.55*exp(-d*d*9.)*exp(-g.z*2.);
  float a=g.w*exp(-g.z*.42);push+=abs(w*a);lean+=dir[i]*a*(w*1.15-.22*sin(max(0.,front-d)*7.)*exp(-max(0.,front-d)*1.6)*step(d,front));}
 float d=length(at-finger.xy),near_=exp(-d*d*13.)*finger.z;lean+=near_*clamp(stir.x*.55,-1.1,1.1)+near_*.30*sign(at.x-finger.x);push+=near_*min(1.,length(stir)*.5);
 lean=1.35*tanh(lean/1.35);
 float soft=plume*pow(sin(PI*pow(clamp((u-.70)/.30,0.,1.),.75)),.8);vec3 q=vec3(h(id,4u),h(id,5u),h(id,6u))-.5;
 float bow=lean*(.35+.65*u)+plume*.22*(u-.7)*sign(lean+.01);
 return vec3(x+H*u*sin(bow*u)+q.x*(.004+soft*.062)-soft*.05*h(id,10u)*sign(lean+.01)*step(.4,h(id,16u)),-.62+H*u*cos(bow*u)+q.y*(.004+soft*.05)-soft*.075*h(id,10u)*step(.4,h(id,16u)),EYE-D+q.z*(.01+soft*.06));
}
void main(){
 uint id=uint(gl_VertexID);float s=h(id,7u),s2=h(id,8u),s3=h(id,9u);vec3 p=pos,v=vel,home;float K,C;
 float settle=smoothstep(0.,3.2,since);vec3 noise=vec3(sin(time*.7+s*40.+p.y*3.),sin(time*.6+s2*40.+p.x*3.),sin(time*.5+s3*40.))*.5;
 if(now_==0){
  float plume,push;home=reed(id,plume,push);float loose=plume*step(.86,s)*min(1.,push*1.7);
  K=mix(.6,34.,settle)*(1.-.97*loose);C=mix(1.6,8.6,settle)*(1.-.80*loose);
  v+=loose*vec3(1.5*sign(stir.x+.0001+dir[0]*.2)*(.5+s2),.35+.7*s3,0.)*dt*2.2;
 }else if(now_==1){
  float R=plate;
  if(s<.30){ // the gong itself: its rim and the marks the hammer left
   float a=s2*2.*PI,ring=floor(s3*9.),r=s3<.36?1.+.034*(h(id,4u)-.5):sqrt(h(id,5u))*.985;
   r=s3<.36?r:mix(r,(floor(r*15.)+.5)/15.,.82);home=vec3(cos(a),sin(a),0.)*r*R;
   vec2 q=home.xy/R;home.z=.05*still(q)*loud*sin(time*21.);K=mix(.7,30.,settle);C=mix(1.6,10.,settle);
  }else{ // sand. It is thrown from wherever the metal moves and comes to lie where it is still.
   float a=s2*2.*PI,r=sqrt(h(id,5u))*.965;home=vec3(vec2(cos(a),sin(a))*r*R,.012+.02*s3);
   if(settle<.999){K=mix(.7,24.,settle);C=mix(1.6,9.,settle);}
   else{
    vec2 q=p.xy/R;float e=.012,f=still(q);vec2 g=vec2(still(q+vec2(e,0.)),still(q+vec2(0.,e)));float lie=(s2+h(id,17u)+h(id,18u)-1.5)*.34;f-=lie;g-=lie;g=(g*g-f*f)/e;float dance=min(1.,abs(f)*1.5);
    float A=loud*loud*figure.w;uint t=uint(time*60.);vec2 jump=vec2(h(id,t+91u),h(id,t+177u))-.5;
    vec2 go=-g*A*.115*(.5+s3)+jump*(dance*A*1.25+jolt*2.2)+(home.xy/R-q)*jolt*5.5;
    vec2 e2=q-finger.xy/R;float d=length(e2)+.001;go+=e2/d*exp(-d*d*70.)*finger.z*1.5; // the finger parts it at once
    go+=(home.xy/R-q)*(1.-figure.w)*.45;
    v.xy=mix(v.xy,go*R,1.-exp(-dt*11.));p.xy+=v.xy*dt;float l=length(p.xy/R);if(l>.975)p.xy*=.975/l;
    float lift=max(dance*A,jolt)*(.05+.16*s3*s3)*abs(sin(time*(9.+7.*s2)+s*30.));p.z+=(home.z+lift-p.z)*(1.-exp(-dt*14.));v.z=0.;p_=p;v_=v;return;}
  }
 }else{
  float a=s2*2.*PI,y=s3*2.-1.,r=s<.62?1.:pow(h(id,5u),.3333);vec3 n=vec3(cos(a)*sqrt(1.-y*y),y,sin(a)*sqrt(1.-y*y))*r;
  n.xz=mat2(cos(turn.x),-sin(turn.x),sin(turn.x),cos(turn.x))*n.xz;n.yz=mat2(cos(turn.y),-sin(turn.y),sin(turn.y),cos(turn.y))*n.yz;
  float big=.30*exp(open_*3.5);home=n*big;
  vec2 e=home.xy*EYE/(EYE-min(home.z,2.9))-finger.xy;home.xy+=e/(length(e)+.02)*exp(-dot(e,e)*26.)*finger.z*.075*(1.-open_); // pressed, it gives way
  K=mix(.8,70.,settle);C=mix(1.7,16.,settle);
 }
 vec3 acc=(home-p)*K-v*C+noise*(1.-settle)*1.6;v+=acc*dt;v*=min(1.,14./(length(v)+.001));p+=v*dt;p_=p;v_=v;
}`;
const grain=common+`
in vec3 pos,vel;out vec4 tint;uniform float pixel;
void main(){
 uint id=uint(gl_VertexID);float s=h(id,7u),s2=h(id,8u),s3=h(id,9u),D=EYE-pos.z,z=EYE/max(D,.05);
 gl_Position=vec4(pos.x*z/aspect,pos.y*z,0.,1.);float size,a;vec3 c;
 // reeds: straw and frost, the near ones catching a low light
 float far=clamp((D-1.5)/7.,0.,1.),fast=min(1.,length(vel.xy)*.9),plume=step(.42,h(id,2u)),low=smoothstep(-.66,.1,pos.y);
 vec3 c0=mix(mix(vec3(.86,.64,.40),vec3(1.,.93,.80),plume*low),vec3(.40,.48,.66),far*.85)+vec3(.30,.24,.14)*fast;float a0=(.20+.62*low)*mix(1.,.30,far)*(.45+.9*s3)*mix(.75,1.,plume),z0=mix(1.0,1.75,s3*s3)*mix(1.45,.62,far);
 // sand on bronze
 float body=step(s,.30),glint=pow(s3,9.);
 vec3 c1=body>.5?mix(vec3(.62,.36,.16),vec3(1.,.72,.38),loud*.7):mix(vec3(.96,.68,.34),vec3(1.,.93,.78),glint);
 float a1=body>.5?.24+.35*loud:.34+.6*glint+min(.4,pos.z*3.),z1=body>.5?1.1:1.25+1.0*glint;
 // one white body. It looks whole; it is not.
 vec3 n=pos/(.30*exp(open_*3.5));float lit=clamp(dot(n,normalize(vec3(-.42,.55,.72))),0.,1.),front=smoothstep(-.15,.25,n.z);
 vec3 c2=mix(vec3(.72,.80,1.),vec3(1.,.985,.95),lit);float a2=mix(front*(.030+.95*pow(lit,1.25)),.34+.5*s3,smoothstep(.12,.6,open_)),z2=mix(2.1,1.5+.8*s3,smoothstep(0.,.3,open_));
 c=c0*room.x+c1*room.y+c2*room.z;a=a0*room.x+a1*room.y+a2*room.z;size=z0*room.x+z1*room.y+z2*room.z;
 a*=smoothstep(.12,.7,D);gl_PointSize=max(1.,size*pixel);tint=vec4(c,a*min(1.,size*pixel));
 if(D<.1)gl_Position=vec4(2.,2.,2.,1.);
}`;
const dust=`#version 300 es
precision highp float;in vec4 tint;out vec4 color;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;color=vec4(tint.rgb*tint.a*(1.-d*d*.7),1.);}`;
const full=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}`;
const ground=common+`
uniform vec2 view;out vec4 color;
void main(){
 vec2 q=(gl_FragCoord.xy/view*2.-1.)*vec2(aspect,1.);float y=q.y,f=exp(-dot(q-finger.xy,q-finger.xy)*5.)*finger.z;
 vec3 sky=mix(vec3(.050,.052,.082),vec3(.010,.013,.030),smoothstep(-.25,.95,y))+vec3(.150,.078,.056)*exp(-pow((y-.02)/(y>.02?.46:.52),2.))*(.42+.40*exp(-q.x*q.x*.9));
 sky*=mix(.35,1.,smoothstep(-1.,-.2,y));sky+=vec3(.10,.07,.04)*f*.6;
 vec2 g=q/plate;float r=length(g),in_=1.-smoothstep(.985,1.004,r);float sheen=pow(max(0.,cos(atan(g.y,g.x)*2.-1.5)),3.)*.5+.5,mark=.5+.5*sin(r*94.);
 vec3 metal=vec3(.105,.058,.028)*(.35+.55*sheen)*(1.-.35*r*r)*(.86+.14*mark)+vec3(.20,.11,.045)*loud*exp(-r*r*2.2)+vec3(.16,.09,.04)*exp(-dot(g-finger.xy/plate,g-finger.xy/plate)*9.)*finger.z;
 vec3 gong=mix(vec3(.012,.010,.014)+vec3(.13,.065,.025)*exp(-max(0.,r-1.)*5.)*(.25+loud),metal,in_);
 vec3 none=vec3(.010,.011,.016)*(1.-open_)+vec3(.020,.022,.032)*exp(-dot(q,q)*2.)*(1.-open_);
 color=vec4(sky*room.x+gong*room.y+none*room.z,1.);
 color.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
}`;
let P={},sets,flip=0,ready=false;
function program(vs,fs,feed){
 const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'pos');gl.bindAttribLocation(p,1,'vel');if(feed)gl.transformFeedbackVaryings(p,feed,gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error((gl.getProgramInfoLog(p)||'')+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('\n'));
 const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return {p,u};
}
function build(){
 P={sim:program(sim,'#version 300 es\nprecision lowp float;void main(){}',['p_','v_']),grain:program(grain,dust),ground:program(full,ground)};
 const start=new Float32Array(COUNT*6);for(let i=0;i<COUNT;i++){start[i*6]=(Math.random()-.5)*4;start[i*6+1]=-1.3+Math.random()*1.2;start[i*6+2]=(Math.random()-.7)*4}
 sets=[0,1].map(()=>{const b=gl.createBuffer(),a=gl.createVertexArray(),t=gl.createTransformFeedback();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,start,gl.DYNAMIC_COPY);
  for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
  gl.bindBuffer(gl.ARRAY_BUFFER,null);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,t);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,b);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);return {a,t}});
 gl.bindVertexArray(null);sets.none=gl.createVertexArray();flip=0;ready=true;
}

// ---- rooms and hands
let room=WIND,since=0,clock=0,weights=[1,0,0],finger=null,touch={x:0,y:0,down:0,held:0},stir=[0,0],gusts=[],force=0,ringing=0,figure=[2,9.969,0,0],open=0,opened=false,turn=[0,.25],pull=[0,0],rubbed=-9,hinted=false,touched=false,blown=-9;
let W=1,H=1,jolt=0,played=0;const seen=new Set();const radius=()=>Math.min(.74,W/H*.90);
const place=e=>[(e.clientX/innerWidth*2-1)*innerWidth/innerHeight,1-e.clientY/innerHeight*2];
function blow(x,y,way,power){gusts.unshift({x,y,way,power,age:0});gusts.length=Math.min(GUSTS,gusts.length);force=Math.max(force,power);blown=clock}
function strike(x,y,soft){
 const R=radius(),r=Math.min(1,Math.hypot(x,y)/R),[n,k]=FIGURES[Math.min(6,Math.floor(r*7))];figure=[n,k,Math.atan2(y,x),1];ringing=Math.max(ringing,soft?.55:1);jolt=Math.max(jolt,soft?.35:1);
 mix?.hit(clamp(x/R*.5+.5),undefined,soft?{power:.24,rate:1,hz:560+500*r,short:true}:{power:.62,rate:r<.34?.5:r<.72?.75:1,hz:320+620*r,deep:true});
}
canvas.addEventListener('pointerdown',e=>{
 if(finger||e.button!==0)return;canvas.setPointerCapture(e.pointerId);const [x,y]=place(e);finger={id:e.pointerId,x,y,at:clock,due:!mix};touched=true;touch.x=x;touch.y=y;touch.held=0;stir=[0,0];
 if(room===WIND)blow(x,y,x>0?-1:1,.42);
 if(room===GONG&&Math.hypot(x,y)<radius()*1.05)strike(x,y);
});
canvas.addEventListener('pointermove',e=>{
 if(finger?.id!==e.pointerId)return;const [x,y]=place(e),t=Math.max(.008,clock-(finger.last??finger.at)),dx=x-finger.x,dy=y-finger.y;finger.last=clock;finger.x=x;finger.y=y;
 stir[0]+=(dx/t-stir[0])*.35;stir[1]+=(dy/t-stir[1])*.35;
 if(room===WIND){force=Math.max(force,clamp(Math.hypot(...stir)*.42));if(Math.hypot(...stir)>.5&&clock-blown>.24)blow(x,y,Math.sign(stir[0])||1,clamp(Math.hypot(...stir)*.42,.25,1))}
 if(room===GONG&&clock-rubbed>.55&&Math.hypot(dx,dy)>.004&&Math.hypot(x,y)<radius()){rubbed=clock;strike(x,y,true)}
 if(room===VOID){pull=[dx*1.5,-dy*1.5]}
});
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,async e=>{
 if(finger?.id!==e.pointerId)return;const f=finger;finger=null;
 if(room===WIND&&Math.hypot(...stir)>.4)blow(f.x,f.y,Math.sign(stir[0])||1,clamp(Math.hypot(...stir)*.45,.3,1));
 if(k==='pointerup'&&f.due&&!muted){await wake();if(room===GONG&&Math.hypot(f.x,f.y)<radius()*1.05)strike(f.x,f.y)} // a phone lets sound begin only when the finger lifts
});
function enter(next,keep){
 if(next===room&&keep!==true)return;room=next;since=played=0;seen.add(room);dots.forEach(d=>d.classList.remove('next'));hinted=false;touched=false;gusts=[];force=ringing=0;figure[3]=0;opened=false;stir=[0,0];
 dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===room)));canvas.setAttribute('aria-label',NAMES[room]);canvas.dataset.room=room;history.replaceState(null,'','#'+(room+1));
 if(room!==WIND)wind?.rest();if(room!==VOID){mix?.hum(0);mix?.quiet(0)}
}
dots.forEach((d,i)=>d.onclick=()=>{enter(i);wake()});
addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){enter((room+(e.key==='ArrowRight'?1:2))%3);return}
 if((e.key==='Enter'||e.key===' ')&&e.target===canvas&&!e.repeat){e.preventDefault();wake();touched=true;if(room===WIND)blow(-.4,-.1,1,.8);else if(room===GONG)strike(radius()*.5,radius()*.3);else finger={id:'key',x:0,y:0,at:clock}}
});
addEventListener('keyup',()=>{if(finger?.id==='key')finger=null});

function resize(){const k=Math.min(devicePixelRatio||1,Math.min(innerWidth,innerHeight)<600?2:1.6);W=canvas.width=Math.max(1,Math.round(innerWidth*k));H=canvas.height=Math.max(1,Math.round(innerHeight*k))}
let last=0;
function frame(ms){
 requestAnimationFrame(frame);const dt=Math.min(.04,(ms-last)/1000||.016);last=ms;if(!ready||document.hidden)return;clock+=dt;since+=dt;
 weights=weights.map((w,i)=>ease(w,i===room?1:0,dt,1.5));
 if(finger){touch.x=finger.x;touch.y=finger.y;touch.held+=dt}touch.down=ease(touch.down,finger?1:0,dt,finger?16:3.2);
 stir=stir.map(v=>v*Math.exp(-dt*(finger?5:2.2)));
 // Once this room has been touched for a while, the point of a room not yet visited begins to breathe.
 if(touched){const was=played;played+=dt;if(was<9&&played>=9){const n=[1,2].map(i=>(room+i)%3).find(i=>!seen.has(i));if(n!==undefined)dots[n].classList.add('next')}}
 for(const g of gusts)g.age+=dt;while(gusts.length&&gusts.at(-1).age>7)gusts.pop();
 force=ease(force,finger&&room===WIND?.16:0,dt,.45);ringing*=Math.exp(-dt/3.4);jolt*=Math.exp(-dt*2.6);
 // Left alone, each room moves once by itself, without a sound.
 if(!hinted&&!touched&&!calm.matches&&since>(room===WIND?2.6:4.6)){hinted=true;if(room===WIND)blow(-W/H,-.1,1,.7);if(room===GONG){figure=[3,11.346,.5,1];ringing=.62}}
 const breath=room===VOID&&!touched&&!calm.matches&&since>4?.05*Math.max(0,Math.sin((since-4)*.7)):0;
 const wide=room===VOID&&finger?1:breath;open=wide>open?ease(open,wide,dt,finger?.30+.25*Math.min(1,touch.held):1):ease(open,wide,dt,.62);
 if(room===VOID){
  turn[0]+=dt*.06+pull[0];turn[1]=clamp(turn[1]+pull[1],-1.2,1.2);pull=pull.map(v=>v*Math.exp(-dt*4));
  if(finger&&open>.45)opened=true;
  if(!finger&&opened&&open<.16){opened=false;mix?.hit(.5,undefined,{power:.72,rate:.5,hz:300,deep:true})} // gathered into one again
  mix?.hum(.75*Math.max(0,1-open*2.2));mix?.quiet(finger?clamp(open*1.7):0);
 }else open=ease(open,0,dt,2);
 if(room===WIND)wind?.blow(clamp(force));
 const loud=Math.min(1,room===GONG?Math.max(ringing,(mix?.level()??0)*.8):0);if(figure[3]&&loud<.10)figure[3]=ease(figure[3],0,dt,.10);
 const set=q=>{gl.useProgram(q.p);const u=q.u;gl.uniform1f(u.aspect,W/H);gl.uniform1f(u.time,clock);gl.uniform1f(u.since,since);gl.uniform1f(u.open_,open);gl.uniform1f(u.loud,loud);gl.uniform1f(u.plate,radius());gl.uniform1f(u.reeds,COUNT/430*Math.min(1.5,Math.max(.8,W/H)));gl.uniform3f(u.room,...weights);gl.uniform4f(u.finger,touch.x,touch.y,touch.down,touch.held);return u};
 let u=set(P.sim);gl.uniform1f(u.dt,dt);gl.uniform2f(u.stir,...stir);gl.uniform4f(u.figure,...figure);gl.uniform2f(u.turn,...turn);gl.uniform1i(u.now_,room);gl.uniform1f(u.jolt,jolt);
 const g=new Float32Array(GUSTS*4),d=new Float32Array(GUSTS);gusts.forEach((v,i)=>{g.set([v.x,v.y,v.age,v.power],i*4);d[i]=v.way});gl.uniform4fv(u.gust,g);gl.uniform1fv(u.dir,d);
 gl.bindVertexArray(sets[flip].a);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,sets[1-flip].t);gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,COUNT);gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);flip=1-flip;
 gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.bindVertexArray(sets.none);u=set(P.ground);gl.uniform2f(u.view,W,H);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(sets[flip].a);u=set(P.grain);gl.uniform1f(u.pixel,H/innerHeight*Math.max(1,Math.sqrt(innerHeight/844)));gl.drawArrays(gl.POINTS,0,COUNT);gl.bindVertexArray(null);
 canvas.dataset.open=open.toFixed(2);canvas.dataset.loud=loud.toFixed(2);canvas.dataset.force=force.toFixed(2);
}
if(gl){
 try{build()}catch(e){console.error(e);$('error').textContent='·'}
 addEventListener('resize',resize);resize();enter(clamp((+location.hash.slice(1)||1)-1,0,2)|0,true);requestAnimationFrame(frame);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});canvas.addEventListener('webglcontextrestored',build);
}
label();
