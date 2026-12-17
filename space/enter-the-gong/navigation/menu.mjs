import {gatewayLight} from '../monument/gateway-light.mjs';
import {naturalField} from '../monument/natural-field.mjs';
import {weather} from '../monument/public-program.mjs';
import {defaultEffects,validEffects} from '../monument/effects-settings.mjs';
const groups=[
 ['return-to-one','the-work','philosophy'],
 ['enter','composition'],
 ['artists','process','lab','archive'],
 ['performance','visit','contact']
];
const words={
 ko:['작품','네 장면','사람과 기록','공연·관람','귀일','프로젝트 소개','장면 체험','움직임 멈춤','움직임 재생','메인으로'],
 en:['Work','Four scenes','People & archive','Visit & tickets','Return to One','Project','Explore scenes','Pause motion','Play motion','Home'],
 'zh-Hans':['作品','四个场景','团队与记录','演出与观演','归一','项目介绍','场景体验','暂停动态效果','播放动态效果','首页'],
 ja:['作品','四つの場面','人と記録','公演・観覧','帰一','プロジェクト','場面を体験','動きを停止','動きを再生','ホーム'],
 ru:['Работа','Четыре сцены','Люди и архив','Спектакль и визит','Возвращение к единому','О проекте','Обзор сцен','Пауза','Продолжить','На главную']
};
const node=(tag,cls,text)=>{
 const el=document.createElement(tag);el.className=cls;
 if(text)el.textContent=text;return el;
};
const lang=()=>Object.hasOwn(words,document.documentElement.lang)?document.documentElement.lang:'ko';
const copy=()=>words[lang()];
const home=()=>'/enter-the-gong-public/space/enter-the-gong/resonance/?gate=1&depth=spiral&view=stones&lang='+lang();
function link(id,text,current){
 const a=node('a','',text);
 a.href='/enter-the-gong-public/site/enter-the-gong/'+id+'/?theme=theatre&lang='+lang()+'&space=0';
 if(current)a.setAttribute('aria-current',current);
 if(root)a.dataset.coreRoute='';
 return a;
}
function sections(nav,active){
 nav.classList.add('sand-sections');
 nav.setAttribute('aria-label','ENTER THE GONG');
 nav.replaceChildren(...groups.map(([id],i)=>link(id,copy()[i],active===i?'location':null)));
 nav.id='sand-links';
 let toggle=nav.previousElementSibling;
 if(!toggle?.matches('.sand-toggle')){
   toggle=node('button','sand-toggle');
   toggle.type='button';
   nav.before(toggle);
   toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
 }
 toggle.setAttribute('aria-label',({ko:'메뉴',en:'Menu',ja:'メニュー','zh-Hans':'菜单',ru:'Меню'})[lang()]);
 toggle.setAttribute('aria-controls',active>=0?'sand-links sand-children':'sand-links');
 toggle.setAttribute('aria-expanded','false');
}
function dismiss(e){
 const toggle=document.querySelector('.sand-toggle[aria-expanded="true"]');
 if(!toggle)return;
 if(e.type==='keydown'){
   if(e.key!=='Escape')return;
   e.preventDefault();e.stopPropagation();toggle.focus();
 }else if(toggle.contains(e.target)||e.target.closest?.('.sand-sections,.sand-sub')&&!e.target.closest('a'))return;
 toggle.setAttribute('aria-expanded','false');
}
document.addEventListener('click',dismiss,true);
document.addEventListener('keydown',dismiss,true);
const root=document.querySelector('#site');
function updateBrand(){
 const brand=document.querySelector('.site-header a,.foyer .wordmark');
 if(!brand)return;
 brand.href=home();
 brand.removeAttribute('data-core-route');
 if(window!==window.parent)brand.target='_top';
}
if(root){
 new MutationObserver(updateBrand).observe(root,{childList:true,subtree:true});
 updateBrand();
}
if(!root){
 const refresh=()=>{sections(document.querySelector('.foyer .info'));updateBrand()};
 if(window===window.parent){
   const params=new URLSearchParams(location.search);
   if([...params.keys()].every(k=>['lang','chapter'].includes(k))){
     params.set('gate','1');
     location.replace('/enter-the-gong-public/space/enter-the-gong/resonance/?'+params);
   }
 }
 refresh();
 for(const target of document.querySelectorAll('#lang,#language'))target.addEventListener('change',()=>queueMicrotask(refresh));
 window.addEventListener('popstate',()=>queueMicrotask(refresh));
}else if(window===window.parent){
 import('../resonance/pages.mjs');
 const project=(await fetch('/enter-the-gong-public/projects.json').then(r=>r.json()))['enter-the-gong'];
 const routes=Object.fromEntries(project.routes.map(r=>[r.id,r]));
 const legacy=[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>!l.href.endsWith('/navigation/menu.css'));
 const panorama=node('div','sand-sky');
 const image=node('img','landscape');image.alt='';image.src='/enter-the-gong-public/space/enter-the-gong/monument/basalt-gate-sunset.webp';
 const canvas=node('canvas','dust');canvas.setAttribute('aria-hidden','true');
 const pause=node('button','motion-toggle');
 panorama.append(image,canvas,pause);panorama.hidden=true;
 document.body.prepend(panorama);
 let light,prev;
 const settings={...defaultEffects};
 pause.hidden=true;
 function apply(){
   const main=root.querySelector('main'),id=main?.dataset.route;
   const enabled=root.dataset.theme==='theatre'&&!!routes[id]&&(id!=='home'||new URLSearchParams(location.search).get('space')==='0');
   if(enabled!==document.body.classList.contains('sand-page')){
     document.body.classList.toggle('sand-page',enabled);
     legacy.forEach(el=>el.disabled=enabled);
     panorama.hidden=!enabled;
     if(enabled)light?.refresh();
   }
   if(!enabled)return;
   if(!light){
     light=gatewayLight(panorama,naturalField(weather,settings),settings);
     pause.remove();
     fetch('/enter-the-gong-public/space/enter-the-gong/monument/effects-settings.json').then(r=>r.json()).then(record=>{
       if(validEffects(record.settings)){Object.assign(settings,record.settings);light.refresh()}
     }).catch(()=>{});
   }
   const phase=main.dataset.phase||'chaos';
   if(prev!==phase){prev=phase;light.select(phase==='one'?'return':phase)}
   if(main.hasAttribute('data-sand'))return;
   main.dataset.sand='';
   const top=root.querySelector('.site-header'),brand=top.querySelector('a');
   brand.href=home();brand.removeAttribute('data-core-route');
   const index=groups.findIndex(ids=>ids.includes(id));
   const nav=node('nav','');brand.after(nav);sections(nav,index);
   const labels=copy(),names={'return-to-one':labels[4],'the-work':labels[5],enter:labels[6]};
   if(index>=0){
     const sub=node('nav','sand-sub');
     sub.id='sand-children';
     sub.setAttribute('aria-label',labels[index]);
     for(const r of groups[index])sub.append(link(r,names[r]||routes[r].title[lang()],id===r?'page':null));
     top.after(sub);
   }
   const title=main.querySelector('h1');
   if(id==='return-to-one'||id==='enter')title.textContent=id==='enter'?labels[1]:labels[4];
   const kicker=node('div','sand-kicker',id==='return-to-one'?'RETURN TO ONE':id==='enter'?'I    /    II    /    III    /    IV':'ENTER THE GONG');
   title.before(kicker);
   for(const player of main.querySelectorAll('audio'))player.preload='metadata';
   if(lang()==='ko'){
     const terms={'작품 구성':'composition','아티스트':'artists','공연·예매':'performance','관람 안내':'visit','작품 상세':'return-to-one','철학':'philosophy','공연 정보':'performance'};
     for(const p of main.querySelectorAll('.block-content p')){
       const parts=p.textContent.split(/(작품 구성|아티스트|공연·예매|관람 안내|작품 상세|철학|공연 정보)/g);
       p.replaceChildren(...parts.map(s=>terms[s]&&terms[s]!==id?link(terms[s],s):s));
     }
   }
   const foot=node('nav','sand-foot');
   const back=node('a','','←  '+labels[9]);back.href=home();
   const next=groups[index]?.[groups[index].indexOf(id)+1]||groups[(index+1)%4][0];
   foot.append(back,link(next,(names[next]||routes[next].title[lang()])+'  →'));
   main.append(foot);
 }
 new MutationObserver(apply).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-theme','data-phase']});
 apply();
}
