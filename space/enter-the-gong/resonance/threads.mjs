// Three small threads: sand that shows the way in, the sign of a stone, and two streams that meet in the last act.
const {sin,cos,min,max,exp,PI}=Math,tau=2*PI,clamp=(v,a=0,b=1)=>min(b,max(a,v)),soft=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const rnd=(n,s=0)=>{const v=sin(n*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
function grain(g,x,y,s,a,c){if(a<=.01)return;g.globalAlpha=min(1,a);g.fillStyle=c;g.fillRect(x-s/2,y-s/2,s,s)}
function glow(g,x,y,r,a){
 if(a<=.004)return;const q=g.createRadialGradient(x,y,0,x,y,r);
 q.addColorStop(0,`rgba(255,226,170,${a})`);q.addColorStop(.3,`rgba(255,178,92,${a*.42})`);q.addColorStop(1,'rgba(255,150,70,0)');
 g.globalAlpha=1;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);
}
// Once the gate can be touched, one thread of sand lifts off the ground, winds into the orb and is gone.
export function sandThread(doc){
 const win=doc.defaultView,foyer=doc.querySelector('.foyer'),orb=doc.querySelector('.entry');
 if(!win||win.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const sheet=doc.createElement('canvas'),g=sheet.getContext('2d');sheet.setAttribute('aria-hidden','true');
 Object.assign(sheet.style,{position:'fixed',inset:'0',width:'100%',height:'100%',maxWidth:'none',zIndex:'4',pointerEvents:'none'});foyer.append(sheet);
 let t=-.5,last=0,left=1;
 win.requestAnimationFrame(function step(now){
   const dt=last?min(.1,(now-last)/1000):0;last=now;t+=dt;
   if(foyer.classList.contains('risen')||foyer.dataset.crossing)left-=dt/.8;
   if(t>7.5||left<=0||!sheet.isConnected){sheet.remove();return}
   win.requestAnimationFrame(step);
   const w=sheet.clientWidth,h=sheet.clientHeight,k=min(2,win.devicePixelRatio||1),W=Math.round(w*k),H=Math.round(h*k);
   if(sheet.width!==W||sheet.height!==H){sheet.width=W;sheet.height=H}
   g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);if(t<0)return;g.globalCompositeOperation='lighter';
   const b=orb.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,reach=min(w*.3,300),ground=min(h-y-30,h*.29);
   for(let n=0;n<620;n++){
     const p=(t-rnd(n)*2.5)/(3.1+rnd(n,3)*.9);if(p<=0||p>=1)continue;
     const s=p*p*(1.7-.7*p),r=1-s,loose=r*(rnd(n,1)+rnd(n,8)-1),turn=r*5+rnd(n,2)*.7;
     grain(g,x-reach*r+sin(turn)*34*sin(r*PI)+loose*70,y+ground*Math.pow(r,1.5)+cos(turn)*10*r+loose*16,
       rnd(n,4)>.86?2.1:1.25,soft(p*5)*(1-soft((p-.93)/.07))*(.45+.5*s)*left,rnd(n,5)>.5?'#fff0cd':'#ffc981');
   }
   glow(g,x,y,30,.55*soft((t-2.6)/1.8)*(1-soft((t-5.2)/2))*left);
 });
}
// The sign of the chosen stone stays above its words, and goes home to the same stone when they close.
export function stoneSign(seal,motion){
 const size=44,r=13;let trip=null;
 return {
   put(title,i){
     const c=document.createElement('canvas'),k=min(3,devicePixelRatio||1);c.className='stoneSign';c.dataset.stone=i;c.setAttribute('aria-hidden','true');
     c.width=c.height=size*k;const g=c.getContext('2d');g.scale(k,k);seal(g,i,size/2,size/2,r,.95);title.append(c);
   },
   leave(paper){
     const c=paper.querySelector('.stoneSign');if(!c||motion.matches)return;
     const b=c.getBoundingClientRect();if(b.width)trip={x:b.left+b.width/2,y:b.top+b.height/2,i:+c.dataset.stone,t:0};
   },
   stop(){trip=null},
   get busy(){return!!trip},
   draw(g,boxes,k,h,dt){
     if(!trip)return;trip.t+=dt;const box=boxes.find(b=>b.i===trip.i),t=trip.t;
     if(!box||t>4.2||motion.matches){trip=null;return}
     const tall=box.base-box.top,y=box.base-tall*.54,p=soft(t/1.5),run=soft((t-1.05)/1.1),gone=1-soft((t-2.3)/1.7),edge=box.x+box.side*box.width/2;
     g.save();g.globalCompositeOperation='lighter';
     seal(g,trip.i,mix(trip.x*k,box.x,p),mix(trip.y*k,y,p)-sin(p*PI)*h*.05,mix(r*k,box.width*.207,p),.95*(1-soft((t-1.35)/.8)));
     if(run>0){
       const top=y-(y-box.top)*run,low=y+(box.base-y)*run,q=g.createLinearGradient(0,top,0,low);
       q.addColorStop(0,'rgba(255,244,220,0)');q.addColorStop(.5,'rgba(255,244,220,1)');q.addColorStop(1,'rgba(255,244,220,0)');g.strokeStyle=q;
       for(const [wide,a] of [[11,.1],[5,.22],[1.6,.95]]){g.globalAlpha=a*gone;g.lineWidth=wide*k;g.beginPath();g.moveTo(edge,top);g.lineTo(edge,low);g.stroke()}
     }
     g.restore();
   }
 };
}
// In the last act two streams come in from either side. They meet as the gong sounds and the figure begins to gather.
export function meeting(){
 let near=0,met=-1,show=0;
 return function(g,{phase,form,taegeuk},x,y,r,k,dt,open){
   if(!open||phase!==3&&phase!==4)show-=dt/1.2;else if(phase===3||near)show+=dt/1.4;
   show=clamp(show);if(!show){near=0;met=-1;return}
   if(open&&phase===3){near=min(.9,near+dt/4.9);met=-1}
   else if(near&&met<0){near=min(form?1:.95,near+dt/4.9);if(form&&taegeuk&&near>.955)met=0}
   if(met>=0){met+=dt;if(met>3.2){near=show=0;met=-1;return}}
   if(!near)return;
   const s1=near+(1-near)*(met>=0?soft(met/.5):0),fade=show*(met<0?1:1-soft((met-.6)/2.4)),spin=performance.now()*.00005,burst=met>0?1-exp(-met*1.1):0;
   g.save();g.beginPath();g.arc(x,y,r*.985,0,tau);g.clip();g.globalCompositeOperation='lighter';
   for(let n=0;n<2200;n++){
     const side=n%2,back=Math.pow(rnd(n),1.35)*.95,s=s1-back*(1-s1*.5);if(s<=0)continue;
     const a=(1-s)*3.1+(side?0:PI)-.35+spin,wide=(rnd(n,1)-.5)*(rnd(n,2)*.34+.03)*(1-s*.75),d=r*(1-s)*.97,v=rnd(n,6)*tau,far=r*.62*burst*rnd(n,7),pale=rnd(n,4)>.4;
     grain(g,x+cos(a)*d-sin(a)*wide*r+cos(v)*far,y+sin(a)*d*.86+cos(a)*wide*r+sin(v)*far,(rnd(n,3)>.9?2:1.2)*k,
       fade*(.3+.65*s)*(1-back*.5)*soft(s*6),side?(pale?'#dfe6f5':'#fff4de'):(pale?'#ffc476':'#ffe6b4'));
   }
   if(met>=0)glow(g,x,y,r*(.35+.5*soft(met/1.6)),.6*soft(met/.22)*exp(-met*1.15));
   g.restore();
 };
}
