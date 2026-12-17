export function waterChoices({stage,stones,names,wrap,go,rotate,mode=3}){
const choice=document.createElement('div');
choice.id='water-choice';choice.dataset.mode=mode;
stage.append(choice);
const make=(kind,run)=>{
 const el=document.createElement('button');el.className=kind;el.type='button';el.onclick=run;choice.append(el);return el;
};
const all=mode>=4;
let title,prev,next,items=[],shown='';
if(!all){
 if(mode===3)prev=make('prev',()=>rotate(-1));
 title=make('main-choice',()=>go(selected));
 title.setAttribute('aria-live','polite');
 if(mode===3)next=make('next',()=>rotate(1));
}else{
 items=stones.map((s,i)=>make('word',()=>go(i)));
}
let selected;
return function redrawChoices(page,zoom,turn,lang){
 choice.hidden=!!page||zoom<.83;
 const current=wrap(turn),key=lang+current;
 selected=current;
 if(shown===key)return;
 shown=key;
 const labels=names[lang];
 if(title){
   title.textContent=labels[current];
   title.dataset.word=labels[current];
   if(prev){
     prev.setAttribute('aria-label',labels[wrap(current-1)]);
     next.setAttribute('aria-label',labels[wrap(current+1)]);
   }
 }
 items.forEach((el,i)=>{
   el.textContent=labels[i];el.setAttribute('aria-current',String(i===current));
 });
}
}
