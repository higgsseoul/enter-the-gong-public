import { touchField } from './touch-field.mjs?v=20261224065055635';
import { defaultEffects } from './effects-settings.mjs?v=20261224065055635';

const TAU = Math.PI * 2;
const wrap = v => v - Math.floor(v);
const blend = (a,b,t) => a+(b-a)*t;
const smooth = t => t*t*(3-2*t);

function cloudTexture(sample) {
  const texture=document.createElement('canvas');
  texture.width=896;
  texture.height=176;
  const ctx=texture.getContext('2d');
  const pixels=ctx.createImageData(texture.width,texture.height);
  const layers=[5,11,23,47,94,188].map((columns,index)=>{
    const rows=3+index*index;
    return {columns,rows,values:Array.from({length:columns*(rows+1)},sample)};
  });
  function noise({columns,rows,values},x,y) {
    const xx=x*columns, yy=y*rows;
    const column=Math.floor(xx), row=Math.floor(yy);
    const next=(column+1)%columns;
    const wx=smooth(xx-column), wy=smooth(yy-row);
    const base=row*columns;
    return blend(blend(values[base+column],values[base+next],wx),
      blend(values[base+columns+column],values[base+columns+next],wx),wy);
  }
  const weights=[.41,.255,.16,.095,.055,.025];
  for (let y=0;y<texture.height;y++) {
    const v=y/texture.height;
    const edge=Math.sin(Math.PI*v)**2.5;
    for (let x=0;x<texture.width;x++) {
      const u=x/texture.width;
      const value=layers.reduce((sum,layer,i)=>sum+weights[i]*noise(layer,u,Math.min(.999,Math.max(0,v+.095*Math.sin(12.56637*u+v*2)+.04*Math.cos(31.41593*u)))),0);
      const body=Math.max(0,Math.min(1,(value-.36)*2.9))**1.35;
      const index=4*(y*texture.width+x);
      pixels.data[index]=blend(255,48,body);
      pixels.data[index+1]=blend(161,36,body);
      pixels.data[index+2]=blend(122,65,body);
      pixels.data[index+3]=edge*Math.min(1,body*1.9)*205;
    }
  }
  ctx.putImageData(pixels,0,0);
  return texture;
}

export function naturalField({ seed, effects, chapters },settings=defaultEffects) {
  const native=touchField();
  let state = seed;
  const sample = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296);
  const grains = Array.from({length:170}, () => [sample(),sample(),sample(),sample()]);
  let cloudSeed=seed;
  const cloud=cloudTexture(()=>((cloudSeed=(cloudSeed*1664525+1013904223)>>>0)/4294967296));
  for(let i=0;i<740;i++)sample();
  const windGrains=[...grains,...Array.from({length:180},()=>[sample(),sample(),sample(),sample()])];
  const cloudBands=[[-.08,.38,1.36,.24,.039],[.11,.29,1.62,.71,.023],[.31,.14,1.18,.36,.014]];
  const patterns=new WeakMap();

  function clouds(ctx,w,h,t,level,gain) {
    if (!patterns.has(ctx)) patterns.set(ctx,ctx.createPattern(cloud,'repeat-x'));
    const pattern=patterns.get(ctx);
    if (!pattern) return;
    ctx.globalAlpha=Math.min(1,level.strength*(.84+level.density*.65)*gain*settings.cloudAmount);
    for (const [y,depth,span,phase,drift] of cloudBands) {
      const size=w*span;
      const x=-size*wrap(phase-t*level.speed*drift);
      const scale=size/cloud.width;
      ctx.save();
      ctx.translate(x,y*h);
      ctx.scale(scale,depth*h/cloud.height);
      ctx.fillStyle=pattern;
      ctx.fillRect(-x/scale,0,w/scale,cloud.height);
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }

  function blowingSand(ctx,{width,height,time,gestureTime,gain,wake,releases}) {
    const {sand,wind}=effects;
    const unit=Math.min(1,width/700+.28);
    const drift=7*Math.sin(time*.48)+3.5*Math.sin(time*.99+1.4)+2*Math.sin(time*.31-1.8);
    const limit=Math.min(windGrains.length,Math.round(260*sand.density*settings.sandDensity));
    const reach=Math.min(132,width*.31);
    const nativeWind=native.draw(ctx,'wind',{width,height,t:time,gain:(.20+gain*.80)*settings.windAmount});
    function driftRibbon(x,y,length,thickness,tilt,opacity) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(tilt);
      ctx.scale(length,thickness);
      const edge=ctx.createRadialGradient(0,0,.06,0,0,1);
      edge.addColorStop(0,'#e8ba88');
      edge.addColorStop(.45,'#d1a17196');
      edge.addColorStop(1,'#b88c6000');
      ctx.fillStyle=edge;
      ctx.globalAlpha=opacity;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    for (const [u,depth,phase,mass] of windGrains.slice(0,9)) {
      const swell=Math.max(0,Math.sin(time*(.37+mass*.13)+phase*TAU))**2;
      const x=wrap(u+(time*(4+mass*8)+drift)/(width+145))*(width+145)-72;
      const y=height*(.719+depth*.21)-swell*(3+depth*8);
      const opacity=nativeWind ? .084 : .16;
      driftRibbon(x,y,(35+mass*55)*unit,1.5+depth*2.8,-.035-depth*.021,opacity*swell*gain*settings.windAmount);
    }
    if(wake && settings.sandResponse>0) wake={...wake,strength:Math.min(1.6,wake.strength*settings.sandResponse)};
    else wake=undefined;
    if (wake) {
      driftRibbon(wake.x+(10+27*wake.dx)*unit,wake.y-4,reach*.57,4.2,
        -.12+wake.dy*.34,wake.strength*.16);
    }
    ctx.fillStyle='#f8ce9b';
    for (let index=0;index<limit;index++) {
      const [u,depth,phase,mass]=windGrains[index];
      const beat=phase*TAU;
      const speed=unit*(4.5+depth*12+mass*12)*(.73+sand.speed*.64);
      const gust=drift*(.34+depth*.9)+4.8*Math.sin(time*(.48+.25*mass)+beat);
      const x=wrap(u+(time*speed+gust*unit)/(width+54))*(width+54)-27;
      const lift=Math.max(0,Math.sin(time*.63+beat+x/145))**2;
      const y=height*(.704+.26*depth**1.42)-lift*(3+14*depth)*unit
        +Math.sin(x/95+time*.52+beat)*(2+5*depth);
      const length=.5+mass*(.8+depth*2.3)+lift*depth*3.6;
      const gleam=.18+.45*mass+.28*lift*wind.strength;
      let dx=0,dy=0,pressure=0;
      if (wake) {
        const offsetX=x-wake.x, offsetY=y-wake.y;
        const distance=Math.hypot(offsetX,offsetY);
        pressure=smooth(Math.max(0,1-distance/reach))*wake.strength;
        dx=pressure*(5+37*wake.dx+offsetX*.18);
        dy=pressure*(-9+22*wake.dy+offsetY*.07);
      }
      ctx.globalAlpha=gain*sand.strength*gleam*(.73+.41*depth)+pressure*.27;
      ctx.fillRect(x+dx,y+dy,length+pressure*3,.55+depth*.65);
    }
    if (wake) {
      ctx.fillStyle='#ffe2b9';
      for (const [u,v,phase,mass] of windGrains.slice(0,32)) {
        const age=wrap(phase+time*(.25+.12*mass));
        const spread=(u-.33)*reach*.73;
        const x=wake.x+spread+age*(14+53*wake.dx+v*13)*unit;
        const y=wake.y+(v-.5)*reach*.26-age*(9+v*16-28*wake.dy)*unit;
        const fade=Math.sin(Math.PI*age)**1.4;
        ctx.globalAlpha=wake.strength*fade*(.19+mass*.35);
        ctx.fillRect(x,y,.72+1.4*mass+age*1.4,.55+mass*.65);
      }
    }
    ctx.strokeStyle='#f9d5a5';
    ctx.lineCap='round';
    for (const burst of settings.sandResponse>0?releases:[]) {
      const age=Math.max(0,gestureTime-burst.at)/1.45;
      if (age>=1) continue;
      const origin=Math.max(height*.718,Math.min(height*.94,burst.y));
      const envelope=Math.min(1,age*12)*(1-age)**1.46*burst.strength*settings.sandResponse;
      const ribbon=Math.sin(Math.PI*age);
      const length=(30+age*27)*unit;
      driftRibbon(burst.x+burst.dx*age*39*unit,origin+burst.dy*age*26*unit-ribbon*6,
        length,3.7+ribbon*3.8,Math.atan2(burst.dy,burst.dx),envelope*.11);
      ctx.fillStyle='#f9d5a5';
      for (let index=0;index<21;index++) {
        const [u,v,phase,mass]=windGrains[(index*41+burst.seed)%260];
        const delay=phase*.13;
        if(age<delay) continue;
        const progress=(age-delay)/(1-delay);
        const travel=(1-Math.exp(-progress*2.7))*unit;
        const spreading=Math.sin(progress*2.1);
        const side=(u-.5)*(14+spreading*(23+v*38));
        const drift=travel*(23+mass*65)+(v-.5)*29*unit;
        const lift=spreading*(3+phase*12)+Math.sin(progress*8+phase*TAU)*progress*6;
        const x=burst.x+burst.dx*drift-burst.dy*side+travel*8;
        const y=origin+burst.dy*drift+burst.dx*side-lift+age*5;
        const trail=1.7+mass*4.7+travel*5.2;
        ctx.globalAlpha=Math.min(1,envelope*Math.min(1,progress*18)*(.19+mass*.55));
        if (mass<.34) {
          ctx.fillRect(x,y,.6+v*.95,.6+v*.58);
        } else {
          const curl=(u-.5)*spreading*4;
          ctx.lineWidth=.55+mass*.79;
          ctx.beginPath();
          ctx.moveTo(x-burst.dx*trail+burst.dy*curl,y-burst.dy*trail+1.8-burst.dx*curl);
          ctx.quadraticCurveTo(x-burst.dx*trail*.41-burst.dy*spreading*2,y-burst.dy*trail*.46+1.3,x,y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha=1;
  }

  function scene(ctx,{chapter,width,height,t,gateX,gateY,gain}) {
    if (gain<=0) return;
    const selected=chapters[chapter] ?? [];
    if (selected.includes('void')) {
      const shade = ctx.createLinearGradient(0,0,0,height);
      const strength = effects.void.strength*gain;
      shade.addColorStop(0,`rgba(16,19,34,${strength*.88})`);
      shade.addColorStop(.68,`rgba(41,22,31,${strength})`);
      shade.addColorStop(1,`rgba(19,13,25,${strength*.52})`);
      ctx.fillStyle=shade;
      ctx.fillRect(0,0,width,height);
    }
    const converges=selected.includes('return');
    if (selected.includes('void') || converges) {
      native.draw(ctx,'void',{width,height,t:0,gateX,gateY,gain:gain*.82});
      ctx.globalAlpha=gain*.72;
      ctx.fillStyle='#ffe8bb';
      ctx.beginPath();
      ctx.arc(gateX,gateY,1.15,0,TAU);
      ctx.fill();
      ctx.globalAlpha=1;
    }

    if (selected.includes('connection') || selected.includes('return')) {
      if (converges) t=t*7.2/settings.returnSeconds;
      const brightness=converges?settings.returnBrightness:1;
      if (native.draw(ctx,chapter,{width,height,t,gateX,gateY,gain:gain*.92*brightness,
        afterglow:settings.returnAfterglow})) return;
      const converge=converges;
      const recipe=converge?effects.return:effects.connection;
      const reach=Math.min(width*.50,height*.43);
      const compression=1-smooth(Math.min(1,t/7.2));
      const points=grains.slice(0,Math.round(106*recipe.density)).map(([u,v,phase,mass])=>{
        const angle=u*TAU + Math.sin(t*recipe.speed + phase*TAU)*.16;
        const distance=converge?(.09+.91*v)*compression:.09+.91*v;
        return [gateX+Math.cos(angle)*reach*distance,gateY+Math.sin(angle)*reach*.40*distance,mass];
      });
      for(let i=0;i<points.length;i++){
        const [x,y,mass]=points[i];
        ctx.fillStyle='#ffd6a8';ctx.globalAlpha=Math.min(1,gain*recipe.strength*(.12+.58*mass)*(converge?compression:1)*brightness);
        ctx.fillRect(x,y,.7+mass*1.45,.7+mass*1.45);
        const [nx,ny]=points[(i+1)%points.length];
        if (!converge && Math.hypot(nx-x,ny-y)<reach*.36) {
          ctx.strokeStyle='#fbbc93';ctx.globalAlpha=gain*recipe.strength*.25;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(nx,ny);ctx.stroke();
        }
      }
    }
    ctx.globalAlpha=1;
  }

  const air={chaos:1,void:.22,connection:.66,return:.46};
  const paint=(ctx,{chapter,width,height,time,gateX,gateY,reduced,ambientTime=time,previous=chapter,previousTime=time,
    mix=1,wake,releases=[],windTime=ambientTime*settings.windSpeed,cloudTime=ambientTime*settings.cloudSpeed}) => {
    const t=reduced?(chapter==='return'?settings.returnSeconds:2.2):time;
    const gain=blend(air[previous] ?? 1,air[chapter] ?? 1,mix);
    ctx.save();
    clouds(ctx,width,height,reduced?2.2:cloudTime,effects.cloud,Math.max(.48,gain));
    blowingSand(ctx,{width,height,time:reduced?2.2:windTime,gestureTime:ambientTime,gain,wake,releases});
    if (mix<1) scene(ctx,{chapter:previous,width,height,t:previousTime,gateX,gateY,gain:1-mix});
    scene(ctx,{chapter,width,height,t,gateX,gateY,gain:mix});
    ctx.restore();
  };
  paint.ready=native.ready;
  return paint;
}


