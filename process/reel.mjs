// Time under the finger. The finished figure is pulled back through everything that was gathered on the way (reel.json, in the order of its days) to an empty field. Let go and it is made again.
// Every grain's place depends only on the moment, so time runs exactly the same in both directions.
import {createGongMix,scoreKey} from '../space/enter-the-gong/theme-review/gong.mjs?v=20261226104326138';
const $=id=>document.getElementById(id),canvas=$('view'),thread=$('thread'),bead=thread.querySelector('i'),day=$('day'),calm=matchMedia('(prefers-reduced-motion: reduce)');
const FW=416,FH=304,SHEET=48,STEP=47,FIELD=0,PHOTO=1,FILM=2,FIGURE=3;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(v,to,dt,rate)=>v+(to-v)*(1-Math.exp(-dt*rate)),step=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};

// ---- sound
let audio,mix,wind,tape,loading,muted=false;
try{muted=localStorage.getItem('etg.audio.muted')==='1'}catch{}
const label=()=>$('sound').setAttribute('aria-pressed',String(!muted&&!!mix));
// Everything heavy about the sound is made ahead, a little at a time, so that the hand never feels it.
const breathe=()=>new Promise(r=>setTimeout(r,12));
async function airBuffer(){
 const k=44100,n=k*6,b=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:k});
 for(let s=0;s<2;s++){const d=b.getChannelData(s);let v=0;for(let i=0;i<n;i++){v+=(Math.random()*2-1-v)*.22;d[i]=v;if(!(i%40000))await breathe()}for(let i=0;i<k;i++){const f=i/k;d[i]=d[i]*Math.sqrt(f)+d[n-k+i]*Math.sqrt(1-f)}}
 return b;
}
function air(c,b){
 const src=c.createBufferSource(),low=c.createBiquadFilter(),cut=c.createBiquadFilter(),out=c.createGain();src.buffer=b;src.loop=true;src.loopEnd=5;low.type='lowpass';low.frequency.value=300;low.Q.value=-3;cut.type='highpass';cut.frequency.value=70;out.gain.value=0;src.connect(low).connect(cut).connect(out).connect(c.destination);src.start();
 return {blow(v){out.gain.setTargetAtTime(v*2.2,c.currentTime,.3);low.frequency.setTargetAtTime(230+v*560,c.currentTime,.3)},end(){out.gain.setTargetAtTime(0,c.currentTime,.05);src.stop(c.currentTime+.4)}};
}
async function tapeBuffer(sample){ // the gong heard backwards: its ringing swells toward the blow
 const rate=sample.sampleRate,n=Math.floor(Math.min(sample.duration,7)*rate),join=Math.floor(rate*1.2),b=new AudioBuffer({length:n,numberOfChannels:sample.numberOfChannels,sampleRate:rate});
 for(let s=0;s<b.numberOfChannels;s++){const a=sample.getChannelData(s),d=b.getChannelData(s);for(let i=0;i<n;i++){const t=i/n;d[i]=(a[n-1-i]||0)*Math.min(1,(n-i)/join)*Math.min(1,i/join)*(1.6-.9*t);if(!(i%40000))await breathe()}}
 return b;
}
async function prepare(){
 const r=await fetch('/space/enter-the-gong/theme-review/audio/giant-gong-long.mp3');if(!r.ok)throw Error('gong');
 const sample=await new OfflineAudioContext(2,1,44100).decodeAudioData(await r.arrayBuffer());return {sample,air:await airBuffer(),tape:await tapeBuffer(sample)};
}
function tapeOf(c,b){
 const src=c.createBufferSource(),low=c.createBiquadFilter(),cut=c.createBiquadFilter(),out=c.createGain();src.buffer=b;src.loop=true;src.playbackRate.value=.6;low.type='lowpass';low.frequency.value=500;cut.type='highpass';cut.frequency.value=48;out.gain.value=0;src.connect(low).connect(cut).connect(out).connect(c.destination);src.start(0,b.duration*.35);
 return {pull(v){const at=c.currentTime;out.gain.setTargetAtTime(v*.55,at,v>.05?.12:.5);src.playbackRate.setTargetAtTime(.45+.35*v,at,.25);low.frequency.setTargetAtTime(320+900*v,at,.2)},end(){out.gain.setTargetAtTime(0,c.currentTime,.05);src.stop(c.currentTime+.4)}};
}
async function wake(){
 if(muted||document.hidden)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});const run=audio.resume();
  const [,made]=await Promise.all([run,loading??=prepare()]);
  if(!muted&&!mix){mix=createGongMix(audio,made.sample,{pitch:-12,weight:.91,space:.91,tail:30,sustain:true,key:scoreKey});wind=air(audio,made.air);tape=tapeOf(audio,made.tape)}
 }catch{loading=null}
 label();
}
$('sound').onclick=async()=>{
 if(mix&&!muted){muted=true;mix.mute();wind.end();tape.end();mix=wind=tape=null;label()}else{muted=false;await wake()}
 try{localStorage.setItem('etg.audio.muted',muted?'1':'0')}catch{}
};
document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume()});

// ---- picture
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
const COUNT=Math.min(innerWidth,innerHeight)<600?110000:165000;
const common=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
const float PI=3.14159265,EYE=3.2;
uint mixer(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float h(uint id,uint s){return float(mixer(id*31u+s*0x9e3779b9u)>>8)/16777216.;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);uvec2 k=uvec2(ivec2(i)+4096);
 #define cell(i_,j_) h((k.x+i_)*7919u+(k.y+j_),3u)
 return mix(mix(cell(0u,0u),cell(1u,0u),f.x),mix(cell(0u,1u),cell(1u,1u),f.x),f.y);}
uniform float aspect,time,rush,reeds,ring,m_,gentle;uniform ivec2 kind;uniform vec4 finger,hangA,hangB,onStage;uniform vec2 sheet,tall,cut_;uniform vec4 ink; // two moments at most are ever up: the one leaving and the one coming
uniform sampler2D photoA,photoB;uniform highp sampler2DArray light_,rest_;
// Between two pictures of the film every point is carried along its own direction, so slow is as smooth as fast.
vec3 film(vec2 uv,float f,float up,out vec2 way){
 if(up>.5)uv=vec2(1.-uv.y,uv.x);float a=floor(f),t=f-a;way=(textureLod(rest_,vec3(uv,a),0.).ba-.502)*vec2(24.*255./127./416.,24.*255./127./304.);way*=smoothstep(.0012,.004,length(way));
 vec2 u=uv-way*t,v=uv+way*(1.-t);float y=mix(textureLod(light_,vec3(u,a),0.).r,textureLod(light_,vec3(v,a+1.),0.).r,t);vec2 c=mix(textureLod(rest_,vec3(u,a),0.).rg,textureLod(rest_,vec3(v,a+1.),0.).rg,t)-.502;
 if(up>.5)way=vec2(way.y,-way.x);return clamp(vec3(y+1.403*c.x,y-.714*c.x-.344*c.y,y+1.773*c.y),0.,1.);}
vec2 hang(vec4 w,vec2 uv){return w.xy+(vec2(uv.x,1.-uv.y)-.5)*w.zw;}
`;
const grain=common+`
in vec3 body,normal;in vec2 skin;out vec4 tint;uniform float pixel;uniform vec2 stir,sway;
vec3 reed(uint id,out float plume,out float D){
 uint k=uint(h(id,1u)*reeds)+7u;float far=pow(h(k,11u),1.15),b=h(id,2u),c=h(id,3u);D=mix(1.75,6.4,far);
 float x=(h(k,12u)-.5)*2.*(aspect+.35)*D/EYE,H=.60+.92*pow(h(k,13u),1.5);x+=.20*sin(x*2.3+D*1.7)+.13*sin(x*5.3-D*2.9);plume=step(.34,b);
 float u=plume>.5?.72+.28*c:.74*c;vec2 at=vec2(x,-.62+H*.7)*EYE/D;
 float lean=(h(k,14u)-.5)*.34+.10+.085*sin(time*.62+x*.9+D*.7)+.03*sin(time*1.9+h(k,15u)*6.3),d=length(at-finger.xy),near_=exp(-d*d*9.)*finger.z;
 lean+=near_*clamp(stir.x*.5,-1.1,1.1)+near_*.30*sign(at.x-finger.x);lean=1.35*tanh(lean/1.35);
 float soft=plume*pow(sin(PI*pow(clamp((u-.70)/.30,0.,1.),.75)),.8),bow=lean*(.35+.65*u)+plume*.22*(u-.7)*sign(lean+.01);vec3 q=vec3(h(id,4u),h(id,5u),h(id,6u))-.5;
 return vec3(x+H*u*sin(bow*u)+q.x*(.004+soft*.062),-.62+H*u*cos(bow*u)+q.y*(.004+soft*.05)-soft*.06*h(id,10u)*step(.4,h(id,16u)),EYE-D+q.z*(.01+soft*.06));
}
float mine(float m,float s){return smoothstep(s*.46,s*.46+.54,m);}
struct Grain{vec3 p,c;float size,moves,worn;vec2 k;};
Grain figure(float s,float s2){
 Grain g;vec3 b=body*2.-1.,n=normalize(normal*2.-1.004+1e-4);float unit=onStage.w*985./1840.;vec2 heart=hang(onStage,vec2(735.,850.)/vec2(1230.,1840.));
 vec3 q=b*vec3(1.,-1.,1.),f=n*vec3(1.,-1.,1.);mat2 t=mat2(cos(sway.x),-sin(sway.x),sin(sway.x),cos(sway.x));q.xz=t*q.xz;f.xz=t*f.xz;
 float l=skin.x,part=skin.y*3.1875,head=1.-min(1.,abs(part-1.)),hand=1.-min(1.,abs(part-2.)),line=1.-min(1.,abs(part-3.)),facing=max(0.,f.z);
 float glint=facing*1.15+n2(b.xy*26.+b.z*17.)*.9+dot(f,vec3(.35,.25,0.));vec3 shine=(.5+.5*cos(6.2832*(glint+vec3(0.,.33,.67))))*vec3(.72,1.,.95);
 vec3 c4=vec3(.86,.89,1.06)*(.012+1.75*pow(l,1.25))*(.50+.50*facing);c4=mix(c4,shine*(.03+1.6*pow(l,1.3))*(.40+.60*facing)+vec3(.85,.95,1.)*pow(l,4.)*.16,head);
 c4=mix(c4,vec3(1.,.90,.84)*(.12+l*.95)*(.3+.8*facing),hand);c4=mix(c4,vec3(.85,.93,1.)*l*(.55+.6*pow(.5+.5*sin(time*(.7+s)+s2*40.),4.)),line);
 c4+=(1.-line)*(1.-.6*head)*vec3(.12,.27,.75)*pow(max(0.,dot(f,normalize(vec3(.85,.35,.25)))),2.)*(.10+1.2*l);
 g.p=vec3(heart,0.)+q*unit;g.c=c4*smoothstep(-.10,.25,f.z)*(1.-smoothstep(.50,.92,b.y))*(1.+1.1*ring);g.size=1.25;g.moves=0.;g.worn=0.;g.k=vec2(.5);return g;
}
Grain field(uint id,float s3){
 Grain g;float plume,D;g.p=reed(id,plume,D);float far=clamp((D-1.5)/7.,0.,1.),low=smoothstep(-.66,.1,g.p.y);
 g.c=mix(mix(vec3(.86,.64,.40),vec3(1.,.93,.80),plume*low),vec3(.40,.48,.66),far*.85)*(.20+.62*low)*mix(1.,.30,far)*(.45+.9*s3)*mix(.75,1.,plume);g.size=mix(1.,1.75,s3*s3)*mix(1.45,.62,far);g.moves=0.;g.worn=0.;g.k=vec2(.5);return g;
}
Grain picture(uint id,int what,vec4 where_,float f,float up,float cut,sampler2D photo,float s,float s2,float s3){
 Grain g;vec2 uv=vec2(h(id,21u),h(id,22u));g.moves=0.;g.worn=0.;g.size=1.35;
 if(what==1){ // the figure was cut out of the light of one of them: there, the same grain is the same spot of the coat
  if(cut>.5){vec3 b=body*2.-1.;vec2 own=vec2(b.x*985.+735.,b.y*985.+850.)/vec2(1230.,1840.);g.worn=step(.504,normal.z)*step(abs(own.x-.5),.5)*step(abs(own.y-.5),.5)*step(s2,.62);uv=mix(uv,own,g.worn);}
  vec3 a=textureLod(photo,uv,1.).rgb;g.p=vec3(hang(where_,uv),mix((dot(a,vec3(.33))-.4)*.06,.02*(s3-.5),cut));g.c=a*(.55+.75*s3);
 }else{ // What moves throws off gold.
  vec2 way;vec3 a=film(uv,f,up,way);float moves=smoothstep(.003,.017,length(way));vec2 off=vec2(h(id,31u),h(id,32u))-.5;
  g.p=vec3(hang(where_,uv),(dot(a,vec3(.33))-.3)*.10+moves*.25*s3);g.p.xy+=(vec2(-way.x,way.y)*where_.zw*(2.5+7.*s2*s2)+off*.07*s2)*moves*step(.22,s);g.c=a*(.55+.7*s3)+moves*vec3(1.,.66,.30)*(.30+1.3*s3*s3);g.size+=moves*.9*s3;g.moves=moves;}
 g.k=uv;return g;
}
Grain state(uint id,int what,vec4 where_,float f,float up,float cut,sampler2D photo,float s,float s2,float s3){if(what==0)return field(id,s3);if(what==3)return figure(s,s2);return picture(id,what,where_,f,up,cut,photo,s,s2,s3);}
float pic(int k){return k==1||k==2?1.:0.;}
float glow(int k){return k==1?.80:k==2?.62:0.;}
void main(){
 uint id=uint(gl_VertexID);float s=h(id,7u),s2=h(id,8u),s3=h(id,9u),m=mine(m_,h(id,51u));
 Grain A=state(id,kind.x,hangA,sheet.x,tall.x,cut_.x,photoA,s,s2,s3),B=A;if(m_>0.)B=state(id,kind.y,hangB,sheet.y,tall.y,cut_.y,photoB,s,s2,s3);
 // in between, the grain is nobody's: it drifts along its own bend and comes back by the same way
 vec3 p=mix(A.p,B.p,m),c=mix(A.c,B.c,m);float size=mix(A.size,B.size,m),loose=sin(m*PI)*mix(1.,.55*step(.4,s2),gentle),isPic=mix(pic(kind.x),pic(kind.y),m),moves=mix(A.moves*pic(kind.x),B.moves*pic(kind.y),m);
 float leg=float(kind.x)*1.7+float(kind.y)*2.9+m_*1.4;float turn_=n2(p.xy*1.9+vec2(3.+leg*5.,7.))*7.+n2(p.xy*4.7+leg)*4.+s*2.2+time*.12;vec3 bend=vec3(cos(turn_),sin(turn_)*.8+.25,sin(turn_*1.3+s2*4.)*.9);
 p+=bend*(.05+.30*s3*s3)*loose;p.x+=rush*(s-.5)*(.05+.40*s2*s2);p.y+=abs(rush)*(s3-.5)*.05;
 c=mix(c,vec3(1.,.72,.42)*(.25+.75*dot(c,vec3(.33)))*(.7+.8*s2),loose*.45);c*=1.+loose*(1.5+1.6*s2*s2);
 // while a picture is whole its grains only glimmer on it; when it loosens they carry it away
 float whole=mix(glow(kind.x),glow(kind.y),m)*(1.-loose)*(1.-min(1.,abs(rush)*1.2));
 float Z=EYE/max(EYE-p.z,.05);vec2 e=p.xy*Z-finger.xy;float d=length(e)+.001,touch=exp(-d*d*34.)*finger.z*mix(kind.x==0?0.:1.,kind.y==0?0.:1.,m);
 p.xy+=(e/d*.09+vec2(-e.y,e.x)/d*.07+vec2(h(id,41u),h(id,42u))*.10-.05)*touch;c*=1.+touch*1.6;
 float a=1.-whole*(.90-.34*moves-touch*.7);c*=a*mix(1.,.72,isPic);
 // no picture has a border
 vec2 k=mix(A.k,B.k,m);float rim=min(min(k.x,1.-k.x),min(k.y,1.-k.y));c*=mix(1.,smoothstep(.0,.20,rim+.10*(n2(k*7.)-.5)),isPic*(1.-mix(A.worn,B.worn,m)));
 gl_Position=vec4(p.x*Z/aspect,p.y*Z,0.,1.);float px=size*pixel*mix(1.,Z,.6);gl_PointSize=max(1.,px);tint=vec4(c,min(1.,px*px));
 if(EYE-p.z<.12)gl_Position=vec4(2.,2.,2.,1.);
}`;
const dust=`#version 300 es
precision highp float;in vec4 tint;out vec4 color;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;color=vec4(tint.rgb*tint.a*(1.-d*d*.7),1.);}`;
const full=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0.,1.);}`;
const ground=common+`
uniform vec2 view,there;uniform float field;out vec4 color; // how much of the leaving and of the coming picture is whole
vec2 back(vec4 w,vec2 q){vec2 u=(q-w.xy)/w.zw+.5;return vec2(u.x,1.-u.y);}
float edge(vec2 u,float wide){vec2 r=min(u,1.-u);float side=wide*mix(1.,1.45,smoothstep(.8,1.6,aspect)),k=.30*(n2(u*3.+2.)+.4*n2(u*9.)-.7);return smoothstep(0.,1.,r.x/side+k)*smoothstep(0.,1.,r.y/wide+k)*smoothstep(0.,.09,r.x)*smoothstep(0.,.09,r.y);}
vec3 seen(vec3 c,int what,vec4 where_,float f,float up,vec2 dye,sampler2D photo,vec2 q,float much){
 vec2 u=back(where_,q),way;if(much<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return c;vec3 a=what==2?film(u,f,up,way):textureLod(photo,u,0.).rgb;return mix(c,pow(a,vec3(dye.x))*dye.y,edge(u,.24)*much);}
void main(){
 vec2 q=(gl_FragCoord.xy/view*2.-1.)*vec2(aspect,1.);float y=q.y,d=length(q-finger.xy);
 vec3 sky=mix(vec3(.050,.052,.082),vec3(.010,.013,.030),smoothstep(-.25,.95,y))+vec3(.150,.078,.056)*exp(-pow((y-.02)/(y>.02?.46:.52),2.))*(.42+.40*exp(-q.x*q.x*.9));sky*=mix(.35,1.,smoothstep(-1.,-.2,y));
 vec3 c=mix(vec3(.010,.011,.018)+vec3(.018,.022,.040)*exp(-dot(q,q)*1.3),sky,field);
 // a picture comes up unevenly, like something developing, and gives way under the finger
 float grainy=n2(q*4.)*.6+n2(q*13.)*.4;vec2 slip=vec2(rush*.05*(n2(vec2(q.y*22.,time*3.))-.5),0.);
 vec2 up=smoothstep(grainy*.40,grainy*.40+.60,there);float hole=1.-.80*exp(-d*d*26.)*finger.z;
 c=seen(c,kind.x,hangA,sheet.x,tall.x,ink.xy,photoA,q+slip,up.x*hole);c=seen(c,kind.y,hangB,sheet.y,tall.y,ink.zw,photoB,q+slip,up.y*hole);
 color=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);
}`;
let P={},cloud,blank,none,ready=false,stuff;
function program(vs,fs){
 const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
 ['body','normal','skin'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error((gl.getProgramInfoLog(p)||'')+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('\n'));
 const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}
 gl.useProgram(p);gl.uniform1i(u.photoA,0);gl.uniform1i(u.photoB,1);gl.uniform1i(u.light_,2);gl.uniform1i(u.rest_,3);return {p,u};
}
const image=async n=>{const i=new Image();i.src=`/process/reel/${n}.webp`;await i.decode();return i};
// a photograph is unpacked away from the page's own time, so nothing waits for it
const photograph=async n=>{if(typeof createImageBitmap==='undefined')return image(n);const r=await fetch(`/process/reel/${n}.webp`);if(!r.ok)throw Error('photo');return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).catch(()=>image(n))};
async function gather(){
 const [list,bin]=await Promise.all([fetch('/process/reel/reel.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('reel');return r.json()}),fetch('/star/raise.bin?v=28').then(r=>{if(!r.ok)throw Error('figure');return r.arrayBuffer()})]);
 const many=bin.byteLength/11,from=new Uint8Array(bin),out=new Uint8Array(COUNT*12),order=new Uint32Array(many);for(let i=0;i<many;i++)order[i]=i;
 for(let i=0;i<Math.min(COUNT,many-1);i++){const j=i+Math.floor(Math.random()*(many-i));[order[i],order[j]]=[order[j],order[i]]}
 for(let i=0;i<COUNT;i++){const k=order[i%many],o=i*12;out.set(from.subarray(k*6,k*6+6),o);out.set(from.subarray(many*6+k*3,many*6+k*3+3),o+6);out.set(from.subarray(many*9+k*2,many*9+k*2+2),o+9)}
 stuff={out};arrange(list);await Promise.all(items.filter(i=>i.kind===PHOTO).slice(-1).map(async i=>i.image=await photograph(i.name)));
}
function build(){
 P={grain:program(grain,dust),ground:program(full,ground)};blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));none=gl.createVertexArray();cloud=gl.createVertexArray();gl.bindVertexArray(cloud);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,stuff.out,gl.STATIC_DRAW);
 for(const [i,n,t,o] of [[0,3,gl.UNSIGNED_SHORT,0],[1,3,gl.UNSIGNED_BYTE,6],[2,2,gl.UNSIGNED_BYTE,9]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,true,12,o)}gl.bindVertexArray(null);
 [[2,gl.R8,FW,FH],[3,gl.RGBA8,FW/4,FH/4]].forEach(([i,f,w,h])=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,f,w,h,SLOTS*SHEET);soft(gl.TEXTURE_2D_ARRAY)});
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);for(const i of items){i.texture=null;for(const s of i.sheets??[])s.slot=-1,s.have=false}slots=Array(SLOTS).fill(null);laying=null;ready=true;fetchNext();
}
const soft=(kind,mip)=>{for(const [n,v] of [[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(kind,n,v)};

// ---- what was gathered, laid along time. Each moment is still there when the next has begun.
let items=[],END=1;
function arrange(list){
 items=[{kind:FIELD,long:5},...list.map(d=>d.film?{...d,kind:FILM,name:d.film,long:STEP*d.sheets/d.fps,frames:STEP*d.sheets,sheets:Array.from({length:d.sheets},(_,i)=>({name:d.film+'-'+i,slot:-1,have:false,i})),ink:d.ink??[2,1.2]}:{...d,kind:PHOTO,name:d.photo,long:d.long??(d.cut||d.lie?6.6:5.4),ink:d.ink??[1,1]}),{kind:FIGURE,long:4.4}];
 let t=0;items.forEach((i,k)=>{const n=items[k+1];i.at=t;i.end=t+i.long;if(n){n.over=Math.min(i.kind===FILM&&n.kind===FILM?1:2.9,i.long*.5,n.long*.5);t+=i.long-n.over}for(const s of i.sheets??[])s.time=i.at+(s.i+.5)*STEP/i.fps});END=items.at(-1).end;
 // one mark for every thing gathered: the thread grows as the work does
 const wide=Math.min(innerWidth*.62,46+items.length*13);thread.style.width=wide+'px';thread.style.marginLeft=-wide/2+'px';thread.dataset.wide=wide;
 for(const i of items.slice(1,-1)){const b=document.createElement('b');b.style.left=((i.at+i.end)/2/END*100).toFixed(2)+'%';thread.append(b)}
}
function moment(t){
 let k=items.length-1;while(k&&t<items[k].at)k--;const b=items[k],over=k&&t<b.at+b.over;return over?{a:items[k-1],b,m:(t-b.at)/b.over}:{a:b,b,m:0};
}
const sheetOf=(i,t)=>{const f=clamp((t-i.at)*i.fps,0,i.frames-.001),n=Math.min(i.sheets.length-1,Math.floor(f/STEP));return [i.sheets[n],f-n*STEP]};
const have=(i,t)=>i.kind===FILM?sheetOf(i,t)[0].have:i.kind===PHOTO?!!i.texture:true;

// Only what lies near this moment is kept open, however much is gathered. It is laid down a few pictures at a time.
const SLOTS=Math.min(innerWidth,innerHeight)<600?12:16;let slots=[],laying=null,busy=false,worker,opener;
async function openSheet(name){
 if(!opener)try{if(typeof OffscreenCanvas==='undefined')throw 0;worker=new Worker('/process/unroll.js?v=1');opener=n=>new Promise((ok,no)=>{worker.onmessage=e=>e.data.failed?no(Error('film')):ok(e.data);worker.onerror=no;worker.postMessage({id:n,url:`/process/reel/${n}.webp`})})}
  catch{await import('/process/unroll.js?v=1');opener=async n=>self.unroll(await image(n))}
 return opener(name);
}
function fetchNext(){
 if(busy||laying||!ready)return;const cost=t=>t<=now?(now-t)*(speed>.5?1.5:1):(t-now)*(speed>.5?1:1.5);
 const photos=items.filter(i=>i.kind===PHOTO).sort((a,b)=>cost((a.at+a.end)/2)-cost((b.at+b.end)/2)),photo=photos.slice(0,8).find(i=>!i.texture);for(const i of photos.slice(11))if(i.texture){gl.deleteTexture(i.texture);i.texture=null}
 const near=items.flatMap(i=>i.sheets??[]).sort((a,b)=>cost(a.time)-cost(b.time)).slice(0,SLOTS),film=near.find(s=>!s.have);
 const first=photo&&(!film||cost((photo.at+photo.end)/2)<cost(film.time)+3)?photo:film;if(!first)return;busy=true;const at=Date.now();
 (first===photo?(photo.image?Promise.resolve(photo.image):photograph(photo.name)).then(i=>{photo.image=null;hangUp(photo,i)}):openSheet(film.name).then(d=>{
  let n=slots.indexOf(null);if(n<0){const spare=slots.map((s,i)=>[s,i]).filter(([s])=>!near.includes(s)).sort((a,b)=>cost(b[0].time)-cost(a[0].time))[0];if(!spare)return;n=spare[1];slots[n].have=false;slots[n].slot=-1}
  slots[n]=film;film.slot=n;laying={...d,film,left:SHEET};
 })).then(()=>{busy=false},e=>{console.warn(e.message);setTimeout(()=>{busy=false},900)});
}
function hangUp(i,picture){if(!ready)return;i.texture=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,i.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,picture);gl.generateMipmap(gl.TEXTURE_2D);soft(gl.TEXTURE_2D,true);picture.close?.()}
function lay(){
 const s=laying;if(!s){fetchNext();return}const n=Math.min(3,s.left),i=s.left-n;s.left=i;
 for(const [t,f,w,h,b,k] of [[2,gl.RED,FW,FH,s.light,1],[3,gl.RGBA,FW/4,FH/4,s.rest,4]]){gl.activeTexture(gl.TEXTURE0+t);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,s.film.slot*SHEET+i,w,h,n,f,gl.UNSIGNED_BYTE,b,i*w*h*k)}
 if(!i){s.film.have=true;laying=null}
}

// ---- the hand on time
let now=1e9,speed=0,clock=0,shown=0,finger=null,way=null,pulled=-9,touched=false,hint=0,rest=0,rush=0,ring=0,held=0,touch={x:0,y:0,down:0},stir=[0,0],place=null,glide=0,W=1,H=1;
const spot=e=>[(e.clientX/innerWidth*2-1)*innerWidth/innerHeight,1-e.clientY/innerHeight*2],reach=()=>17/Math.min(innerWidth,760)*far(),far=()=>clamp(END/39,1,2);
canvas.addEventListener('pointerdown',e=>{if(finger||e.button!==0)return;canvas.setPointerCapture(e.pointerId);const [x,y]=spot(e);finger={id:e.pointerId,x,y,sx:e.clientX,sy:e.clientY,px:e.clientX,py:e.clientY,due:!mix};touched=true;hint=9;[touch.x,touch.y]=[x,y];});
canvas.addEventListener('pointermove',e=>{
 if(finger?.id!==e.pointerId)return;const [x,y]=spot(e),f=finger,dt=Math.max(.008,clock-(f.last??clock-.016));stir[0]+=((x-f.x)/dt-stir[0])*.35;stir[1]+=((y-f.y)/dt-stir[1])*.35;f.x=x;f.y=y;f.last=clock;
 if(!f.set){const dx=e.clientX-f.sx,dy=e.clientY-f.sy,l=Math.hypot(dx,dy);if(l<7)return;f.set=true;
  // From the finished work there is only one way to go, so whichever way the hand pulls is back. After that the same way is back, the other way forward.
  const d=[dx/l,dy/l],same=way?d[0]*way[0]+d[1]*way[1]:1;if(!way||Math.abs(same)<.35||now>END-.6&&clock-pulled>2.5)way=d}
 pulled=clock;
 const go=(e.clientX-f.px)*way[0]+(e.clientY-f.py)*way[1];f.px=e.clientX;f.py=e.clientY;f.pull=(f.pull??0)-go*reach();
});
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{if(finger?.id!==e.pointerId)return;const f=finger;finger=null;rest=2.6;f.pull=0;if(k==='pointerup'&&f.due&&!muted)wake()});
addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!d||e.target!==canvas)return;e.preventDefault();touched=true;hint=9;speed=d*7;rest=2.6;wake()});

function resize(){const k=Math.min(devicePixelRatio||1,Math.min(innerWidth,innerHeight)<600?2:1.6);W=canvas.width=Math.max(1,Math.round(innerWidth*k));H=canvas.height=Math.max(1,Math.round(innerHeight*k))}
function where(i){
 const a=W/H,wide=step(.8,1.6,a),s=1.04+.26*wide,ph=Math.min(2.1+1.1*wide,3.95*a),pw=ph/1.5,up=.07*ph*wide,[lx,ly]=i.lie??[0,0];if(i.cut||i.kind===FIGURE)return [a<.7?-.115*s+.06:-.115*s,-.08-.23*wide,1230/985*s,1840/985*s];
 let w,h,y=up-.02;if(i.kind===FILM&&!i.tall){w=pw*1.42;h=w/i.ratio;y=up-.01}else if(i.kind===FILM){h=Math.min(1.62+.9*wide,a*2.35/i.ratio);w=h*i.ratio;y=.04}else if(i.ratio>1){h=1.62+.95*wide;w=h*i.ratio;y=-.06}else{h=ph;w=h*i.ratio} // the hands of the rehearsal lie where the hands at dusk will be
 const k=1+(now-(i.at+i.end)/2)*(i.kind===FILM?.004:.011);return [lx*w*k,(y+ly*h)*k,w*k,h*k]; // the eye keeps moving in, even on a still photograph
}
let last=0;
function frame(ms){
 requestAnimationFrame(frame);const dt=Math.min(.04,(ms-last)/1000||.016);last=ms;if(!ready||document.hidden)return;clock+=dt;shown=ease(shown,1,dt,1.1);
 // Time has weight: it follows the hand like a heavy reel, and let go it slows, turns and runs on by itself.
 if(finger){const p=finger.pull??0,want=clamp(p*7.5,-26*far(),26*far());glide=ease(glide,want,dt,24);speed=ease(speed,glide,dt,20);const take=speed*dt;finger.pull=p-take;now+=take;[touch.x,touch.y]=[finger.x,finger.y]}
 else{
  glide=speed;const start=now<1.6&&speed<.3;if(start)rest-=dt;
  const onward=calm.matches&&!touched||now>=END||start&&rest>0?0:1;
  speed=ease(speed,onward*Math.min(1,(END-now)*1.4+.12),dt,Math.abs(speed)>2?1.9:1.3);
  if(!touched&&!calm.matches){hint+=dt;if(hint>3.4&&hint<5)speed=ease(speed,-2.4,dt,2.4)} // once, by itself, time slips a little
  now+=speed*dt;
 }
 lay();if(still!==null){now=still;speed=0}
 else{const {a,b}=moment(clamp(now,0,END));if(!have(a,now)||!have(b,now)){now=held;speed*=Math.exp(-dt*9)}} // wait softly at the edge of what has arrived
 now=clamp(now,0,END);held=now;if((now===0||now===END)&&!finger)speed=ease(speed,0,dt,8);
 touch.down=ease(touch.down,finger?1:0,dt,finger?16:3);stir=stir.map(v=>v*Math.exp(-dt*(finger?5:2.2)));rush=ease(rush,clamp((speed-(speed>0?Math.min(1,speed):0))/16,-1,1),dt,6);
 const {a,b,m}=moment(now),here=m>.5?b:a;
 if(here!==place){if(place)if(here.kind===FIGURE){mix?.hit(.5,undefined,{power:.72,rate:.5,hz:300,deep:true});ring=1}else if(here.kind===PHOTO)mix?.hit(.5,undefined,{power:.34,rate:here.cut?.75:.5,hz:300,deep:true});place=here;
  if(day){const d=here.date?.replace(/-/g,'. ')??'';if(d)day.textContent=d;day.classList.toggle('on',!!d)}}
 ring*=Math.exp(-dt/2.6);const heard=Math.max(ring,(mix?.level()??0)*.7);
 tape?.pull(clamp(-speed/7));const bare=a.kind===FIELD?1-step(.2,.9,m):0;wind?.blow(bare*(.10+.22*touch.down+.5*clamp(Math.hypot(...stir)*.25))+.10*clamp((Math.abs(speed)-1.5)/4));
 // one picture stays until the next has come
 const isPic=i=>i.kind===PHOTO||i.kind===FILM,calmly=1-.45*Math.min(1,Math.abs(rush)),there=[isPic(a)?(isPic(b)?1-step(.88,1,m):1-step(.10,.72,m))*calmly:0,m&&isPic(b)?step(.12,.88,m)*calmly:0],f=i=>{if(i.kind!==FILM)return 0;const [s,n]=sheetOf(i,now);return Math.max(0,s.slot)*SHEET+n},stage=where(items.at(-1));
 for(const [n,i] of [[0,a],[1,b]]){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,i.texture??blank)}
 const set=q=>{gl.useProgram(q.p);const u=q.u;gl.uniform1f(u.aspect,W/H);gl.uniform1f(u.time,clock);gl.uniform1f(u.m_,m);gl.uniform1f(u.gentle,a.kind===FILM&&b.kind===FILM?1:0);gl.uniform2i(u.kind,a.kind,b.kind);gl.uniform4f(u.hangA,...where(a));gl.uniform4f(u.hangB,...where(b));gl.uniform4f(u.onStage,...stage);gl.uniform2f(u.sheet,f(a),f(b));gl.uniform2f(u.tall,a.tall?1:0,b.tall?1:0);gl.uniform2f(u.cut_,a.cut?1:0,b.cut?1:0);gl.uniform4f(u.ink,...a.ink??[1,1],...b.ink??[1,1]);gl.uniform1f(u.rush,rush);gl.uniform1f(u.reeds,COUNT/430*Math.min(1.5,Math.max(.8,W/H)));gl.uniform1f(u.ring,Math.min(1,heard));gl.uniform4f(u.finger,touch.x,touch.y,touch.down,0);return u};
 gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.bindVertexArray(none);let u=set(P.ground);gl.uniform2f(u.view,W,H);gl.uniform2f(u.there,...there);gl.uniform1f(u.field,bare);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(cloud);u=set(P.grain);gl.uniform1f(u.pixel,H/innerHeight*Math.max(1,Math.sqrt(innerHeight/844)));gl.uniform2f(u.stir,...stir);gl.uniform2f(u.sway,.26*Math.sin(clock*.23)*(b.kind===FIGURE?(m||1):0),0);gl.drawArrays(gl.POINTS,0,Math.round(COUNT*Math.min(1,shown*1.05)));gl.bindVertexArray(null);
 bead.style.transform=`translateX(${(now/END*thread.dataset.wide).toFixed(1)}px)`;canvas.dataset.now=now.toFixed(2);canvas.dataset.ready=have(a,now)&&have(b,now)?1:0;canvas.dataset.open=slots.filter(s=>s?.have).length;const v=String(Math.round(now/END*100));if(canvas.getAttribute('aria-valuenow')!==v)canvas.setAttribute('aria-valuenow',v);
}
if(gl){
 addEventListener('resize',resize);resize();
 gather().then(()=>{build();requestAnimationFrame(frame);if(!muted)setTimeout(()=>{loading??=prepare().catch(()=>loading=null)},400)}).catch(e=>{console.error(e);$('error').textContent='·'});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});canvas.addEventListener('webglcontextrestored',build);
}
label();
// a still moment, for checking
const still=location.hash.startsWith('#t=')?+location.hash.slice(3):null;
