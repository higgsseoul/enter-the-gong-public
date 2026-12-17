const slugs={home:'',space:'space','return-to-one':'work','the-work':'project',enter:'scenes',composition:'composition',artists:'artists',performance:'performance',philosophy:'philosophy',process:'process',lab:'lab',archive:'archive',visit:'visit',contact:'contact'};
export const pathFor=id=>Object.hasOwn(slugs,id)?'/'+slugs[id]:'/';
const slug=()=>location.pathname.replace(/^\/|\/$/g,'');
const identify=()=>Object.keys(slugs).find(id=>slugs[id]===slug());
export function pageId(){
 const id=identify();
 return id==='space'||id==='home'?null:id;
}
const supported=['ko','en','ja','zh-Hans','ru'];
let current='ko';
try{current=localStorage.getItem('gong-language')||'ko'}catch{}
export function remember(value){
 if(!supported.includes(value))return;
 current=value;
 try{localStorage.setItem('gong-language',value)}catch{}
}
export function destination(){
 if(slug()==='start')return '/';
 const legacy=new URLSearchParams(location.search);
 remember(legacy.get('lang'));
 const oldPage=slug().match(/^site\/enter-the-gong\/([a-z-]+)$/)?.[1];
 const id=identify()??oldPage??legacy.get('page')??(legacy.get('gate')==='1'?'home':'space');
 return pathFor(id);
}
export function init(){
 if(window===window.top && 'serviceWorker' in navigator){
   navigator.serviceWorker.register('/refresh.js',{updateViaCache:'none'}).catch(()=>{});
 }
 const path=destination();
 if(location.pathname+location.search+location.hash!==path)history.replaceState(history.state,'',path);
}
export function settings(){
 const p=new URLSearchParams({lang:supported.includes(current)?current:'ko',depth:'spiral',view:'stones'});
 if(identify()==='home')p.set('gate','1');
 if(pageId())p.set('page',pageId());
 return p;
}
