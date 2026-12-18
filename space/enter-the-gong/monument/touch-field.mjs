import { plates } from './touch/plates.mjs?v=20261218052500622';
import { windPlate } from './touch/wind-plate.mjs?v=20261218052500622';

export function touchField() {
  const sources={};
  const ready=Promise.all(Object.entries({...plates,wind:windPlate}).map(([chapter,plate])=>new Promise(resolve=>{
    const image=new Image();
    image.addEventListener('load',()=>{ sources[chapter]={image,...plate}; resolve(); },{once:true});
    image.addEventListener('error',resolve,{once:true});
    image.src=new URL(`./touch/${plate.file}`,import.meta.url);
  })));

  function draw(ctx,chapter,{width,height,t,gateX,gateY,gain,afterglow=1}) {
    const clip=sources[chapter];
    if (!clip) return false;
    const dunes=chapter==='wind';
    const span=dunes?width:Math.min(width*.87,height*.96);
    const tall=dunes?height*.32:span*clip.height/clip.width;
    const left=dunes?0:gateX-span*.5;
    const top=dunes?height*.68:gateY-tall*.5;
    const last=clip.frames-1;
    // Connection drifts back along the rendered field, with no visible jump at the end.
    const position=dunes ? t*clip.fps%clip.frames :
      chapter==='connection' ? last*(1-Math.cos(t*.52))*.5 : Math.min(t*clip.fps,last);
    const index=Math.floor(position);
    const rest=position-index;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    function frame(frameIndex, opacity) {
      const sx=frameIndex%clip.columns*clip.width, sy=Math.floor(frameIndex/clip.columns)*clip.height;
      for (let remaining=opacity;remaining>0;remaining-=1) {
        ctx.globalAlpha=Math.min(1,remaining);
        ctx.drawImage(clip.image,sx,sy,clip.width,clip.height,left,top,span,tall);
      }
    }
    if (chapter==='return' && index>4 && index<last) {
      const tail=Math.min(1,(last-position)/16,(position-4)/9);
      frame(index-4,gain*.14*tail*afterglow);
      frame(index-2,gain*.23*tail*afterglow);
    }
    frame(index,gain*(1-rest));
    if(rest>0) frame((index+1)%clip.frames,gain*rest);
    ctx.restore();
    return true;
  }
  return {ready,draw};
}
