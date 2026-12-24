import {pathFor,init,settings,remember,pageId} from '/routes.mjs?v=20261224065055635';
import {valid as validTune} from './tuning-contract.mjs?v=20261224065055635';
const vertex=`#version 300 es
precision highp float;
in vec3 pos;
in vec3 lotus;
uniform vec4 journey;
uniform vec3 spiral;
uniform vec4 camera;
uniform vec4 pulse;
uniform float size;
uniform float density;
out vec3 tint;
out float intensity;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=pos;
 float n=float(gl_VertexID),s=fract(sin(n*13.392)*4251.2),mode=pulse.z;
 if(density<1. && fract(n*.754877666)>density){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;tint=vec3(0.);intensity=0.;return;}
 float a=atan(p.y,p.x),r=length(p.xy),t=pulse.x,amp=pulse.y;
 float wave=sin(6.*a+t*1.25+r*6.)*cos(3.*a-t*.5);
 float iris=.5+.5*cos(t*.38);
 if(mode>4.5){
   float bloom=journey.x,chaos=journey.y,one=journey.z;
   float seed=fract(n*.6180339);
   float bud=smoothstep(.02,.92,bloom-.14*seed+.13);
   // Retain a narrow rotating throat through the open petals.
   float inner=step(.83,seed);
   float f=bud*(1.-inner);
   float twist=p.z*.79*sin(t*.44)+.52*sin(t*.61);
   vec3 throat=vec3(rot(twist)*p.xy,p.z);
   throat.xy*=mix(1.,.43,bud*inner);
   vec3 flower=lotus;
   flower.z*=.74+.39*iris+.19*amp;
   flower.xy=rot(.32*flower.z+.14*sin(t*.53))*flower.xy;
   p=mix(throat,flower,f);
   p.xy=rot(.84*sin(f*3.14159)*throat.z)*p.xy;
   p+=chaos*.26*vec3(sin(5.*a+t+s*6.),cos(4.*a-t+s*6.),sin(2.*a+t*1.4+seed*6.));
   p*=1.+.045*amp+.006*journey.w*sin(29.*t+seed*6.);
   p.z*=1.-.42*one;
 }else if(mode<1.5){
   p.xy*=.92+.08*iris+.022*amp;
   p.xy=rot(.4*iris*(1.-r)+p.z*.43*sin(.52*t))*p.xy;
   p.z+=.075*wave+.09*sin(t*.47+4.*p.z);
 }else if(mode<2.5){
   p.yz=rot(.28*sin(mod(n,6.)+t*.53))*p.yz;
   p.xz=rot(t*.14)*p.xz;
 }else if(mode<3.5){
   p.xy=rot(p.z*.79*sin(t*.44)+t*.37)*p.xy;
   p.xy*=.88+.16*iris+.04*amp+.04*wave;
 }else{
   p.yz=rot(.19*sin(t*.45))*p.yz;
   p.z*=.58+.64*iris+.16*amp;
   p.xy=rot(.36*p.z)*p.xy;
 }
 p.xy=rot(-.093*t)*p.xy;
 p*=1.+(.012+.028*amp)*wave;
 // Two equal semicircles swept around an S seam, with a raised current in each lobe.
 float merge=camera.w,side=mod(n,2.),filament=0.;
 if(merge>0.){
   float id=floor(n*.5);
   float u=fract(id*.75487767),v=fract(id*.5698403);
   float d=sqrt(u);
   float track=fract(id*.41421356);
   float stream=fract(v+.038*t+.045*sin(8.*d-.52*t));
   float phase=3.141593*stream;
   if(track<.24){
     phase=.006+.085*s*s;
     filament=.95;
   }else if(track<.33){
     d=.994-.035*s*s;
     filament=.8;
   }else{
     float silk=sin(46.*d+5.*phase-1.1*t);
     d+=.012*silk*sin(phase);
     filament=.48*pow(.5+.5*cos(46.*d+5.*phase-1.1*t),5.);
   }
   float angle=acos(clamp(d,0.,1.))+phase+side*3.141593-.19+.085*sin(.37*t);
   float z=sqrt(max(0.,1.-d*d))*(.36*sin(phase)+.08*sin(phase*3.+t*.64)+.13*(s-.5));
   vec3 current=vec3(.735*d*cos(angle),.735*d*sin(angle),z);
   current*=1.+.03*amp;
   if(spiral.x>.5){
     float beat=clamp(amp,0.,1.),high=clamp(journey.w,0.,1.);
     float clock=spiral.z;
     float curl=6.*d-2.*phase-.48*clock;
     float depth=sqrt(max(0.,1.-d*d));
     float handed=1.-2.*side;
     current.z=depth*(.35*sin(phase)+handed*(.28+.08*beat)*sin(curl)
       +(.19+.09*beat)*(s-.5)+.05*cos(phase*6.+clock));
     current.xy*=1.+.058*beat+.028*sin(curl)*depth;
     current.xy=rot(.145*clock+.28*current.z+.052*beat*sin(curl))*current.xy;
     current.yz=rot(.27*sin(.29*clock))*current.yz;
     current.xz=rot(.38*sin(.21*clock))*current.xz;
     filament+=.42*pow(.5+.5*cos(30.*d+curl-clock),6.)*(.6+high);
   }
   p=mix(p,current,smoothstep(0.,1.,merge));
   p.xy=rot((1.-merge)*merge*5.)*p.xy;
 }
 float fall=smoothstep(.18*s,1.,spiral.y);
 p.xy=rot(fall*(4.8+2.4*length(p.xy)))*p.xy;
 p*=1.-fall;
 p.xz=rot(camera.x)*p.xz;
 p.yz=rot(camera.y)*p.yz;
 float eye=camera.z-p.z;
 float perspective=3.4/max(.25,eye);
 gl_Position=vec4(p.xy*perspective*.59,-p.z*.55,1.);
 float glint=pow(s,7.);
 float front=smoothstep(-.8,.9,p.z);
 gl_PointSize=clamp((.61+1.28*glint)*size*perspective,1.,7.);
 tint=mix(vec3(.48,.48,.67),vec3(1.,.55,.22),front);
 tint=mix(tint,vec3(1.,.91,.73),glint*.78);
 float spark=pow(max(0.,cos(18.*r+2.*a+3.*t)),12.);
 intensity=(.052+.22*glint+.083*spark)*(.4+.89*front)*(.91+.37*amp)*pulse.w;
 if(mode>1.5&&mode<2.5)intensity*=1.14;
 if(mode>3.5)intensity*=.78;
 if(mode>4.5){
   intensity*=1.15+.55*journey.w*glint+.27*journey.z;
   tint=mix(tint,vec3(.86,.76,1.),.32*journey.y);
 }
 if(merge>0.){
   vec3 colour=mix(vec3(1.,.16,.056),vec3(.055,.33,1.),side);
   vec3 light=mix(vec3(1.,.68,.32),vec3(.38,.85,1.),side);
   tint=mix(tint,mix(colour,light,.62*filament+.28*glint),merge);
   intensity*=mix(1.,1.7+2.6*filament,merge);
 }
 if(spiral.x>.5){
   intensity*=1.+merge*(.65*amp+.9*journey.w*glint);
   intensity*=pow(max(0.,1.-fall),1.55);
   tint=mix(tint,vec3(1.,.79,.53),fall*fall);
 }
 if(eye<.3)intensity=0.;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 tint;
in float intensity;
out vec4 color;
void main(){
 float d=length(gl_PointCoord-.5);
 float alpha=intensity*(1.-smoothstep(.11,.51,d));
 color=vec4(tint*alpha,alpha);
}`;
const titles={
 ko:['나선의 층','천구의 궤도','공의 통로','입체 연화'],
 en:['Spiral strata','Celestial shells','Void passage','Lotus in space'],
 ja:['螺旋の層','天球の軌道','空の回廊','立体の蓮'],
 'zh-Hans':['螺旋层','天球轨道','空之通道','立体莲花'],
 ru:['Слои спирали','Небесные сферы','Проход пустоты','Объёмный лотос']
};
const scenes={
 ko:['혼돈','공백','귀일','자동 재생'],en:['Chaos','Void','One','Auto'],
 ja:['混沌','空白','帰一','自動再生'],'zh-Hans':['混沌','空白','归一','自动播放'],
 ru:['Хаос','Пустота','Единство','Авто']
};
// Three acts. Poses 3 (gathering) and 4 (taegeuk) are one continuous third act.
const VOID=2,VOID_SECONDS=14;
export function depthStudy(stage,canvas,language,motion,refresh,seal,halo,formation=()=>10,stillness=()=>0){
 const param=settings().get('depth');
 const spiral=param==='spiral',tae=param==='taegeuk'||spiral,finale=tae&&settings().get('final')==='1';
 const fusion=param==='union'||tae,start=finale?4:fusion?1:Number(param);
 if(![1,2,3,4].includes(start))return null;
 const panel=document.createElement('nav'),title=document.createElement('output');
 panel.id='study';panel.append(title);stage.append(panel);
 if(fusion)panel.className='fusion';
 const buffer=document.createElement('canvas');
 let gl;
 try{
 gl=buffer.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL 2');
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 }catch{gl=null}
 if(!gl&&!fusion){panel.remove();return null}
 const loc=key=>gl?.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM),key);
 const camera=loc('camera'),pulse=loc('pulse'),size=loc('size');
 const density=loc('density');
 const attrib=gl?.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM),'pos');
 const second=gl?.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM),'lotus'),journey=loc('journey');
 gl?.enableVertexAttribArray(attrib);
 const fields=new Map();
 let mode=start,lang,ready=0,yaw=0,pitch=0,eye=3.4,last=0,hold=0;
 const touches=new Map();
 let automatic=fusion&&!motion.matches&&(!finale||spiral),elapsed=spiral&&finale?7:0,manualView=false;
 const spiralUniform=loc('spiral');
 let collapse=0,point=0,clock=0;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const shape=[.14,1,0],poses=[[.14,1,0],[0,0,0],[.73,0,0],[1,0,1]];
 let merge=finale?1:0;
 if(finale)shape.splice(0,3,...poses[3]);
 const cfg={form:formation(),hold:17,fall:6,density:100,grain:100,flow:100,light:100};
 let tuning=false,particleTime=0,flowTime=null,gathering=false;

 if(spiral&&!tuning&&location.hostname==='enterthegong.art'){
   let revision=-1;
   const syncTune=async()=>{
     if(document.hidden||!canvas.isConnected)return;
     try{
       const r=await fetch('/tuning.json?slot='+Math.floor(Date.now()/30000),{cache:'no-store'});
       if(!r.ok)return;
       const data=await r.json();
       if(!Number.isSafeInteger(data.revision)||data.revision<=revision||!validTune(data.settings))return;
       revision=data.revision;Object.assign(cfg,data.settings);
       tuning=revision>0;canvas.dataset.tuning=revision;refresh();
     }catch{}
   };
   syncTune();setInterval(syncTune,30000);document.addEventListener('visibilitychange',syncTune);
 }
 const cycle=document.createElement('button');
 function setPhase(id){
   mode=fusion&&id===3&&motion.matches?4:id;gathering=fusion&&mode===3;
   elapsed=0;automatic=false;update();refresh();
 }
 function update(){
   lang=language();const labels=fusion?(scenes[lang]||scenes.en):(titles[lang]||titles.en);
   if(fusion){
     buttons.forEach((b,i)=>b.textContent=labels[i]);
     cycle.textContent=automatic?'Ⅱ':'▷';cycle.setAttribute('aria-label',labels[3]);cycle.setAttribute('aria-pressed',String(automatic));
   }
   const act=fusion?Math.min(mode,3):mode;
   title.textContent=labels[act-1];
   buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(act===i+1));b.setAttribute('aria-label',labels[i])});
 }
 async function field(id){
   const res=await fetch(new URL('./depth/field-'+id+'.png',import.meta.url));
   if(!res.ok)throw Error('TouchDesigner field '+id);
   const img=await createImageBitmap(await res.blob(),{colorSpaceConversion:'none'});
   const raw=document.createElement('canvas');raw.width=640;raw.height=360;
   const ctx=raw.getContext('2d');ctx.drawImage(img,0,0);img.close();
   const rgba=ctx.getImageData(0,0,640,360).data;
   const points=new Float32Array(115200*3);
   for(let i=0;i<115200;i++)for(let j=0;j<3;j++){
     const off=i*8+j;
     points[3*i+j]=((rgba[off]*256+rgba[off+4])/65535-.5)/.4;
   }
   const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
   return v;
 }
 async function choose(id){
   mode=id;update();
   const url=new URL(location.href);url.searchParams.set('depth',id);history.replaceState(history.state,'',url);
   if(!fields.has(id))fields.set(id,field(id));
   const v=await fields.get(id);
   if(id!==mode)return;
   gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.vertexAttribPointer(attrib,3,gl.FLOAT,false,0,0);
   ready=id;canvas.dataset.depth=id;refresh();
 }
 function useCanvas(){
   gl=null;ready=5;canvas.dataset.depth=param;canvas.dataset.renderer='canvas';refresh();
 }
 if(fusion)buffer.addEventListener('webglcontextlost',useCanvas);
 const buttons=(fusion?[1,2,3]:[1,2,3,4]).map(id=>{
   const b=document.createElement('button');b.textContent='0'+id;b.onclick=()=>fusion?setPhase(id):choose(id);panel.append(b);return b;
 });
 if(fusion){
   title.hidden=true;
   if(!motion.matches)panel.append(cycle);
   cycle.onclick=()=>{automatic=!automatic;gathering=false;if(!spiral)elapsed=0;update();refresh()};
   update();
   if(!gl)useCanvas();else Promise.all([field(3),field(4)]).then(([tunnel,flower])=>{
     for(const [attr,v] of [[attrib,tunnel],[second,flower]]){
       gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.enableVertexAttribArray(attr);
       gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
     }
     ready=5;canvas.dataset.depth=param;canvas.dataset.renderer='webgl2';refresh();
   }).catch(useCanvas);
 }else choose(start);
 const distance=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 const zoom=v=>{eye=Math.min(4.9,Math.max(1.5,v));refresh()};
 function stop(){hold=performance.now()*.001+4.5;refresh()}
 canvas.addEventListener('pointerdown',e=>{
   if(panel.hidden)return;
   if(e.button!==0)return;
   e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});stop();
 },true);
 canvas.addEventListener('pointermove',e=>{
   const prev=touches.get(e.pointerId);if(!prev)return;
   e.stopImmediatePropagation();
   const span=touches.size===2?distance():0;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(span)zoom(eye+(span-distance())*.012);
   else{
     manualView=true;
     yaw+=(e.clientX-prev.x)*Math.PI*2/Math.min(innerWidth*.86,760);
     pitch=Math.min(1.55,Math.max(-1.55,pitch+(prev.y-e.clientY)*.006));
   }
   stop();
 },true);
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
   if(touches.delete(e.pointerId)){stop();e.stopImmediatePropagation()}
 },true);
 canvas.addEventListener('wheel',e=>{if(panel.hidden)return;e.stopImmediatePropagation();e.preventDefault();zoom(eye+e.deltaY*.0025);stop()},{capture:true,passive:false});
 canvas.addEventListener('dblclick',()=>{manualView=false;yaw=pitch=0;zoom(3.4);stop()});
 addEventListener('keydown',e=>{
   if(e.target.closest('select,input,textarea,details')||!panel.isConnected||panel.hidden)return;
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','+','-','0'].includes(e.key))return;
   e.stopImmediatePropagation();e.preventDefault();
   if(e.key.startsWith('Arrow'))manualView=true;
   if(e.key==='0'){manualView=false;yaw=pitch=0;zoom(3.4)}
   if(e.key==='+'||e.key==='-')zoom(eye+(e.key==='+'?-.28:.28));
   yaw+=e.key==='ArrowRight'?.25:e.key==='ArrowLeft'?-.25:0;
   pitch=Math.max(-1.55,Math.min(1.55,pitch+(e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0)));
   stop();
 },true);
 return {
   get silent(){return fusion&&mode===VOID&&!panel.hidden},
   resume(){automatic=true;if(!cycle.isConnected)panel.append(cycle);update();refresh()},
   get collapse(){return collapse},
   update(page){panel.hidden=!!page;if(language()!==lang)update()},
   render(g,x,y,r,now,amp,brightness,treble){
     if(!ready)return;
     // The void slows every drawn motion and leaves one faint point of light.
     const still=fusion?stillness():0,alive=1-still,stir=1-.96*still;
     flowTime=flowTime===null?now:flowTime+Math.min(.25,Math.max(0,now-(last||now)))*stir;
     const time=fusion?flowTime:now;
     amp*=alive;treble*=alive;brightness*=1-.9*still;
     if(fusion){
       const dt=last?Math.min(.25,Math.max(0,now-last)):0;
       if(tuning&&!motion.matches)particleTime+=dt*stir*cfg.flow/100;
       const duration=spiral?(tuning?cfg.form:formation()):30;
       const rate=spiral?30/duration:1;
       if(!panel.hidden&&(automatic||gathering)&&!motion.matches){
         if(tuning&&mode===4){
           if(merge>=1)elapsed+=dt*(elapsed<17?17/cfg.hold:elapsed<23?6/cfg.fall:1);
         }else elapsed+=dt*(mode===4||mode===VOID?1:rate);
         if(elapsed>=[7,VOID_SECONDS,10,spiral?26:12][mode-1]){mode=mode%4+1;gathering=false;elapsed=0;update()}
       }
       if(spiral){
         if(!motion.matches&&!panel.hidden)clock+=dt*stir*cfg.flow/100;
         const end=mode===4&&!motion.matches;
         collapse=end?smooth((elapsed-17)/6):motion.matches?0:Math.max(0,collapse-dt*rate/2.6);
         point=end?smooth((elapsed-21)/2)*(1-smooth((elapsed-23.4)/1.3)):0;
         gl?.uniform3f(spiralUniform,1,collapse,clock);
         canvas.dataset.collapse=collapse.toFixed(3);
         canvas.dataset.point=point.toFixed(2);
       }
       for(let j=0;j<3;j++)shape[j]+=(poses[mode-1][j]-shape[j])*(motion.matches?1:1-Math.exp(-dt*.85*rate));
       gl?.uniform4f(journey,...shape,treble);
       if(tae){
         const target=mode===4&&shape[2]>.86?1:0;
         merge=motion.matches?target:Math.max(0,Math.min(1,merge+(target?dt*rate/(spiral?2.7:4):-dt/2.4)));
         if(spiral)canvas.dataset.formation=duration;
         canvas.dataset.taegeuk=merge.toFixed(2);
       }
       canvas.dataset.phase=String(mode);canvas.dataset.act=String(Math.min(mode,3));canvas.dataset.still=still.toFixed(2);
       canvas.dataset.bloom=shape[0].toFixed(2);
     }
     const dim=Math.min(1536,Math.ceil(3.4*r));
     if(buffer.width!==dim){buffer.width=buffer.height=dim;gl?.viewport(0,0,dim,dim)}
     if(!motion.matches&&last&&now>hold&&!touches.size){
       const dt=Math.min(.12,Math.max(0,now-last))*stir;
       if(!fusion)yaw+=Math.min(.08,dt)*.12;
       else if(!manualView){
         const desired=[.48,.09,-.68,0][mode-1]+.065*Math.sin(time*.33);
         yaw+=(desired-yaw)*(1-Math.exp(-dt*.74));
       }
     }
     last=now;
     const tilt=pitch+.22*(1-merge);
     g.save();g.globalCompositeOperation='lighter';
     if(gl){
     gl.uniform4f(camera,yaw,tilt,eye,merge);
     gl.uniform1f(density,cfg.density/100);
     gl.uniform4f(pulse,tuning?particleTime:time,amp,ready,brightness*cfg.light/100*Math.min(1,dim/820));
     gl.uniform1f(size,Math.max(1,dim/640)*cfg.grain/100);
     gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,115200);
     g.drawImage(buffer,x-r*1.7,y-r*1.7,3.4*r,3.4*r);
     }else if(collapse<1){
       // A projected particle field for browsers without a working WebGL 2 context.
       const t=tuning?particleTime:time,scale=r*(1-collapse),spin=t*.145;
       const count=Math.round(2600*cfg.density/100),cy=Math.cos(yaw),sy=Math.sin(yaw);
       const cp=Math.cos(tilt),sp=Math.sin(tilt);
       for(let side=0;side<2;side++){
         const sign=side?1:-1;
         g.fillStyle=merge>.45?(side?'#ff582d':'#348aff'):'#ffcf85';
         for(let i=0;i<count;i++){
           const u=(i+.5)/count,a=i*2.399963+spin,b=Math.sqrt(u);
           const d=b*(.63+.29*Math.cos(6*a+t*.43)*shape[0])*(1-.55*shape[1])*(1+.06*amp);
           const theta=sign*Math.PI*.5+Math.PI*b+.3*Math.sin(i*43.21);
           const tail=1-.87*u,arc=.46+.38*u;
           const X=d*Math.cos(a)*(1-merge)+merge*(arc*Math.cos(theta)+tail*.43*Math.cos(a));
           const Y=d*Math.sin(a)*(1-merge)+merge*(arc*Math.sin(theta)+tail*.43*Math.sin(a));
           const px=X*Math.cos(spin)-Y*Math.sin(spin),py=X*Math.sin(spin)+Y*Math.cos(spin);
           const z=.24*Math.sin(a*3+t*.37)*tail,Z=sy*px+cy*z;
           const k=3.4/Math.max(.4,eye-sp*py-cp*Z),size=Math.max(.75,r*.005*k*cfg.grain/100);
           g.globalAlpha=Math.min(1,(.27+.42*(i%7)/7)*brightness*cfg.light/100*(1-collapse));
           g.fillRect(x+scale*k*(cy*px-sy*z),y+scale*k*(cp*py-sp*Z),size,size);
         }
       }
       g.globalAlpha=1;
     }
     // The original six seals share the particle camera, including the near-side magnification.
     const {sin,cos,PI}=Math,tau=2*PI,cy=cos(yaw),sy=sin(yaw),cp=cos(tilt),sp=sin(tilt);
     function project(a,d,z){
       const X=d*cos(a),Y=d*sin(a),Z=sy*X+cy*z;
       const depth=sp*Y+cp*Z,k=3.4/Math.max(.4,eye-depth);
       return [x+r*k*(cy*X-sy*z),y-r*k*(cp*Y-sp*Z),k,depth];
     }
     const spin=-.093*time,iris=.5+.5*cos(time*.38);
     g.lineWidth=Math.max(.66,r*.0035);
     for(let j=0;j<6;j++){
       const a=spin+j*tau/6;
       for(let m=0;m<3;m++){
         g.beginPath();
         for(let n=0;n<=120;n++){
           const q=n/120,theta=q*tau;
           let p;
           if(fusion){
             const [bloom,chaos,one]=shape;
             const z=q*1.7-.85,d=.12+.75*Math.abs(z/.85)**1.65;
             const angle=a+z*(4.3+.79*sin(time*.44))+.52*sin(time*.61)+m*.068;
             const k=sin(theta/2),b=a+.28*k+.27*m+.21*sin(theta)+.14*sin(time*.53);
             const radius=.14+(.8-m*.13)*k;
             const X=(1-bloom)*d*cos(angle)+bloom*radius*cos(b);
             const Y=(1-bloom)*d*sin(angle)+bloom*radius*sin(b);
             p=project(Math.atan2(Y,X),Math.hypot(X,Y)*(1+.045*amp),
               ((1-bloom)*z+bloom*.6*sin(theta+m*.3)*k*(.74+.39*iris+.19*amp))*(1-.42*one));
           }else if(ready===2){
             const k=.87-m*.075,u=cos(theta)*k,v=sin(theta)*k,l=1.03+.27*cos(time*.37+j);
             p=project(a+Math.atan2(v*cos(l),u),Math.hypot(u,v*cos(l)),v*sin(l));
           }else if(ready===4){
             const k=sin(theta/2);
             p=project(a+.28*k+.27*m+.21*sin(theta),.14+(.8-m*.13)*k,.6*sin(theta+m*.3)*k*(.58+.64*iris));
           }else{
             const z=ready===3?q*1.7-.85:(m-1)*.21+.1*sin(q*8+j);
             const d=ready===3?.12+.75*Math.abs(z/.85)**1.65:.12+.78*q;
             const twist=ready===3?z*(4.3+.79*sin(time*.44))+.37*time:3.25*(1-q)+.4*iris*(1-q);
             p=project(a+twist+m*.068,d,z);
           }
           g.lineTo(p[0],p[1]);
         }
         g.globalAlpha=fusion?(1-.76*shape[1])*(1-merge)*(1-.94*still):1;
         g.strokeStyle=m?'#eda75948':'#ffdb969c';g.stroke();g.globalAlpha=1;
       }
       const [px,py,k,depth]=project(a+collapse*5,(.82+.055*merge)*(1-collapse),.155*sin(2*a+time*.35)*(1-merge));

       seal(g,j,px,py,Math.max(6,r*.061*k),(1-collapse)*Math.min(1,.76+depth*.34)*(fusion?(.28+.72*shape[2])*(1-.75*still):1));
     }
     g.globalAlpha=(1-merge)*(1-collapse)*(1-.96*still);
     for(let j=0;j<9;j++){
       g.beginPath();
       for(let n=0;n<=128;n++){
         const a=n*tau/128,d=.115+.116*iris+.005*j+(.017+.035*amp)*sin(a*6+time+j*.2)*cos(a*3-time*.7);
         const [px,py]=project(a,d,.035*sin(a*6+time));g.lineTo(px,py);
       }
       g.strokeStyle=j?'#ffc98f40':'#ffedc8d0';g.stroke();
     }
     if(fusion)g.globalAlpha=(.18+.82*shape[2])*(1-.85*merge)*(1-collapse);
     halo(g,x,y,r*(.13+.09*amp),'#ffb667');halo(g,x,y,r*.042,'#fff5da');
     if(spiral&&point>0){
       g.globalAlpha=point;
       halo(g,x,y,r*.17,'#ff903f');halo(g,x,y,r*.036,'#fff5da');
       g.fillStyle='#fffbed';g.beginPath();g.arc(x,y,Math.max(1.4,r*.009),0,tau);g.fill();
     }
     g.restore();
     canvas.dataset.angle=yaw.toFixed(3);canvas.dataset.eye=eye.toFixed(2);
   }
 };
}
