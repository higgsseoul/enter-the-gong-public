import { gatewayLight } from './gateway-light.mjs?v=20261226104326138';
import { spatialReady } from './journey-bridge.mjs?v=20261226104326138';
import { naturalField } from './natural-field.mjs?v=20261226104326138';
import { weather } from './public-program.mjs?v=20261226104326138';
import { defaultEffects,validEffects } from './effects-settings.mjs?v=20261226104326138';

const stops = new Set(['chaos','void','connection','return']);
const address = new URL('./',import.meta.url);
const scenePath = new URL('space/',address).pathname;
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));

export function launchJourney({ language, soundMessage }) {
  const foyer = document.querySelector('.foyer');
  const interior = document.getElementById('gong-interior');
  const sound = document.querySelector('.foyer-sound');
  const notice = document.getElementById('foyer-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const effects={...defaultEffects};
  const light = gatewayLight(foyer,naturalField(weather,effects),effects);
  let draftReceived=false;
  const applyEffects=settings=>{
    if (!validEffects(settings)) return;
    Object.assign(effects,settings);
    light.refresh();
  };
  const isEffectsPreview=window.parent!==window && new URLSearchParams(location.search).has('effects-preview');
  if (isEffectsPreview) {
    window.addEventListener('message',event=>{
      if(event.origin!==location.origin || event.source!==window.parent || event.data?.type!=='gong:effects-preview'
        || !validEffects(event.data.settings)) return;
      draftReceived=true;
      applyEffects(event.data.settings);
      if (stops.has(event.data.chapter)) foyer.querySelector(`.chapters [data-chapter="${event.data.chapter}"]`)?.click();
    });
  }
  fetch(new URL('effects-settings.json?v=20261226104326138',address),{cache:'no-store'})
    .then(response=>response.ok?response.json():null)
    .then(record=>{if(record && !draftReceived) applyEffects({...record.settings});}).catch(()=>{});
  const choose = event => light.select(event.detail);
  foyer.addEventListener('gong:chapter',choose);
  if (!interior) return;

  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (AudioContextType) sound.hidden = false;
  let context;
  let arm;
  let journey;
  let spatial;
  let originLink;
  let view = 'foyer';

  sound.addEventListener('click', () => {
    notice.textContent = '';
    if (arm) {
      arm = undefined;
      sound.setAttribute('aria-pressed','false');
      return;
    }
    try {
      context ??= new AudioContextType();
      const enabled = context.resume().then(() => context,() => undefined);
      arm = enabled;
      sound.setAttribute('aria-pressed','true');
      void enabled.then(ready => {
        if (!ready && arm === enabled) {
          arm = undefined;
          sound.setAttribute('aria-pressed','false');
          notice.textContent = soundMessage();
        }
      });
    } catch {
      notice.textContent = soundMessage();
    }
  });

  function showFoyer() {
    journey?.abort();
    spatial?.close();
    interior.hidden = true;
    interior.inert = true;
    foyer.hidden = false;
    foyer.inert = false;
    delete foyer.dataset.crossing;
    view = 'foyer';
    light.reset();
    (originLink ?? foyer.querySelector('.entry')).focus({preventScroll:true});
  }

  async function enter(url, { record, full, trigger }) {
    if (view !== 'foyer') return;
    const scene = url.hash.slice(1) || 'chaos';
    if (!stops.has(scene)) return;
    url.hash = scene;
    const controller = new AbortController();
    journey = controller;
    originLink = trigger ?? originLink;
    view = 'crossing';
    const animate = full && !motion.matches && !foyer.hasAttribute('data-motion-paused');
    if (record) history.pushState(null,'',url);
    if (animate) {
      foyer.dataset.crossing = 'gather';
      light.gather();
    }
    foyer.inert = true;
    interior.hidden = false;
    if (!animate) foyer.hidden = true;
    try {
      const pending = Promise.all([spatialReady,animate ? delay(260) : null]);
      const [api] = await Promise.race([pending,delay(2600).then(() => [])]);
      if (controller.signal.aborted) return;
      spatial = api;
      if (!spatial) throw Error('Spatial viewer did not start');
      const audioContext = arm && context?.state === 'running' ? context : null;
      const ready = await spatial.enter({scene,language:language(),context:audioContext,animate:animate && !motion.matches,signal:controller.signal,errorText:soundMessage()});
      if (controller.signal.aborted) return;
      if (!ready) throw Error('Spatial viewer is unavailable');
      if (animate && !motion.matches) {
        foyer.dataset.crossing = 'reveal';
        await delay(480);
      }
      if (controller.signal.aborted) return;
      foyer.hidden = true;
      delete foyer.dataset.crossing;
      interior.inert = false;
      view = 'interior';
      interior.querySelector('#stops [aria-pressed="true"]')?.focus({preventScroll:true});
    } catch {
      if (!controller.signal.aborted) location.replace(url);
    }
  }

  function isPlainClick(event) {
    return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  foyer.addEventListener('click', event => {
    const link = event.target.closest('a[data-stop]');
    if (!link || !isPlainClick(event)) return;
    event.preventDefault();
    void enter(new URL(link.href),{record:true,full:link.classList.contains('entry'),trigger:link});
  });
  document.getElementById('home').addEventListener('click', event => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    const url = new URL(address);
    url.searchParams.set('lang',language());
    if(isEffectsPreview) url.searchParams.set('effects-preview','1');
    if (foyer.dataset.chapter !== 'chaos') url.searchParams.set('chapter',foyer.dataset.chapter);
    history.pushState(null,'',url);
    showFoyer();
  });
  window.addEventListener('popstate', () => {
    const url = new URL(location.href);
    if (url.pathname !== scenePath && view !== 'foyer') showFoyer();
    else if (url.pathname === scenePath && view === 'foyer') void enter(url,{record:false,full:false});
  });
}
