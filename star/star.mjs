// The first room: an empty desert at dusk. Its sand rises, night falls, and the sand has become the figure. One finger gathers them, letting go rings the gong and the figure moves into its next gesture; two fingers turn it all the way round.
const foyer=document.querySelector('.foyer'),canvas=document.createElement('canvas');canvas.className='star';canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');foyer.prepend(canvas);
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const base=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D noi,land;uniform vec2 view;uniform float time,age,ring,echo,size,go,mor,low,since;uniform vec4 hand;uniform vec3 mid;uniform vec2 door;uniform vec4 orb,pass;uniform float down,air_,held_;uniform vec4 ball,core;uniform float thump,rise;uniform vec4 foot;
float lub(float t){t=mod(t,1.42);float a=(t-.16)/.085,b=(t-.46)/.11;return exp(-a*a)+.62*exp(-b*b);}
uniform mat3 turn;uniform vec4 rip[8];
const float PI=3.14159265;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);ivec2 k=ivec2(i)&255,m=(k+1)&255;return mix(mix(texelFetch(noi,k,0).r,texelFetch(noi,ivec2(m.x,k.y),0).r,f.x),mix(texelFetch(noi,ivec2(k.x,m.y),0).r,texelFetch(noi,m,0).r,f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float luma(vec3 c){return dot(c,vec3(.3,.59,.11));}
float part(float id){float s=fract(id*.41421+.7);s=.10*s+.22*pow(s,24.);return smoothstep(s,s+.68,mor);}
// Shoulders and arms sink first and leave the head room to come up.
// From one gesture to the next the body moves as a body: what has far to go (an arm) swings out along an arc, the rest turns over slowly.
vec3 way_(vec3 a,vec3 b,float m){vec3 d=b-a;float far=length(d),limb=smoothstep(.10,.30,far);if(d.y<0.)m=mix(m,smoothstep(0.,.70,m),limb);else m=mix(m,smoothstep(0.,.66,m),smoothstep(.02,.12,d.y));vec2 out_=vec2(clamp((a.x+b.x-1.)*2.5,-1.,1.),0.);return mix(a,b,m)+vec3(out_,.18)*far*smoothstep(.10,.38,far)*.17*sin(m*PI);}
`;
const flat=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`;
const paint=base+`out vec4 color;
 // The same evening as the old gate picture, held so that the gate stands behind the figure on a phone.
 vec3 desert(vec2 q,float A){float k=1.+.035*smoothstep(0.,14.,age)+.16*orb.z,hw=min(.5,A*.25),cx=clamp(.72,hw,1.-hw),tall=min(1.,2./A);vec2 p=vec2(cx+q.x*.5*tall/k,.5+(q.y-.5)*tall/k);
  float floor_=smoothstep(.715,.74,p.y);p.x+=floor_*(fbm(vec2(p.x*9.-time*.10,p.y*60.))-.45)*.0022;return texture(land,p).rgb;}
void main(){float A=view.x/view.y;vec2 raw=vec2(gl_FragCoord.x/view.x,1.-gl_FragCoord.y/view.y),q=vec2((raw.x-.5)*A,raw.y);float near=length(q-hand.xy),m=fbm(vec2(q.x*1.4+time*.008,q.y*1.7-time*.005));vec2 b=q-mid.xy;
 vec3 c=vec3(.006,.009,.017)+vec3(.022,.034,.06)*m*m*1.6;c+=vec3(.028,.042,.075)*exp(-dot(b,b)*6.);c+=vec3(.55,.68,1.)*hand.z*(exp(-near*near*420.)*.32+exp(-near*7.)*.07);
 for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;float w=.03+.008*r.z,f=(length(q-r.xy)-r.z*.05)/w;c+=vec3(.16,.2,.3)*r.w*exp(-f*f)*exp(-r.z*.11)*smoothstep(0.,.6,r.z)*(.3+m)*.7;}
 c=1.-exp(-c*1.6);
 {vec3 d=desert(q,A);d=clamp((mix(vec3(luma(d)),d,1.22)-.5)*1.095+.5,0.,1.)*1.045;float dark=smoothstep(1.2,9.,since),l=luma(d),low_=smoothstep(.70,.74,q.y);
  // Blowing sand: long thin veils close to the ground, stronger as it begins to rise.
  float gust=smoothstep(0.,1.4,since)*(1.-smoothstep(3.,6.5,since)),depth=max(.02,q.y-.69),veil=fbm(vec2(q.x*1.3/(depth+.16)-time*(.16+.5*gust),q.y*26.+sin(q.x*3.+time*.2)))*smoothstep(.69,.75,q.y);
  vec3 eve=d*(1.+.06*sin(time*.21))+vec3(.95,.55,.32)*pow(veil,3.)*(.30+.9*gust);
  eve+=vec3(.8,.42,.22)*gust*.20*fbm(vec2(q.x*2.-time*.2,q.y*3.+time*.35))*smoothstep(.15,.75,q.y);
  eve*=(1.-.22*smoothstep(.26,0.,q.y))*(1.-.45*smoothstep(.74,1.,q.y));
  float left=1.-smoothstep(0.,1.,dark*1.75-.75*exp(-abs(q.y-.66)*7.)); // the horizon is the last to go out
  vec3 night=vec3(.10,.15,.30)*(pow(l,1.35)*.55*smoothstep(.30,.72,q.y)+low_*l*.35)*(1.-.75*smoothstep(.82,1.,q.y));
  c=mix(c+night,eve,left);}
 if(pass.w>.003&&orb.y<0.){ // The small gong crosses the sand: its light lies on the ground below it, and where it settles a ring runs out.
  float foot=max(.735,pass.y+pass.z*1.25),deep=max(.06,foot-.66);vec2 e=vec2(q.x-pass.x,(q.y-foot)/(.20+.55*deep));float land_=smoothstep(.69,.73,q.y),d=length(e),grain_=.55+.9*fbm(vec2(q.x*7.,q.y*70.));
  c*=1.-.42*pass.w*exp(-d*d/(pass.z*pass.z*2.2))*land_;c+=vec3(1.,.56,.22)*pass.w*land_*grain_*(.42*exp(-d*d/(pass.z*pass.z*26.))+.13*exp(-d*3.2));
  if(down>=0.){float f=(d-down*.30)/(.016+.03*down),f2=(d-max(0.,down-.55)*.30)/(.016+.03*down);c+=vec3(1.,.68,.36)*land_*grain_*(exp(-f*f)*.75+exp(-f2*f2)*.4*step(.55,down))*exp(-down*.85)*smoothstep(0.,.15,down);}}
 if(ball.z>0.){ // the small gong itself. Far off, the evening air lies over it; whatever stands nearer is drawn over it.
  vec2 e=(q-ball.xy)/ball.z;float d=length(e),in_=1.-smoothstep(1.-1.6/(ball.z*view.y),1.+.8/(ball.z*view.y),d),l=max(0.,1.-length(e+vec2(.30,.36))*.9);vec3 body=vec3(.024,.013,.012)+vec3(.17,.085,.055)*l*l+vec3(.16,.075,.03)*smoothstep(.72,1.,d);
  c=mix(c,mix(body,c,air_*(.42+.30*smoothstep(.5,1.,d))),in_*held_*(orb.y<0.?1.:1.-smoothstep(.0,.25,orb.y)));}
 if(core.w>.002){float d=length(q-core.xy)/core.z;c+=vec3(1.,.52,.20)*core.w*(.55+.75*lub(thump-d*.03))*(.26*exp(-d*.62)+.10*exp(-d*.26));}
 if(orb.y>=0.){ // The light has been touched: it opens where it stands, its rings travel out over the land, and it grows into the sphere of the next room.
  float t=orb.y,R=orb.x;vec2 e=q-door;float d=length(e),a=atan(e.y,e.x),live=smoothstep(0.,.12,t),u=d/R;
  float wob=.035*sin(a*3.+t*1.3)+.025*sin(a*5.-t*1.9)+.05*(noise(vec2(a*2.+9.,t*.8))-.5);
  for(int i=0;i<4;i++){float b=t-float(i)*.42;if(b<=0.)continue;float far=R+.52*(1.-exp(-b*.62)),w=.010+.022*b,g=(d*(1.+wob*.8)-far)/w;c+=vec3(1.,.68,.36)*exp(-g*g)*exp(-b*1.05)*smoothstep(0.,.1,b)*(.42-.06*float(i))*(.45+.9*m);}
  c+=vec3(1.,.58,.25)*live*(exp(-max(0.,u-1.)*1.5)*(.34+.5*exp(-t*2.2))+exp(-d*5.)*.10*exp(-t*.7));
  float open_=smoothstep(-.10,.16,t),in_=1.-smoothstep(.97,1.01,u);c=mix(c,vec3(.010,.007,.010),in_*open_*.97);
  float fil=exp(-pow((u-1.)/(.035+.006/R*.12),2.));c+=vec3(1.,.82,.52)*fil*mix(.30,1.,smoothstep(.3,2.2,t))*live*(.55+.35*sin(a*2.-t*1.7)+.4*exp(-t*2.))*(1.-.55*orb.z);}
 c+=(hash(gl_FragCoord.xy+fract(time*3.1))-.5)*.017;color=vec4(max(c,0.),1.);}`;
const seeds=base+`uniform float dt,fresh;uniform vec2 drift;in vec4 was,speed;in vec3 home,home2;out vec4 is,going;
#define ID float(gl_VertexID)
vec3 silk(vec3 p,float t){vec3 v=vec3(0.);float a=1.,k=4.;for(int i=0;i<3;i++){vec3 s=p*k+vec3(t*.11,t*.07+float(i)*2.,-t*.09);v+=a*vec3(sin(s.z)+cos(s.y*.9),sin(s.x*1.1)+cos(s.z),sin(s.y)+cos(s.x));p=p.zxy+vec3(.31,.17,.53);k*=2.1;a*=.52;}return v;}
void main(){float A=view.x/view.y;vec2 id=vec2(mod(ID,509.),floor(ID/509.));float s=hash(id*.137+3.1),s2=hash(id.yx*.271+7.7),s3=hash(id*.419+1.7),s4=hash(id.yx*.613+5.3);
 float m=part(ID);vec3 rest=way_(home,home2,m);rest+=.008*sin(m*PI)*(vec3(s,s2,s3)-.5);vec3 body=(rest*2.-1.)*size;vec3 wide=vec3((fract(s+time*.0035*(.4+s3))-.5)*(A+.5),s2*1.3-.65,(s4-.5)*.9);wide.y+=.05*sin(wide.x*4.+s3*6.+time*.06);
 vec3 sand=vec3(wide.x-mid.x,.735+.28*pow(s2,1.5)-mid.y,0.);wide=mix(sand,wide,smoothstep(0.,1.,(since-4.-3.*s3)*.5));
 vec3 at=was.xyz,v=speed.xyz;float formed=was.w;vec3 seen=turn*at+vec3(mid.xy,0.),there=turn*body+vec3(mid.xy,0.);
 // The body stands up out of the ground: the hem first, the hidden face last. A very few grains never settle.
 float want=smoothstep(0.,2.,since-.5-1.*s3-1.8*(.9-rest.y))*step(.03,s4)*(1.-.45*sin(m*PI)*step(.90,s2));
 float far=length(there.xy-hand.xy);want*=1.-hand.z*smoothstep(.78,.40,s3*.6+far*1.0);float wake=orb.y<0.?0.:formed<.4?1.:smoothstep(0.,.5,orb.y-max(0.,length(seen.xy-door)-orb.x)*1.25);if(wake>.04)want=0.; // the body stays whole until the light reaches it

 vec3 push=vec3(0.);float loose=0.;for(int i=0;i<8;i++){vec4 r=rip[i];if(r.w<=0.)continue;vec2 e=seen.xy-r.xy;float d=length(e)+.001,edge=(d-r.z*.05)/(.04+.008*r.z),w=r.w*smoothstep(0.,.35,r.z)*exp(-r.z*.13)*exp(-edge*edge);push+=vec3(e/d,(s-.5)*1.2)*w*(.03+.05*s4)*(1.-.45*sin(m*PI));loose+=w*mix(.30,.4,smoothstep(.5,1.,mor));}
 formed+=(want-formed)*dt*(want>formed?1.35:1.7);formed=clamp(formed-loose*dt*(.10+.7*s3*s3),0.,1.);
 vec3 aim=mix(wide,body,smoothstep(0.,.75,formed));bool jump=abs(aim.x-at.x)>A+.1&&formed<.1;if(fresh>.5||jump){at=wide;v=vec3(0.);if(fresh>.5)formed=0.;}
 if(fresh>1.5){at=body;formed=1.;}
 vec2 e=hand.xy-seen.xy;float d=length(e)+.001;vec3 pull=vec3(0.);if(hand.z>.001){float w=hand.z*exp(-d*d*10.);vec2 side=vec2(-e.y,e.x)/d;pull=vec3(e/d*.62*smoothstep(.0,.03+.2*s2*s2,d)+side*.16,-seen.z*.8)*w*(1.-.9*formed)*(.4+s4);}
 float hold=mix(.10,1.25,formed*formed)*(1.+(3.4+6.*smoothstep(.10,.30,length(home2-home)))*sin(m*PI)*formed);vec3 flow=silk(at+vec3(0.,0.,s*.12),time)*mix(.013,.0005,formed);
 float gust=since<0.?0.:exp(-pow((since-1.2-1.6*s3)/1.,2.))*(1.-formed);push+=vec3(sin(at.y*9.+s*6.3+time*.7)*.30,-.09-.13*s4,cos(at.y*7.+s*6.3+time*.6)*.34)*gust;
 if(pass.w>.003&&orb.y<0.){vec2 g=seen.xy-pass.xy-vec2(0.,pass.z*.6);float d=length(g)+.001,w=pass.w*exp(-d*d*(26.-14.*s3))*(1.-formed*formed)*min(1.,pass.z*28.);push+=vec3(vec2(-g.y,g.x*.7)/d*(1.1+1.3*s4)-g/d*(.35*smoothstep(pass.z,pass.z*3.,d)),(s-.5)*.6)*w*1.25;} // sand is wound up by the small gong as it goes by
 // Going through: the light opens. Some grains are thrown out of it, the rest come to it from the land, and all of them circle it.
 if(orb.y>=0.){float t=orb.y,R=orb.x,o=6.2832*fract(s*17.31+s3*3.7)+(.45+.75*s2)*t*mix(1.,.6,orb.z)*(1.+.8*exp(-t)),lift=.34*s4*s4*exp(-pow((t-.9)/.9,2.))+R*(.04+1.15*pow(s4,2.6));vec3 way=vec3(cos(o),sin(o),(s2-.5)*.5);lift*=1.+.35*sin(o*3.+t*.9);
  vec3 ring_=(vec3(door-mid.xy,0.)+way*(R+lift))*turn;aim=mix(aim,ring_,wake);hold=mix(hold,(1.6+3.4*s3)*smoothstep(.15,1.3,t)*(1.+1.6*smoothstep(1.4,2.8,t)),wake);push*=0.;
  vec3 off=turn*at-vec3(door-mid.xy,0.);at+=vec3(drift,0.)*turn*(1.-.75*s4)*exp(-max(0.,length(off)-R*1.3)*7.);at+=vec3(off.xy/max(.0001,length(off.xy))*max(0.,R*(1.01+.10*s2)-length(off.xy)),0.)*turn*min(1.,dt*11.);
  if(orb.w>.5&&(formed<.4?s3<.62:s3<.10)){at=(vec3(door-mid.xy,0.)+way*R*(1.+.25*s2))*turn;v=(way*(-.02+1.15*pow(s4,1.9))+vec3(-way.y,way.x,0.)*.24*s4)*turn;formed=0.;}
 }
 v+=((aim-at)*hold+(pull+push)*turn+(flow-v)*mix(mix(.6,max(1.8,1.75*sqrt(hold)*smoothstep(0.,.12,sin(m*PI))),formed),2.4,wake))*dt; // an arm arrives and stays, it does not swing past
 at+=v*dt;is=vec4(at,formed);going=vec4(v,0.);}`;
const none=`#version 300 es
precision lowp float;out vec4 c;void main(){c=vec4(0.);}`;
const round=`#version 300 es
precision mediump float;out vec4 c;void main(){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;c=vec4(0.);}`;
const project=`float A=view.x/view.y;vec3 p=turn*is.xyz;float k=1.6/(1.6-p.z)*zoom;vec2 q=mid.xy+vec2(0.,(1.-zoom)*mid.z)+p.xy*k;gl_Position=vec4(q.x*2./A,1.-2.*q.y,clamp(-p.z*.6,-.99,.99),1.);if(p.z>1.2)gl_Position=vec4(2.,2.,2.,1.);`;
// The body hides what is behind it, once it is a body.
const solid=base.replace('precision highp sampler2D;','precision highp sampler2D;uniform float unit,zoom;')+`in vec4 is;in vec2 skin,skin2;void main(){gl_PointSize=1.;float m=part(float(gl_VertexID));if(is.w<.93||mix(skin.y,skin2.y,m)>.8){gl_Position=vec4(2.,2.,2.,1.);return;}${project}gl_Position.z+=.03*size;if(hand.z>.12&&length(q-hand.xy)<.22)gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=unit*9.5*size*zoom*mix(1.05,1.6,smoothstep(.12,.8,low));}`;
const grain=base.replace('precision highp sampler2D;','precision highp sampler2D;uniform float unit,zoom;')+`in vec4 is;in vec3 home,face,home2,face2;in vec2 skin,skin2;out vec3 tint;
void main(){${project}float s=fract(float(gl_VertexID)*.61803),s4=fract(float(gl_VertexID)*.75487+.3),f=smoothstep(.25,.95,is.w);vec3 n=vec3(0.),b=vec3(0.);float m=part(float(gl_VertexID)),late=smoothstep(.45,1.,m);n=normalize(turn*(mix(face,face2,m)*2.-1.004)+1e-4);b=mix(home,home2,m)*2.-1.;
 vec2 look=mix(skin,skin2,late);vec4 k1=1.-min(vec4(1.),abs(vec4(skin.y*3.1875)-vec4(0.,1.,2.,3.))),k2=1.-min(vec4(1.),abs(vec4(skin2.y*3.1875)-vec4(0.,1.,2.,3.))),kind=mix(k1,k2,late);
 float l=look.x,head=kind.y,facing=max(0.,n.z);vec3 own=vec3(l);
 float film=facing*1.15+noise(b.xy*26.+b.z*17.)*.9+dot(n,vec3(.35,-.25,0.));vec3 shine=(.5+.5*cos(6.2832*(film+vec3(0.,.33,.67))))*vec3(.72,1.,.95);
 float cloth=smoothstep(.02,.62,l);vec3 lit=mix((own*.55+vec3(.92,.90,1.08)*cloth*1.15+vec3(.018,.02,.032))*(.34+.86*facing)*1.5,own*(.2+.8*facing)*.85+shine*(.10+.62*l)*(.25+.75*facing),head);
 float stage=1.-smoothstep(.12,.8,low);
 // The gestures carry the photograph's own light: folds stay folds, black cloth stays black.
 lit=mix(lit,vec3(.86,.89,1.06)*(.012+1.75*pow(l,1.25))*(.50+.50*facing),stage*kind.x);lit=mix(lit,shine*(.03+1.6*pow(l,1.3))*(.40+.60*facing)+vec3(.85,.95,1.)*pow(l,4.)*.16,stage*kind.y);
 lit=mix(lit,vec3(1.,.90,.84)*(.12+l*.95)*(.3+.8*facing),kind.z);lit=mix(lit,vec3(.85,.93,1.)*l*(.55+.6*pow(.5+.5*sin(time*(.7+s4)+s*40.),4.)),kind.w);
 lit+=stage*(1.-kind.w)*(1.-.6*kind.y)*vec3(.12,.27,.75)*pow(max(0.,dot(n,normalize(vec3(.85,-.35,.25)))),2.)*(.10+1.2*l);
 float rim=(1.-.9*stage)*pow(1.-facing,2.6);lit+=mix(vec3(.27,.32,.50),vec3(.42,.48,.68),head)*rim*(.45+.55*smoothstep(-.7,.5,n.x-n.y));
 lit*=mix(1.,smoothstep(-.02,.55,facing),head*.86);
 lit*=mix(1.,smoothstep(-.12,.2,n.z)*.9+.1,(1.-smoothstep(.90,1.,is.w))*(1.-kind.w));float reach_=max(0.,length(q-door)-orb.x)*1.25,lamp=orb.y<0.?0.:smoothstep(0.,.55,orb.y-reach_);lit*=orb.y<0.?1.:mix(1.,.6,smoothstep(0.,.4,orb.y-reach_+.15)); // the gold climbs the body from the light

 lit*=1.-smoothstep(.46,.79,b.y)*low;
 vec3 seen=vec3(q,0.);float d=length(seen.xy-hand.xy),glow=hand.z*exp(-d*d*90.);vec3 air=vec3(.72,.84,1.)*.12*(.15+s4*s4*s4*1.6);
 float warm=1.-smoothstep(3.,8.5,since),up=smoothstep(0.,2.5,since);air=mix(air,vec3(1.,.60,.34)*(.05+.55*s4*s4*s4)*mix(step(s,.16)*(.35+.65*pow(.5+.5*sin(time*(.5+s4*1.3)+s*300.),3.)),.55,up),warm);lit*=mix(vec3(1.),vec3(1.12,.70,.46),1.-smoothstep(4.5,11.,since));
 vec3 c=mix(air*(1.+glow*4.),lit*1.25,f);float felt=mix(ring,echo,smoothstep(.02,.40,length(q-mid.xy)/max(size,.2)*.62));c*=.84+1.35*pow(felt,1.4);if(orb.y>=0.){float few=step(s,.62);c=mix(c,mix(vec3(1.,.66,.32),vec3(1.,.93,.80),s*s)*(.22+2.6*s4*s4*s4)*few*mix(.18,1.,smoothstep(.25,1.6,orb.y))*mix(.55,1.,smoothstep(.02,.12,orb.x))*(1.-smoothstep(1.02,.95,length(q-door)/orb.x)*smoothstep(.1,.9,orb.y)*(p.z>.0?.9:1.)),lamp*(1.-f*(1.-smoothstep(.1,.9,orb.y-reach_))));}c*=smoothstep(0.,1.5,age)*(1.-.45*glow);if(ball.z>0.&&orb.y<0.)c*=1.-ball.w*held_*(1.-smoothstep(.96,1.04,length(q-ball.xy)/ball.z));if(foot.w>.002){vec2 way=core.xy-foot.xy;float len=length(way),v=dot(q-foot.xy,way)/(len*len),x=dot(q-foot.xy,vec2(-way.y,way.x))/len;
  float head=clamp(rise/2.7,0.,1.),tail=clamp((rise-2.3)/3.4,0.,1.);head=head*head*head*(head*(head*6.-15.)+10.);tail=tail*tail*tail*(tail*(tail*6.-15.)+10.);
  float here=smoothstep(tail-.10,tail+.06,v)*(1.-smoothstep(head-.04,head+.10,v))*smoothstep(-.06,.04,v)*(1.-smoothstep(.96,1.06,v)),swing=cos(v*7.5+rise*.35)*sin(clamp(v,0.,1.)*PI)*.061,a=(x-swing)/.021,b=(x+swing)/.021,near_=max(exp(-a*a),exp(-b*b)),wide=exp(-x*x*70.);
  c*=1.-foot.w*here*(.42*wide+.50*near_);c+=vec3(1.,.50,.14)*luma(lit)*f*foot.w*here*.30*wide;} 
 if(core.w>.002){float d=length(q-core.xy)/core.z,beat=.50+.95*lub(thump-d*.045);c=mix(c,(c*.55+vec3(luma(c)+.05*f))*vec3(1.42,.80,.36),min(.92,core.w*1.25*exp(-d*.40))*f);c*=1.+core.w*beat*2.6*exp(-d*.30)*f;}
 float px=unit*(.80+.5*s+(1.-is.w)*.5*s*s)*k*(1.+.35*head)*(1.-.2*stage);px*=orb.y<0.?1.:1.+.75*s4*lamp;gl_PointSize=max(1.5,px);tint=c*min(1.,px*px/2.25)*.95;if(max(tint.r,max(tint.g,tint.b))<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
// The two bands of gold on the small gong. Touched, they come loose from one pole to the other, unwind round it, and lie down as the ring of the great sphere.
const strand=base+`uniform vec4 coil;uniform float first;in vec4 lay;out vec3 tint;
void main(){float id=float(gl_VertexID),s=fract(id*.61803),s2=fract(id*.75487+.3),s3=fract(id*.56984+.1),t=orb.y,R=orb.x,bead=step(2.5,lay.w),more=step(1.5,lay.w)*(1.-bead),big=step(.5,lay.w)*(1.-more)*(1.-bead);
 float along=(lay.x+1.4)/2.8,from=-.12+.85*along+.05*s2*s2,u=clamp((t-from*(1.-bead)-.02)/(1.70+.10*s3),0.,1.)*smoothstep(0.,.25,t);u=u*u*u*(u*(u*6.-15.)+10.);
 float spine=mod(id,2.)*PI+1.9*sin(lay.x),wide=(mod(lay.y-spine+PI,2.*PI)-PI)*(1.-bead)*mix(1.,.10,smoothstep(.02,.22,u)); // lifting off, the band is spun into a thread
 float a=coil.x*mix(1.,1.55,bead)+mix(spine+wide,lay.y,bead)+t*.62+1.25*(1.-exp(-t*.9))+pow(u,5.)*(s-.5)*3.2+u*(1.-along)*2.2,lat=lay.x*(1.-u)+u*(s2-.5)*.10;
 float rad=R*(mix(.933,1.462,bead)*(1.-u)+u*(1.025+.05*s+.42*pow(s3,7.))+(.80+.45*along+.10*(s-.5)+.45*pow(s3,12.))*pow(sin(u*PI),1.3)*(1.-.7*bead));
 float ct=mix(coil.y,PI*.5,u),cl=coil.z*(1.-u);vec3 b=vec3(cos(a)*cos(lat),sin(lat),sin(a)*cos(lat));vec3 p=vec3(b.x,b.y*cos(ct)-b.z*sin(ct),b.y*sin(ct)+b.z*cos(ct));float n=p.z;p*=rad;p.xy=vec2(p.x*cos(cl)-p.y*sin(cl),p.x*sin(cl)+p.y*cos(cl));
 float shut=1.-(1.-smoothstep(.96*R,1.01*R,length(p.xy)))*step(n,0.);vec2 q=door+p.xy;gl_Position=vec4(q.x*2.*view.y/view.x,1.-2.*q.y,0.,1.);
 float lit=lay.z*mix(.16+1.35*max(0.,n),.26+.16*sin(a*2.-t*1.3),smoothstep(.6,1.,u))*(1.+.5*big)*mix(1.,smoothstep(.15,1.2,t),more)*(1.+2.8*sin(u*PI))*(1.-.45*orb.z)*smoothstep(-.01,.05,t+.04);
 float grow=first*pow(R/first,.45),px=grow*view.y*mix(.042,.062,big)*(.6+.5*mix(max(0.,n),.6,u))*(.8+.4*s);if(bead>.5)px=grow*view.y*mix(.030,.10,step(.97,lay.z));
 gl_PointSize=max(1.5,px);tint=mix(vec3(1.,.72,.40),vec3(1.,.94,.82),max(big,bead*lay.z))*min(2.2,lit*2.1)*shut*min(1.,px*px/2.25);if(tint.r<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
// On the way to the chest: the same gold, let go from above downwards, drawn up along the body in two turning threads, and laid on the heart grain by grain.
const stream=base+`uniform vec4 coil,src;uniform float loose;in vec4 lay;out vec3 tint;
vec3 sphere(float a,float lat){vec3 b=vec3(cos(a)*cos(lat),sin(lat),sin(a)*cos(lat));float ct=cos(coil.y),st=sin(coil.y),cl=cos(coil.z),sl=sin(coil.z);vec3 p=vec3(b.x,b.y*ct-b.z*st,b.y*st+b.z*ct);return vec3(p.x*cl-p.y*sl,p.x*sl+p.y*cl,p.z);}
void main(){float id=float(gl_VertexID),s=fract(id*.61803),s2=fract(id*.75487+.3),s3=fract(id*.56984+.1),along=(lay.x+1.4)/2.8,big=step(.5,lay.w)*step(lay.w,1.5),more=step(1.5,lay.w);
 float from=1.75*along+.55*s2*s2,u=clamp((loose-from)/(2.7+.7*s3),0.,1.);u=u*u*u*(u*(u*6.-15.)+10.);
 vec3 a=sphere(coil.x+lay.y,lay.x),b=sphere(coil.x+lay.y,lay.x);vec2 p0=src.xy+a.xy*src.z*.95,p1=core.xy+b.xy*core.z*.95;vec2 d=p1-p0,side=normalize(vec2(-d.y,d.x)+1e-5);
 float arm=mod(id,2.)*PI,turn_=arm+u*7.5+loose*.35,wide=sin(u*PI)*(.055+.012*s+.10*pow(s3,10.)),deep=sin(turn_);
 vec2 q=mix(p0,p1,u)+side*cos(turn_)*wide+normalize(d+1e-5)*(s2-.5)*.05*sin(u*PI)+vec2(s-.5,s3-.5)*.009*sin(u*PI);
 float n=mix(a.z,b.z,step(.5,u)),on_=smoothstep(.0,.35,loose),fly=sin(u*PI);
 float lit=lay.z*mix((.16+1.35*max(0.,n))*smoothstep(-.05,.1,n),.95+.65*deep,smoothstep(0.,.35,fly))*(1.+.5*big)*mix(1.,.12+.88*smoothstep(.0,.3,fly),more)*(1.+5.*fly)*on_*src.w;
 float R=mix(src.z,core.z,u),px=view.y*mix(R,.062,.8*fly)*mix(.042,.062,big)*(.75+.5*s);gl_PointSize=max(1.5,px);gl_Position=vec4(q.x*2.*view.y/view.x,1.-2.*q.y,0.,1.);
 tint=mix(mix(vec3(1.,.70,.36),vec3(1.,.93,.78),big),mix(vec3(1.,.56,.13),vec3(1.,.80,.40),big),smoothstep(0.,.4,fly))*min(mix(1.9,1.25,fly),lit*1.9)*min(1.,px*px/2.25);if(tint.r<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
const mote=`#version 300 es
precision highp float;in vec3 tint;out vec4 color;void main(){float d=length(gl_PointCoord-.5);color=vec4(tint*(1.-smoothstep(.1,.5,d)),0.);}`;

const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'});
const SPOTS=['was','speed','home','skin','face','home2','skin2','face2'];
// The gestures are 태성's own, from photographs. how wide and how tall each may stand, where its middle is, how far its hem fades.
const POSES=[['bow',1.1,.62,.085,.8],['face',.92,.55,.02,.12,.01],['raise',.86,.44,-.01,.12,.05],['tilt',1.04,.60,.01,.12,.03]];
function make(v,f,record){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}
 SPOTS.forEach((n,i)=>gl.bindAttribLocation(p,i,n));if(record)gl.transformFeedbackVaryings(p,record,gl.SEPARATE_ATTRIBS);else gl.bindAttribLocation(p,0,'is');gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error((gl.getProgramInfoLog(p)||'')+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join());
 const at={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;at[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return {p,at}}
let river,ribbon,wound,grit,land,draw,move,hide,dust,plain,sets,side=0,fresh=1,many=0,lost=false,from=0,to=0,mor=1;const shapes=[],worn=[];
function begin(){
 gl.clearColor(0,0,0,1);draw=make(flat,paint);move=make(seeds,none,['is','going']);hide=make(solid,round);dust=make(grain,mote);ribbon=make(strand,mote);river=make(stream,mote);wound=null;plain=gl.createVertexArray();
 grit=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,grit);const d=new Uint8Array(65536);let x=7;for(let i=0;i<65536;i++){x=Math.imul(x^x>>>15,2246822519)+i*2654435761>>>0;d[i]=x>>>13}
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,d);for(const n of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,n,gl.NEAREST);
 many=shapes[0].byteLength/11;worn.length=0;land=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,land);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,view);for(const [n,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,n,v);gl.activeTexture(gl.TEXTURE1);
 const buffer=(data,use)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,use);return b};
 sets=[0,1].map(()=>({is:buffer(many*16,gl.DYNAMIC_COPY),going:buffer(many*16,gl.DYNAMIC_COPY)}));
 for(const s of sets){s.read=gl.createVertexArray();gl.bindVertexArray(s.read);[s.is,s.going].forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,0,0)});
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
  s.write=gl.createTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,s.write);[s.is,s.going].forEach((b,i)=>gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,i,b));gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null)}
 from=to=0;mor=1;wear();fresh=1;age=0;if(since>=0)since=2;
}
function wear(){for(const n of [from,to])if(!worn[n]){worn[n]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,worn[n]);gl.bufferData(gl.ARRAY_BUFFER,shapes[n],gl.STATIC_DRAW)}
 for(const s of sets){gl.bindVertexArray(s.read);[from,to].forEach((n,j)=>{gl.bindBuffer(gl.ARRAY_BUFFER,worn[n]);[[2,3,gl.UNSIGNED_SHORT,0],[4,3,gl.UNSIGNED_BYTE,many*6],[3,2,gl.UNSIGNED_BYTE,many*9]].forEach(([i,c,t,o])=>{gl.enableVertexAttribArray(i+j*3);gl.vertexAttribPointer(i+j*3,c,t,true,0,o)})})}gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null)}
function next(){if(lost||leaving||mor<.6||since<5.5)return;let n=to;do n=(n+1)%POSES.length;while(!shapes[n]);if(n===to)return;from=to;to=n;mor=0;wear()}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});canvas.addEventListener('webglcontextrestored',()=>{if(leaving)return;begin();lost=false});

const rips=[],hand={x:0,y:.45,press:0},touches=new Map(),waves=new Float32Array(32);
// The empty desert is held for a breath; someone who has seen it is let through sooner, and a touch raises the sand at once.
const view=foyer.querySelector('.landscape');let since=-1,hold=4;try{if(localStorage.getItem('gong-desert'))hold=1.6;localStorage.setItem('gong-desert','1')}catch{}
const awake=()=>{if(since<0){since=0;foyer.classList.add('risen');return true}};
let age=0,clock=0,last=0,ring=0,echo=0,hush=0,hushed=99,one=null,two=null,leaving=false,go=0,left=-1,opened=null,yaw=0,pitch=0,zoom=1,spin=0,held=0,rested=99,slow=0,quality=1,turned=0,painted='';
const place=e=>[(e.clientX/innerWidth-.5)*innerWidth/innerHeight,e.clientY/innerHeight];
const wave=(x,y,power)=>{rips.unshift({x,y,power,age:0});rips.length=Math.min(8,rips.length)};
const sound=(at,touch)=>foyer.dispatchEvent(new CustomEvent('gong:star',{detail:{at,touch}}));
let rubbed=0;const rub=x=>{if(performance.now()-rubbed>900){rubbed=performance.now();sound(x,{power:.22,rate:1,hz:620,short:true})}};
const pair=()=>{const [a,b]=[...touches.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,far:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))}};
function rotate(dx,dy,dt){const a=dx*Math.PI*2/Math.max(320,Math.min(innerWidth,720)),b=dy*2.4/innerHeight;yaw+=a;pitch=Math.max(-.7,Math.min(.7,pitch+b));rested=0;
 turned+=Math.abs(a);if(turned>.8){turned=0;sound(.5+.35*Math.sin(yaw),{power:.13,rate:.5,hz:360,deep:true,short:true})}}
canvas.addEventListener('pointerdown',e=>{if(leaving||e.button===1)return;canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});const [x,y]=place(e);
 if(touches.size===2){one=null;two=pair();two.at=performance.now();return} // the second finger turns the first one's gathering into a hold on the whole figure
 if(touches.size>2)return;
 if(e.button===2||e.shiftKey){two={x:e.clientX,y:e.clientY,far:0,at:performance.now()};return}
 awake();one={id:e.pointerId,x,y,far:0,since:clock};if(hand.press<.15){hand.x=x;hand.y=y}});
canvas.addEventListener('pointermove',e=>{const t=touches.get(e.pointerId);if(!t)return;t.x=e.clientX;t.y=e.clientY;
 if(two){const n=touches.size>1?pair():{x:t.x,y:t.y,far:0},now=performance.now();rotate(n.x-two.x,n.y-two.y,Math.max(.008,(now-two.at)/1000));if(n.far&&two.far)zoom=Math.max(.8,Math.min(2,zoom*n.far/two.far));two={...n,at:now};return}
 if(one?.id!==e.pointerId)return;const [x,y]=place(e);one.far+=Math.hypot(x-one.x,y-one.y);one.x=x;one.y=y;if(one.far>.13){one.far=0;wave(x,y,.28);rub(e.clientX/innerWidth)}});
const up=e=>{if(!touches.delete(e.pointerId))return;if(two){if(performance.now()-two.at>90)spin=0;if(!touches.size)two=null;else{const t=[...touches.values()][0];two={x:t.x,y:t.y,far:0,at:performance.now()}}return}
 if(one?.id!==e.pointerId)return;const d=one;one=null;const held=Math.min(1,(clock-d.since)/3);wave(d.x,d.y,.6+.4*held);if(e.type==='pointerup'){next();hush=.6+.3*held;hushed=0;sound(e.clientX/innerWidth,{power:.6+.3*held,rate:.5,hz:420,deep:true})}};
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,up);
canvas.addEventListener('click',e=>e.stopPropagation());canvas.addEventListener('contextmenu',e=>e.preventDefault());for(const k of ['gesturestart','gesturechange','touchmove'])canvas.addEventListener(k,e=>e.preventDefault(),{passive:false});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)rotate(-(e.deltaX||e.deltaY)*.5,0,.03);else{zoom=Math.max(.8,Math.min(2,zoom*Math.exp(-e.deltaY*.0012)));rested=0}},{passive:false});
addEventListener('keydown',e=>{if(e.target.closest?.('a,button,select,input,dialog')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();spin=e.key==='ArrowLeft'?-1.1:1.1;rested=0}});
new MutationObserver(()=>{if(foyer.dataset.crossing&&!leaving){leaving=true;const b=foyer.querySelector('.entry')?.getBoundingClientRect(),h=innerHeight;opened=b&&b.width?{x:(b.left+b.width/2-innerWidth/2)/h,y:(b.top+b.height/2)/h,r:b.width*(foyer.querySelector('.entry').orbScale||1)*(innerWidth<760?.449:.416)/h}:{x:0,y:.9,r:.03};if(b){const e=foyer.querySelector('.entry');e.style.left=b.left+b.width/2+'px';e.style.top=b.top+b.height/2+'px'}one=two=null;setTimeout(()=>gl.getExtension('WEBGL_lose_context')?.loseContext(),4300)}}).observe(foyer,{attributes:true,attributeFilter:['data-crossing']});

// Where the small gong is on its way from the stone gate, and how long ago it settled.
const went={x:0,y:.9,r:.03,on:0,down:-1};foyer.addEventListener('gong:landed',()=>{wave(heart.x,heart.y,.42);sound(.5,{power:.26,rate:.5,hz:200,deep:true})});
const ball={x:0,y:0,r:0,near:0,air:0,held:1};
// Where the heart is in each gesture: in the photograph's own measure, left of the middle, half way through the body.
const HEART=[[.492,.445,.47],[.548,.55,.47],[.600,.475,.51],[.532,.485,.47]],heart={x:0,y:.45,r:0,on:0,beat:0,time:0};
foyer.orbHeart=()=>heart.r?{x:heart.x*innerHeight+innerWidth/2,y:heart.y*innerHeight,r:heart.r*innerHeight,beat:heart.beat}:null;
const lub=t=>{t%=1.42;return Math.exp(-(((t-.16)/.085)**2))+.62*Math.exp(-(((t-.46)/.11)**2))};
function hold_(f,e,dt,still){const a=HEART[from],b=HEART[to],s=f.size,[x,y,z]=[0,1,2].map(i=>((a[i]+(b[i]-a[i])*e)*2-1)*s),m=mat,k=1.6/(1.6-(m[2]*x+m[5]*y+m[8]*z))*zoom;
 heart.time+=dt*(1+.5*ring);heart.beat=still?.35:lub(heart.time);heart.x=f.x+(m[0]*x+m[3]*y+m[6]*z)*k;heart.y=f.y+(1-zoom)*.16*s+(m[1]*x+m[4]*y+m[7]*z)*k;heart.r=.047*s*k*(1+.055*heart.beat+.05*ring);
 const o=foyer.querySelector('.entry'),l=o?.orbLoose??-1;heart.on=still?.8:Math.max(0,Math.min(1,(l-1.6)/4))**1.5*(1-go)*(1+.5*ring)}
function gather(w,h,dt){const o=foyer.querySelector('.entry'),l=o?.orbLoose;if(!(l>0&&l<8)||!o.orbFrom)return;const c=foyer.orbCoil?.();if(!c)return;weave(c);const p=o.orbFrom;
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(wound.v);send(river,w,h,dt);gl.uniform4f(river.at.coil,c.turn,c.tilt,c.lean,1);gl.uniform4f(river.at.src,(p.x-innerWidth/2)/innerHeight,p.y/innerHeight,p.r/innerHeight,1-Math.max(0,Math.min(1,(l-5.5)/1)));gl.uniform1f(river.at.loose,l);gl.drawArrays(gl.POINTS,0,wound.n-64)}
function follow(dt){const still=calm.matches;foyer.orbHost=!still;if(still)ball.r=0;else if(!leaving){const e=foyer.querySelector('.entry'),b=e?.getBoundingClientRect(),h=innerHeight;if(b?.width&&e.orbScale){ball.x=(b.left+b.width/2-innerWidth/2)/h;ball.y=(b.top+b.height/2)/h;ball.r=b.width*e.orbScale*(innerWidth<760?.4406:.408)/h;ball.near=e.orbNear||0;ball.air=e.orbAir||0;ball.held=e.orbHeld??1}}
 const o=foyer.dataset.orb,on=o===undefined?0:+o;if(went.down>=0)went.down+=dt;const rest=went.down>=0?.16*(1-Math.min(1,Math.max(0,went.down-7)/3)):0,aim=Math.max(on,rest);went.on+=(aim-went.on)*(1-Math.exp(-dt*3));
 if(went.on>.003){const p=foyer.querySelector('.entry')?.orbFrom,h=innerHeight;if(p){went.x=(p.x-innerWidth/2)/h;went.y=p.y/h;went.r=p.r/h}}}
function weave(o){if(!wound){const d=[];for(const [lat,lon,b,big] of o.skin)d.push(lat,lon,b,big?1:0);for(let i=0;i<6000;i++){const [lat,lon,b]=o.skin[i*7%o.skin.length],j=(i*.61803)%1-.5;d.push(lat+j*.12,lon+((i*.75487)%1-.5)*.34,b*.8,2)}for(let i=0;i<64;i++){const f=1-i/64;d.push(0,-i*.062,i?.8*f*f:1,3)}
  const v=gl.createVertexArray(),k=gl.getAttribLocation(ribbon.p,'lay');gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,4,gl.FLOAT,false,0,0);wound={v,n:d.length/4}}}
let coiled=null;function unwind(w,h,dt){const o=foyer.orbCoil?.();if(!o)return;weave(o);coiled??={turn:o.turn,tilt:o.tilt,lean:o.lean};
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(wound.v);send(ribbon,w,h,dt);gl.uniform4f(ribbon.at.coil,coiled.turn,coiled.tilt,coiled.lean,1);gl.uniform1f(ribbon.at.first,opened.r);gl.drawArrays(gl.POINTS,0,wound.n)}
const mat=new Float32Array(9),frameState={};
function send({p,at:u},w,h,dt){gl.useProgram(p);const f=frameState;if(u.noi)gl.uniform1i(u.noi,1);if(u.land)gl.uniform1i(u.land,2);if(u.view)gl.uniform2f(u.view,w,h);
 for(const [n,v] of [['time',clock],['age',age],['ring',ring],['echo',echo],['size',f.size],['mor',mor],['since',since],['low',f.low],['go',go],['dt',dt],['fresh',fresh],['unit',h/760],['zoom',zoom]])if(u[n])gl.uniform1f(u[n],v);
 if(u.hand)gl.uniform4f(u.hand,hand.x,hand.y,hand.press,0);if(u.mid)gl.uniform3f(u.mid,f.x,f.y,.16*f.size);if(u.door)gl.uniform2f(u.door,f.dx,f.dy);if(u.pass)gl.uniform4f(u.pass,went.x,went.y,went.r,went.on);if(u.ball)gl.uniform4f(u.ball,ball.x,ball.y,ball.r,ball.near);if(u.air_)gl.uniform1f(u.air_,ball.air);if(u.held_)gl.uniform1f(u.held_,ball.held);if(u.core)gl.uniform4f(u.core,heart.x,heart.y,heart.r,heart.on);if(u.foot){const o=foyer.querySelector('.entry'),l=o?.orbLoose,p=o?.orbFrom,on=p&&l>0&&l<7&&!leaving&&!calm.matches;gl.uniform4f(u.foot,on?(p.x-innerWidth/2)/innerHeight:0,on?p.y/innerHeight:0,0,on?Math.min(1,l/.6)*Math.min(1,(7-l)/1.2):0);gl.uniform1f(u.rise,on?l:0)}if(u.thump)gl.uniform1f(u.thump,calm.matches?.3:heart.time);if(u.down)gl.uniform1f(u.down,went.down);if(u.drift)gl.uniform2f(u.drift,f.vx||0,f.vy||0);if(u.orb)gl.uniform4f(u.orb,f.dr,left,f.dp,f.fresh);if(u.turn)gl.uniformMatrix3fv(u.turn,false,mat);if(u.rip)gl.uniform4fv(u.rip,waves)}
// The light swells where it was touched, then rises along a slow arc to where the sphere of the next room will be, and becomes its size.
function opening(A,dt){const fresh=left<0?1:0;left=fresh?0:left+dt;const s=(a,b)=>{const k=Math.max(0,Math.min(1,(left-a)/(b-a)));return k*k*k*(k*(k*6-15)+10)},p=s(.45,3),R=Math.min(.176*Math.min(A,.95),.1594),o=opened,swell=o.r+(Math.max(o.r,Math.min(o.r*1.9,R*.75))-o.r)*(1-(1+4.2*left)*Math.exp(-left*4.2));
 const x=o.x*(1-p),y=o.y+(.433-o.y)*p-.05*Math.sin(p*Math.PI),vx=fresh?0:x-frameState.dx,vy=fresh?0:y-frameState.dy;
 return {vx,vy,dx:x,dy:y,dr:swell+(R-swell)*p,dp:p,fresh}}
function frame(t){
 if(!canvas.isConnected)return;requestAnimationFrame(frame);const real=t-last,dt=last?Math.min(.04,real/1000):0;last=t;if(document.hidden||lost)return;
 const still=calm.matches,W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;const A=W/H;
 slow=real>30?slow+1:Math.max(0,slow-1);if(slow>90&&quality>.62){quality*=.85;slow=0}
 const scale=Math.min(devicePixelRatio||1,W<900?2:1.5)*quality,w=Math.round(W*scale),h=Math.round(H*scale);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 follow(dt);age+=dt;clock+=dt;rested+=dt;if(since>=0)since+=dt;else if((age>hold||leaving)&&awake()&&!leaving&&navigator.userActivation?.hasBeenActive)sound(.5,{power:.3,rate:.5,hz:300,deep:true});
 if(two&&dt)spin+=((yaw-held)/dt-spin)*(1-Math.exp(-dt*14)); // the speed of the hand, taken once a frame
 if(!two){yaw+=spin*dt;spin*=Math.exp(-dt*.9);if(Math.abs(spin)>.05)rested=0;if(rested>9){const k=1-Math.exp(-dt*.45*Math.min(1,(rested-9)/3)),front=Math.round(yaw/(2*Math.PI))*2*Math.PI;yaw+=(front-yaw)*k;pitch-=pitch*k;zoom+=(1-zoom)*k}}
 held=yaw;
 const sway=still?0:.20*Math.sin(clock*.23)*Math.min(1,rested/6)*Math.min(1,age/12),Y=yaw+sway,cy=Math.cos(Y),sy=Math.sin(Y),cp=Math.cos(pitch),sp=Math.sin(pitch);
 mat.set([cy,sy*sp,-sy*cp, 0,cp,sp, sy,-cy*sp,cy*cp]);
 mor=still?1:Math.min(1,mor+dt/5.4);const e=mor*mor*(3-2*mor),mix=i=>POSES[from][i]+(POSES[to][i]-POSES[from][i])*e,fit=n=>Math.min(POSES[n][2],A*POSES[n][1]),near=fit(to)<fit(from)?(q=>q*q*(3-2*q))(Math.min(1,mor/.5)):e,size=(fit(from)+(fit(to)-fit(from))*near)*(1+.022*echo),orb=leaving?opening(A,dt):{dx:0,dy:.88,dr:.03,dp:0,fresh:0};Object.assign(frameState,orb,{size,low:POSES[from][4]+(POSES[to][4]-POSES[from][4])*(to?e:e*e*e),x:mix(3)*size*cy,y:(POSES[from][5]||0)*(1-near)+(POSES[to][5]||0)*near+(A<.8?.475:.45)+(A<.8?.012:.03)*(1-(mix(4)-.12)/.68)});hold_(frameState,e,dt,still);
 if(one){const k=1-Math.exp(-dt*9);hand.x+=(one.x-hand.x)*k;hand.y+=(one.y-hand.y)*k}hand.press+=((one&&!still?1:0)-hand.press)*(1-Math.exp(-dt*(one?7:two?16:1.6)));
 // The body breathes with the gong itself: the chest answers first, the hands and the hem a little after. With the sound off, a touch still swells and fades the same way.
 hushed+=dt;const level=foyer.gongLevel?.()||0,loud=still?0:Math.min(1,level>.001?level:hush*(1-Math.exp(-hushed*2.2))*Math.exp(-hushed/3.2)*1.15);ring+=(loud-ring)*(1-Math.exp(-dt*(loud>ring?4.2:1.05)));echo+=(ring-echo)*(1-Math.exp(-dt*1.9));go+=((leaving?1:0)-go)*(1-Math.exp(-dt*1.4));
 for(const r of rips)r.age+=dt;while(rips.length&&rips.at(-1).age>30)rips.pop();waves.fill(0);if(!still)rips.forEach((r,i)=>waves.set([r.x,r.y,r.age,r.power],i*4));
 if(still){age=since=60;foyer.classList.add('risen');clock=20;const now=[w,h,Y.toFixed(4),pitch.toFixed(4),zoom.toFixed(4),leaving,to].join();if(now===painted)return;painted=now;fresh=2;queueMicrotask(()=>foyer.dispatchEvent(new Event('gong:still')))}
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,land);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,grit);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 {const a=sets[side],b=sets[1-side];send(move,w,h,still?0:dt);gl.bindVertexArray(a.read);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,b.write);gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,many);gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);side=1-side;fresh=0}
 gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(plain);send(draw,w,h,dt);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(sets[side].read);gl.colorMask(false,false,false,false);send(hide,w,h,dt);gl.drawArrays(gl.POINTS,0,many);gl.colorMask(true,true,true,true);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);send(dust,w,h,dt);gl.drawArrays(gl.POINTS,0,many);if(leaving&&!still)unwind(w,h,dt);else if(!still)gather(w,h,dt);gl.bindVertexArray(null);
 Object.assign(canvas.dataset,{age:age.toFixed(1),since:since.toFixed(1),pose:POSES[to][0],yaw:yaw.toFixed(2),ring:ring.toFixed(2),echo:echo.toFixed(2),zoom:zoom.toFixed(2),quality:quality.toFixed(2)});
}
const bring=async n=>{const r=await fetch(`/star/${POSES[n][0]}.bin?v=28`);if(!r.ok)throw Error(POSES[n][0]);return r.arrayBuffer()};
if(!gl)canvas.remove();else for(let left=4;;left--)try{[shapes[0]]=await Promise.all([bring(0),view.decode()]);foyer.classList.add('starlit');begin();requestAnimationFrame(frame);
 (async()=>{for(let n=1;n<POSES.length&&!leaving;n++)try{const d=await bring(n);if(d.byteLength===shapes[0].byteLength)shapes[n]=d}catch{}})();break}catch(e){if(!left||shapes[0]){canvas.remove();foyer.classList.remove('starlit');console.error(e);break}await new Promise(r=>setTimeout(r,1500))}
