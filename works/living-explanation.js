/* Living Back: optional visual explanations registered by work ID. */
(() => {
  const stage = document.getElementById("card-stage");
  const detail = document.getElementById("detail-card");
  const nodes = [
    [111,48,"创业","Startups",100,33,true],
    [245,57,"资助","Funding",261,42,true],
    [276,121,"赛事","Events",303,125,false],
    [211,211,"合作","Partners",232,232,true],
    [105,202,"学习","Learning",84,222,false],
    [64,124,"工作","Jobs",36,128,false]
  ];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const animatedBack = new Map([["good-things", renderRadar]]);
  let figure, toggle, front = [], animation, busy = false, back = false, workId, generation = 0;
  function renderRadar(zh) {
    const figure = document.createElement("figure");
    figure.className = "opportunity-radar";
    figure.dataset.lang = zh ? "zh" : "en";
    figure.innerHTML = `
      <svg viewBox="0 0 340 276" role="img" aria-label="${zh ? "机会雷达扫描世界、筛选匹配的机会，并将它们变成送给你的卡片" : "A radar scans the world, matches opportunities, and delivers them to you as cards"}">
        <g class="radar-grid" fill="none" stroke="#91a18a" stroke-width=".8">
          ${[35,70,105].map(r=>`<circle cx="170" cy="130" r="${r}" stroke-dasharray="2 5"/>`).join("")}
          <path d="M170 25V235M65 130H275" opacity=".24"/>
        </g>
        <g class="radar-sweep"><path d="M170 130V25A105 105 0 0 1 261 77.5Z" fill="#76a77b" opacity=".16"/><path d="M170 130L261 77.5" stroke="#67916e" stroke-width="1.2"/></g>
        ${nodes.map(([x,y,cn,en,tx,ty,matched],i)=>`<g class="radar-node ${matched?"is-match":""}" style="--delay:${i*.12}s"><circle cx="${x}" cy="${y}" r="4" fill="#8c9984"/><text x="${tx}" y="${ty}" text-anchor="middle" fill="#626d5b" font-size="11">${zh?cn:en}</text></g>`).join("")}
        ${nodes.filter(n=>n[6]).map(([x,y],i)=>`<path class="radar-trail" d="M${x} ${y}L170 130" stroke="#6d9474" stroke-width="1" stroke-dasharray="2 4" fill="none"/><g class="radar-delivery" style="--dx:${x-170}px;--dy:${y-130}px;--delay:${i*.18}s"><rect x="161" y="118" width="18" height="24" rx="3" fill="#f4ebd8" stroke="#a99065"/><path d="M165 123h10v8h-10z" fill="#719479"/><path d="M165 135h10" stroke="#a99065"/></g>`).join("")}
        <g class="radar-person"><circle cx="170" cy="130" r="24" fill="#4f815d"/><text x="170" y="135" text-anchor="middle" fill="#fff" font-size="14" font-weight="600">${zh?"你":"You"}</text></g>
        <g class="radar-deck">${[-14,0,14].map((a,i)=>`<g transform="translate(${135+i*12} 99) rotate(${a} 23 31)"><rect width="46" height="62" rx="4" fill="#f4ebd8" stroke="#a99065"/><rect x="5" y="5" width="36" height="36" rx="2" fill="#527b61"/><path d="M23 11L26 20L35 23L26 26L23 35L20 26L11 23L20 20Z" fill="#ecd08d"/><path d="M7 48H39M7 54H29" stroke="#a99065" stroke-width="1.5" stroke-linecap="round"/></g>`).join("")}</g>
        <text class="radar-step radar-step-one" x="170" y="260" text-anchor="middle">${zh?"发现机会":"Discover"}</text>
        <text class="radar-step radar-step-two" x="170" y="260" text-anchor="middle">${zh?"匹配与你相关的机会":"Match"}</text>
        <text class="radar-step radar-step-three" x="170" y="260" text-anchor="middle">${zh?"将机会送到你面前":"Deliver"}</text>
      </svg>
      <figcaption>${zh?"从人找机会，到机会找人。":"Instead of chasing opportunities, let them find you."}</figcaption>`;
    return figure;
  }
  function clear() {
    generation++;
    animation?.cancel();
    animation = undefined;
    busy = false;
    back = false;
    front.forEach(el => { el.hidden = false; el.inert = false; });
    front = [];
    figure?.remove();
    toggle?.remove();
    figure = toggle = workId = undefined;
    detail.classList.remove("has-living-back", "is-living-back");
    detail.style.removeProperty("--front-height");
  }
  function updateLabel() {
    const zh = document.documentElement.lang.startsWith("zh");
    const label = back ? (zh ? "翻回文字面" : "Show description") : (zh ? "翻看动态演示" : "Show animated explanation");
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.setAttribute("aria-pressed", String(back));
  }
  function show(next) {
    if (next) detail.style.setProperty("--front-height", detail.offsetHeight + "px");
    back = next;
    front.forEach(el => { el.hidden = back; el.inert = back; });
    figure.hidden = !back;
    detail.classList.toggle("is-living-back", back);
    figure.classList.toggle("is-playing", back && !reduced.matches);
    if (!back) detail.style.removeProperty("--front-height");
    updateLabel();
    stage.scrollTop = 0;
  }
  async function flip() {
    if (!figure || busy || stage.dataset.state !== "open") return;
    const next = !back;
    if (document.activeElement !== toggle) toggle.focus({preventScroll:true});
    if (reduced.matches || typeof detail.animate !== "function") { show(next); return; }
    busy = true;
    const token = generation;
    try {
      const direction = next ? 1 : -1;
      animation = detail.animate([
        {transform:"perspective(1100px) rotateY(0deg)"},
        {transform:"perspective(1100px) rotateY("+(90*direction)+"deg)"}
      ], {duration:300,easing:"ease-in",fill:"forwards"});
      await animation.finished;
      if (token !== generation || stage.dataset.state !== "open") return;
      animation.cancel();
      show(next);
      animation = detail.animate([
        {transform:"perspective(1100px) rotateY("+(-90*direction)+"deg)"},
        {transform:"perspective(1100px) rotateY(0deg)"}
      ], {duration:300,easing:"ease-out"});
      await animation.finished;
    } catch (_) { /* Closing or a motion preference change cancels the turn. */ }
    finally {
      if (token === generation) { animation?.cancel(); animation = undefined; busy = false; }
    }
  }
  function sync() {
    const id = detail.dataset.workId;
    if (stage.dataset.state !== "open" || !animatedBack.has(id)) { clear(); return; }
    const zh = document.documentElement.lang.startsWith("zh");
    if (workId === id && figure?.isConnected && figure.dataset.lang === (zh ? "zh" : "en")) return;
    clear();
    workId = id;
    front = [...detail.children];
    figure = animatedBack.get(id)(zh);
    figure.hidden = true;
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "living-back-toggle";
    toggle.innerHTML = '<span aria-hidden="true">↻</span>';
    updateLabel();
    detail.classList.add("has-living-back");
    detail.append(figure, toggle);
  }
  detail.addEventListener("click", event => {
    if (!figure || event.defaultPrevented || event.target.closest("a, input, textarea, select, button:not(.living-back-toggle)")) return;
    if (window.getSelection()?.toString() && !event.target.closest(".living-back-toggle")) return;
    flip();
  });
  new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:["data-state"]});
  new MutationObserver(sync).observe(detail,{attributes:true,attributeFilter:["data-work-id"]});
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  reduced.addEventListener("change",()=>{
    generation++;
    animation?.cancel();
    animation = undefined;
    busy = false;
    figure?.classList.toggle("is-playing", back && !reduced.matches);
  });
  sync();
})();
