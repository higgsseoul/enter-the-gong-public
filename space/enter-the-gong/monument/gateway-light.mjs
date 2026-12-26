const TAU = 2 * Math.PI;
const STONE_GATE = [.724,.647];
const ORB_OPACITY = {chaos:1,connection:.46,void:0,return:0};

export function gatewayLight(foyer, field, effects) {
  const canvas = foyer.querySelector('.dust');
  const image = foyer.querySelector('.landscape');
  const context = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = foyer.querySelector('.motion-toggle');
  if (!context) return { gather() {}, reset() {}, select() {}, refresh() {} };

  let seed = 72;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const corona = Array.from({length:52}, () => ({angle:random()*TAU,distance:1.08+random()**2*2.9,phase:random()*TAU,alpha:.18+random()*.6}));
  let ambientTime=0;
  let windTime=0;
  let cloudTime=0,orbitTime=0;
  // Clouds, the light around the sphere and the wind over the ground each keep their own pace, in percent.
  const rate={};
  function setSpeed(name,percent){
    if(!Number.isInteger(percent)||percent<0||percent>300)return;
    rate[name]=percent/100;
    foyer.dataset[name+'Speed']=String(percent);
  }
  const setCloud=percent=>setSpeed('cloud',percent);
  if(location.hostname==='enterthegong.art'){
    let revision=-1;
    // The admin page tries speeds out here before saving them.
    foyer.addEventListener('gong:speeds',e=>{revision=Infinity;for(const k of ['cloud','orbit','wind'])setSpeed(k,e.detail?.[k])});
    async function sync(){
      if(document.hidden)return;
      try{
        const res=await fetch('/tuning.json?slot='+Math.floor(Date.now()/30000),{cache:'no-store'});
        if(!res.ok)return;
        const data=await res.json();
        if(!Number.isSafeInteger(data.revision)||data.revision<=revision)return;
        revision=data.revision;setCloud(data.cloudSpeed??100);setSpeed('orbit',data.orbitSpeed);setSpeed('wind',data.windSpeed);
      }catch{}
    }
    sync();setInterval(sync,30000);document.addEventListener('visibilitychange',sync);
  }else if(window!==parent&&location.search.includes('effects-preview')){
    window.addEventListener('message',e=>{
      if(e.origin===location.origin&&e.source===parent&&e.data?.type==='cloud-preview')setCloud(e.data.speed);
    });
  }
  let chapterTime=0;
  let previous='chaos';
  let previousTime=0;
  let gathered;
  let frame;
  let chapter = 'chaos';
  let paused=false;
  let last;
  let gate;
  let target;
  let wake;
  let lastRelease;
  let releases=[];

  function liftSand(point, direction, strength) {
    releases.push({x:point.x,y:point.y,...direction,strength,at:ambientTime,seed:Math.floor(random()*4096)});
    if (releases.length>13) releases.shift();
    lastRelease=point;
  }

  function pointAt(event) {
    if (!event.isPrimary || paused || reduced.matches || foyer.inert) return;
    if (event.target.closest('a,button,select,.performance')) {
      target=undefined;
      return;
    }
    const bounds=canvas.getBoundingClientRect();
    const x=event.clientX-bounds.left;
    const y=event.clientY-bounds.top;
    const time=performance.now();
    const touch=event.pointerType==='touch';
    const priorPoint=target?.id===event.pointerId ? target : undefined;
    const interval=priorPoint ? Math.max(12,time-priorPoint.time) : 1;
    const moveX=priorPoint?x-priorPoint.x:0;
    const moveY=priorPoint?y-priorPoint.y:0;
    const distance=Math.hypot(moveX,moveY);
    const dx=Math.max(-1,Math.min(1,moveX/interval*.9));
    const dy=Math.max(-1,Math.min(1,moveY/interval*.9));
    target={id:event.pointerId,time,x,y,dx,dy,strength:touch ? .91 : .58};
    if (!wake) wake={x,y,dx,dy,strength:touch ? .61 : .15};
    if (!priorPoint) {
      liftSand(target,{dx:.72,dy:-.18},touch ? .74 : .41);
    } else if (distance>2 && (time-lastRelease.time>32 || Math.hypot(x-lastRelease.x,y-lastRelease.y)>30)) {
      const power=Math.min(1,distance/interval*.94);
      liftSand(target,{dx:moveX/distance,dy:moveY/distance},.54+.38*power);
    }
  }

  function release(event) {
    if (event.type==='pointerup' && event.pointerType==='mouse') return;
    if (target?.id===event.pointerId) target=undefined;
  }

  function advanceWake(step,now) {
    if (!wake) return;
    const blend=1-Math.exp(-step*7);
    if (target) {
      const impulse=Math.max(0,1-(now-target.time)/410);
      wake.x+=(target.x-wake.x)*blend;
      wake.y+=(target.y-wake.y)*blend;
      wake.dx+=(target.dx*impulse-wake.dx)*blend;
      wake.dy+=(target.dy*impulse-wake.dy)*blend;
      wake.strength+=(target.strength-wake.strength)*blend;
    } else {
      wake.strength*=Math.exp(-step*2.5);
      if (wake.strength<.025) wake=undefined;
    }
  }

  function paint(now) {
    frame = undefined;
    if (foyer.hidden || document.hidden) {
      last=undefined;
      target=undefined;
      wake=undefined;
      releases=[];
      return;
    }
    const moving=!reduced.matches && !paused;
    if (moving && last!==undefined && now-last<40) {
      schedule();
      return;
    }
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const pixelRatio = Math.min(1.5, devicePixelRatio || 1);
    if (!width || !height || !image.naturalWidth) return;
    const imageScale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    if (!gate || gate.width!==width || gate.height!==height) {
      const [coverX,coverY] = getComputedStyle(image).objectPosition.split(' ').map(value => Number.parseFloat(value) / 100);
      const x = (width - image.naturalWidth * imageScale) * coverX + image.naturalWidth * imageScale * STONE_GATE[0];
      const y = (height - image.naturalHeight * imageScale) * coverY + image.naturalHeight * imageScale * STONE_GATE[1];
      gate={width,height,x,y};
      foyer.style.setProperty('--gate-x',`${x}px`);
      foyer.style.setProperty('--gate-y',`${y}px`);
    }
    const {x,y}=gate;
    if (moving && last!==undefined) {
      const step=Math.min(.12,(now-last)/1000);
      ambientTime+=step;
      windTime+=step*(rate.wind??effects.windSpeed);
      orbitTime+=step*(rate.orbit??1);
      cloudTime+=step*(rate.cloud??effects.cloudSpeed);
      chapterTime+=step;
      advanceWake(step,now);
      while (releases.length && ambientTime-releases[0].at>=1.45) releases.shift();
    }
    const progress = !moving || gathered === undefined ? 0 : Math.min(1,(now - gathered) / 620);
    if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
    }
    last = moving ? now : undefined;
    context.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    context.clearRect(0,0,width,height);
    const seconds = reduced.matches ? 4.4 : ambientTime;
    const fade=moving?Math.min(1,chapterTime/.9):1;
    const mix=fade*fade*(3-2*fade);
    const localWind=moving && wake
      ? {...wake,y:Math.max(height*.72,Math.min(height*.94,wake.y))}
      : undefined;
    field(context,{chapter,width,height,time:chapterTime,ambientTime,gateX:x,gateY:y,
      reduced:reduced.matches,previous,previousTime,mix,windTime,cloudTime,wake:localWind,releases:moving?releases:[]});
    const orbOpacity = Math.max(progress,ORB_OPACITY[previous]*(1-mix)+ORB_OPACITY[chapter]*mix);
    if (orbOpacity<=0) {
      if (moving) schedule();
      return;
    }
    context.save();
    context.globalAlpha=orbOpacity;
    const radius = Math.max(8,Math.min(23,image.naturalHeight * imageScale * .019));
    const breath = .96 + .04*Math.sin(seconds*.42);
    const halo = radius * (3.2 + 2.5*progress);
    const atmosphere = context.createRadialGradient(x,y,radius*.39,x,y,halo);
    atmosphere.addColorStop(0,`rgba(255,220,168,${.55+progress*.22})`);
    atmosphere.addColorStop(.25,`rgba(255,159,82,${.38+progress*.22})`);
    atmosphere.addColorStop(.64,'rgba(228,126,65,.11)');
    atmosphere.addColorStop(1,'rgba(210,91,42,0)');
    context.fillStyle = atmosphere;
    context.fillRect(x-halo,y-halo,2*halo,2*halo);

    context.save();
    const core = radius * (.93 + .07 * breath);
    const shadow = context.createLinearGradient(x-core,y+core,x+core,y-core);
    shadow.addColorStop(0,'#1b100e');
    shadow.addColorStop(.73,'#282023');
    shadow.addColorStop(1,'#946747');
    context.fillStyle = shadow;
    context.beginPath();
    context.arc(x,y,core,0,TAU);
    context.fill();
    context.strokeStyle = '#ffe0a9a0';
    context.lineWidth = .8;
    context.beginPath();
    context.ellipse(x,y,core+.9,core+.9,0,-1.67,.73);
    context.stroke();
    context.strokeStyle = '#f2b77658';
    context.beginPath();
    context.ellipse(x,y,radius*1.95,radius*.44,-.2 + Math.sin(seconds*.09)*.035,0,TAU);
    context.stroke();

    context.fillStyle = '#ffdeb4';
    for (const mote of corona) {
      const angle = mote.angle + (reduced.matches ? seconds : orbitTime)*.055;
      const reach = radius * (1 + (mote.distance - 1) * (1 - .80 * progress));
      context.globalAlpha = orbOpacity*mote.alpha*(.55+.25*Math.sin(seconds*.35+mote.phase));
      context.fillRect(x+Math.cos(angle)*reach,y+Math.sin(angle)*reach*.74,.9,.9);
    }
    context.restore();
    context.restore();
    if (moving) schedule();
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(paint);
  }

  new ResizeObserver(schedule).observe(foyer);
  image.addEventListener('load',()=>{ gate=undefined; schedule(); });
  function motionPreference() {
    last=undefined;
    target=undefined;
    wake=undefined;
    releases=[];
    toggle.hidden=reduced.matches;
    foyer.toggleAttribute('data-motion-paused',paused||reduced.matches);
    foyer.dispatchEvent(new Event('gong:motion'));
    schedule();
  }
  toggle.addEventListener('click',()=>{
    paused=!paused;
    motionPreference();
  });
  for (const type of ['pointermove','pointerdown']) foyer.addEventListener(type,pointAt,{passive:true});
  for (const type of ['pointerleave','pointerup','pointercancel']) foyer.addEventListener(type,release,{passive:true});
  reduced.addEventListener('change',motionPreference);
  document.addEventListener('visibilitychange',schedule);
  field.ready.then(schedule);
  motionPreference();
  return {
    select(value) {
      previous=chapter;
      previousTime=chapterTime;
      chapter=value;
      chapterTime=0;
      gathered=undefined;
      schedule();
    },
    gather() { gathered = performance.now(); schedule(); },
    reset() { gathered = undefined; schedule(); },
    refresh: schedule,
  };
}
