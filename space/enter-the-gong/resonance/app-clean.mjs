import {pathFor,init,settings,remember,pageId} from '/routes.mjs?v=20261226104326138';
import {look,watchLook} from './look.mjs?v=20261226104326138';
import {gongVoice} from './touch-sound.mjs?v=20261226104326138';
import {touchField} from '../monument/touch-field.mjs?v=20261226104326138';

const $=s=>document.querySelector(s);
const words={
ko:['작품','공연','관람','다섯 개의 공간','석문에서 출발하거나 바로 입장하세요. 공간 안에서는 같은 장면을 다른 공간과 비교할 수 있습니다.','석문부터','바로 입장','다섯 공간','공간음 켜기','공간음 끄기','움직임 멈춤','움직임 재생','혼돈','공백','연결','귀일','이전 공간','다음 공간','재생을 다시 시도해 주세요.','이 브라우저에서는 3D 화면을 열 수 없습니다.'],
en:['Work','Show','Visit','Five spaces','Enter through the gate or go directly to a scene. Compare the same moment across five spaces.','From the gate','Enter now','All spaces','Sound on','Sound off','Pause motion','Play motion','Chaos','Void','Connection','Return to One','Previous space','Next space','Try playing again.','3D unavailable in this browser.'],
ja:['作品','公演','観覧','五つの空間','石門から、または直接入場できます。同じ場面を五つの空間で比較できます。','石門から','直接入場','空間一覧','音をオン','音をオフ','動きを停止','動きを再生','混沌','空白','連結','帰一','前の空間','次の空間','再生をやり直してください。','3Dを表示できません。'],
'zh-Hans':['作品','演出','观演','五个空间','从石门出发或直接入场。在不同空间比较同一场景。','从石门出发','直接入场','空间列表','开启声音','关闭声音','暂停动态','继续动态','混沌','空白','连接','归一','上个空间','下个空间','请重试播放。','无法打开三维空间。'],
ru:['Работа','Показ','Визит','Пять пространств','Начните у ворот или войдите сразу. Сравните одну сцену в разных пространствах.','От ворот','Войти','Все варианты','Вкл. звук','Выкл. звук','Пауза','Движение','Хаос','Пустота','Связь','Единство','Назад','Далее','Повторите воспроизведение.','3D недоступно.']};
const keys=['chaos','void','connection','return'];
init();const params=settings;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const buttons=[...document.querySelectorAll('#phases button')];

const loudness=()=>look.volume/100;
let listener,meter,samples,output,quietness=0;
// The void lowers the whole score to a trace, whatever is playing.
function hush(value){quietness=value;gongMix?.quiet(value);if(output)output.gain.setTargetAtTime(loudness()*(1-.97*value),listener.currentTime,.08)}
watchLook(()=>hush(quietness));
function energy(){
 if(!playing||paused||!meter)return 0;
 meter.getByteTimeDomainData(samples);
 let power=0;
 for(const v of samples)power+=((v-128)/128)**2;
 return Math.min(1,Math.sqrt(power/samples.length)*6);
}
let lang='ko',L=words.ko,id=-1,j=0,paused=motion.matches,engine,plate,frame,dirty=true;
let t=0,last=0,start=0,entry=0,x=0,y=0,tx=0,ty=0,pulse=-5,playing=false;
const weights=[1,0,0,0];
function labels(){
 $('#audio').textContent=L[playing?9:8];$('#audio').setAttribute('aria-pressed',String(playing));
 icon($('#audio'),playing?'volume':'mute',L[playing?9:8]);
}
const glyphs={
 enter:'M3 12h16m-6-6 6 6-6 6M20 3h2v18h-2',
 pause:'M8 5v14m8-14v14',
 play:'M7 4l12 8-12 8Z',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
 volume:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 gong:'M12 2a10 10 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0',
 strike:'M8 8l12 12M6 3a3 3 0 1 0 .01 0'
};
const iconCSS=`
body [data-glyph][data-glyph]:not([hidden]){font-size:0!important;line-height:0!important;letter-spacing:0!important;display:inline-flex!important;width:44px!important;height:44px!important;align-items:center;justify-content:center;padding:0!important;border:none!important;gap:0!important;background:transparent!important}
body [data-glyph]::after{display:none!important}
body [data-glyph]::before{border:none!important;box-shadow:none!important}
body [data-glyph]::before{content:''!important;display:block!important;width:21px!important;height:21px!important;background:var(--glyph) center/contain no-repeat!important;opacity:.88}
body [data-glyph=enter]::before{width:27px!important;height:27px!important}
body [data-glyph][aria-pressed=true]::before{filter:drop-shadow(0 0 5px #ffae50)}
body .foyer .arrival-actions{gap:4px}
body .foyer .earth:empty{display:none}
`;
const glyphStyle=document.createElement('style');glyphStyle.textContent=iconCSS;document.head.append(glyphStyle);
function icon(el,name,label){
 el.dataset.glyph=name;el.setAttribute('aria-label',label);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ffe0b8" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[name]+'"/></svg>';
 el.style.setProperty('--glyph','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
}

const albums={
 ko:'사건의 지평선|검은 태양|성운의 합창|심연의 대공|중력 펄스|무중력 사원|궤도의 굿|별의 탄생|공의 심해|귀일의 새벽',
 en:'Event Horizon|Black Sun|Nebula Choir|Abyss Gong|Gravity Pulse|Floating Temple|Orbital Rite|Starbirth|Ocean of Void|Dawn of One',
 ja:'事象の地平線|黒い太陽|星雲の合唱|深淵の大銅鑼|重力の鼓動|無重力の寺院|軌道の儀式|星の誕生|空の深海|帰一の夜明け',
 'zh-Hans':'事件视界|黑日|星云合唱|深渊巨锣|引力脉冲|失重寺院|轨道仪式|星辰诞生|空之深海|归一黎明',
 ru:'Горизонт событий|Чёрное солнце|Хор туманности|Гонг бездны|Пульс|Храм|Обряд|Рождение звезды|Океан пустоты|Рассвет'
};
const picker=$('#score');
const editor=false;
let score='pulse',wanted=true,voice,serial=0,gateTools,section=-1;
const muteKey='etg.audio.muted';
try{wanted=localStorage.getItem(muteKey)!=='1'}catch{}
if(!editor){picker.remove();$('#all').hidden=true}
const pulses={ko:'몸의 박동',en:'Body Pulse',ja:'身体の鼓動','zh-Hans':'身体脉动',ru:'Пульс тела'};
let decoded;
async function heartbeat(ctx,token){
 const resume=ctx.resume();
 if(!decoded)decoded=fetch('/space/enter-the-gong/listening/clean/05.mp3').then(r=>{
   if(!r.ok)throw Error('pulse');return r.arrayBuffer()
 }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
   // Blend the last 1.8 seconds into the opening on every pass.
   const n=Math.round(buffer.sampleRate*1.8);
   for(let c=0;c<buffer.numberOfChannels;c++){
     const a=buffer.getChannelData(c);
     for(let i=0;i<n;i++){
       const f=.5-.5*Math.cos(Math.PI*i/n);
       a[buffer.length-n+i]=a[buffer.length-n+i]*(1-f)+a[i]*f;
     }
   }
   return buffer;
 }).catch(e=>{decoded=null;throw e});
 const [,buffer]=await Promise.all([resume,decoded]);
 if(token!==serial)return;
 const source=ctx.createBufferSource(),gain=ctx.createGain(),color=ctx.createBiquadFilter();
 source.buffer=buffer;source.loop=true;source.loopStart=1.8;
 color.type='lowpass';color.Q.value=-4;
 gain.gain.value=0;source.connect(color).connect(gain).connect(meter);
 let last='';
 function mix(){
   const mode=frame?'gate':section>=0?'menu'+section:'stage'+j;
   if(mode===last)return;
   const [volume,hz]=frame?[.34,780]:section>=0?[[.31,900],[.35,1300],[.27,650]][section]:[[.54,1900],[.19,430],[.43,1250],[.51,2200]][j];
   const at=ctx.currentTime;
   color.frequency.setTargetAtTime(hz,at,1.6);
   gain.gain.setTargetAtTime(volume,at,last?1.7:2.3);last=mode;
 }
 voice={mix,gain,end:()=>source.stop(ctx.currentTime+.5)};
 mix();source.start();playing=true;sync();
}
const liveTitles={ko:'심우주 · 장면 연동',en:'Deep Space · Live',ja:'深宇宙・場面連動','zh-Hans':'深空 · 场景联动',ru:'Космос · Сцены'};
// Phase-continuous partials. Only their relative levels change on navigation.
function atmosphere(ctx){
 const master=ctx.createGain(),nodes=[],layers=[];
 master.gain.value=0;master.connect(meter);
 const partials=[
 [[65.4,.042],[130.8,.061],[196.2,.028],[261.6,.012]],
 [[98.1,.043],[131.04,.026],[196.47,.02],[330.2,.009],[524,.004]],
 [[130.69,.022],[261.56,.009],[392.4,.004]],
 [[164.8,.029],[247.2,.016],[329.6,.018],[392.54,.012],[494.4,.006],[659.2,.003]],
 [[98.1,.032],[196.31,.028],[261.89,.019],[327.13,.013],[459.3,.005],[588.6,.003]]
 ];
 for(const [n,bank] of partials.entries()){
   const bus=ctx.createGain();bus.gain.value=0;bus.connect(master);layers.push(bus);
   for(const [i,[f,level]] of bank.entries()){
     const osc=ctx.createOscillator(),amp=ctx.createGain(),pan=ctx.createStereoPanner();
     const lfo=ctx.createOscillator(),depth=ctx.createGain();
     osc.frequency.value=f;lfo.frequency.value=.021+.006*n+.011*i;
     amp.gain.value=level;depth.gain.value=level*(n===0?.15:.38);
     pan.pan.value=f<140?0:Math.sin(i*3+n)*.54;
     lfo.connect(depth).connect(amp.gain);osc.connect(amp).connect(pan).connect(bus);
     osc.start();lfo.start();nodes.push(osc,lfo);
   }
 }
 let key='';
 function mix(){
   if(key===j+'/'+section)return;key=j+'/'+section;
   const values=[[.90,.86,.04,.10,.20],[.25,.04,.84,.02,.02],[.72,.10,.17,.96,.16],[.97,.18,.13,.28,.93],
    [.67,.25,.12,.5,.38],[.82,.16,.12,.15,.74],[.51,.08,.49,.32,.09]];
   values[section<0?j:4+section].forEach((v,i)=>layers[i].gain.setTargetAtTime(v,ctx.currentTime,master.gain.value===0?.32:1.45));
 }
 mix();
 return {gain:master,mix,end:()=>{for(const node of nodes)node.stop(ctx.currentTime+.5)}};
}
function fill(select,language){
 select.replaceChildren(new Option(pulses[language],'pulse'),new Option(liveTitles[language],'live'),...albums[language].split('|').map((s,i)=>{
 const n=String(i+1).padStart(2,'0');return new Option(n+' · '+s,n)}));
 select.value=score;select.setAttribute('aria-label',words[language][8]);
 select.onchange=()=>{
 score=select.value;changed();
 play();
 };
}
function sync(){
 labels();if(editor)fill(picker,lang);
 const control=$('#page-sound');
 if(control)icon(control,playing?'volume':'mute',L[playing?9:8]);
 if(gateTools)gateTools();
}
function retire(){
 const old=voice;voice=null;if(!old)return;
 const now=listener.currentTime;
 old.gain.gain.setTargetAtTime(0,now,.055);
 if(old.end){old.end();setTimeout(()=>old.gain.disconnect(),600);return}
 setTimeout(()=>{old.player.pause();old.source.disconnect();old.gain.disconnect();old.player.removeAttribute('src');old.player.load()},380);
}
function stop(){serial++;retire();playing=false;sync()}
async function play(){
 wanted=true;const token=++serial;retire();playing=false;$('#error').textContent='';
 try{
 if(!listener){
 listener=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});
 meter=listener.createAnalyser();meter.fftSize=1024;samples=new Uint8Array(meter.fftSize);output=listener.createGain();output.gain.value=loudness()*(1-.97*quietness);meter.connect(output).connect(listener.destination);
 }
 if(score==='pulse'){await heartbeat(listener,token);return}
 if(score==='live'){
   voice=atmosphere(listener);await listener.resume();
   if(token!==serial)return;
   voice.gain.gain.setTargetAtTime(.94,listener.currentTime,.54);playing=true;sync();return;
 }
 const player=new Audio('/space/enter-the-gong/resonance/scores/'+score+'.mp3');player.loop=true;
 const source=listener.createMediaElementSource(player),gain=listener.createGain();
 gain.gain.value=0;source.connect(gain).connect(meter);voice={player,source,gain};
 const resume=listener.resume();await Promise.all([player.play(),resume]);
 if(token!==serial)return;
 gain.gain.setTargetAtTime(.68,listener.currentTime,.34);playing=true;sync();
 }catch(e){if(token!==serial)return;stop();if(e.name!=='NotAllowedError')$('#error').textContent=L[18]}
}
function toggle(){
 const muted=playing;
 try{localStorage.setItem(muteKey,muted?'1':'0')}catch{}
 if(muted){wanted=false;stop();silenceGong()}else play()
}
function wake(){if(wanted&&!playing&&!document.hidden)play()}
function resumeOnInput(doc){
 const start=e=>{
   if(!wanted||playing||document.hidden||e.target.closest?.('button,select,input,summary'))return;
   if(listener?.state==='suspended')listener.resume().catch(()=>{});
   if(listener?.state!=='running')wake();
 };
 doc.addEventListener('pointerup',start,{passive:true,capture:true});doc.addEventListener('touchend',start,{passive:true,capture:true});
 doc.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')start(e)},true);
}
resumeOnInput(document);
addEventListener('storage',e=>{
 if(e.key!==muteKey)return;
 wanted=e.newValue!=='1';
 if(!wanted){stop();silenceGong()}else wake();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
addEventListener('pageshow',e=>{if(e.persisted)wake()});
$('#audio').onclick=toggle;
function unlock(e){
 if(!frame&&wanted&&!playing&&!e.target.closest('#audio,select'))play();
}
document.addEventListener('click',unlock);
function bindGate(doc){
 const panel=doc.querySelector('.earth');if(!panel)return;
 const button=doc.querySelector('.foyer-sound');
 panel.remove();
 installPortal(doc);
 resumeOnInput(doc);
 button.hidden=false;
 button.addEventListener('click',e=>{e.stopImmediatePropagation();toggle()},true);
 doc.addEventListener('click',e=>{if(wanted&&!playing&&!e.target.closest('button,select,.entry'))play()},true);
 const css=doc.createElement('style');css.textContent=iconCSS;doc.head.append(css);
 gateTools=()=>{
 const language=doc.querySelector('#lang').value;
 if(editor)fill(picker,language);
 icon(button,playing?'volume':'mute',words[language][playing?9:8]);
 button.setAttribute('aria-pressed',String(playing));
 };
 gateTools();doc.querySelector('#lang').addEventListener('change',gateTools);
 doc.querySelector('.motion-toggle')?.remove();
 const logo=doc.querySelector('.wordmark');
 const fixHome=()=>{
   const link=new URL('/',location.origin);
   if(logo.href!==link.href)logo.href=link.href;
   logo.target='_top';
 };
 fixHome();
 new MutationObserver(fixHome).observe(logo,{attributes:true,attributeFilter:['href']});
 if(wanted&&!playing)play();
}

motion.onchange=()=>{paused=motion.matches;labels();dirty=true};
addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
import {performance as facts} from '../monument/public-program.mjs?v=20261226104326138';
const textBank={
 ko:['기억의 바다','아홉 개의 존재','침묵의 석주','사건의 지평선','공의 의식','수면을 눌러 공연 정보 보기','빛을 선택하세요','석주를 선택하세요','구체를 길게 눌러 귀일','다시 바다로','움직임','울림','라이브 디렉션','작품','철학','몸','소리','기록','관람','이전','다음'],
 en:['Sea of Memory','The Nine','Silent Monoliths','Event Horizon','Ritual of the Gong','Tap the water for show details','Choose a light','Choose a stone','Hold the sphere to return to one','Back to the sea','Movement','Resonance','Live direction','Work','Philosophy','Body','Sound','Archive','Visit','Previous','Next'],
 ja:['記憶の海','九つの存在','沈黙の石柱','事象の地平線','空の儀式','水面をタップして公演情報を見る','光を選ぶ','石柱を選ぶ','球を長押しして帰一へ','海に戻る','動き','響き','ライブ演出','作品','哲学','身体','音','記録','観覧','前へ','次へ'],
 'zh-Hans':['记忆之海','九个存在','沉默石柱','事件视界','空之仪式','轻触水面查看演出信息','选择一道光','选择石柱','长按球体归一','回到海边','动作','回响','现场导演','作品','哲学','身体','声音','记录','观演','上一个','下一个'],
 ru:['Море памяти','Девять','Камни тишины','Горизонт событий','Ритуал гонга','Коснитесь воды для деталей','Выберите свет','Выберите камень','Удерживайте сферу','К морю','Движение','Резонанс','Режиссура','Работа','Мысль','Тело','Звук','Архив','Визит','Назад','Далее']
};
const parts=['sea','nine','stones','horizon','one'],chapters=[0,2,2,1,3],first=[0,3,1,4];
const story=[0,0,0,0],ripple=[.5,.292,-60];
let step=0,age=0,blend=0,source,settle=0,oldSettle=0,chosen=-1,fact=0;
const url=()=>'/space';
const stageNode=$('#stage'),hint=document.createElement('button'),targets=document.createElement('div');
hint.id='memory';hint.setAttribute('aria-live','polite');targets.id='lights';
const prev=document.createElement('button'),next=document.createElement('button');
prev.id='before';next.id='after';prev.textContent='‹';next.textContent='›';
$('#choose').prepend(prev);$('#choose').append(next);
stageNode.append(targets,hint);
const stones=['return-to-one','philosophy','artists','composition','archive','visit'];
function detail(page){
 info.showModal();toneForPage(page==='visit'?2:page==='performance'?1:0);
 panel.contentWindow.location.replace(pathFor(page));
}
function caption(){
 const l=textBank[lang];
 let main='',small=l[5+step];
 if(step===0&&fact>0){
   const item=facts[facts.length-3+fact];
   if(item)main=item.title[lang]+'  ·  '+item.text[lang];
 }
 if(step===1&&chosen>=0)main=l[chosen<4?10:chosen<8?11:12]+(chosen===8?'':'   0'+(chosen%4+1));
 if(step===2&&chosen>=0)main=l[13+chosen];
 if((step===1||step===2)&&chosen>=0)small=({ko:'자세히 보기',en:'Explore',ja:'詳しく見る','zh-Hans':'查看详情',ru:'Подробнее'})[lang]+'  ↗';
 if(step===3)main='◌';
 if(step===4){main='FORM IS VOID';small='VOID IS FORM'}
 hint.replaceChildren(document.createTextNode(main),Object.assign(document.createElement('span'),{textContent:small}));
}
function pick(n){
 if(chosen===n){detail(step===1?'artists':stones[n]);return}
 chosen=n;age=0;dirty=true;pulse=t;strike((n+.5)/targets.children.length);
 for(const b of targets.children)b.setAttribute('aria-pressed',String(+b.dataset.slot===n));
 caption();
}
function paint(){
 const l=textBank[lang];document.body.dataset.story=parts[step];
 $('h2').textContent=l[step];document.title=l[step]+' · ENTER THE GONG';
 prev.setAttribute('aria-label',l[19]+' · '+l[(step+4)%5]);next.setAttribute('aria-label',l[20]+' · '+l[(step+1)%5]);
 targets.replaceChildren();
 for(let i=0;i<(step===1?9:step===2?6:0);i++){
   const b=document.createElement('button');b.dataset.slot=i;
   const name=step===1?l[i<4?10:i<8?11:12]+' '+(i+1):l[13+i];
   b.setAttribute('aria-label',name);b.textContent=step===1?'':name;
   b.onclick=()=>pick(i);targets.append(b);
 }
 caption();
}
function localize(){
 L=words[lang];document.documentElement.lang=lang;
 $('.brand').href='/';
 $('#all').href='/';$('#all').textContent='← '+L[7];
 ['#work','#show','#visit'].forEach((s,i)=>{
   $(s).textContent=L[i]
 });
 buttons.forEach((b,i)=>b.textContent=L[12+i]);paint();labels();
}
function startScene(i,instant=false){
 source=story.slice();oldSettle=settle;step=i;age=0;blend=instant?1:0;chosen=-1;fact=0;
 j=chapters[step];voice?.mix?.();buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===j)));
 document.body.dataset.phase=keys[j];paint();dirty=true;advance(0);
}
function seek(i,instant){startScene(i===2&&params().get('story')==='stones'?2:first[i],instant)}
function travel(n,auto=false){
 startScene((n+5)%5,paused);history[auto?'replaceState':'pushState'](null,'',url(j));
}
function move(_,i){
 if(frame){step=first[i];history.pushState(null,'',url(i));read()}else travel(first[i]);
}
prev.onclick=()=>travel(step-1);next.onclick=()=>travel(step+1);
function water(u=.5,v=.708){
 age=0;fact=(fact+1)%3;pulse=t;strike(u);ripple.splice(0,3,u,1-v,t);dirty=true;caption();
}
hint.onclick=()=>{
 if(!step)water();else if(step<3&&chosen>=0)detail(step===1?'artists':stones[chosen]);else travel(step+1);
};
function smooth(a,b,n){
 const v=Math.max(0,Math.min(1,(n-a)/(b-a)));return v*v*(3-2*v);
}
function advance(dt){
 if(!info.open&&!drag&&!(document.activeElement?.parentElement===targets&&document.activeElement.matches(':focus-visible')))age+=dt;
 if(age>[22,19,19,13,11][step]){travel(step+1,true);return}
 blend=Math.min(1,blend+dt/(step===3?4.4:3.3));
 const f=smooth(0,1,blend);
 for(let n=0;n<4;n++)story[n]=source[n]*(1-f)+Number(n+1===step)*f;
 settle=oldSettle*(1-f)+(step===4?(paused?.33:smooth(4,10,age)):0)*f;
 weights[0]=1-story.reduce((a,b)=>a+b,0);weights[1]=story[2];weights[2]=story[0]+story[1];weights[3]=story[3];
 targets.style.opacity=f;
 targets.style.pointerEvents=f>.45?'auto':'none';
}
document.addEventListener('visibilitychange',()=>last=0);

function drawTide(ctx,w,h){
 const m=Math.min(h*.78,w),cx=w*.5,cy=h*.708;
 ctx.save();ctx.globalCompositeOperation='lighter';
 function halo(x,y,r,alpha){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'rgba(255,238,187,'+alpha+')');g.addColorStop(.12,'rgba(248,170,76,'+alpha*.69+')');
   g.addColorStop(1,'rgba(217,84,33,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 ctx.globalAlpha=weights[0];
 halo(cx,cy,m*.075,.84);
 ctx.fillStyle='#ffda91';
 for(let n=0;n<450;n++){
   const d=(n*.618033+t*.093)%1;
   const X=cx+Math.sin(n*77.2+d*6)*m*(.002+.046*d)*(1+.4*Math.sin(n));
   ctx.globalAlpha=weights[0]*(1-d)*.73;ctx.fillRect(X,cy-h*.16*d,1,1);
 }
 ctx.globalAlpha=1;
 if(step===1||step===2){
   const nodes=engine.anchors(step);
   for(let i=0;i<nodes.length;i++){
     const [u,v]=nodes[i],b=targets.children[i];if(!b)continue;
     b.style.left=u+'px';b.style.top=v+'px';
     ctx.globalAlpha=story[step-1];const hot=chosen===i;
     if(step===1){
       halo(u,v,m*(hot?.109:.052),hot?1:.74);
       ctx.strokeStyle='#ffd99a';ctx.lineWidth=.65;
       ctx.beginPath();ctx.ellipse(u,v+m*.033,m*(hot?.053:.032),m*.006,0,0,Math.PI*2);ctx.stroke();
     }else if(hot)halo(u,v,m*.08,.66);
   }
 }
 ctx.globalAlpha=story[3];
 halo(cx,h*.49,m*.134,.78);
 ctx.restore();
}

function gate(){
 const f=document.createElement('iframe');frame=f;f.style.opacity='0';
 let bound=null,strays=0;f.inert=true; // nobody can touch the gate before it is ready
 const open=()=>{f.style.opacity='1';f.inert=false};
 f.title=L[5];f.src='../monument/index.html?v=20261226entry';
 f.onload=()=>{
   const doc=f.contentDocument;if(!doc||bound===doc||frame!==f)return;
   const entryLink=doc.querySelector('.entry'),picker=doc.querySelector('#lang');
   if(!doc.querySelector('.foyer')||!picker||!entryLink){ // not the gate: load it once more, then go straight in
     if(strays++)location.replace('/space');else f.contentWindow.location.replace(new URL(f.src,location.href));
     return;
   }
   bound=doc;
   try{
     picker.addEventListener('change',e=>remember(e.target.value));bindGate(doc);
   }catch(e){console.error(e);entryLink.target='_top';open();return}
   if(!mounted&&!warming){warming=true;setTimeout(()=>{if(!mounted)prepareLens()},250)}
   doc.addEventListener('click',ev=>{
     const a=ev.target.closest('a');if(!a)return;
     if(a===entryLink){
       ev.preventDefault();ev.stopImmediatePropagation();
       if(frame!==f||doc.querySelector('.foyer').dataset.crossing)return; // one crossing only
       const chapter=Math.max(0,keys.indexOf(doc.querySelector('.foyer').dataset.chapter));
       lang=doc.querySelector('#lang').value;
       gateTools=null;if(wanted&&!playing)play();
       const foyer=doc.querySelector('.foyer'),starlit=foyer.classList.contains('starlit');if(starlit&&wanted){const b=entryLink.getBoundingClientRect();strike((b.left+b.width/2)/doc.documentElement.clientWidth,false,{power:.55,rate:.5,hz:300,deep:true})}
       foyer.dataset.crossing='gather';if(starlit)f.dataset.bloom='';
       f.inert=true;const hush=document.createElement('div');hush.style.cssText='position:fixed;inset:0;z-index:20;touch-action:none';document.body.append(hush);setTimeout(()=>hush.remove(),900); // a second quick tap must not fall through into the sphere
       move(id,chapter);
     }else if(!a.dataset.chapter&&!a.hash){a.target='_top'}
   },true);
   open();sandThread(doc);
 };
 document.body.append(f);
}
function read(){
 const p=params(),next=['1','2','3','4','5'].indexOf(p.get('world'));
 lang=Object.hasOwn(words,p.get('lang'))?p.get('lang'):'ko';L=words[lang];
 document.documentElement.lang=$('#language').value=lang;
 $('.brand').href='/';
 ['return-to-one','performance','visit'].forEach((r,i)=>{
 const a=$(['#work','#show','#visit'][i]);a.textContent=L[i];a.href=pathFor(r)});

 $('#all').href='/';$('#all').textContent='← '+L[7];
 if(frame){const old=frame;frame=null;old.style.pointerEvents='none';old.style.transition=motion.matches?'none':old.hasAttribute('data-bloom')?'opacity 2.2s ease-in-out 1.75s':'opacity 3s ease-in-out .8s';old.style.opacity=0;setTimeout(()=>old.remove(),motion.matches?0:4050)}
 id=0;j=Math.max(0,keys.indexOf(p.get('chapter')));
if(p.get('gate')==='1'){gate();wake();voice?.mix?.();return}
 buttons.forEach((b,i)=>b.textContent=L[12+i]);
 document.body.style.setProperty('--gold','#ffcd92');
 sync();seek(j,!engine||paused);entry=t;
 if(lensMode)mountLens();else if(!engine)setup();if(wanted&&!playing&&!voice)play();
}
let loading=false;
async function setup(){
 if(loading)return;loading=true;
 try{
   const {create}=await import('./space.mjs?v=20261226104326138');engine=create($('#view'));engine.space(id);engine.id=id;
   plate=touchField();plate.ready.then(()=>dirty=true);requestAnimationFrame(draw);
 }catch(e){$('#error').textContent=L[19];console.error(e)}
}
const ctx=$('#trace').getContext('2d');
function draw(now){
 requestAnimationFrame(draw);
 if(frame||id<0||document.hidden||!dirty&&(paused||now-last<32))return;

 const dt=paused||!last?0:Math.min(.55,(now-last)/1000);last=now;t+=dt;dirty=false;
 x+=(tx-x)*(1-Math.exp(-dt*10));y+=(ty-y)*(1-Math.exp(-dt*10));
 advance(dt);
 const flash=paused?0:Math.exp(-(t-pulse)*1.5);
 level+=(energy()-level)*(1-Math.exp(-dt*5));const swell=level;
 engine.draw(t,weights,x,y,paused?0:Math.exp(-(t-entry)*1.05),swell,flash,surface,story,settle,ripple);
 view.dataset.azimuth=String(Math.round(x*180/Math.PI));const w=innerWidth,h=innerHeight;
 if(ctx.canvas.width!==w||ctx.canvas.height!==h){ctx.canvas.width=w;ctx.canvas.height=h}
 ctx.clearRect(0,0,w,h);

 for(let n=1;n<4;n++)if(weights[n]>.001){
   plate.draw(ctx,keys[n],{width:w,height:h*.71,t:t,gateX:w*.5,gateY:h*.49,gain:weights[n]*(n===1?.08:n===2?.12:.09)});
 }
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='#ffdaaa';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
 drawTide(ctx,w,h);
 document.body.dataset.rendered=String(id+1);
}
addEventListener('resize',()=>dirty=true);

buttons.forEach((b,i)=>b.onclick=()=>move(0,i));
$('#language').onchange=e=>{lang=e.target.value;remember(lang);localize();sync()};
addEventListener('popstate',read);
addEventListener('keydown',e=>{
 if(info.open||frame||id<0||e.target.tagName==="INPUT"||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey)return;

 if(e.key==='Escape'){history.pushState(null,'','/');read();return}
 if(!lensMode&&e.key.startsWith('Arrow')){
   e.preventDefault();move(0,(j+(['ArrowLeft','ArrowUp'].includes(e.key)?3:1))%4);buttons[j].focus();
 }
});
const portalCSS="body .foyer .entrance{align-self:start;margin-top:clamp(8px,4svh,50px);padding:0;max-width:min(42vw,32rem);text-shadow:0 2px 14px #180e14}\nbody .foyer .entrance h1{font-size:clamp(52px,7vw,108px);margin:0 0 .22em}\nbody .foyer .entrance h1:is(:lang(en),:lang(ru)){font-size:clamp(30px,4.4vw,75px)}\nbody .foyer .performance-facts{grid-template-columns:repeat(2,minmax(0,1fr))}\nbody .foyer .performance{max-width:360px;display:none}\nbody .foyer .entry{position:absolute;z-index:5;left:var(--gate-x,72.4%);top:var(--gate-y,64.7%);transform:translate(-50%,-50%);width:clamp(50px,6vmax,90px);height:clamp(50px,6vmax,90px);padding:0;border-radius:50%;cursor:pointer;font-size:0!important;color:transparent!important;user-select:none;overflow:hidden;touch-action:manipulation}\nbody .foyer .entry:hover,body .foyer .entry:focus-visible{box-shadow:0 0 26px #ffcd8180}\nbody .foyer .entry:after,body .foyer .entry:before{display:none}\nbody .foyer .arrival-actions{position:absolute;left:var(--gutter);bottom:calc(82px + env(safe-area-inset-bottom))}\nbody .foyer[data-crossing] :is(.landscape,.dust){transform:scale(1.95);transition:transform 3.6s cubic-bezier(.34,.02,.35,1)}\nbody .foyer[data-crossing] .threshold-veil{opacity:.46;transition:opacity 2.8s}\nbody .foyer[data-crossing] :is(.top,.entrance,.chapters){transition:opacity .9s}\n@media(max-width:760px){\n body .foyer .entrance{max-width:63vw;margin-top:3svh}\n body .foyer .performance-facts dd{font-size:13px}\n body .foyer .work-name{font-size:10px;margin-bottom:8px}\n body .foyer .arrival-actions{bottom:calc(68px + env(safe-area-inset-bottom))}\n}\n@media(max-height:640px){\n body .foyer .entrance{margin-top:10px}\n body .foyer .entrance h1{font-size:38px}\n body .foyer .performance{padding-top:6px}\n body .foyer .performance-facts{gap:3px}\n body .foyer .performance-facts dt{font-size:10px}\n body .foyer .performance-facts dd{font-size:11px}\n}\n@media(max-height:490px){body .foyer .performance-facts{display:none}body .foyer .arrival-actions{left:auto;right:var(--gutter);bottom:69px}}\n@media(prefers-reduced-motion:reduce){body .foyer[data-crossing] :is(.landscape,.dust){transform:none}}\n";
import {createGongMix,scoreKey} from '../theme-review/gong.mjs?v=20261226clean';
import {sandThread} from './threads.mjs?v=1';
import {limits,initial} from '../rooms/sound-settings.mjs?v=20261226104326138';
const endpoint='../monument/resonance.json?v=20261226104326138';
let formation=10;
let revision=-1,modified=false,refreshEditor=()=>{},gong={...initial},strikeContext,gongMix,preparing,epoch=0;
const changed=()=>{modified=true;const msg=$('#surface output');if(msg)msg.textContent='저장 전'};
function silenceGong(){
 epoch++;
 gongMix?.mute();gongMix=null;preparing=null;
 const old=strikeContext;strikeContext=null;
 if(old&&old!==listener)setTimeout(()=>old.close().catch(()=>{}),200);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenceGong()});
addEventListener('pagehide',silenceGong);
async function strike(at=.5,preview=false,touch){
 if(!wanted&&!preview)return;
 const current=epoch;
 try{
   strikeContext??=listener?.state==='running'?listener:new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});
   const ctx=strikeContext;
   const run=ctx.resume();
   preparing??=fetch('../theme-review/audio/giant-gong-long.mp3').then(r=>{
     if(!r.ok)throw Error('gong');return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data));
   const [,sample]=await Promise.all([run,preparing]);
   if(epoch!==current)return;
   gongMix??=createGongMix(ctx,sample,{...gong,sustain:true,key:scoreKey});gongMix.quiet(quietness);
   gongMix.hit(Math.max(0,Math.min(1,at)),undefined,touch);
 }catch{
   if(epoch===current){silenceGong();$('#error').textContent=L[18]}
 }
}
gongVoice.ready=()=>wanted&&(strikeContext??listener)?.state==='running';
gongVoice.strike=(at,touch)=>{if(look.touch)strike(at,false,{...touch,power:touch.power*look.touch/70})};
gongVoice.hum=amount=>{if(wanted||!amount)gongMix?.hum(amount*look.touch/70)};
gongVoice.level=()=>wanted&&gongMix?gongMix.level():0;
async function updateMix(){
 if(modified||document.hidden)return;
 try{
   const r=await fetch(endpoint,{cache:'no-store'});
   if(!r.ok)throw Error('settings');
   const data=await r.json();
   if(data.revision<=revision||modified)return;
   if(data.revision===0){
     const saved=await fetch('../monument/gong-settings.json?v=20261226104326138',{cache:'no-store'}).then(r=>r.json());
     data.settings.gong=saved.settings;
   }
   if(data.revision<=revision||modified)return;
   const swap=score!==data.settings.score;
   revision=data.revision;surface=data.settings.surface;gong=data.settings.gong;score=data.settings.score;
   formation=data.settings.formation??10;
   gongMix?.adjust(gong);dirty=true;refreshEditor();sync();
   document.body.dataset.revision=String(revision);
   if(swap&&wanted&&(playing||voice))play();
 }catch{if(editor&&revision<0)$('#surface output').textContent='서버 연결 대기 중'}
}
function installPortal(doc){
 const gate=doc.querySelector('.foyer'),entry=doc.querySelector('.entry');
 for(const id of ['gong-toggle','gong-hit'])doc.getElementById(id)?.remove();
 
 gate.append(entry);
 halo(doc,entry,gate);
 function halo(doc,entry,gate){
 const field=doc.createElement('canvas');
 field.className='orb-field';field.setAttribute('aria-hidden','true');
 field.width=field.height=720;entry.replaceChildren(field);
 const labels={ko:'공간 입장',en:'Enter',ja:'入場','zh-Hans':'进入',ru:'Войти'};
 const update=()=>entry.setAttribute('aria-label',labels[doc.querySelector('#lang').value]||labels.en);
 update();doc.querySelector('#lang').addEventListener('change',update);
 const c=field.getContext('2d'),win=doc.defaultView;
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const tau=2*Math.PI;
let hover=0,last=-100,id,turned=0,spun=0,px,py,vx=0,vy=0,trip=null,seat=null,landed=0,heat=0;
 // The light is a small dark gong. Two currents of gold lie on its skin from pole to pole, so its turning can be seen; a bead runs round it in front and behind.
 const {sin,cos,PI,min,max,exp,hypot}=Math,clamp1=v=>max(0,min(1,v)),soft=v=>{v=clamp1(v);return v*v*v*(v*(v*6-15)+10)};
 let grainSeed=9;const chance=()=>((grainSeed=(Math.imul(grainSeed,1664525)+1013904223)>>>0)/4294967296);
 const skin=Array.from({length:3000},(_,i)=>{const lat=Math.asin(1.96*chance()-.98),v=chance()+chance()+chance()-1.5,free=i%7===0,edge=Math.abs(v);
   return [lat,free?chance()*tau:(i%2)*PI+1.9*sin(lat)+v*(.62+.5*cos(lat)),free?.22+.3*chance():(.30+.70*exp(-edge*edge*9.))*(.5+.5*chance()),i%41===0]});
 const drift=Array.from({length:620},()=>[chance()*tau,chance(),chance()*4,chance()]);
 // What the figure's own light needs to take the gold over, grain for grain, when it is touched.
 const coil={skin,turn:.6,tilt:.42,lean:-.36};gate.orbCoil=()=>coil;
 // It begins as a small far thing inside the hole in the rock. It comes to us in a straight line over the sand, very slowly, and is only as large as it is near.
 // Near us it comes loose into gold dust, and the dust goes up into the figure's chest and gathers there again: he carries it as his heart.
 const FAR=.24,JOURNEY=13,LOOSE=9.5,GATHERED=5.7,nearest=()=>gate.clientHeight<520?1.05:gate.clientWidth<760?1.45:1.2;
 // An even pace, taken up and laid down so gradually that neither can be noticed.
 const pace=[0];for(let i=1;i<=400;i++){const k=(i-.5)/400;pace.push(pace[i-1]+soft(k/.42)*(1-soft((k-.50)/.50)))}
 const along=k=>{const x=clamp1(k)*400,i=min(399,Math.floor(x));return (pace[i]+(pace[i+1]-pace[i])*(x-i))/pace[400]};
 let air=1,dusk=1,nearby=0;
 function stand(size,inside){ // the place to touch never gets smaller than a fingertip
   const box=inside?max(46/max(1,entry.offsetWidth),size):max(1,size);entry.orbScale=size/box;entry.style.transform=`translate(-50%,-50%) scale(${box.toFixed(4)})`;field.style.transform=`scale(${entry.orbScale.toFixed(4)})`;
   // drawn at the size it is seen, so that fine gold does not flicker while it is far
   const px=entry.offsetWidth*3.2*size*min(3,win.devicePixelRatio||1),fit=min(880,max(96,Math.ceil(px*1.12/48)*48));if(fit&&fit!==field.width){field.width=field.height=fit;last=-100}
 }
 function place(x,y){entry.style.left=x+'px';entry.style.top=y+'px'}
 function carry(){ // held in the chest, wherever the body turns
   const h=gate.orbHeart?.();if(!h)return false;
   place(h.x,h.y);stand(h.r/(entry.offsetWidth*(gate.clientWidth<760?.4406:.408)||1),true);heat=.25+.75*h.beat;entry.orbNear=.45;entry.orbAir=0;return true;
 }
 // Where the hole in the rock is, whatever shape the window has now.
 const picture=gate.querySelector('.landscape');let wide=0,tall=0;
 function hole(){
   const W=picture?.naturalWidth,H=picture?.naturalHeight;if(!W||!H||!wide||!tall)return null;
   // Framed as the living evening is (desert() in star.mjs), so the two pictures and the orb agree in every window.
   const k=max(wide/W,tall/H),half=min(.5,wide/(W*k)/2),middle=min(1-half,max(half,.72)),a=half<.4999?(middle-half)/(1-2*half):.5;
   picture.style.objectPosition=`${(a*100).toFixed(2)}% 50%`;
   return {x:(wide-W*k)*a+W*k*.724,y:(tall-H*k)*.5+H*k*.647};
 }
 function fit(){
   const w=gate.clientWidth,h=gate.clientHeight;if(w===wide&&h===tall&&seat)return;
   wide=w;tall=h;const at=hole();if(!at)return;
   seat=at;px=undefined;vx=vy=0;if(trip)Object.assign(trip,at,{end:null});
 }
 function travel(ms){
   if(gate.dataset.crossing){trip=null;return}
   fit();
   if(!gate.classList.contains('starlit')&&ms>6000&&!gate.querySelector('.star')){entry.style.left=entry.style.top='';stand(1);return} // the still evening, without the figure
   if(reduced.matches){entry.orbLoose=99;entry.orbHeld=1;if(!carry())stand(FAR);return}
   if(!gate.classList.contains('risen')){entry.orbAir=air*dusk;entry.orbNear=0;entry.orbHeld=1;if(seat)place(seat.x,seat.y);stand(FAR);return}
   if(landed&&carry())return;
   if(!trip){if(!seat){landed=1;entry.orbLoose=99;entry.orbHeld=1;return}trip={at:ms,...seat}}
   const t=(ms-trip.at)/1000,near=nearest(),loose=t-LOOSE;
   trip.end??=(()=>{entry.style.left=entry.style.top='';const b=entry.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})();
   // Its size grows by the same share every moment, and its place on the screen follows from its size, as with anything that approaches.
   const k=clamp1(t/JOURNEY),u=along(k),size=FAR*Math.pow(near/FAR,u),w=(size-FAR)/(near-FAR),sway=entry.offsetWidth*.05*size*sin(t*.5)*sin(PI*u),bob=entry.offsetWidth*.045*size*sin(t*.72)*sin(PI*u);
   const x=trip.x+(trip.end.x-trip.x)*w+sway,y=trip.y+(trip.end.y-trip.y)*w+bob;
   air=1-soft(u*1.7);dusk=1-soft((t-2.5)/6.5);heat=.5*soft((loose+1.2)/1.2);
   entry.orbLoose=loose;entry.orbFrom={x,y,r:entry.offsetWidth*size*(gate.clientWidth<760?.4406:.408)};
   gate.dataset.orb=(soft(u*4)*(1-soft(loose/3.4))).toFixed(3);
   if(loose<.9){place(x,y);stand(size);entry.orbAir=air*dusk;entry.orbNear=soft((w-.60)/.22);entry.orbHeld=1-soft(loose/.9)*.35;field.style.opacity=1-soft(loose/.45)}
   else{if(!trip.inside){trip.inside=true;px=undefined;vx=vy=0}carry();entry.orbHeld=soft((loose-2.6)/3);field.style.opacity=soft((loose-GATHERED+.5)/1.1)}
   if(loose>=GATHERED-.5&&!trip.down){trip.down=true;gate.dispatchEvent(new win.CustomEvent('gong:landed'))}
   if(loose>=GATHERED+1){landed=1;entry.orbLoose=99;entry.orbHeld=1;field.style.opacity='';gate.dataset.orb='0'}
 }
 function paint(ms){
   if(!entry.isConnected||!gate.isConnected||!win.frameElement?.isConnected)return;
   if(!reduced.matches)id=win.requestAnimationFrame(paint);
   travel(ms);
   if(ms-last<(trip&&!landed?12:30)&&!reduced.matches)return;
   const step=min(.12,max(.001,(ms-last)*.001)),box=entry.getBoundingClientRect(),k=416/max(1,box.width*3.2*(entry.orbScale||1));
   if(px!==undefined&&box.width){const s=1-exp(-step*6);vx+=((box.left+box.width/2-px)*k/step-vx)*s;vy+=((box.top+box.height/2-py)*k/step-vy)*s}px=box.left+box.width/2;py=box.top+box.height/2;
   const rush=reduced.matches?0:min(1,hypot(vx,vy)/200),lagX=-vx*.42,lagY=-vy*.42,cut=min(1,170/max(1,hypot(lagX,lagY))),pace=(gate.dataset.orbitSpeed??100)/100,bell=gate.gongLevel?.()||0;
   turned+=step*(1+1.6*rush)*pace;spun+=step*(.95+1.5*heat+.9*rush+.7*bell+.5*hover)*pace;last=ms;
   const t=reduced.matches?0:turned,a0=reduced.matches?.6:spun;
   hover+=((entry.matches(':hover,:focus-visible')?1:0)-hover)*.12;
   const r=208*(gate.clientWidth<760?.27:.25),lit=1+.5*heat+.5*bell+.3*hover,q0=field.width/416;
   c.setTransform(q0,0,0,q0,field.width/2,field.width/2);c.clearRect(-208,-208,416,416);
   const tilt=.42+.10*sin(t*.31),lean=-.36+.08*sin(t*.23);Object.assign(coil,{turn:a0,tilt,lean});const ct=cos(tilt),st=sin(tilt),cl=cos(lean),sl=sin(lean);
   // a point of the turning body as the eye sees it: x, y, and how near
   const see=(X,Y,Z)=>{const y=Y*ct-Z*st,z=Y*st+Z*ct;return [X*cl-y*sl,X*sl+y*cl,z]};
   c.globalCompositeOperation='source-over';
   const glow=c.createRadialGradient(0,0,r*.9,0,0,r*3.1);
   glow.addColorStop(0,`rgba(255,190,104,${min(.62,.40*lit)})`);glow.addColorStop(.22,`rgba(255,170,80,${min(.34,.20*lit)})`);glow.addColorStop(1,'rgba(255,160,48,0)');
   c.fillStyle=glow;c.fillRect(-208,-208,416,416);
   c.globalCompositeOperation='lighter';
   // sand drawn round it, streaming behind when it moves
   for(let i=0;i<620;i++){
     const [a1,q1,g1]=drift[i],a=a1+t*(.62+.10*g1),q=(q1+t*.09)%1,f=sin(q*PI),z=sin(a*3-t*.65+q*3);
     const rad=r*(1.10+q*q*(1.25+.4*hover)+.09*z+.05*sin(6*a+t)),drag=(.25+.75*rush)*rush*cut*q*(i%5?.8:1.25);
     const x=cos(a)*rad*(1+.35*rush*q)+lagX*drag,y=sin(a)*rad*(1+.35*rush*q)+lagY*drag,size=(i%17?1.2:2.6)*(.7+f*.6);
     c.fillStyle=i%6?'#ffcc7d':'#fff5dc';c.globalAlpha=min(1,f*(.30+.22*cos(2*a-t*2)+hover*.2+.25*rush)*lit);
     c.fillRect(x-size/2,y-size/2,size,size);
   }
   const belt=(front)=>{ // the bead and the thread it leaves behind
     const n=64;for(let i=0;i<n;i++){const b=a0*1.55-i*.062,p=see(cos(b)*r*1.52,0,sin(b)*r*1.52);if((p[2]>0)!==front)continue;
       const f=1-i/n,size=(i?1.1+1.5*f:4.6)*(1+.7*air)*(1+.22*p[2]/r);c.globalAlpha=min(1,(i?.85*f*f:1)*(front?1:.55)*lit);c.fillStyle=i<3?'#fffaf0':'#ffd592';c.beginPath();c.arc(p[0],p[1],size/2,0,tau);c.fill()}
     c.globalAlpha=.20*lit;c.strokeStyle='#ffdca0';c.lineWidth=.8;c.beginPath();let on=false;for(let i=0;i<=72;i++){const b=i*tau/72,p=see(cos(b)*r*1.52,0,sin(b)*r*1.52);if((p[2]>0)===front){on?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);on=true}else on=false}c.stroke();
   };
   belt(false);
   // The figure's own canvas holds the dark of it, so that the figure can stand between us and it while it is far. Only the gold is drawn here.
   const hosted=gate.orbHost&&!reduced.matches&&gate.classList.contains('starlit');
   if(hosted){c.globalCompositeOperation='destination-out';c.globalAlpha=1;c.fillStyle='#000';c.beginPath();c.arc(0,0,r*1.02,0,tau);c.fill()}else{
   c.globalCompositeOperation='source-over';c.globalAlpha=1;
   const dark=c.createRadialGradient(-r*.30,-r*.36,r*.08,0,0,r*1.03);dark.addColorStop(0,'#3b2017');dark.addColorStop(.5,'#170c0b');dark.addColorStop(.9,'#070405');dark.addColorStop(1,'#2c160c');
   c.fillStyle=dark;c.beginPath();c.arc(0,0,r*1.02,0,tau);c.fill();
   }
   c.globalCompositeOperation='lighter';
   for(const [lat,lon,w,big] of skin){
     const b=lon+a0,cy=cos(lat),p=see(cos(b)*cy*r*.97,sin(lat)*r*.97,sin(b)*cy*r*.97),n=p[2]/r;if(n<.02)continue;
     const size=(big?2.5:1.45)*(.6+.5*n);c.globalAlpha=min(1,w*(.16+1.35*n)*(big?1.5:1.)*lit);c.fillStyle=big?'#fff3d8':'#ffc476';c.fillRect(p[0]-size/2,p[1]-size/2,size,size);
   }
   // the edge catches the evening on one side only
   const rim=c.createLinearGradient(-r*.8,-r*.8,r*.8,r*.8);rim.addColorStop(0,'rgba(255,232,186,.95)');rim.addColorStop(.45,'rgba(255,190,110,.42)');rim.addColorStop(1,'rgba(255,170,90,.12)');
   c.globalAlpha=min(1,.8*lit);c.strokeStyle=rim;c.lineWidth=1.3;c.beginPath();c.arc(0,0,r*1.02,0,tau);c.stroke();
   c.globalAlpha=min(1,.5*lit);const inner=c.createRadialGradient(0,0,r*.72,0,0,r*1.02);inner.addColorStop(0,'rgba(255,160,70,0)');inner.addColorStop(1,'rgba(255,170,84,.42)');c.fillStyle=inner;c.beginPath();c.arc(0,0,r*1.02,0,tau);c.fill();
   belt(true);
   c.globalAlpha=1;
 }
 function restart(){win.cancelAnimationFrame(id);paint(performance.now())}
 reduced.addEventListener('change',restart);gate.addEventListener('gong:still',restart);restart();
 // The moment the sand rises it sets out from where it stands, before anything is drawn at the far end.
 new win.MutationObserver(()=>{if(reduced.matches)restart();else if(!trip&&!landed&&gate.classList.contains('risen'))travel(performance.now())}).observe(gate,{attributes:true,attributeFilter:['class']});
}


 
 const styles=doc.createElement('style');
 styles.textContent=portalCSS+`
 body .foyer .chapters{display:none!important}
 body .foyer .entry{overflow:visible!important;background:none!important;border:none!important;box-shadow:none!important}
 body .foyer .entry .orb-field{position:absolute;inset:-110%;width:320%;height:320%;max-width:none;pointer-events:none}
 body .foyer[data-crossing] .entry{opacity:0;transition:opacity .6s}
 body .foyer.starlit[data-crossing] .entry{opacity:0;transition:opacity .16s}
 `;doc.head.append(styles);
 const hit=e=>{
   if(e.target.closest('a,button,input,select,label,summary')||gate.dataset.crossing)return;
   strike(e.clientX/doc.documentElement.clientWidth);
 };
 gate.addEventListener('click',hit);
 // The figure of stars rings the same gong, and glows with it.
 gate.addEventListener('gong:star',e=>{if(!gate.dataset.crossing)strike(e.detail.at,false,e.detail.touch)});
 gate.gongLevel=()=>wanted&&gongMix?gongMix.level():0;
}

import {createLens,prepareLens} from './lens-clean.mjs?v=20261226threads';
const lensMode=true;
let mounted=false,warming=false;
function mountLens(){
 if(mounted)return;
 mounted=true;
 document.body.classList.add('ring-mode');
 // Read the existing output analyser. No extra sound paths or microphone.
 let spectrum,treble=0;
 function musicLevel(){
   if(!meter||!playing||!wanted||listener.state!=='running'){treble=0;return 0}
   spectrum??=new Float32Array(meter.frequencyBinCount);
   meter.getFloatFrequencyData(spectrum);
   const bin=listener.sampleRate/meter.fftSize;
   let power=0;
   for(let i=1;i*bin<=200;i++)power+=10**(spectrum[i]/10);
   let upper=0;
   for(let i=Math.ceil(900/bin);i<spectrum.length&&i*bin<6500;i++)upper+=10**(spectrum[i]/10);
   treble+=(Math.tanh(85*Math.sqrt(upper))-treble)*.24;
   return Math.tanh(9*Math.sqrt(power)+1.4*energy());
 }
 createLens({stage:stageNode,language:()=>lang,blocked:()=>!!frame,motion,stones,links,tone:toneForPage,
   hit:()=>strike(.5),surface:()=>surface,signal:musicLevel,shimmer:()=>treble,formation:()=>formation,hush});
}
const view=$('#view');
for(const type of ['selectstart','contextmenu']){
 document.addEventListener(type,e=>{
   if(e.target.closest?.('#stage,body > header')&&!e.target.closest('select,input,textarea,[contenteditable]'))e.preventDefault();
 });
}
let drag=null,level=0,hold,pinchDistance=0;
const fingers=new Map();
const span=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
function orbit(angle,height){
 tx=angle;ty=Math.max(-.48,Math.min(1.4,height));
 if(paused){x=tx;y=ty}
 dirty=true;
}
view.onpointerdown=e=>{
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 view.setPointerCapture(e.pointerId);
 clearTimeout(hold);age=0;
 if(fingers.size>1){drag=null;pinchDistance=span();return}
 drag={id:e.pointerId,u:e.clientX,v:e.clientY,angle:tx,h:ty};
 if(e.clientY<innerHeight*.62)hold=setTimeout(()=>{
   drag=null;pulse=t;strike();travel(step===4?0:4);
 },860);
 if(wanted&&!playing)play();
};
view.onpointermove=e=>{
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(fingers.size===2&&pinchDistance){
   const delta=span()-pinchDistance;
   if(Math.abs(delta)>36){travel(delta>0?3:0);pinchDistance=0}
   return;
 }
 if(drag?.id!==e.pointerId)return;
 if(Math.hypot(drag.u-e.clientX,drag.v-e.clientY)>6)clearTimeout(hold);
 orbit(drag.angle+(drag.u-e.clientX)*Math.PI*2/innerWidth,drag.h+(e.clientY-drag.v)*3/innerHeight);
};
view.onpointerup=e=>{
 clearTimeout(hold);fingers.delete(e.pointerId);
 if(drag?.id===e.pointerId&&Math.hypot(drag.u-e.clientX,drag.v-e.clientY)<6){
   if(step===0&&e.clientY>innerHeight*.58)water(e.clientX/innerWidth,e.clientY/innerHeight);
   else{pulse=t;strike(e.clientX/innerWidth);if(step===4)travel(0);else if(step===3)travel(4);else if(Math.abs(e.clientX/innerWidth-.5)<.27)travel(step+1)}
 }
 drag=null;
};
view.onpointercancel=view.onlostpointercapture=e=>{clearTimeout(hold);fingers.delete(e.pointerId);drag=null};
view.onwheel=e=>{if(Math.abs(e.deltaY)>15&&step!==(e.deltaY<0?3:0))travel(e.deltaY<0?3:0)};
addEventListener('keydown',e=>{
 if(lensMode||frame||e.target.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='a'||e.key==='d')orbit(tx+(e.key==='a'?-1:1)*Math.PI/6,ty);
 if(e.key==='0')orbit(0,0);
});
const defaults=[.84,1,.78,.85];
let surface=defaults.slice();
const ranges=[[0,1],[.15,1.75],[.05,1.7],[0,2]];
// Keep a single audio graph while the original 2D pages are open.
const links=['#work','#show','#visit'].map($);
const info=document.createElement('dialog');
info.id='pages';info.innerHTML='<button aria-label="Close">×</button><iframe title="ENTER THE GONG"></iframe>';
document.body.append(info);
const panel=info.querySelector('iframe');
const pageSound=document.createElement('button');
pageSound.id='page-sound';pageSound.onclick=e=>{e.stopPropagation();toggle()};
info.append(pageSound);
function toneForPage(n){section=n;voice?.mix?.()}
info.onclose=()=>{toneForPage(-1);panel.src='about:blank'};
info.querySelector('button').onclick=()=>info.close();
panel.onload=()=>{
 const doc=panel.contentDocument;if(!doc||!info.open)return;
 const identify=()=>{
   const route=doc.location.pathname.split('/')[3];
   toneForPage(route==='visit'||route==='contact'?2:route==='performance'?1:0);
 };
 identify();
 doc.addEventListener('keydown',e=>{if(e.key==='Escape')info.close()});
 doc.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a)return;
   const dest=new URL(a.href);
   if(dest.origin!==location.origin){a.target='_blank';a.rel='noopener';return}
   if(dest.pathname.includes('/monument/')){e.preventDefault();e.stopImmediatePropagation();info.close()}
   else setTimeout(identify,120);
 },true);
};
links.forEach((link,n)=>link.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();info.showModal();toneForPage(n);panel.contentWindow.location.replace(link.href);
});
await updateMix();

document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateMix()});
try{sessionStorage.setItem('gong-inside','1')}catch{} // the rooms outside this page know there is a way back
read();
