const copy={
 ko:['좌우로 넘겨보세요','자세히 보기','전체 목차','닫기'],
 en:['Swipe left or right','Read more','All chapters','Close'],
 ja:['左右にスワイプ','詳しく見る','目次','閉じる'],
 'zh-Hans':['左右滑动','查看详情','全部目录','关闭'],
 ru:['Листайте влево или вправо','Подробнее','Все разделы','Закрыть']
};
export function waterChoices({stage,stones,names,wrap,go,rotate,label}){
 const root=document.createElement('section');
 root.id='orbitUI';stage.append(root);
 root.innerHTML='<div class="browse"><small></small><div class="chapter"><button>‹</button><button aria-live="polite"></button><button>›</button></div><div class="guide"></div><button class="more"></button></div><div id="contents" hidden></div><button class="toggle" aria-controls="contents" aria-expanded="false"></button>';
 const find=s=>root.querySelector(s), grid=find('#contents'),toggle=find('.toggle'),browse=find('.browse'),hint=find('.guide');
 const [prev,name,next]=root.querySelectorAll('.chapter button');
 let current=0,lang='ko',key='';
 function setOpen(open){
   if(open)stage.dataset.index='open';else delete stage.dataset.index;
   browse.hidden=open;grid.hidden=!open;
   toggle.setAttribute('aria-expanded',String(open));
   toggle.textContent=copy[lang][open?3:2]+(open?'  ×':'  ☰');
 }
 toggle.onclick=()=>{setOpen(grid.hidden);if(!grid.hidden)grid.children[current].focus({preventScroll:true})};
 window.addEventListener('keydown',e=>{
   if(!grid.hidden&&e.key==='Escape'){e.stopImmediatePropagation();setOpen(false);toggle.focus()}
 },true);
 function moved(){hint.style.visibility='hidden'}
 stage.querySelector('#seaLens').addEventListener('pointermove',e=>{if(e.buttons)moved()});
 prev.onclick=()=>{moved();rotate(-1)};next.onclick=()=>{moved();rotate(1)};
 // A tap immediately after a pan can lose its compatibility click on mobile.
 for(const arrow of [prev,next]){
   const step=arrow.onclick;
   let stamp=-Infinity,start;
   arrow.onpointerdown=e=>{start=[e.clientX,e.clientY]};
   arrow.onpointerup=e=>{
     if(e.pointerType!=='touch'||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>10)return;
     stamp=performance.now();step();
   };
   arrow.onclick=e=>{if(!e.detail||performance.now()-stamp>500)step()};
 }
 name.onclick=find('.more').onclick=()=>go(current);
 stones.forEach((id,i)=>{
   const b=document.createElement('button');grid.append(b);
   b.onclick=()=>{setOpen(false);go(i)};
 });
 let x;
 browse.style.touchAction='manipulation';
 browse.ontouchstart=e=>{x=e.touches[0].clientX};
 browse.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>35){e.preventDefault();moved();rotate(dx<0?1:-1)}};
 return (page,zoom,turn,l)=>{
   root.hidden=!!page||zoom<.83;
   if(root.hidden&&!grid.hidden)setOpen(false);
   const labels=names[l],titles=stones.map(label);
   current=wrap(turn);lang=l;
   const id=l+current+titles.join();
   if(id===key)return;key=id;
   find('small').textContent='0'+(current+1)+'  /  06';
   name.textContent=labels[current];prev.ariaLabel=labels[wrap(current-1)];next.ariaLabel=labels[wrap(current+1)];
   hint.textContent=copy[l][0];find('.more').textContent=copy[l][1]+' ↑';
   setOpen(!grid.hidden);
   Array.from(grid.children).forEach((b,i)=>{
     b.textContent='0'+(i+1)+'   '+labels[i]+'  ↗';
     b.setAttribute('aria-current',String(i===current));
     const sub=document.createElement('span');sub.textContent=titles[i]||'';b.append(sub);
   });
 };
}


