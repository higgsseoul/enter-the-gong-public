import {peopleStage} from './photo-light.mjs?v=20261226sea2';
import {pathFor,init,settings,remember,pageId} from '/routes.mjs?v=20261226104326138';
import {stoneSign,meeting} from './threads.mjs?v=1';
import {waterChoices} from './water-options.mjs?v=20261226104326138';
import {depthStudy,warmDepth} from './depth-clean.mjs?v=20261226coil3';
import {orbitStones,drawBasalt,studyControls,animateSeal} from './celestial.mjs?v=20261226104326138';
const names={
 ko:['귀일','空','몸','울림','흔적','만남'],en:['RETURN TO ONE','VOID','BODY','RESONANCE','TRACES','ENCOUNTER'],
 ja:['帰一','空','身体','響き','痕跡','出会い'],'zh-Hans':['归一','空','身体','回响','痕迹','相遇'],
 ru:['ЕДИНСТВО','ПУСТОТА','ТЕЛО','РЕЗОНАНС','СЛЕДЫ','ВСТРЕЧА']
};
const tau=Math.PI*2,wrap=n=>((Math.round(n)%6)+6)%6;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const metals=['#ffdb98','#c6d6f3','#fba48b','#ffb55e','#dfb3cf','#ffedc4'];
function seal(g,i,x,y,r,opacity){
 if(opacity<.005||r<1)return;
 g.save();g.translate(x,y);g.scale(r,r);g.globalAlpha=opacity;
 g.strokeStyle=g.fillStyle=metals[i];g.lineWidth=Math.max(.065,.85/r);
 const ring=(a,b,size,start=0,end=tau)=>{
   g.beginPath();g.arc(a,b,size,start,end);g.stroke();
 };
 ring(0,0,1);
 if(i===0){ring(0,0,.59);g.beginPath();g.arc(0,0,.16,0,tau);g.fill()}
 if(i===1)ring(0,0,.72,-1.12,3.67);
 if(i===2){g.beginPath();g.moveTo(0,-.8);g.lineTo(.49,0);g.lineTo(0,.8);g.lineTo(-.49,0);g.closePath();g.stroke()}
 if(i===3){ring(0,0,.26);for(const a of [0,Math.PI])ring(0,0,.63,a-1,a+1)}
 if(i===4){ring(0,.2,.63);ring(0,.39,.36)}
 if(i===5){ring(-.29,0,.49);ring(.29,0,.49)}
 g.restore();
}
function mandala(g,x,y,r,progress,amp,petals,visibility){
 if(!visibility)return;
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
 const radius=r*(.79+.018*amp);
 g.strokeStyle='#ffdb9e';g.lineWidth=Math.max(.75,r*.004);
 g.globalAlpha=.61*progress*visibility;
 for(const f of [.18,.46,.91,1]){
   g.beginPath();g.arc(0,0,radius*f,0,tau);g.stroke();
 }
 for(let i=0;i<6;i++){
   g.rotate(tau/6);
   const open=petals[i]*visibility;
   g.globalAlpha=open*.64;
   for(const sign of [-1,1]){
     g.beginPath();g.moveTo(0,0);
     g.bezierCurveTo(sign*.36*radius,-radius*.27,sign*.21*radius,-radius*.73,0,-radius*.91);
     g.stroke();
   }
   g.globalAlpha=progress*.72*visibility;
   for(let j=0;j<12;j++){
     const a=j*tau/72;
     g.beginPath();g.moveTo(radius*Math.sin(a)*.96,radius*Math.cos(a)*.96);
     const extent=j%3===0?1.04:.98;
     g.lineTo(radius*Math.sin(a)*extent,radius*Math.cos(a)*extent);g.stroke();
   }
   seal(g,i,0,-radius*.61,radius*.115*petals[i],open*.95);
 }
 g.globalAlpha=progress*visibility;halo(g,0,0,radius*.19,'#ffb95b');g.restore();
}
function stream(g,b,ox,oy,r,t,amp,color,opacity){
 const height=b.base-b.top,edge=b.width*.5;
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=color;
 g.globalAlpha=.38*opacity;halo(g,edge,-height*.55,b.width*.51,color,height/b.width);
 // Different release heights curl onto different arcs of the sphere.
 for(let j=0;j<16;j++){
   const band=j/15,phase=j*2.4+t*.85;
   const start=-height*(.09+.82*band+.04*Math.sin(phase));
   const lat=(.5-band)*2.32+.25*Math.sin(phase);
   const radius=r*(1.01+.16*Math.sin(phase*.7)**2+.09*amp);
   const count=90+Math.round(Math.min(125,ox*.19));
   for(let n=0;n<count;n++){
     const q=(n/count+j*.371+t*(.32+.06*Math.cos(j)))%1;
     const wave=Math.sin(q*Math.PI);
     const twist=lat+.72*q*q+.16*Math.sin(phase+q*6);
     const drift=Math.sin(n*73+j)*Math.cos(n*4.37);
     const endX=ox-radius*Math.cos(twist),endY=oy+radius*Math.sin(twist);
     const px=mix(edge,endX,q)+Math.sin(phase+q*8)*b.width*.08+drift*b.width*.18*(1-q);
     const py=mix(start,endY,q)+wave*r*(.20*Math.sin(phase*.42+q*5)-.12)+drift*r*.067;
     const s=(.68+.86*Math.sin(n*33)**8)*Math.max(1,r/205);
     g.globalAlpha=opacity*(.12+.45*Math.cos(n*39+j)**4)*(.82+.18*wave)*(1-ease((q-.79)/.21));
     g.fillRect(px,py,s,s);
   }
 }
 g.restore();
}
function layer(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas.getContext('2d');
}
function halo(g,x,y,r,color,scale=1){
 g.save();g.translate(x,y);g.scale(1,scale);
 const a=g.createRadialGradient(0,0,0,0,0,r);
 a.addColorStop(0,color);a.addColorStop(1,'transparent');
 g.fillStyle=a;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
function atmosphere(w,h,warm){
 const g=layer(w,h),sky=g.createLinearGradient(0,0,0,h);
 const stops=warm?['#06070c','#181419','#463032','#9c5841','#ffc788']:['#03050c','#0c101d','#272334','#743d3d','#ffac75'];
 [0,.44,.74,.93,1].forEach((p,i)=>sky.addColorStop(p,stops[i]));
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const grain=layer(512,512),pixels=grain.createImageData(512,512);
 for(let i=0;i<pixels.data.length;i+=4){
   pixels.data.fill(Math.random()*255,i,i+3);pixels.data[i+3]=255;
 }
 grain.putImageData(pixels,0,0);
 g.globalCompositeOperation='overlay';
 for(let i=0;i<7;i++){
   g.globalAlpha=.23/(1+i*.75);
   g.drawImage(grain.canvas,0,0,Math.min(512,9*2**i),Math.min(512,54*2**i),0,h*.45,w,h*.55);
 }
 g.globalCompositeOperation='source-over';
 for(let i=0;i<1600;i++){
   const x=Math.random()*w,y=Math.random()*h*.87;
   g.globalAlpha=Math.random()**4*.65;g.fillStyle='#ffede1';g.fillRect(x,y,1.4,1.4);
 }
 g.globalAlpha=1;
 for(let i=0;i<5;i++){
   g.beginPath();g.moveTo(0,h);
   for(let x=0;x<=w+2;x+=2){
     const a=x/h;
     g.lineTo(x,h*(.964+i*.009+.014*Math.sin(a*11+i*5)+.006*Math.sin(a*42+i)+.003*Math.sin(a*87)+.003*Math.random()));
   }
   g.lineTo(w,h);g.fillStyle='#1e162953';g.fill();
 }
 return g.canvas;
}
// Cache the fine grains along two folded arcs instead of adding per-frame draws.
function corona(){
 const c=layer(1024,1024);
 c.translate(512,512);c.globalCompositeOperation='lighter';
 for(let k=0;k<26000;k++){
   const a=k*2.399963,fold=Math.sin(3*a+.45*Math.sin(a*7));
   const d=310*(.99+.075*fold+.12*(Math.random()-.5)+Math.random()**2*(.13+.39*Math.cos(a)**2));
   const size=.65+1.7*Math.random()**6;
   c.globalAlpha=(.08+.6*Math.random())*(.12+.88*Math.cos(a)**2);
   c.fillStyle=k%4?'#ffb463':'#ffe2b4';
   c.fillRect(d*Math.cos(a),d*Math.sin(a),size,size);
 }
 return c.canvas;
}

const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,v)=>a+(b-a)*v;
// Precompute folded sheets of luminous grains. Each sheet rotates in its own plane.
function veil(seed){
 const c=layer(1300,1300);
 let n=seed;
 const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 c.translate(650,650);c.globalCompositeOperation='lighter';
 for(let i=0;i<83000;i++){
   const x=rand()*4-2,v=rand(),a=seed+x*4+v*2.1;
   const dust=rand()**7;
   const y=.15*Math.sin(a)+.06*Math.cos(x*7-v*3)+.34*(v-.5)+.018*Math.sin(17*x+v*7)+dust*(rand()-.5)*1.28;
   const s=.45+rand()**6*1.65;
   c.fillStyle=i%3?'#ffb169':'#ffe1b2';
   c.globalAlpha=clamp((1-Math.abs(x)*.45)*(.11+.72*dust)*(.32+.68*rand()));
   c.fillRect(319*x,319*y,s,s);
 }
 c.strokeStyle='#ffcf8d';c.lineWidth=.74;
 for(let k=0;k<120;k++){
   const v=k/120;
   c.globalAlpha=.045+rand()*.07;c.beginPath();
   for(let j=0;j<=480;j++){
     const x=j/120-2,a=seed+x*4+v*2.1;
     const y=.15*Math.sin(a)+.06*Math.cos(x*7-v*3)+.34*(v-.5)+.018*Math.sin(17*x+v*7);
     c.lineTo(319*x,319*y);
   }
   c.stroke();
 }
 c.globalAlpha=.78;
 c.globalCompositeOperation='destination-in';
 const fade=c.createLinearGradient(-650,0,650,0);
 fade.addColorStop(0,'transparent');fade.addColorStop(.23,'black');
 fade.addColorStop(.77,'black');fade.addColorStop(1,'transparent');
 c.fillStyle=fade;c.fillRect(-650,-650,1300,1300);
 return c.canvas;
}
function basalt(){
 const c=layer(240,900);
 const gradient=c.createLinearGradient(0,0,240,0);
 for(const [p,s] of [[0,'#191318'],[.24,'#100e13'],[.86,'#070609'],[.98,'#402722'],[1,'#ef9863']])gradient.addColorStop(p,s);
 c.fillStyle=gradient;c.fillRect(0,0,240,900);
 for(let i=0;i<6500;i++){
   const x=Math.random()*240,y=Math.random()*900;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*8,y-50*Math.random());c.lineTo(x-14*Math.random(),y+130*Math.random());
   c.fillStyle=i%2?'#03020712':'#e7995507';c.fill();
 }
 return c.canvas;
}
// Everything here that takes long to draw, one piece at a time, while the first room is still quiet.
const MAKE=[()=>veil(3),()=>veil(11),()=>veil(7),basalt,corona],prepared=[];
export function prepareLens(){
 let n=0;const next=()=>{if(prepared.length>=MAKE.length&&n>3)return;if(n<4)warmDepth(n++);else prepared.push(MAKE[prepared.length]());setTimeout(next,140)};next();
}
export function createLens({stage,language,blocked,hit,motion,surface,signal,shimmer,stones,tone,links,formation,hush=()=>{}}){
 const g=layer(1,1),canvas=g.canvas,nav=document.createElement('nav'),paper=document.createElement('article');
 canvas.id='seaLens';canvas.tabIndex=0;nav.id='stoneIndex';paper.id='waterText';paper.hidden=true;paper.tabIndex=-1;
 stage.prepend(canvas);stage.append(nav,paper);
 const menu=document.createElement('button'),group=document.createElement('span');
 menu.id='foldSpace';group.id='spaceLinks';menu.setAttribute('aria-controls',group.id);
 const collapse=()=>menu.setAttribute('aria-expanded','false');
 collapse();group.addEventListener('click',collapse);
 links[0].before(menu,group);group.append(...links);
 menu.onclick=()=>menu.getAttribute('aria-expanded')==='true'?collapse():menu.setAttribute('aria-expanded','true');
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!group.contains(e.target))collapse()});
 addEventListener('keydown',e=>{
   if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
     e.stopImmediatePropagation();collapse();menu.focus();
   }
 },true);
 while(prepared.length<MAKE.length)prepared.push(MAKE[prepared.length]());const [silk1,silk2,silk3,rock,dust]=prepared,silk=[silk1,silk2,silk3];
 const fingers=new Map(),dist=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 let w,h,sky,back,H,boxes=[],turn=0,target=0,zoom=0,goal=0,reading=0,page='',routes,last=0,lang,gesture,dirty=true,amp=0,still=0,flowMs=null,paintedMs=0;
 addEventListener('gong:enter',()=>{if(!page){goal=zoom=0;completed=true;dirty=true}});
 if(settings().get('view')==='stones')zoom=goal=1;
 const explored=new Set();
 const petals=Array(6).fill(0);
 let union=0;
 const preference=motion;
 let optedIn=false;
 motion={get matches(){return preference.matches&&!optedIn}};
 const volume=depthStudy(stage,canvas,language,motion,()=>{dirty=true},seal,halo,formation,()=>still);
 const study=volume||studyControls(stage,language,()=>{dirty=true});
 const tour=volume&&zoom===1&&settings().get('depth')==='spiral';
 const preview=!tour&&(!!study||settings().get('mandala')==='preview');
 const backToStones=document.createElement('button');
 let retreat=null,approach=null,depths;let completed=false,restSince=0,resumeAt=document.querySelector('body>iframe')?performance.now()+1900:0; // wait for the gate to fade
 const play=document.createElement('button');
 if(tour){
   play.id='startOrbit';play.hidden=true;stage.append(play);
   play.onclick=()=>{optedIn=true;resumeAt=0;volume.resume();dirty=true;play.hidden=true;canvas.focus()};
   preference.addEventListener('change',()=>{optedIn=false;dirty=true;if(!motion.matches)volume.resume()});
   const defer=()=>{resumeAt=performance.now()+7500;restSince=0};
   for(const type of ['pointerdown','keydown','wheel','change'])document.addEventListener(type,defer,{capture:true,passive:true});
   document.addEventListener('visibilitychange',()=>{restSince=0;dirty=true});
 }
 if(tour){
   backToStones.id='backStones';backToStones.hidden=true;stage.append(backToStones);
   
   function returnToRing(){
     if(page||goal!==0||retreat)return;
     target=Math.round(turn);
     retreat={from:zoom,elapsed:0};
     goal=1;dirty=true;restSince=0;
     resumeAt=performance.now()+14000;
     backToStones.hidden=true;
     canvas.focus({preventScroll:true});
   }
   backToStones.onclick=returnToRing;
   let swipe;
   stage.addEventListener('pointerdown',e=>{
     swipe=null;
     if(!e.isPrimary||e.button!==0||goal!==0||page||backToStones.hidden)return;
     if(e.target!==backToStones&&(e.target!==canvas||e.clientY<innerHeight*.64))return;
     swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
     if(e.target===backToStones)backToStones.setPointerCapture(e.pointerId);
   },true);
   stage.addEventListener('pointercancel',()=>{swipe=null},true);
   stage.addEventListener('pointerup',e=>{
     if(!swipe||swipe.id!==e.pointerId)return;
     const dy=swipe.y-e.clientY,dx=Math.abs(swipe.x-e.clientX);
     swipe=null;
     if(dy>42&&dy>dx*1.45)returnToRing();
   },true);
   backToStones.addEventListener('keydown',e=>{
     if(e.key==='ArrowUp'){e.preventDefault();returnToRing()}
   });
   
 }
 const sign=stoneSign(seal,motion),meet=meeting();let threadAt=0;
 const redrawChoices=waterChoices({stage,stones,names,wrap,
   go:i=>{hit();focusStone(i);visit(stones[i])},label:id=>book.pages[id]?.[language()]?.title,rotate:delta=>{target+=delta;dirty=true}});
 const buttons=stones.map((id,i)=>{
   const b=document.createElement('button');nav.append(b);
   b.onclick=()=>{if(goal<.7||wrap(target)!==i)focusStone(i);else visit(id)};
   return b;
 });
 function resize(){
   const scale=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2050000/(innerWidth*innerHeight)));
   w=canvas.width=Math.round(innerWidth*scale);h=canvas.height=Math.round(innerHeight*scale);
   sky=atmosphere(Math.ceil(w*1.5),Math.ceil(h*.68),true);back=layer(w,h);dirty=true;
 }
 function focusStone(i){
   target=Math.round(turn)+(i-wrap(turn)+9)%6-3;goal=1;dirty=true;
 }
 function visit(id){
   if(id==='lab'||id==='process'){location.assign(pathFor(id));return} // rooms to touch, and time to pull back: pages of their own
   if(!routes?.[id]){location.assign(pathFor(id));return}
   if(!page){
     history.replaceState({turn:target,goal},'',location.href);
     history.pushState({water:true},'',location.href);
   }
   history.replaceState(history.state,'',pathFor(id));display(id);
 }
 function close(){
   if(history.state?.water)history.back();
   else{history.replaceState(null,'','/space');display('')}
 }
 let album={};const people=peopleStage(stage);
 async function syncAlbum(){
   if(!page||document.hidden)return;
   const requestPage=page;
   try{
     const r=await fetch('/gallery.json?slot='+Math.floor(Date.now()/30000),{cache:'no-store'});
     if(!r.ok||requestPage!==page)return;
     const data=await r.json();
     if(!data.photos||requestPage!==page)return;
     album=data.photos;
     for(const place of paper.querySelectorAll('[data-photo]'))showPhoto(place);
   }catch{}
 }
 function showPhoto(place){
   const key=album[place.dataset.photo];
   if(place.dataset.photo===page&&people.show(key)){place.replaceChildren();return}
   if(!/^[a-f0-9]{64}$/.test(key)){place.replaceChildren();return}
   const url='/photos/'+key+'.jpg';
   if(place.firstChild?.getAttribute('src')===url)return;
   const img=new Image();img.alt='';img.decoding='async';
   img.onload=()=>{if(album[place.dataset.photo]===key)place.replaceChildren(img)};
   img.src=url;
 }
 setInterval(syncAlbum,30000);document.addEventListener('visibilitychange',syncAlbum);
 let book={revision:-1,pages:{}};
 async function syncText(initial=false){
   if(initial!==true&&(document.hidden||!page))return;
   try{
     const r=await fetch('/page-text.json?slot='+Math.floor(Date.now()/20000),{cache:'no-store',signal:AbortSignal.timeout(6500)});
     if(!r.ok)return;
     const data=await r.json();
     if(!data.pages||!Number.isSafeInteger(data.revision)||data.revision<=book.revision)return;
     const old=book;book=data;dirty=true;
     if(page&&JSON.stringify(old.pages[page]?.[language()])!==JSON.stringify(book.pages[page]?.[language()]))display(page,true);
   }catch{}
 }
 setInterval(syncText,20000);document.addEventListener('visibilitychange',syncText);
 function display(id,updating=false){
   const item=routes?.[id],l=language();
   if(item&&stones.includes(id))explored.add(stones.indexOf(id));
   if(item)sign.stop();else sign.leave(paper);
   page=item?id:'';dirty=true;paper.hidden=!page;nav.hidden=!!page;
   tone(!page?-1:id==='performance'?1:id==='visit'?2:0);
   document.body.classList.toggle('reading',!!page);
   if(!item){people.show();stage.dispatchEvent(new Event('reset-index'));canvas.focus({preventScroll:true});return}
   const scroll=paper.scrollTop;
   if(!updating)syncText();
   const copy=book.pages[id]?.[l];
   const existing=new Map([...paper.querySelectorAll('[data-photo]')].map(el=>[el.dataset.photo,el]));
   paper.replaceChildren();paper.dataset.route=id;
   function line(tag,text){
     const el=document.createElement(tag);el.textContent=text;paper.append(el);return el;
   }
   if(copy){
     line('h1',copy.title);if(copy.subtitle)line('small',copy.subtitle);
   }else if(id==='return-to-one'){
     line('h1','귀일(歸一)');
     line('small','RETURN TO ONE');
   }else{
     line('h1',item.title[l]);
     if(l!=='en'&&item.title[l]!==item.title.en)line('small',id==='visit'?'VISIT':item.title.en.toUpperCase());
   }
   if(stones.includes(id))sign.put(paper.querySelector('h1'),stones.indexOf(id));
   const photo=key=>{const el=existing.get(key)||document.createElement('div');el.dataset.photo=key;paper.append(el);showPhoto(el)};
   photo(id);syncAlbum();
   if(copy){
     for(const p of copy.body.split(/\n{2,}/))if(p.trim())line('p',p);
     copy.sections.forEach((row,i)=>{
       if(row.heading)line('h2',row.heading);
       if(id==='enter'||id==='composition')photo(id+'-'+i);
       if(row.text)line('p',row.text);
     });
   }else{
   const brief=['lab','process','return-to-one','philosophy','artists','enter'].includes(id);
   if(id!=='visit'&&id!=='performance')for(const p of item.body[l].slice(0,brief?1:undefined))line('p',p);
   const items=[...(item.items||[])];
   if(id==='visit')items.sort((a,b)=>Number(a.key==='venue-duration')-Number(b.key==='venue-duration'));
   if(id!=='artists')items.slice(0,id==='composition'?3:undefined).forEach((row,i)=>{
     line('h2',row.title[l]);if(id==='enter'||id==='composition')photo(id+'-'+i);line('p',row.text[l]);
   });
   }
   for(const link of item.links||[]){
     if(link.href==='https://guide.enterthegong.art/'){const el=line('a',link.label[l]);el.href=link.href;el.target='_blank';el.rel='noopener'}
   }
   const related={visit:['performance','contact'],performance:['visit'],artists:['process','lab','archive'],composition:['enter'],archive:['process','lab'],'return-to-one':['the-work','philosophy']};
   for(const key of related[id]||[]){line('button',(book.pages[key]?.[l]?.title||routes[key].title[l])+'  →').onclick=()=>visit(key)}
   line('button','↑  '+({ko:'구체로 돌아가기',en:'Back to the sphere',ja:'球体に戻る','zh-Hans':'返回球体',ru:'Назад к сфере'})[l]).onclick=close;
   paper.scrollTop=updating?scroll:0;if(!updating)paper.focus({preventScroll:true});
 }
 function restore(){
   if(['lab','process'].includes(settings().get('page'))){location.replace(pathFor(settings().get('page')));return}
   if(blocked())return;
   if(history.state?.turn!=null){turn=target=history.state.turn;zoom=goal=history.state.goal}
   display(settings().get('page'));
 }
 const firstCopy=syncText(true);
 fetch('/projects.json?v=20261226104326138').then(r=>r.json()).then(async data=>{
   await Promise.race([firstCopy,new Promise(resolve=>setTimeout(resolve,900))]);
   routes=Object.fromEntries(data['enter-the-gong'].routes.map(r=>[r.id,r]));
   if(settings().has('page'))restore();
 }).catch(()=>{routes=null});
 links.forEach((el,i)=>el.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();collapse();visit(['return-to-one','performance','visit'][i]);
 });
 addEventListener('popstate',restore);
 document.querySelector('#language').addEventListener('change',()=>{if(page)visit(page)});
 let startY;
 paper.ontouchstart=e=>{startY=paper.scrollTop<=0?e.touches[0].clientY:null};
 paper.ontouchend=e=>{if(startY!=null&&e.changedTouches[0].clientY-startY>78)close();startY=null};
 canvas.onpointerdown=e=>{
   if(e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   gesture={x:e.clientX,y:e.clientY,turn,zoom,pinch:fingers.size>1?dist():0};
 };
 canvas.onpointermove=e=>{
   if(!fingers.has(e.pointerId)||!gesture)return;
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(page)return;
   if(fingers.size===2){
     goal=zoom=clamp(gesture.zoom+(gesture.pinch-dist())/(innerWidth*.36));dirty=true;
   }else if(!gesture.pinch){
     turn=gesture.turn+(gesture.x-e.clientX)/Math.min(innerWidth*.52,450);
     target=Math.round(turn);dirty=true;
   }
 };
 canvas.onpointerup=e=>{
   fingers.delete(e.pointerId);
   if(fingers.size||!gesture)return;
   const d=gesture;gesture=null;
   if(page){close();return}
   if(d.pinch){goal=zoom>.45?1:0;return}
   if(Math.hypot(d.x-e.clientX,d.y-e.clientY)>7)return;
   hit();
   const x=e.clientX*w/innerWidth,y=e.clientY*h/innerHeight,pad=12*w/innerWidth;
   const box=boxes.find(b=>x>b.x-b.width/2-pad&&x<b.x+b.width/2+pad&&y>b.top-pad&&y<b.base+pad);
   if(approach){approach=null;dirty=true;return} // a touch on the way in hurries it, it does not turn back
   if(zoom>.65&&box){target=Math.round(turn)+(box.i-wrap(turn)+9)%6-3;visit(stones[box.i])}
   else goal=goal>.5?0:1;
 };
 canvas.onpointercancel=()=>{gesture=null;fingers.clear()};
 canvas.onwheel=e=>{if(!page){e.preventDefault();goal=clamp(goal+e.deltaY*.005)}};
 addEventListener('keydown',e=>{
   if(stage.dataset.index||blocked()||e.target.closest('select,input,textarea,details')||e.altKey||e.metaKey||e.ctrlKey)return;
   if(tour&&!page&&goal===0){
     if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();backToStones.click()}
     return;
   }
   if(e.key==='Escape'&&(page||goal>0)){e.preventDefault();e.stopImmediatePropagation();if(page)close();else goal=0;return}
   if(page)return;
   if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){
     e.preventDefault();target+=['ArrowLeft','a'].includes(e.key)?-1:1;goal=1;canvas.focus();
   }else if(['Enter',' '].includes(e.key)&&[canvas,document.body].includes(e.target)){
     e.preventDefault();if(goal>.6)visit(stones[wrap(target)]);else goal=1;
   }
 },true);


 function paint(ms){
   const z=ease(zoom),v=ease(reading),u=Math.min(w,h*.95),phi=turn*tau/6;
   H=Math.floor(h*mix(.68-.055*z,.47,v));
   const since=threadAt?Math.min(.1,(performance.now()-threadAt)/1000):0;threadAt=performance.now();
   const x=w/2,y=h*mix(.416+.017*z,.252,v);
   const r=Math.min(u*mix(.366-.19*z,.202,v),(H-y)*.83,(y-h*.083)*.93);
   const [mist,light,flow]=surface(),bright=light*(1-.82*still);
   // Clouds and water share the stillness of the void instead of jumping to a stop.
   flowMs=flowMs===null?ms:flowMs+Math.max(0,Math.min(250,ms-paintedMs))*(1-.96*still);paintedMs=ms;
   const t=(ms?flowMs:0)*.00015*flow;
   g.drawImage(sky,-w*(.25+.24*Math.sin(phi)),0,sky.width,H);
   g.fillStyle='#10080f70';g.fillRect(0,0,w,H);
   g.globalCompositeOperation='lighter';
   halo(g,x,H,u*.53,'#fd85475c',.31);halo(g,x,H,u*.045,'#ffb575',.5);
   halo(g,x,y,r*1.56,'#bf603666');
   g.save();g.translate(x,y);
   g.rotate(phi-.54+t*.23);
   const spreadScale=tour&&z>.5?1:1-(volume?.collapse||0);
   const radius=r*(1.65+.14*amp)*spreadScale;
   g.globalAlpha=clamp(bright*(.6+.38*amp))*spreadScale;
   g.drawImage(dust,-radius,-radius,2*radius,2*radius);
   g.restore();
   function cloud(k,alpha,offset,scale){
     g.save();g.translate(x,y);g.rotate(-.57+.23*Math.sin(phi+k*1.28+t*.61));
     g.globalAlpha=clamp(bright*alpha*(1+.38*amp))*spreadScale;
     g.scale(spreadScale,spreadScale);
     const size=r*(scale+.16*amp);
     g.drawImage(silk[k],-size/2,-size/2+r*offset,size,size);g.restore();
   }
   cloud(1,1,-.96+.07*Math.sin(t)-amp*.038,4.3);cloud(2,.74,.72+amp*.06,3.9);
   g.globalCompositeOperation='source-over';
   g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle='#030204';g.fill();
   g.strokeStyle='#e49b6166';g.lineWidth=.8;g.stroke();
   g.globalCompositeOperation='lighter';
   halo(g,x,y+r,.19*r,'#ffae5891',.7);
   const clear=1-.85*(volume?.figure||0); // keep the veil off the finished figure
   cloud(0,.91*clear,.09+.18*Math.sin(phi+t),4.2);cloud(1,.38*clear,.16*Math.cos(phi+t),3.45);
   g.save();g.translate(x,y);g.rotate(-.52+5*(1-spreadScale));
   g.scale(spreadScale,spreadScale);
   g.fillStyle='#ffc581';
   for(let i=0;i<5100;i++){
     const a=i*2.39996+t*.3+phi,spread=Math.sin(3.14*i+.43*Math.sin(a*3+t));
     const d=r*(1.004+(.48*mist+.16*amp)*spread**2+.08*Math.sin(a*6+t));
     const s=(.42+1.3*Math.sin(i*34)**8)*Math.max(1,w/1200);
     g.globalAlpha=clamp(bright*(1+.48*amp)*(.24+.22*Math.sin(i*27+t*3))*Math.min(1,r/226)*(.55+.45*Math.cos(a*2+t)));
     g.fillRect(Math.cos(a)*d,Math.sin(a)*d,s,s);
   }
   g.restore();g.globalCompositeOperation='source-over';
   boxes=[];
   if(tour&&z>.5)mandala(g,x,y,r,0,amp,petals,(1-v)*ease(2*z-1)); // the flower closes, then what the sphere holds comes up out of the dark
   else if(volume){
     const treble=motion.matches?0:shimmer()*surface()[3],risen=tour?ease(1-2*z):1;
     if(risen>.995)volume.render(g,x,y,r,ms*.001,amp,light,treble);
     else{
       if(depths?.canvas.width!==w||depths.canvas.height!==h)depths=layer(w,h);
       depths.clearRect(0,0,w,h);volume.render(depths,x,y,r,ms*.001,amp,light,treble);
       g.save();g.globalCompositeOperation='lighter';g.globalAlpha=risen;g.drawImage(depths.canvas,0,0);g.restore();
     }
     if(tour&&!motion.matches){const q=canvas.dataset;meet(g,{phase:+q.phase,form:+q.form>0,taegeuk:+q.taegeuk>0},x,y,r,w/innerWidth,since,!page&&zoom<.05)} // before the water, so the sea sees it too
   }
   else if(study)animateSeal(g,x,y,r,study.mode,ms*.001,amp,1-v,seal,halo);
   else{
     if(union<1)mandala(g,x,y,r,0,amp,petals,(1-v)*z*(1-union));
     if(union>0)animateSeal(g,x,y,r,6,ms*.001,amp,union*(1-v),seal,halo);
   }
   if(z>.01&&v<.995){
     boxes=orbitStones(turn,w,h,H,u);
   }
   back.drawImage(canvas,0,0,w,H,0,0,w,H);
   g.fillStyle='#050307';g.fillRect(0,H,w,h-H);
   for(let j=0;j<h-H;j++){
     const p=j/(h-H),f=1+p*.087*w;
     const wave=Math.sin(j*3.985+t*2.4)*Math.sin(j*.395-t*1.7)+.32*Math.sin(j*27+t*3);
     g.globalAlpha=(.51+.14*wave)*(1-p*.84)*(1-v*.66);
     const shift=wave*f*.74;
     g.drawImage(back.canvas,0,Math.max(0,H-1-j*.76-wave*f*.65),w,1,shift-f,H+j,w+2*f,1);
     if(wave>.05){
       g.globalAlpha=clamp((wave-.05)*.77*(1-p)**2*bright*(1-v*.5));
       g.fillStyle='#ffc188';g.fillRect(x+wave*f*2*Math.sin(j*3)-f,H+j,f*(1.4+Math.sin(j*2)),1);
     }
   }
   g.globalAlpha=1;
   halo(g,x,H,u*.12,'#ffc3799a',.044);
   for(const b of boxes){
     const crossing=ease((.35-b.depth)/.08)*ease(1-Math.abs(b.x-x)/(r+b.width));
     const opacity=z*(1-v)*Math.min(1,1.34/b.depth)*(1-.82*crossing);
     const side=b.side,half=b.width/2,height=b.base-b.top;
     const active=b.side===1?ease(1-Math.abs(b.distance)):0;
     const gold=metals[b.i];
     g.save();
     if(b.depth>1){
       const mask=new Path2D();mask.rect(0,0,w,h);mask.moveTo(x+r,y);mask.arc(x,y,r,0,tau);
       g.clip(mask,'evenodd');
     }
     g.translate(b.x,b.base);
     g.save();g.scale(side,1);
     // Each reflection starts at its own water contact, not on the horizon.
     for(let j=0;j<Math.min(height,h-b.base);j+=2){
       const wave=Math.sin(3.9*j+t*2)*Math.sin(.31*j-t);
       const shift=wave*(.6+.043*j);
       g.globalAlpha=opacity*(1-j/height)*(.67+.16*wave);
       g.fillStyle='#080509';g.fillRect(-half+shift,j-b.width*.065,b.width,2);
       g.fillStyle=gold;g.globalAlpha*=.22+.55*active;
       g.fillRect(half+shift,j-b.width*.065,1+Math.abs(shift),1);
     }
     g.restore();
     drawBasalt(g,b,rock,gold,opacity,active);
     g.scale(side,1);
     const py=-height*.54;
     seal(g,b.i,0,py,b.width*.207,opacity*mix(explored.has(b.i)?.85:.56,1,active));
     if(active&&opacity)stream(g,b,(x-b.x)*side,y-b.base,r,t,amp,gold,opacity*active);
     g.restore();
   }
   if(sign.busy)sign.draw(g,boxes,w/innerWidth,h,since);
   boxes.reverse();
 }
 function tick(ms){
   requestAnimationFrame(tick);
   if(blocked()||document.hidden)return;
   if(ms-last<32&&!dirty)return;
   const dt=Math.min(80,ms-last);last=ms;
   if(lang!==language()){
     lang=language();dirty=true;
     menu.setAttribute('aria-label',({ko:'메뉴',en:'Menu',ja:'メニュー','zh-Hans':'菜单',ru:'Меню'})[lang]);
   }
   function step(n,to,rate){
     if(n===to)return n;
     dirty=true;
     return motion.matches||Math.abs(to-n)<.001?to:mix(n,to,1-Math.exp(-dt*rate));
   }
   if(!fingers.size){
     const delta=target-turn;
     if(delta!==0){
       const stride=dt*.00165*Math.max(.22,Math.min(1.45,Math.abs(delta)*3));
       turn=motion.matches||Math.abs(delta)<=stride?target:turn+Math.sign(delta)*stride;
       dirty=true;
     }
     
     if(retreat&&goal!==1)retreat=null;
     if(approach&&goal!==0)approach=null;
     if(retreat){
       retreat.elapsed+=dt;
       const progress=motion.matches?1:Math.min(1,retreat.elapsed/1650);
       zoom=mix(retreat.from,1,progress);
       dirty=true;
       if(progress===1)retreat=null;
     }else if(approach){
       approach.elapsed+=dt;zoom=mix(approach.from,0,Math.min(1,approach.elapsed/3600));dirty=true;
       if(approach.elapsed>=3600)approach=null;
     }else zoom=step(zoom,goal,.003);
   }
   reading=step(reading,page?1:0,.0038);
   const quiet=volume?.silent&&!page&&goal===0&&zoom<.5?1:0,before=still;
   still=step(still,quiet,quiet?.0013:.0018);
   if(still!==before)hush(still);
   const resting=!page&&zoom>.95&&Math.abs(turn-target)<.012&&!fingers.size;
   if(resting&&(!tour||completed||motion.matches))explored.add(wrap(turn));
   if(tour){
     play.hidden=!motion.matches||!!page;
     if(!play.hidden&&dirty)play.textContent='▷ '+({ko:'자동 재생',en:'Play',ja:'自動再生','zh-Hans':'自动播放',ru:'Запустить'})[lang];
     // Allow the visitor to take control at any point during the orbit.
     if(stage.dataset.index||!resting||completed||motion.matches||ms<resumeAt||menu.getAttribute('aria-expanded')==='true')restSince=0;
     else{
       // The six seals open one after another, then the sphere draws the visitor in by itself.
       if(!restSince)restSince=ms;
       const waited=ms-restSince,first=wrap(turn);
       for(let i=0;i<6;i++)if(waited>500+i*380&&!explored.has((first+i)%6)){explored.add((first+i)%6);dirty=true}
       if(waited>3500){completed=true;goal=0;approach={from:zoom,elapsed:0};dirty=true}
     }
   }
   for(let i=0;i<6;i++)petals[i]=step(petals[i],preview||explored.has(i)?1:0,.004);
   union=step(union,preview||explored.size===6?1:0,.00165);
   if(!dirty&&motion.matches)return;
   if(dirty){
     study?.update(page||(tour&&zoom>.5));
     if(tour){
       backToStones.hidden=!!page||goal!==0||zoom>.5;
       const hint=({ko:'위로 쓸어 석주로',en:'Swipe up to return',ja:'上にスワイプして石柱へ','zh-Hans':'向上滑动返回石柱',ru:'Смахните вверх к колоннам'})[lang];
       if(backToStones.textContent!==hint)backToStones.textContent=hint;
       canvas.dataset.stones=String(boxes.length);
     }
     canvas.dataset.explored=explored.size;
     canvas.dataset.mandala=union.toFixed(2);
     redrawChoices(page,zoom,turn,lang);
     buttons.forEach((b,i)=>{b.setAttribute('aria-label',names[lang][i]);b.setAttribute('aria-current',String(i===wrap(turn)))});
     canvas.setAttribute('aria-label',names[lang][wrap(turn)]);
     canvas.dataset.pillar=wrap(turn);canvas.dataset.turn=turn.toFixed(3);canvas.dataset.zoom=zoom.toFixed(2);
   }
   const level=motion.matches?0:Math.min(1.4,signal()*surface()[3]);
   amp=motion.matches?0:mix(amp,level*(1-still),1-Math.exp(-dt/(level>amp?115:720)));
   paint(motion.matches?0:ms);dirty=false;
 }
 resize();addEventListener('resize',resize);requestAnimationFrame(tick);
}


