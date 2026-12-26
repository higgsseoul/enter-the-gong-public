// The last figure of the third act: one S curve, turned about its centre, fills the whole circle.
// It is drawn as a struck gong and shares the camera of the particle field.
const WAVES=6,RADIUS=.77;
const common=`#version 300 es
precision highp float;
precision highp int;
uniform vec4 view;   // yaw, tilt, eye, fall
uniform vec4 beat;   // time, form, level, treble
uniform vec4 wave[${WAVES}]; // x, y, age, power
uniform vec3 finger; // x, y, press
const float PI=3.14159265,TAU=6.2831853,LEAN=.588;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
// Rings travelling out from every touch, and the hollow under the finger itself.
float ripple(vec2 q){
 float h=0.;
 for(int i=0;i<${WAVES};i++){
   vec4 w=wave[i];if(w.w<=0.)continue;
   float d=length(q-w.xy),front=d-w.z*.62;
   h+=w.w*exp(-w.z*1.05)*exp(-front*front*22.)*sin(front*27.);
 }
 vec2 e=q-finger.xy;
 return h-finger.z*exp(-dot(e,e)*17.);
}
// Turns the symbol to its resting angle; form and fall wind it around the centre.
vec2 settle(vec2 q){
 float r=length(q),un=1.-beat.y;
 return rot(LEAN+.07*sin(beat.x*.31)-un*un*(2.6+3.4*(1.-r))-view.w*(3.4+3.*(1.-r)))*q;
}
// Signed distance to the seam: negative on the red side.
float seam(vec2 q){
 float left=length(q+vec2(.5,0.))-.5,right=length(q-vec2(.5,0.))-.5;
 return min(max(-q.y,-right),left);
}
vec4 place(vec3 p){
 p*=1.-view.w;
 p.xz=rot(view.x)*p.xz;p.yz=rot(view.y)*p.yz;
 return vec4(p,3.4/max(.25,view.z-p.z));
}
`;
// Grains of light lie on a struck plate and ride its waves.
const gongVertex=common+`
uniform float count;uniform float grain;
uniform vec4 look; // softness, red turn, blue turn, saturation
uniform float light;
uniform float seals; // turn of the six seals around the figure
uniform vec2 sound; // how far the grains tremble, how close the viewer is
uniform float thick; // half thickness of the two bodies
out vec3 tint;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 turn(vec3 c,float a){const vec3 k=vec3(.57735);return max(vec3(0.),c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)));}
void main(){
 float id=float(gl_VertexID),t=beat.x;
 // Three runs of the same spiral: the near skin, the far skin and the dust that fills the bodies.
 float back=floor(count*.75),layer=id<count?0.:id<count+back?1.:2.;
 float n=layer<.5?id:layer<1.5?id-count:id-count-back,total=layer<.5?count:layer<1.5?back:floor(count*1.3);
 float s=hash(n+layer*17.3),r=sqrt((n+.5)/total),turned=n*2.39996323+layer*1.1;
 vec2 at=r*vec2(cos(turned),sin(turned));
 float un=1.-beat.y,arrive=smoothstep(0.,1.,clamp((beat.y-.5*hash(n+9.1)-.05*r)/.45,0.,1.));
 float h=ripple(at);
 // Standing rings and spokes of a gong, always slightly alive and fed by the music.
 float a=atan(at.y,at.x),mode=sin(r*21.-t*1.5)*(.35+.65*cos(6.*a+t*.21)*smoothstep(.15,.7,r));
 float z=mode*(.017+.075*beat.z)+h*mix(.20,.13,min(1.,thick*2.))+.05*sin(3.*r-t*.6);
 vec2 q=settle(at);float d=seam(q),side=step(0.,d);
 // Each half swells away from the seam and the rim: a round head that thins into its tail.
 float inner=clamp(min(abs(d),1.-r)*2.,0.,1.),body=thick*sqrt(inner*(2.-inner));
 float level=layer<.5?1.:layer<1.5?-1.:(hash(n+3.7)*2.-1.)*(s>.9?1.35:.96);
 z+=body*level+(layer>1.5?.02*sin(t*.9+s*60.):0.);
 // The light leaves the six seals as gold and winds inward; six become two, and two become one.
 float gate=seals+mod(id,6.)*TAU/6.,stray=hash(n+5.3)*TAU;
 vec2 from=1.136*vec2(cos(gate),sin(gate))+.075*s*vec2(cos(stray),sin(stray));
 float flight=sin(PI*arrive);
 vec2 p=rot(-1.25*flight)*mix(from,at,arrive);
 z=z*arrive+flight*(s-.5)*.55;
 // Every grain trembles with the sound that is really playing; up close it also drifts on its own.
 vec2 way=vec2(cos(stray),sin(stray));
 p+=way*(sound.x*.015*sin(t*(9.+8.*s)+s*90.)+sound.y*.012*sin(t*.6+s*47.));
 z+=sound.x*.02*sin(t*(8.+9.*hash(n+2.2))+s*70.);
 vec4 c=place(vec3(p*${RADIUS},z));
 gl_Position=vec4(c.xy*c.w*.59,0.,1.);
 float near=exp(-d*d*2600.),rim=smoothstep(.975,1.,r);
 // Seen from the side the seam stays one bright line, not a white wall.
 float line=exp(-pow(body*level*6.,2.));line*=smoothstep(.84,1.,beat.y);near*=line;rim*=line;
 float crest=clamp((z-body*level)*7.+.42,0.,1.6),spark=pow(s,mix(18.,9.,sound.y))*(1.+sound.x)*(.4+.6*sin(t*2.+s*90.));
 vec3 deep=mix(vec3(.62,.045,.018),vec3(.016,.10,.62),side),lit=mix(vec3(1.,.46,.17),vec3(.26,.72,1.),side);
 tint=mix(deep,lit,clamp(crest*crest,0.,1.))*(.34+1.05*crest)+lit*(spark*1.1+.5*beat.w*crest);
 tint=turn(tint,mix(look.y,look.z,side));
 tint=max(vec3(0.),mix(vec3(dot(tint,vec3(.3,.5,.2))),tint,look.w));
 tint=mix(tint,vec3(1.,.88,.66)*(.8+.7*crest),max(near,rim*.7));
 // What faces the viewer is brighter, whichever way the figure is turned.
 float facing=clamp((c.w*view.z/3.4-1.)/max(.03,thick*.27)*.5+.5,0.,1.);
 tint*=mix(1.,mix(.22,1.2,facing)*(layer>1.5?.8:1.),min(1.,thick*5.));
 // A softer grain spreads the same light over a wider spot.
 float spread=1.+3.6*look.x;
 tint=mix(vec3(1.,.72,.40)*(.5+.5*s),tint,smoothstep(.45,1.,arrive)*smoothstep(.42,.94,beat.y)); // gold first, the two colours late, the seam last
 tint*=mix(.012,1.,sqrt(arrive))*smoothstep(0.,.05,beat.y)*(1.-view.w*view.w)*light*mix(1.,1.75,look.x)/(spread*spread);
 gl_PointSize=clamp(grain*c.w*mix(1.,.74,sound.y)*(.86+.42*crest+.5*near+.6*spark)*spread,1.,34.);
}`;
const gongFragment=`#version 300 es
precision highp float;in vec3 tint;out vec4 color;uniform float soft;
void main(){
 float d=length(gl_PointCoord-.5),a=1.-smoothstep(mix(.24,0.,min(1.,soft*4.)),.5,d);
 vec3 c=tint*a;color=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));
}`;
export function createTaegeuk(gl){
 const empty=gl.createVertexArray();
 let built;
 function build(){
   if(built!==undefined)return built;
   const program=gl.createProgram();
   [gongVertex,gongFragment].forEach((src,n)=>{
     const s=gl.createShader(n?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error('taegeuk',gl.getShaderInfoLog(s));
   });
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.error('taegeuk',gl.getProgramInfoLog(program));return built=null}
   const at={};for(const k of ['view','beat','wave','finger','count','grain','look','light','soft','thick','seals','sound'])at[k]=gl.getUniformLocation(program,k);
   return built={program,at};
 }
 const waves=[],data=new Float32Array(WAVES*4),finger={x:0,y:0,press:0,down:false};
 function wave(x,y,power){waves.unshift({x,y,power,age:0});waves.length=Math.min(waves.length,WAVES)}
 let trail=null;
 return {warm:build,
   build,
   press(p){finger.down=true;finger.x=p[0];finger.y=p[1];trail=p;wave(p[0],p[1],1)},
   drag(p){
     finger.x=p[0];finger.y=p[1];
     if(trail&&Math.hypot(p[0]-trail[0],p[1]-trail[1])>.16){wave(p[0],p[1],.5);trail=p;return true}
   },
   release(){finger.down=false;trail=null},
   step(dt){
     finger.press+=((finger.down?1:0)-finger.press)*(1-Math.exp(-dt*(finger.down?9:4)));
     for(const w of waves)w.age+=dt;
     while(waves.length&&waves.at(-1).age>4.5)waves.pop();
   },
   draw({program,vao},{yaw,tilt,eye,fall,time,form,amp,treble,dim,cfg,look,seals,tremble,near}){
     const m=build();if(!m)return;
     data.fill(0);waves.forEach((w,n)=>data.set([w.x,w.y,w.age,w.power],n*4));
     gl.useProgram(m.program);gl.bindVertexArray(empty);
     gl.uniform4f(m.at.view,yaw,tilt,eye,fall);gl.uniform4f(m.at.beat,time,form,amp,treble);
     gl.uniform4fv(m.at.wave,data);gl.uniform3f(m.at.finger,finger.x,finger.y,finger.press);
     // One grain for about nine pixels of plate, whatever the screen. Size 85 and light 70 are the approved look.
     const area=Math.PI*(RADIUS*dim/3.4)**2,full=Math.max(12000,Math.min(60000,area/8.5)),soft=look.blur/100;
     const skin=Math.round(full*cfg.density/100);
     gl.uniform1f(m.at.count,skin);
     gl.uniform1f(m.at.grain,Math.sqrt(area/full)*.92*cfg.grain/85);
     gl.uniform1f(m.at.light,cfg.light/70);gl.uniform1f(m.at.thick,look.depth/160);gl.uniform1f(m.at.seals,seals);gl.uniform2f(m.at.sound,tremble*look.tremble/50,near);gl.uniform1f(m.at.soft,soft);
     // Gold and cyan lie closer than rose and violet; past them the turn would reach green.
     const turn=Math.PI/180,red=look.red*(look.red>0?.42:.9),blue=look.blue*(look.blue<0?.55:1);
     gl.uniform4f(m.at.look,soft,red*turn,blue*turn,look.colour/100);
     gl.drawArrays(gl.POINTS,0,look.depth?skin+Math.floor(skin*.75)+Math.floor(skin*1.3):skin);
     gl.bindVertexArray(vao);gl.useProgram(program);
   }
 };
}
// Screen point on the tilted disc, in disc units.
export function onDisc(sx,sy,{yaw,tilt,eye}){
 const cy=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(tilt),sp=Math.sin(tilt);
 const a=sx*cp*sn+3.4*cy,b=sx*sp,c=sy*cp*sn-3.4*sp*sn,d=sy*sp+3.4*cp,e=sx*eye,f=sy*eye,det=a*d-b*c;
 return Math.abs(det)<.01?null:[(e*d-b*f)/det/RADIUS,(a*f-e*c)/det/RADIUS];
}
