/* Card foley, not music. No controls, external samples, or autoplay.
 * New visits are silent. Existing explicit opt-ins are retained.
 * ?sound=on / ?sound=off explicitly audition or mute, and persist the choice.
 */
(() => {
  const key = "works-sound-v1";
  const choice = new URLSearchParams(location.search).get("sound");
  let enabled = false, ctx, master, voice;
  try {
    if (choice === "on" || choice === "off") localStorage.setItem(key,choice);
    enabled = localStorage.getItem(key) === "on";
  } catch (_) {}
  if (choice === "on" || choice === "off") enabled = choice === "on";
  function prepare() {
    if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      if (!ctx) {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = .22;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(()=>{});
      return true;
    } catch (_) { return false; }
  }
  function cancel() {
    if (voice) { try { voice.stop(); } catch (_) {} voice = null; }
  }
  // One continuous paper swish: filtered broadband friction, a tiny edge
  // flick and soft low-frequency contact; no repeated hiss or tonal chime.
  function makeFoley(kind) {
    const rate = ctx.sampleRate;
    const duration = kind === "open" ? .285 : .205;
    const buffer = ctx.createBuffer(1,Math.ceil(rate*duration),rate);
    const data = buffer.getChannelData(0);
    let seed = kind === "open" ? 314159 : 271828, fast=0, slow=0, low=0;
    const env = (t,center,width) => Math.exp(-.5*((t-center)/width)**2);
    for (let i=0;i<data.length;i++) {
      const t=i/rate;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/4294967296*2-1;
      const cutoff=kind==="open" ? 850+1900*env(t,.115,.065) : 650+1000*env(t,.07,.045);
      fast += (1-Math.exp(-2*Math.PI*cutoff/rate))*(noise-fast);
      slow += (1-Math.exp(-2*Math.PI*220/rate))*(noise-slow);
      low += (1-Math.exp(-2*Math.PI*125/rate))*(noise-low);
      const swish=(fast-slow)*env(t,duration*.40,duration*.21)*.48;
      const edge=(noise-fast)*env(t,duration*.51,.006)*.032;
      const contact=low*env(t,duration*.78,.017)*.33;
      const taper=Math.min(1,t/.012,(duration-t)/.025);
      data[i]=(swish+edge+contact)*Math.max(0,taper);
    }
    return buffer;
  }
  function play(kind, reduced=false) {
    if (!enabled || reduced || !ctx || ctx.state==="closed") return;
    cancel();
    try {
      const source=ctx.createBufferSource();
      source.buffer=makeFoley(kind);
      source.connect(master);
      voice=source;
      source.onended=()=>{ source.disconnect(); if(voice===source) voice=null; };
      // Center the main friction transient around the actual half-turn.
      source.start(ctx.currentTime+(kind==="open"?.15:.10));
    } catch (_) {}
  }
  window.WorksSound = Object.freeze({prepare,play,cancel});
})();
