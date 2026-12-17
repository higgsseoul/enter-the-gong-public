const tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
const ring=Array.from({length:6},(_,i)=>{
 const a=(i-.5)*tau/6;
 return {i,x:.75*sin(a),z:.75*cos(a),tx:cos(a),tz:-sin(a)};
});
// Camera travels on the unit circle around the fixed world origin.
// Project slab corners using a level camera, with an off-axis horizon.
export function orbitStones(turn,w,h,H,u){
 const az=turn*tau/6,cx=sin(az),cz=cos(az),f=w*.403;
 const half=.022*u/f;
 return ring.map(({i,x,z,tx,tz})=>{
   function view(X,Z){
     const dx=X-cx,dz=Z-cz,depth=-dx*cx-dz*cz;
     return {x:w/2+f*(dx*cz-dz*cx)/depth,depth};
   }
   const center=view(x,z),depth=center.depth;
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
     const p=view(x+half*(a*tx-b*tz),z+half*(a*tz+b*tx));
     return {...p,top:H-h*(.119-b*.01)/p.depth,base:H+h*.038/p.depth};
   });
   const left=Math.min(...corners.map(p=>p.x)),right=Math.max(...corners.map(p=>p.x));
   const faces=[];
   for(let j=0;j<4;j++){
     const a=corners[j],b=corners[(j+1)%4];
     if(a.x>b.x)faces.push({a:b,b:a,j});
   }
   return {i,x:(left+right)/2,width:right-left,depth,side:center.x<w/2?1:-1,
     top:Math.min(...corners.map(p=>p.top)),base:Math.max(...corners.map(p=>p.base)),
     faces,distance:Math.abs(Math.atan2(sin((i-turn)*tau/6),cos((i-turn)*tau/6)))*6/tau};
 }).sort((a,b)=>b.depth-a.depth);
}
export function drawBasalt(g,b,rock,metal,opacity,active){
 const offset=b.width*.5;
 for(const {a,b:end,j} of b.faces){
   const left=a.x-b.x,right=end.x-b.x;
   if(right-left<.1)continue;
   g.save();g.globalAlpha=opacity;
   g.beginPath();g.moveTo(left,a.top-b.base);g.lineTo(right,end.top-b.base);
   g.lineTo(right,end.base-b.base);g.lineTo(left,a.base-b.base);g.closePath();g.clip();
   const top=Math.min(a.top,end.top)-b.base;
   g.drawImage(rock,0,0,rock.width*.91,rock.height,left,top,right-left,-top);
   g.fillStyle=j===0?'#a5725726':j===2?'#050409a6':'#29232d38';
   g.fillRect(left,top,right-left,-top);
   g.restore();
   const edge=b.side>0?end:a,inner=Math.abs(edge.x-b.x)>offset-.1;
   g.globalAlpha=opacity*(inner?.43+.56*active:.16);
   g.strokeStyle=metal;g.lineWidth=Math.max(.8,b.width*.012);
   g.beginPath();g.moveTo(edge.x-b.x,edge.top-b.base);g.lineTo(edge.x-b.x,edge.base-b.base);g.stroke();
 }
}
const titles={
 ko:['연화의 호흡','천구의 궤도','별가루 소용돌이','소리의 결','귀일의 눈'],
 en:['Lotus breath','Celestial orbits','Stardust spiral','Sound waves','Iris of One'],
 ja:['蓮の呼吸','天球の軌道','星屑の渦','音の波紋','帰一の瞳'],
 'zh-Hans':['莲花呼吸','天体轨道','星尘漩涡','声音涟漪','归一之眼'],
 ru:['Дыхание лотоса','Орбиты','Звёздная спираль','Волны звука','Око единства']
};
export function studyControls(stage,language,invalidate){
 const params=new URLSearchParams(location.search);
 let mode=Number(params.get('mandala'));
 if(!Number.isInteger(mode)||mode<1||mode>5)return null;
 const nav=document.createElement('nav'),label=document.createElement('output');
 nav.id='study';nav.append(label);stage.append(nav);
 let lang;
 const buttons=Array.from({length:5},(_,i)=>{
   const b=document.createElement('button');b.textContent='0'+(i+1);nav.append(b);
   b.onclick=()=>{
     mode=i+1;const url=new URL(location.href);url.searchParams.set('mandala',mode);
     history.replaceState(history.state,'',url);refresh();invalidate();
   };return b;
 });
 function refresh(){
   lang=language();const names=titles[lang]||titles.en;
   label.textContent=names[mode-1];
   buttons.forEach((b,i)=>{b.setAttribute('aria-label',names[i]);b.setAttribute('aria-pressed',String(mode===i+1))});
 }
 refresh();
 return {get mode(){return mode},update(page){nav.hidden=!!page;if(language()!==lang)refresh()}};
}
export function animateSeal(g,x,y,r,mode,seconds,amp,visibility,seal,halo){
 if(!visibility)return;
 const t=seconds,base=r*.85,beat=1+amp*.042;
 const gold='#ffd593',ice='#c5e4ff',peach='#ffa579';
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
 g.beginPath();g.arc(0,0,r*.99,0,tau);g.clip();
 function curve(points,alpha,color=gold,weight=1){
   g.strokeStyle=color;g.lineWidth=Math.max(.62,base*.0038)*weight;
   g.globalAlpha=visibility*alpha;g.beginPath();
   for(let j=0;j<points.length;j+=2)g.lineTo(points[j]*base,points[j+1]*base);
   g.stroke();
 }
 function path(fn,opacity,color,n=180,weight=1){
   const p=[];for(let j=0;j<=n;j++)p.push(...fn(j/n*tau));curve(p,opacity,color,weight);
 }
 function dot(px,py,size,color=gold,opacity=.8){
   g.globalAlpha=opacity*visibility;g.fillStyle=color;g.beginPath();
   g.arc(px*base,py*base,Math.max(.55,base*size),0,tau);g.fill();
 }
 function circle(radius,alpha,color){path(a=>[radius*cos(a),radius*sin(a)],alpha,color)}
 function mark(i,px,py,size){seal(g,i,px*base,py*base,base*size,.92*visibility)}
 const swell=.5+.5*sin(t*.74);
 if(mode===6){
   // Six streams continuously contract into the same sound-driven aperture.
   const phase=t*.38,closed=(.5-.5*cos(phase))**2;
   const iris=(.073+.28*(1-closed))*(1+.09*amp);
   const spin=-t*.118,twist=1.55+1.6*closed+.15*amp;
   const radial=(p,a)=>iris+(.96-iris)*p+sin(p*Math.PI)*(.025+.045*amp)*sin(a*6-t*1.2+p*5);
   for(let arm=0;arm<6;arm++){
     const origin=spin+arm*tau/6;
     for(let j=0;j<9;j++){
       const pts=[];
       for(let k=0;k<=54;k++){
         const p=k/54,a=origin+(1-p)*twist+j*.042*(1-.75*p);
         const d=radial(p,a);
         pts.push(d*cos(a),d*sin(a));
       }
       curve(pts,j===0?.63:.105+.13*closed,j%2?peach:gold);
     }
     for(let j=0;j<360;j++){
       const p=1-(j*.618034+t*.083+.044*sin(phase))%1;
       const a=origin+(1-p)*twist+.125*sin(j*3.7+t*.64)+.065*cos(p*18+t);
       const d=radial(p,a)+.052*sin(j*31+t)*p;
       dot(d*cos(a),d*sin(a),.002+.004*sin(j*19)**6,j%3?gold:peach,.16+.55*sin(p*Math.PI)**2);
     }
     mark(arm,.886*cos(origin),.886*sin(origin),.062);
   }
   for(let j=0;j<13;j++){
     path(a=>{
       const d=iris*(1-j*.023)+(.012+.038*amp)*sin(6*a+t*1.15+j*.21)*cos(3*a-t*.62)+.009*cos(12*a-t);
       return [d*cos(a),d*sin(a)];
     },j===0?.9:.24,j%4?gold:ice,144);
   }
   circle(1.01,.36);
   g.globalAlpha=visibility*(.42+.47*closed);
   halo(g,0,0,base*(.16+closed*.14),peach);
 }else if(mode===1){
   // Petal tips open in delayed waves, with the inner whorl turning backwards.
   g.rotate(t*.055);
   for(let k=0;k<3;k++){
     g.rotate(k===0?0:.29+.15*sin(t*.49+k));
     for(let j=0;j<6;j++){
       g.rotate(tau/6);
       for(let m=0;m<8;m++){
         const phase=t*.74-k*.9-m*.08;
         const reach=(.88-.19*k-m*.013)*(.94+.12*sin(phase))*beat;
         path(a=>[reach*sin(a)*(.22+.06*cos(phase)+.03*cos(a)),reach*(cos(a)-1)*.5],m===0?.85:.19,k===1?peach:gold,68);
       }
       if(k===0)mark(j,0,-.67-.08*sin(t*.74),.061);
     }
   }
   circle(1,.42);circle(.98,.24);circle(.16+.04*swell,.75);
 }else if(mode===2){
   // Inclined orbital planes, perspectively projected.
   for(let k=0;k<6;k++){
     const a=k*tau/6+t*.12,tilt=1.2+.29*cos(t*.37+k),b=t*(.37+k*.032)+k*2.4;
     const orbit=v=>{
       const z=sin(v)*sin(tilt),scale=.87*beat/(1-.22*z);
       return [scale*(cos(a)*cos(v)-sin(a)*sin(v)*cos(tilt)),scale*(sin(a)*cos(v)+cos(a)*sin(v)*cos(tilt))];
     };
     path(orbit,.45,k%2?ice:gold);
     for(let j=0;j<48;j++){const [px,py]=orbit(b-j*.012);dot(px,py,.007,k%2?ice:gold,(1-j/48)*.68)}
     const [px,py]=orbit(b);mark(k,px,py,.066);
   }
   circle(.24,.55,ice);circle(.21,.38);circle(1,.27,ice);
 }else if(mode===3){
   for(let k=0;k<6;k++){
     const theta=k*tau/6-t*.19;
     for(let j=0;j<680;j++){
       const q=(j*.618034+t*.082)%1;
       const d=(1-q)*(.96+.085*sin(j*31+t))*beat;
       const a=theta+q*3.86+.12*sin(j*3.7+t*.7)+.06*cos(q*18+t);
       dot(d*cos(a),d*sin(a),.002+.005*sin(j*19)**6,j%3?gold:peach,.18+.52*sin(q*Math.PI)**2);
     }
     mark(k,.84*cos(theta),.84*sin(theta),.058);
   }
 }else if(mode===4){
   for(let j=0;j<32;j++){
     const phase=j*.13+t*1.12;
     path(a=>{
       const d=.22+j*.018+(.088+.064*amp)*sin(6*a+phase)*cos(3*a-t*.6)+.06*cos(12*a-phase)+.045*sin(t*1.6-j*.4);
       return [d*cos(a),d*sin(a)];
     },j%6===0?.85:.26,j%6===0?gold:ice,240);
   }
   for(let i=0;i<6;i++){const a=i*tau/6;mark(i,.93*cos(a),.93*sin(a),.059)}
   circle(1.03,.55);
 }else{
   const iris=.12+.42*(.5+.5*cos(t*.65))**2;
   g.rotate(-t*.11);
   for(let j=0;j<72;j++){
     g.rotate(tau/72);
     const pts=[];
     for(let k=0;k<=48;k++){
       const p=k/48,d=iris+(.98-iris)*p,a=(1-p)*(.61+iris)+.25*sin(p*Math.PI);
       pts.push(d*cos(a),d*sin(a));
     }
     curve(pts,j%3?.3:.88,j%2?peach:gold);
     if(j%12===0)mark(j/12,.81,0,.068);
   }
   circle(iris,.9);circle(iris*.91,.5);circle(1,.8);
   g.globalAlpha=visibility*.7;halo(g,0,0,base*iris*.74,peach);
 }
 g.globalAlpha=visibility;halo(g,0,0,base*(.12+.08*swell+.09*amp),'#ffbb68');
 dot(0,0,.019,'#fff3d7');g.restore();
}
