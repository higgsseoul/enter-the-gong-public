let attach;
export const spatialReady = new Promise(resolve => { attach = resolve; });

export function connectSpatial({ prepare, setLanguage, move, engine, reportSoundError }) {
  const audio = document.getElementById('audio');
  let audioTimer;
  let pending = false;

  function stop() {
    clearTimeout(audioTimer);
    if (pending || audio.getAttribute('aria-pressed') === 'true') {
      void engine()?.toggleAudio().catch(() => {});
      audio.setAttribute('aria-pressed','false');
    }
  }

  attach({
    async enter({ scene, language, context, signal, animate, errorText }) {
      if (context) {
        const { AudioContext } = await import('/enter-the-gong-public/core/spatial/vendor/three.module.js');
        AudioContext.setContext(context);
      }
      if (signal.aborted) return false;
      setLanguage(language);
      await prepare();
      const current = engine();
      if (!current || signal.aborted) return false;
      if (animate) current.moveTo('entrance',{instant:true});
      move(scene,{record:false,instant:!animate});
      if (context) {
        audioTimer = setTimeout(async () => {
          if (signal.aborted || audio.getAttribute('aria-pressed') === 'true') return;
          pending = true;
          audio.disabled = true;
          try {
            const playing = await current.toggleAudio();
            if (!signal.aborted) audio.setAttribute('aria-pressed',String(playing));
          } catch {
            if (!signal.aborted) reportSoundError(errorText);
          } finally {
            audio.disabled = false;
            pending = false;
          }
        },animate ? 320 : 0);
      }
      return true;
    },
    close() {
      stop();
      move(null,{record:false,instant:true});
    },
  });
}
