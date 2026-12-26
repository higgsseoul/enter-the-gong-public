// The people of a photograph, without their background, gather out of the dark in front of the sphere.
// Each photograph answers a finger in its own way: grains, water, a lamp, strings, ink, broken time. One canvas serves every page.
import {gongVoice} from './touch-sound.mjs?v=20261226031438837';
const ARMS='e775bda0353355b36b8713c077d6697e8c00cb31740535447df8e6e461e64ade'; // one body, many arms: its outline echoes
// Cut out by hand; other photographs stay photographs. Each names its layers and the voice of its touch.
const people={
 '4d89c26f05070ae32a69f00696961975cc6f8ea96bacf76b860821311da64573':{layers:['body','grains']},
 [ARMS]:{layers:['echo','lines']},
 '799b43536130c097a1a67f49d3bb4acee2c016dc261448573d91cfaa384af87e':{layers:['strips'],rub:{rough:true,short:true}},
 'a18bd2a00640d5a54b335171b61a082e1b949a92be3f6604a39ca59a7247b735':{layers:['ink'],tap:{power:.6}},
 'a8ad67887f5dcacd3abce5f4bf87ee91db9da252aea024500be7792274bab053':{layers:['lamp'],tap:{power:.5}},
 'bbd55795c650530a4cbcc26771815b3a8e248d52930c4f23062ac19e8f1b9685':{layers:['ripple']}};
const head=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D pic;  // colour and the shape of the people
uniform vec2 view,area,mid; // pixels: canvas, people; their centre in the canvas from the top left
uniform float time,age,ring;
uniform vec3 hand;      // x, y, pressure
uniform vec4 rip[8];    // x, y, age, power
const float PI=3.14159265;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float luma(vec3 c){return dot(c,vec3(.3,.59,.11));}
`;
const flat=`#version 300 es
out vec2 at;void main(){at=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(at*2.-1.,0.,1.);}`;
const open=head+`in vec2 at;out vec4 color;
vec2 here(){return (vec2(at.x,1.-at.y)*view-mid)/area+.5;}
vec2 sq(vec2 p){return vec2(p.x*area.x/area.y,p.y);}
float shape(vec2 p,float b){return p==clamp(p,0.,1.)?textureLod(pic,p,b).a:0.;}
`;
const grains=head+`uniform vec2 grid;uniform float grow;out vec3 tint;out float glow;
void main(){float n=float(gl_VertexID);vec2 cell=vec2(mod(n,grid.x),floor(n/grid.x));
 float s=hash(cell*.137+3.1),s2=hash(cell.yx*.271+7.7),s3=hash(cell*.419+1.7),s4=hash(cell.yx*.613+5.3);
 vec2 p=(cell+.5+(vec2(s,s2)-.5)*.9)/grid;vec4 c=textureLod(pic,p,0.);float A=area.x/area.y;
 gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;glow=0.;tint=vec3(0.);
 if(c.a<.15)return; // nothing but the people
 float l=luma(c.rgb);vec2 q=vec2((p.x-.5)*A,.5-p.y);
 // Six streams of gold turn inward and become them.
 float arm=floor(s*6.)/6.*2.*PI+(s3+s4-1.)*.8,late=.62*s2+.25*p.y,go=smoothstep(late*4.4,late*4.4+3.2,age),far=1.-go;
 vec2 from=vec2(cos(arm),sin(arm))*(.3+.65*sqrt(hash(cell*.311+9.1)));from.x*=max(1.,view.x/view.y);
 float a=far*far*2.8;q=mat2(cos(a),sin(a),-sin(a),cos(a))*mix(from,q,go);
 q+=(.003+.02*far)*vec2(sin(time*.7+s*30.),cos(time*.6+s2*30.));
 // A touch throws them far, spins them, and lets them drift home.
 vec2 away=vec2(0.);float hot=0.;
 for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;vec2 e=q-vec2((r.x-.5)*A,.5-r.y);float d=length(e)+.001;
  float k=r.w*exp(-d*d*15.)*(1.-exp(-r.z*6.))*exp(-r.z*.62);vec2 o=e/d;
  away+=k*(o*(.14+.5*s*s3)+vec2(-o.y,o.x)*(.2*s4)*sin(r.z*1.4)+.1*vec2(sin(s2*40.+r.z),cos(s*40.+r.z)));hot+=k;}
 {vec2 e=q-vec2((hand.x-.5)*A,.5-hand.y);float d=length(e)+.001,k=hand.z*exp(-d*d*34.);away+=k*e/d*(.06+.16*s);hot+=k*.7;}
 q+=away+ring*.011*vec2(sin(time*31.+s*90.),cos(time*27.+s2*90.));
 vec3 gold=vec3(1.,.69,.33);tint=mix(gold*(.35+.6*s),pow(c.rgb,vec3(1.55))*vec3(1.22,1.1,1.04)+gold*.035,go);tint=mix(tint,vec3(1.,.8,.5)*(l*.9+.45),min(.85,hot*.9));
 tint*=1.+ring*.35+.25*step(.985,s4)*(1.+sin(time*2.+s*50.));
 glow=mix(.85*smoothstep(0.,.9,age)*step(.45,s2),c.a*(.55+.45*smoothstep(.04,.3,l)),go);
 vec2 at=(vec2(mid.x,view.y-mid.y)+q*area.y)/view*2.-1.;vec2 rim=1.-abs(at);glow*=smoothstep(0.,.08,rim.x)*smoothstep(0.,.12,rim.y);
 if(glow<.012)return;
 gl_Position=vec4(at,0.,1.);gl_PointSize=clamp(grow*(.75+.6*s3+1.1*min(1.,hot)),1.,22.);}`;
const dot=`#version 300 es
precision highp float;in vec3 tint;in float glow;out vec4 color;
void main(){float d=length(gl_PointCoord-.5),a=glow*(1.-smoothstep(.2,.52,d));color=vec4(tint*a,a);}`;
// A dark body under the grains, so the sphere and sky behind do not shine through the cloth.
const body=open+`void main(){vec2 p=here();float a=shape(p,0.);if(a<.01){color=vec4(0.);return;}
 float hot=0.;for(int i=0;i<8;i++){vec4 r=rip[i];vec2 e=sq(p)-sq(r.xy);hot+=r.w*exp(-dot(e,e)*13.)*(1.-exp(-r.z*6.))*exp(-r.z*.55);}
 {vec2 e=sq(p)-sq(hand.xy);hot+=hand.z*exp(-dot(e,e)*30.);}
 a*=smoothstep(3.4,7.5,age)*(1.-min(1.,hot*1.5));color=vec4(pow(texture(pic,p).rgb,vec3(1.5))*.8*a,a*.94);}`;
const echo=open+`float rim(vec2 p){vec2 h=.0045*vec2(area.y/area.x,1.);return min(1.,(abs(shape(p+vec2(h.x,0.),1.)-shape(p-vec2(h.x,0.),1.))+abs(shape(p+vec2(0.,h.y),1.)-shape(p-vec2(0.,h.y),1.)))*smoothstep(.95,.8,p.y));}
void main(){vec2 p=here(),o=vec2(.5,.5);float live=(.3+.6*ring)*smoothstep(3.,7.,age);vec3 g=vec3(0.);
 for(int k=0;k<9;k++){float f=fract(time*.075+float(k)/9.),s=1.+f*.95;vec2 q=o+(p-o)/s;q.x+=.008*f*sin(q.y*18.+time*1.3+float(k));
  g+=rim(q)*sin(PI*f)*(1.-f)*live*mix(vec3(1.,.8,.48),vec3(.55,.45,1.),f)*1.5;}
 for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;float f=length(sq(p)-sq(r.xy))-r.z*.42;
  g+=max(0.,sin(f*52.))*exp(-f*f*70.)*r.w*exp(-r.z*.75)*smoothstep(0.,.12,r.z)*vec3(1.,.74,.4)*.16;}
 g*=1.-shape(p,0.)*.8;vec2 e=min(at,1.-at);g*=smoothstep(0.,.08,e.x)*smoothstep(0.,.1,e.y);color=vec4(g,0.);}`;

// The effects below draw the people themselves, always on nothing, so no frame can show.
const scene=open+`uniform vec3 lamp;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.1;a*=.5;}return s;}
vec4 who(vec2 p){if(p!=clamp(p,0.,1.))return vec4(0.);vec4 c=textureLod(pic,p,0.);return vec4(pow(c.rgb,vec3(1.4))*vec3(1.2,1.1,1.04),1.)*c.a;}
float waves(vec2 p,out vec2 push){float s=0.;push=vec2(0.);for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;
 vec2 e=sq(p)-sq(r.xy);float d=length(e)+.0001,f=d-r.z*.36,w=sin(f*46.)*exp(-f*f*46.)*r.w*exp(-r.z*.6)*smoothstep(0.,.12,r.z);s+=w;push+=e/d*w;}return s;}
vec4 draw(vec2 p);
void main(){vec2 e=min(at,1.-at);color=draw(here())*smoothstep(0.,.05,e.x+.02)*smoothstep(0.,.1,e.y);}
`;
// Water: a ring opens from the middle and they stand in it, with their reflection at their feet.
const ripple=scene+`vec4 draw(vec2 p){vec2 push,q=sq(p)-sq(vec2(.5,.6));float w=waves(p,push),d=length(q)+.001,front=max(0.,age-.6)*.24;
 float first=exp(-pow((d-front)*9.,2.))*smoothstep(7.5,4.,age)*smoothstep(.6,1.2,age),calm=smoothstep(2.,8.,age);
 float turn=time*.12,idle=fract(turn)*1.7,soft=exp(-pow((d-idle)*8.,2.))*(1.-fract(turn))*step(1.,turn)*.35;
 float swell=first+soft;push+=q/d*swell*sin((d-front)*40.)*.8;w+=first*.22+soft*.4;
 float water=smoothstep(.985,1.01,p.y);vec2 u=p;u.y=mix(p.y,2.-p.y*1.,step(1.,p.y));
 vec2 o=push*.05+q/d*sin(d*70.-time*9.)*ring*.004;o.x+=(.012*(1.-calm)+.007*water)*sin(p.y*(60.+60.*water)+time*2.2);o.x*=area.y/area.x;
 vec4 r=who(u-o*1.22),g=who(u-o),b=who(u-o*.8);vec4 c=vec4(r.r,g.g,b.b,max(g.a,max(r.a,b.a)));
 {c.rgb=pow(c.rgb,vec3(1.45))*1.12;float l=luma(c.rgb);c.rgb*=mix(1.,.72,smoothstep(.3,.95,l));c.rgb=mix(c.rgb,l*.62*vec3(1.1,.93,.86),.35*smoothstep(.4,.9,l));
  // They stood against the light: the burnt outline melts into the mist, and inside the black cloth the evening sea keeps moving.
  vec2 v=clamp(u-o,.001,.999);float in_=smoothstep(.50,.98,shape(v,3.2)),cloth=luma(textureLod(pic,v,1.).rgb),dark=(1.-smoothstep(.10,.42,cloth))*c.a;
  vec2 s=sq(v);float bend=.6*sin(s.x*7.+time*.35)+.35*sin(s.x*17.-time*.5+s.y*9.),row=s.y*74.+bend*2.2-time*.55,len=noise(vec2(s.x*9.+7.*hash(vec2(floor(row),2.)),floor(row)*3.1));
  float seaLine=exp(-pow((fract(row)-.5)*4.6,2.))*smoothstep(.42,.86,len)*(.55+.45*sin(time*.9+floor(row)*2.4+s.x*5.)),fine=pow(noise(vec2(s.x*46.+bend*3.,s.y*210.-time*1.6)),5.);
  float chip=smoothstep(.40,.70,cloth)*(1.-smoothstep(.16,.42,luma(textureLod(pic,v,4.6).rgb)))*smoothstep(.40,.55,v.y);c.rgb*=1.-.88*chip;dark=max(dark,chip*c.a); // sky left between the legs
  vec3 sea=mix(vec3(.50,.40,.78),vec3(1.,.60,.30),smoothstep(.25,.95,v.y));
  c.rgb=mix(c.rgb*.30,c.rgb,in_)+(sea*(seaLine*.62+fine*.75)*(1.+1.2*ring+1.5*abs(w))+sea*.035)*dark*in_;c.a*=1.-.22*dark;
  c*=mix(.10,1.,smoothstep(.22,.80,shape(v,2.4)))*mix(1.,.55,smoothstep(.86,1.,v.y));}
 c*=smoothstep(front+.02,front-.2,d);c*=mix(1.,.42*smoothstep(1.24,1.,p.y),step(1.,p.y));
 c.rgb+=vec3(1.,.72,.4)*max(0.,w)*(.2+.5*c.a);c.rgb*=1.-.35*max(0.,-w);return c;}`;
// A lamp: almost nobody until light passes over the cloth. It wanders alone, and follows a finger.
const lampLight=scene+`vec4 draw(vec2 p){vec2 q=sq(p),e=sq(lamp.xy)-q;float d=length(e)+.001,near=exp(-d*d*17.)*lamp.z,trail=0.,burst=0.;
 for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;float k=length(q-sq(r.xy));trail+=r.w*exp(-k*k*26.)*exp(-r.z*.42)*(1.-exp(-r.z*5.));burst+=r.w*exp(-pow((k-r.z*.2)*7.,2.))*exp(-r.z*.9);}
 vec4 c=who(p);vec2 h=.006*vec2(area.y/area.x,1.);float l=luma(textureLod(pic,p,2.).rgb);
 vec2 g=vec2(luma(textureLod(pic,p+vec2(h.x,0.),2.).rgb)-l,luma(textureLod(pic,p+vec2(0.,h.y),2.).rgb)-l);
 float side=1.+clamp(dot(e/d,g)*7.,-.4,.7),lit=1.55*(1.-exp(-near*1.1-trail*.55));
 vec3 r=c.rgb*(.13+lit*side*1.55*mix(vec3(1.),vec3(1.2,.95,.68),min(1.,near)));r=1.-exp(-r*1.05);r*=1.08;
 r+=vec3(1.,.66,.32)*(near*.075+ring*.05*exp(-d*4.));
 float dust=0.;for(int k=0;k<2;k++){vec2 m=q*(34.+17.*float(k))+vec2(.5*sin(time*.5+float(k)),time*(.35+.3*float(k)));vec2 id=floor(m);float s=hash(id+float(k)*9.);
  vec2 f=fract(m)-.5-.32*vec2(sin(s*40.+time*.8),cos(s*70.+time*.6));dust+=smoothstep(.13,.02,length(f))*step(.6,s)*(.5+.5*sin(time*2.+s*50.));}
 r+=vec3(1.,.74,.4)*dust*(near*.75+burst*1.1);return vec4(r,c.a*.95)*smoothstep(.3,3.,age);}`;
// Strings: the body is a hill of sound. Lines rise where it stands and shake when struck.
const lines=scene+`float stand(vec2 p){return p==clamp(p,0.,1.)?smoothstep(.12,.8,textureLod(pic,p,1.6).a):0.;}
vec4 draw(vec2 p){const float N=66.;float px=1./area.y,thick=max(1.1,area.y/N*.13);
 for(int i=6;i>=0;i--){float y=(floor(p.y*N)+float(i)+.5)/N,late=(1.-y)*3.4;float grow=smoothstep(late+.3,late+2.,age),b=stand(vec2(p.x,y));if(b<.02||grow<=0.)continue;
  float bump=0.,shake=0.;vec2 here=sq(vec2(p.x,y)),e=here-sq(hand.xy);bump+=hand.z*exp(-dot(e,e)*70.)*2.2;
  for(int k=0;k<8;k++){vec4 r=rip[k];if(r.w<=0.)continue;float far=length(here-sq(r.xy)),d=far-r.z*.34;bump+=r.w*exp(-d*d*170.)*exp(-r.z*.8)*2.2;shake+=r.w*exp(-far*far*14.)*exp(-r.z*1.1);}
  float up=b*1.5+bump*b+(ring*.5+shake*1.5)*b*sin(p.x*58.+y*40.)*sin(time*23.+y*90.)+.8*(noise(vec2(p.x*22.,y*60.+time*.4))-.3)*b+(1.-grow)*2.*sin(p.x*30.+time*3.);
  float line=y-up/N,d=abs(p.y-line)/px;float seen=b*grow;
  if(d<thick*1.6){float l=luma(textureLod(pic,vec2(p.x,y),2.).rgb),a=1.-smoothstep(thick*.45,thick*1.6,d);
   vec3 t=mix(vec3(.62,.5,.86),vec3(1.,.78,.47),clamp(.25+y*.7+bump*.4,0.,1.));t=mix(t,vec3(1.,.95,.85),clamp(l*.8+ring*.4+bump*.3,0.,1.));
   return mix(vec4(.02,.014,.03,.92),vec4(t*(.82+.5*l+.5*min(1.,bump)),1.),a)*seen;}
  if(p.y>line)return vec4(.02,.014,.03,.92)*seen;}
 return vec4(0.);}`;
// Ink: blots open in the dark, first as a wash without colour, then as faces. A finger lets them run again.
const ink=scene+`vec4 draw(vec2 p){vec2 q=sq(p);float rough=fbm(q*7.),fine=fbm(q*30.),m=-1.,wet=0.,edge=0.;
 for(int i=0;i<5;i++){float k=float(i);vec2 at=sq(vec2(.12+.19*k,.35+.3*hash(vec2(k,4.))));float R=.24*sqrt(max(0.,age-.4-1.1*hash(vec2(k,2.))*2.))-.02;m=max(m,(R-length(q-at)-(rough-.5)*.42)*5.);}
 for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;float R=.05+.17*sqrt(r.z),d=length(q-sq(r.xy))+(rough-.5)*.3,k=r.w*exp(-r.z*.34)*(1.-exp(-r.z*5.));
  wet+=k*smoothstep(R,R*.35,d);edge+=k*exp(-pow((d-R)*26.,2.));}
 wet=min(1.,wet);float shown=smoothstep(0.,.35,m),colour=smoothstep(1.3,3.2,m)*(1.-wet*.95);
 vec2 flow=vec2(noise(q*2.6+vec2(3.,time*.16)),noise(q*2.6+vec2(9.,-time*.14)))-.5+.16*(vec2(rough,fine)-.47);vec2 u=p-flow*vec2(area.y/area.x,1.)*(wet*.42+.12*(1.-smoothstep(.2,2.4,m)));
 vec4 c=who(u);float l=luma(c.rgb);vec3 wash=vec3(.86,.8,.69)*(.05+.8*smoothstep(.02,1.05,l+(fine-.45)*.22*c.a))*c.a;
 c.rgb=mix(wash,c.rgb*1.06,colour);float smoke=shape(clamp(u,.001,.999),5.)*wet*smoothstep(.34,.85,noise(q*4.+flow*3.+vec2(0.,time*.25))*.6+rough*.6);
 c.rgb+=vec3(.86,.78,.66)*smoke*.34*(1.-c.a*.45);float rim=exp(-pow((m-.12)*4.5,2.))*smoothstep(7.,3.,age);
 c.rgb+=vec3(1.,.79,.5)*(edge*.3+rim*.3)*(c.a*.8+.2*shape(clamp(p,.001,.999),5.));c.rgb*=1.+ring*.25;return c*max(shown,0.);}`;
// Broken time: upright slivers, each stopped at another moment, slide until they agree.
const strips=scene+`vec4 draw(vec2 p){float N=floor(area.x/area.y*30.),x=p.x*N,k=floor(x),f=fract(x),s=hash(vec2(k,3.)),s2=hash(vec2(k,8.)),mid=(k+.5)/N;
 float mess=1.-smoothstep(1.+s*3.6,3.4+s*3.6,age),near=0.;
 for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;float d=abs(mid-r.x)*area.x/area.y;near+=r.w*exp(-pow(d/(.16+r.z*.22),2.))*(1.-exp(-r.z*5.))*exp(-r.z*(.45+.5*s2));}
 {float d=(mid-hand.x)*area.x/area.y;near+=hand.z*.35*exp(-d*d*30.);}
 float pass=time*.09,d=mid-(fract(pass)*1.6-.3);near+=.16*exp(-d*d*90.)*step(1.,pass);
 float off=min(1.2,mess+near);vec2 u=vec2(p.x+(s2-.5)*.1*off,p.y+(s-.5)*1.15*off+.03*off*sin(time*(.6+s)+s2*6.)+ring*.006*sin(time*30.+k*2.));
 vec4 c=who(u);float part=min(1.,off*1.6),l=luma(c.rgb),gap=smoothstep(0.,.09,min(f,1.-f));
 c*=mix(1.,gap,part);c.rgb=mix(c.rgb,l*(s2>.5?vec3(.86,.8,1.25):vec3(1.5,1.05,.6)),.7*part);
 c.rgb+=(s2>.5?vec3(.5,.42,.9):vec3(1.,.7,.36))*c.a*part*.13;
 float thread=exp(-pow((f-.5)*9.,2.))*part*exp(-pow((p.y-.5-(s-.5)*.5)*2.6,2.));c.rgb+=vec3(1.,.72,.38)*thread*.1*(near>.02?1.:mess);
 return c*smoothstep(s*1.4,s*1.4+1.4,age)*smoothstep(1.12,1.,p.y);}`;
const programs={echo:[flat,echo],body:[flat,body],grains:[grains,dot],ripple:[flat,ripple],lamp:[flat,lampLight],lines:[flat,lines],ink:[flat,ink],strips:[flat,strips]};

export function peopleStage(stage){
 const canvas=document.createElement('canvas'),calm=matchMedia('(prefers-reduced-motion: reduce)');
 let gl,layers={},current='',ready=false,ticket=0,running=false,drawn='';
 // Everything the canvas needs is set here, so an old stylesheet in a browser cannot break it.
 Object.assign(canvas.style,{position:'absolute',left:'0',top:'0',width:'100%',zIndex:'1',touchAction:'none',cursor:'pointer',display:'none'});
 canvas.className='people';canvas.setAttribute('aria-hidden','true');
 const make=(vertex,fragment)=>{
   const p=gl.createProgram();
   for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(p,s)}
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const at={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;at[n.replace('[0]','')]=gl.getUniformLocation(p,n)}
   return {p,at};
 };
 function begin(){
   gl=canvas.getContext('webgl2',{antialias:false});if(!gl)return false;
   gl.bindVertexArray(gl.createVertexArray());gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   for(const [n,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]])gl.texParameteri(gl.TEXTURE_2D,n,v);
   stage.append(canvas);return true;
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});
 canvas.addEventListener('webglcontextrestored',()=>{const key=current;current='';layers={};if(begin())show(key)});

 const hand={x:.5,y:.5,press:0},light={x:.5,y:.4,z:0},rips=[],waves=new Float32Array(32),box={x:0,y:0,w:1,h:1};
 let ratio=1,drag=null,last=0,clock=0,age=0,ring=0,rubbed=0;
 const spot=e=>[(e.clientX-box.x)/box.w,(e.clientY-box.y)/box.h];
 const wave=(x,y,power)=>{rips.unshift({x,y,power,age:0});rips.length=Math.min(8,rips.length)};
 const sing=(e,x,y)=>{const reach=Math.min(1,Math.hypot((x-.5)*ratio,y-.5)*1.5);gongVoice.strike(e.clientX/innerWidth,{power:.75,rate:reach>.62?.75:.5,hz:420*Math.pow(2,reach),deep:true,...people[current]?.tap})};
 canvas.addEventListener('pointerdown',e=>{
   e.stopPropagation();if(drag||e.button||!ready)return;
   const [x,y]=spot(e);canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x,y,far:0,sung:gongVoice.ready()};hand.x=x;hand.y=y;wave(x,y,1);
   if(drag.sung)sing(e,x,y);
 });
 canvas.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;e.stopPropagation();
   const [x,y]=spot(e);drag.far+=Math.hypot((x-drag.x)*ratio,y-drag.y);drag.x=hand.x=x;drag.y=hand.y=y;
   if(drag.far>.1){drag.far=0;wave(x,y,.75);
     if(gongVoice.ready()&&performance.now()-rubbed>420){rubbed=performance.now();gongVoice.strike(e.clientX/innerWidth,{power:.3,rate:1,hz:800,short:true,...people[current]?.rub})}}
 });
 // Browsers open sound when the finger lifts, so the very first touch rings then.
 for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{
   if(drag?.id!==e.pointerId)return;e.stopPropagation();const d=drag;drag=null;if(k==='pointerup'&&!d.sung)sing(e,d.x,d.y);
 });
 canvas.addEventListener('click',e=>e.stopPropagation());

 function show(key){
   let known=people[key]&&(gl||begin());
   if(known)try{for(const n of people[key].layers)layers[n]??=make(...programs[n])}catch(e){console.error(e);known=false}
   if(!known){current='';ready=false;ticket++;drag=null;canvas.style.display='none';document.body.classList.remove('people-shown');return false}
   if(key===current)return true;
   current=key;ready=false;const mine=++ticket,img=new Image();
   canvas.style.display='block';document.body.classList.add('people-shown');gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   const load=tries=>{img.onerror=()=>{if(mine===ticket&&tries)setTimeout(()=>load(tries-1),1500)};img.src='/photos/people/'+key+'.webp'+(tries<3?'?again='+tries:'')};
   img.onload=()=>{
     if(mine!==ticket)return;
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
     ratio=img.naturalWidth/img.naturalHeight;age=0;rips.length=0;Object.assign(light,{x:.5,y:.4,z:0});hand.press=0;drawn='';ready=true;
     if(!running){running=true;last=0;requestAnimationFrame(frame)}
   };
   load(3);return true;
 }
 function frame(t){
   if(!ready){running=false;return}
   requestAnimationFrame(frame);
   const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
   if(document.hidden)return;
   const still=calm.matches;clock+=still?0:dt;age=still?30:age+dt;
   // They stand on the horizon, in front of the sphere.
   const W=stage.clientWidth,H=stage.clientHeight,scale=Math.min(devicePixelRatio||1,W<900?2:1.5);
   box.h=Math.min(H*.395,W*.97/ratio,W<900?1e9:430);box.w=box.h*ratio;box.x=(W-box.w)/2;box.y=H*.478-box.h;
   const w=Math.round(W*scale),h=Math.round(H*.6*scale);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.height=h/scale+'px';drawn=''}
   if(still&&drawn===current)return;drawn=current;
   hand.press+=((drag&&!still?1:0)-hand.press)*(1-Math.exp(-dt*(drag?6:2.6)));
   // The lamp wanders by itself until a finger takes it.
   const held=drag&&!still,ease=1-Math.exp(-dt*(held?9:1.1));
   if(still)Object.assign(light,{x:.5,y:.4,z:1.6});else{
     light.x+=((held?hand.x:.5+.34*Math.sin(clock*.52))-light.x)*ease;light.y+=((held?hand.y:.42+.3*Math.sin(clock*.37+.6))-light.y)*ease;light.z+=((held?1.25:.72)-light.z)*ease;}
   for(const r of rips)r.age+=dt;while(rips.length&&rips.at(-1).age>9)rips.pop();
   ring+=(Math.min(1,gongVoice.level())-ring)*.3;
   waves.fill(0);if(!still)rips.forEach((r,i)=>waves.set([r.x,r.y,r.age,r.power],i*4));
   gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   const rows=Math.round(Math.min(box.h*scale/2.3,Math.sqrt(95000/ratio))),cols=Math.round(rows*ratio);
   for(const name of people[current].layers){
     const {p,at}=layers[name];gl.useProgram(p);
     gl.uniform2f(at.view,w,h);gl.uniform2f(at.area,box.w*scale,box.h*scale);gl.uniform2f(at.mid,(box.x+box.w/2)*scale,(box.y+box.h/2)*scale);
     for(const [n,v] of [['age',age],['time',clock],['ring',still?0:ring],['grow',box.h*scale/rows*1.3]])if(at[n])gl.uniform1f(at[n],v);
     if(at.hand)gl.uniform3f(at.hand,hand.x,hand.y,hand.press);if(at.lamp)gl.uniform3f(at.lamp,light.x,light.y,light.z);if(at.rip)gl.uniform4fv(at.rip,waves);
     if(name==='grains'){gl.uniform2f(at.grid,cols,rows);gl.drawArrays(gl.POINTS,0,rows*cols)}else gl.drawArrays(gl.TRIANGLES,0,3);
   }
   Object.assign(canvas.dataset,{key:current.slice(0,4),age:age.toFixed(1),ring:ring.toFixed(3),layers:people[current].layers.join()});
 }
 return {show};
}
