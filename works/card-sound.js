/* Original synthesized paper foley; no samples, network calls or autoplay. */
(() => {
  const key = "works-sound-v1";
  let enabled = false, ctx, master, serial = 0;
  try { enabled = localStorage.getItem(key) === "on"; } catch (_) {}
  const voices = new Set();
  function sync() {
    const zh = document.documentElement.lang.startsWith("zh");
    document.querySelectorAll("[data-sound-toggle]").forEach(button => {
      button.setAttribute("aria-pressed", String(enabled));
      button.setAttribute("aria-label", zh ? (enabled ? "关闭音效" : "开启音效") : (enabled ? "Mute sound" : "Enable sound"));
      button.title = button.getAttribute("aria-label");
      button.querySelector("span").textContent = enabled ? "♪" : "♪̸";
    });
  }
  function prepare() {
    if (!enabled) return false;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      if (!ctx) {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = .16;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return true;
    } catch (_) { return false; }
  }
  function cancel() {
    for (const source of voices) { try { source.stop(); } catch (_) {} }
    voices.clear();
  }
  function rustle(delay, duration, frequency, gain) {
    const now = ctx.currentTime + delay;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 7919 + ++serial;
    for (let i=0;i<data.length;i++) {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      data[i] = (seed/4294967296*2-1) * (.55 + .45*Math.sin(i/135));
    }
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = buffer; filter.type = "bandpass"; filter.frequency.value = frequency; filter.Q.value = .7;
    env.gain.setValueAtTime(.001, now);
    env.gain.linearRampToValueAtTime(gain, now + duration*.24);
    env.gain.exponentialRampToValueAtTime(.001, now+duration);
    src.connect(filter); filter.connect(env); env.connect(master);
    voices.add(src);
    src.onended = () => { voices.delete(src); src.disconnect(); filter.disconnect(); env.disconnect(); };
    src.start(now); src.stop(now+duration);
  }
  function play(kind, reduced=false) {
    if (!enabled || !ctx || ctx.state === "closed") return;
    cancel();
    try {
      if (kind === "open") {
        rustle(0,.13,1800,.38);
        if (!reduced) rustle(.25,.21,1100,.32);
        rustle(reduced ? .08 : .55,.12,460,.21);
      } else if (kind === "close") {
        rustle(0,.17,1400,.28);
        rustle(reduced ? .06 : .38,.11,380,.24);
      } else rustle(0,.09,900,.16);
    } catch (_) {}
  }
  document.addEventListener("click",event=>{
    const button = event.target.closest("[data-sound-toggle]");
    if (!button) return;
    enabled = !enabled;
    try { localStorage.setItem(key,enabled?"on":"off"); } catch (_) {}
    if (enabled) { if (prepare()) play("toggle"); } else cancel();
    sync();
  });
  window.WorksSound = Object.freeze({sync,prepare,play,cancel});
})();
