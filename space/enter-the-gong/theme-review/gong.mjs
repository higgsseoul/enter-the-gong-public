import {look,watchLook} from '../resonance/look.mjs?v=20261226111431833';
const audioURL=new URL('./audio/giant-gong-long.mp3',import.meta.url);
const strikeRates=[.977,1.013,.963,1.027,.990,1.005];
const voiceLimit=7;
// The score carries this same recording at this speed, which puts its body on G. At -12 the gong sits an octave below it.
export const scoreKey=.9025;
export const gongDefaults=Object.freeze({weight:.5,pitch:0,tail:10.5,space:.5});
export const deepGong=Object.freeze({weight:.94,pitch:-8});
const pitchRatio=semitones=>2**(semitones/12);
const lowShelf=settings=>(settings.weight-.5)*17-settings.pitch*.22;
const bodyLift=settings=>-settings.pitch*(.14+.22*settings.weight);
const trim=settings=>1/(1+Math.max(0,settings.weight-.5)*.30-settings.pitch*.017);
let recording;

async function loadStrike(context,signal) {
  if(!recording){
    const response=await fetch(audioURL,{signal});
    if(!response.ok) throw Error('Gong sample unavailable');
    recording=await response.arrayBuffer();
  }
  return context.decodeAudioData(recording.slice(0));
}

function hallImpulse(context) {
  const rate=context.sampleRate;
  const impulse=context.createBuffer(2,Math.ceil(rate*3.6),rate);
  let seed=683;
  for(let side=0;side<2;side++) {
    const samples=impulse.getChannelData(side);
    const start=Math.round(rate*(side ? .028 : .024));
    let warm=0;
    for(let i=start;i<samples.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      const age=(i-start)/rate;
      warm+=(noise-warm)*.13;
      samples[i]=(warm*.72+noise*.28)*(1-Math.exp(-age*53))*Math.exp(-age*1.72);
    }
    for(const [time,level] of [[.046,.22],[.078,.16],[.119,.10],[.171,.065]]) {
      samples[Math.round((time+side*.006)*rate)]+=level;
    }
  }
  return impulse;
}

function peakLimiter(context) {
  const limiter=context.createWaveShaper();
  limiter.curve=Float32Array.from({length:2049},(_,index)=>{
    const sample=index/1024-1;
    const magnitude=Math.abs(sample);
    const rounded=magnitude<=.76?magnitude:.76+.17*(1-Math.exp((.76-magnitude)/.17));
    return Math.sign(sample)*rounded;
  });
  limiter.oversample='2x';
  return limiter;
}

export function createGongMix(context,buffer,initial=gongDefaults) {
  let settings={...gongDefaults,...initial};
  const master=context.createGain();
  master.gain.value=.7;
  const limiter=peakLimiter(context);
  // What lies under 40 Hz cannot be heard as a note, but it makes small speakers rattle and eats the room above it.
  let under=master;
  for(const q of [.541,1.307]){const cut=context.createBiquadFilter();cut.type='highpass';cut.frequency.value=47;cut.Q.value=20*Math.log10(q);under.connect(cut);under=cut}
  under.connect(limiter);
  const output=context.createGain();output.gain.value=look.volume/100; // moves with the score
  let still=0;
  const settle=()=>output.gain.setTargetAtTime(look.volume/100*(1-.97*still),context.currentTime,.08);
  watchLook(settle);
  const quiet=value=>{still=value;settle()}; // the void also takes the ringing that is left
  limiter.connect(output).connect(context.destination);
  const ear=context.createAnalyser();ear.fftSize=1024;limiter.connect(ear);
  const heard=new Float32Array(ear.fftSize);
  function level(){
    ear.getFloatTimeDomainData(heard);
    let power=0;for(const v of heard)power+=v*v;
    return Math.min(1,Math.sqrt(power/heard.length)*3.2);
  }
  // Close to the gong its slow beating partials can be heard, high enough for a phone speaker.
  let humming,partials=[];
  function hum(amount){
    if(!humming){
      if(amount<.01)return;
      humming=context.createGain();humming.gain.value=0;humming.connect(dynamics);
      for(const [hz,share] of [[98,.3],[146.8,.25],[195.5,.3],[197.1,.22],[293.7,.12],[392,.06]]){
        const osc=context.createOscillator(),part=context.createGain();
        osc.frequency.value=hz;part.gain.value=share;osc.connect(part).connect(humming);osc.start();partials.push(osc);
      }
    }
    humming.gain.setTargetAtTime(Math.max(0,Math.min(1,amount))*.16,context.currentTime,.45);
  }
  const dynamics=context.createDynamicsCompressor();
  dynamics.threshold.value=-17;
  dynamics.ratio.value=4.5;
  dynamics.knee.value=20;
  dynamics.attack.value=.03;
  dynamics.release.value=.6;
  dynamics.connect(master);
  const weight=context.createBiquadFilter();
  weight.type='lowshelf';
  weight.frequency.value=165;
  weight.gain.value=lowShelf(settings);
  const body=context.createBiquadFilter();
  body.type='peaking';
  body.frequency.value=118;
  body.Q.value=.84;
  body.gain.value=bodyLift(settings);
  const colour=context.createBiquadFilter();
  colour.type='highshelf';
  colour.frequency.value=1250;
  colour.gain.value=(.5-settings.weight)*7;
  weight.connect(body);
  body.connect(colour);
  const dry=context.createGain();
  dry.gain.value=.88;
  dry.connect(dynamics);
  const hall=context.createConvolver();
  hall.buffer=hallImpulse(context);
  const reflected=context.createGain();
  reflected.gain.value=settings.space*.8;
  hall.connect(reflected);
  reflected.connect(dynamics);
  const headroom=context.createGain();
  headroom.gain.value=trim(settings);
  colour.connect(headroom);
  headroom.connect(dry);
  headroom.connect(hall);
  let last=-Infinity;
  let strike=0;
  const voices=[];

  function shapeTail(voice,at) {
    const tail=voice.tail??settings.tail,stop=voice.started+tail;
    const length=tail>16?tail*.44:Math.min(tail*.36,1.40);
    const begin=stop-length;
    const now=Math.max(at,voice.started);
    const control=voice.decay.gain;
    if(control.cancelAndHoldAtTime) control.cancelAndHoldAtTime(now);
    else control.cancelScheduledValues(now);
    const level=time=>Math.min(1,Math.max(.0001,(stop-time)/length));
    control.setTargetAtTime(level(now),now,.035);
    if(stop>now+.1){
      const join=Math.max(begin,now+.09);
      control.setValueAtTime(level(join),join);
      control.linearRampToValueAtTime(.0001,stop);
    }
  }

  function adjust(next) {
    const old=settings;
    settings={...settings,...next};
    const now=context.currentTime;
    if(old.weight!==settings.weight || old.pitch!==settings.pitch){
      weight.gain.setTargetAtTime(lowShelf(settings),now,.045);
      body.gain.setTargetAtTime(bodyLift(settings),now,.045);
      colour.gain.setTargetAtTime((.5-settings.weight)*7,now,.045);
      headroom.gain.setTargetAtTime(trim(settings),now,.045);
    }
    if(old.pitch!==settings.pitch) {
      const ratio=pitchRatio(settings.pitch);
      for(const voice of voices) {
        const rate=voice.source.playbackRate;
        rate.cancelScheduledValues(now);
        rate.setTargetAtTime(voice.baseRate*ratio,now,.065);
        for(const [osc,hz] of voice.modes) osc.frequency.setTargetAtTime(hz*voice.baseRate*ratio,now,.065);
      }
    }
    if(old.space!==settings.space) reflected.gain.setTargetAtTime(settings.space*.8,now,.065);
    if(old.tail!==settings.tail) for(const voice of voices) shapeTail(voice,now);
  }

  function hit(position=.5,at=context.currentTime+.010,{power=1,rate=1,hz=0,short=false,rough=false,deep=false}={}) {
    if(at-last<.105) return false;
    last=at;
    if(voices.length>=voiceLimit) {
      const oldest=voices.shift();
      oldest.volume.gain.cancelScheduledValues(at);
      oldest.volume.gain.setTargetAtTime(.0001,at,.065);
      oldest.source.stop(at+.33);
      for(const [osc] of oldest.modes)osc.stop(at+.33);
      for(const env of oldest.low){env.gain.cancelScheduledValues(at);env.gain.setTargetAtTime(0,at,.09)}
      oldest.pan=null; // its low notes are still fading through it
    }
    const tone=context.createBufferSource();
    tone.buffer=buffer;
    const drift=strikeRates[strike++%strikeRates.length];
    const baseRate=(initial.key?initial.key*(1+(drift-1)*.06):drift)*rate;
    tone.playbackRate.value=baseRate*pitchRatio(settings.pitch);
    const volume=context.createGain();
    const audible=voices.filter(voice=>at<voice.started+settings.tail+.09).length;
    volume.gain.setValueAtTime(.0001,at);
    volume.gain.linearRampToValueAtTime(power*.76/Math.sqrt(1+audible*.27),at+(deep?.42:short?.2:rough?.15:.012));
    if(rough){
      // Chaos: two gongs a semitone apart, rubbed rather than struck, grinding slowly against each other.
      const clash=context.createBufferSource(),dark=context.createBiquadFilter();
      clash.buffer=buffer;clash.playbackRate.value=tone.playbackRate.value*1.0595;
      dark.type='lowpass';dark.Q.value=.4;dark.frequency.setValueAtTime((hz||620)*.4,at);
      dark.frequency.linearRampToValueAtTime(hz||620,at+.5);dark.frequency.setTargetAtTime((hz||620)*.4,at+.5,.8);
      tone.connect(dark);const other=context.createGain();other.gain.value=.4;clash.connect(other).connect(dark);dark.connect(volume);
      clash.start(at,.3);clash.stop(at+4.2);
    }else if(hz){
      // Struck near the centre the gong is dark, near the rim it is bright.
      const touch=context.createBiquadFilter();touch.type='lowpass';touch.Q.value=.4;touch.frequency.value=hz;
      tone.connect(touch).connect(volume);
    }else tone.connect(volume);
    const decay=context.createGain();
    volume.connect(decay);
    const pan=context.createStereoPanner?.();
    const outlet=pan??decay;
    if(pan){
      pan.pan.value=Math.min(.72,Math.max(-.72,(position-.5)*1.33));
      decay.connect(pan);
    }
    if(rough){
      const near=context.createGain(),room=context.createGain();near.gain.value=.8;room.gain.value=.5;
      outlet.connect(near).connect(dynamics);outlet.connect(room).connect(hall);
    }else outlet.connect(weight);
    const modes=[],low=[];
    // Modal bloom under the recorded strike. Keep the same detuning as the sample.
    if(initial.sustain&&!short&&!rough&&!deep){
      for(const [hz,level,seconds] of [[54.3,.057,20],[80.7,.048,18],[106.4,.054,17],[107.01,.019,14],[175.8,.034,13],[227.6,.018,11]]){
        const osc=context.createOscillator(),env=context.createGain();
        osc.frequency.value=hz*tone.playbackRate.value;
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(level,at+2.6);
        env.gain.exponentialRampToValueAtTime(level*Math.exp(-58/seconds),at+60.6);
        osc.connect(env).connect(volume);
        osc.start(at);osc.stop(at+61);
        modes.push([osc,hz]);
      }
    }
    if(deep){
      // Return: a low G swells up from under the score and stays. The upper notes keep it audible on a phone.
      for(const [note,level,seconds] of [[49,.16,12],[98,.21,12],[98.35,.11,11],[147,.10,9],[196,.06,8]]){
        const osc=context.createOscillator(),env=context.createGain();
        osc.frequency.value=note*(rate>.6?1.5:1);
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(level*power/Math.sqrt(1+audible*.8),at+1.1);
        env.gain.setTargetAtTime(0,at+1.1,seconds/2);
        osc.connect(env).connect(pan??decay);osc.start(at);osc.stop(at+seconds*3.2);
        osc.onended=()=>{osc.disconnect();env.disconnect()};low.push(env);
      }
    }
    const voice={source:tone,volume,decay,started:at,baseRate,modes,low,pan,tail:short?2.2:rough?4:undefined};
    voices.push(voice);
    shapeTail(voice,at);
    (modes[0]?.[0]??tone).onended=()=>{
      for(const [osc] of modes)osc.disconnect();
      const index=voices.indexOf(voice);
      if(index>=0) voices.splice(index,1);
      tone.disconnect();
      volume.disconnect();
      decay.disconnect();
      voice.pan?.disconnect();
    };
    // Without a strike there is no crack: the recording begins after its own attack.
    tone.start(at,short||rough||deep?.3:0);if(rough)tone.stop(at+4.2);
    return true;
  }
  function mute() {
    const now=context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0,now,.025);
    for(const osc of partials)osc.stop(now+.3);partials=[];
    setTimeout(()=>output.disconnect(),400);
  }
  return {hit,mute,adjust,hum,level,quiet};
}

export function mountGong(stage,initial={}) {
  const toggle=stage.querySelector('#gong-toggle');
  const trigger=stage.querySelector('#gong-hit');
  const status=stage.querySelector('#gong-status');
  const controls=stage.querySelector('.gong-controls');
  const settings={...gongDefaults,...initial};
  const Audio=window.AudioContext||window.webkitAudioContext;
  let session;
  if(!Audio){
    toggle.disabled=true;
    controls.hidden=true;
    status.textContent='이 브라우저에서는 공 울림을 사용할 수 없습니다.';
    return;
  }
  const sliders=[...controls.querySelectorAll('input')];
  const timbres={standard:{weight:gongDefaults.weight,pitch:gongDefaults.pitch},deep:deepGong};
  const presets=[...controls.querySelectorAll('[data-timbre]')];

  function showValue(input) {
    const name=input.dataset.sound;
    const value=settings[name];
    let shown=Math.round(value*100)+'%';
    if(name==='tail') shown=value.toFixed(1)+'초';
    if(name==='pitch') shown=value?'−'+Math.abs(value)+'반음':'기본 음높이';
    controls.querySelector(`output[for="${input.id}"]`).textContent=shown;
    input.setAttribute('aria-valuetext',shown);
  }
  function showPreset() {
    for(const preset of presets){
      const {weight,pitch}=timbres[preset.dataset.timbre];
      preset.setAttribute('aria-pressed',String(settings.weight===weight && settings.pitch===pitch));
    }
  }
  for(const input of sliders){
    input.value=settings[input.dataset.sound];
    showValue(input);
    input.addEventListener('input',()=>{
      settings[input.dataset.sound]=input.valueAsNumber;
      showValue(input);
      showPreset();
      session?.mix?.adjust(settings);
    });
  }
  for(const preset of presets) preset.addEventListener('click',()=>{
    Object.assign(settings,timbres[preset.dataset.timbre]);
    for(const input of sliders){
      input.value=settings[input.dataset.sound];
      showValue(input);
    }
    showPreset();
    session?.mix?.adjust(settings);
  });
  showPreset();

  function off() {
    const active=session;
    session=undefined;
    toggle.setAttribute('aria-pressed','false');
    toggle.textContent='공 울림 켜기';
    trigger.hidden=true;
    status.textContent='';
    if(!active) return;
    active.request.abort();
    active.mix?.mute();
    setTimeout(()=>active.context.close().catch(()=>{}),120);
  }

  async function on() {
    let current;
    try {
      const context=new Audio();
      current={context,request:new AbortController()};
      session=current;
      toggle.textContent='공 울림 끄기';
      toggle.setAttribute('aria-pressed','true');
      status.textContent='공 울림을 준비하는 중입니다.';
      const resumed=context.resume();
      const [,buffer]=await Promise.all([resumed,loadStrike(context,current.request.signal)]);
      if(session!==current) return;
      current.mix=createGongMix(context,buffer,settings);
      current.mix.hit(.5);
      trigger.hidden=false;
      status.textContent='풍경을 누를 때마다 새 울림이 겹칩니다.';
    } catch {
      if(current && session!==current) return;
      off();
      status.textContent='소리를 열지 못했습니다. 다시 눌러 주세요.';
    }
  }

  function play(position) {
    const current=session;
    if(!current?.mix) return;
    if(current.context.state==='running') current.mix.hit(position);
    else current.context.resume().then(()=>{
      if(session===current) current.mix.hit(position);
    }).catch(()=>{});
  }
  toggle.addEventListener('click',()=>session?off():void on());
  trigger.addEventListener('click',()=>play(.5));
  if(!stage.hasAttribute('data-audition'))stage.addEventListener('click',event=>{
    if(event.target.closest('a,button,select,input,.gong-controls')) return;
    const bounds=stage.getBoundingClientRect();
    play((event.clientX-bounds.left)/bounds.width);
  });
  window.addEventListener('pagehide',off);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) off();});
  return {off,adjust(values){Object.assign(settings,values);session?.mix?.adjust(settings)}};
}
