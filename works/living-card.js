/* Shared renderer: artwork first, manifest cover second, readable label last. */
(() => {
  const rotations = [-1.3, .8, -.65, 1.1, -.9, .9, -1.1, .65, -.55, 1.25];
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function render(item, view, { featured, openLabel, onOpen }) {
    const card = element("button", "work-card" + (featured ? " featured-card" : ""));
    card.type = "button";
    card.dataset.workId = item.id;
    const seed = [...item.id].reduce((n,c)=>n+c.charCodeAt(0),0);
    card.style.setProperty("--tilt", rotations[seed % rotations.length] + "deg");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", [openLabel, view.title, view.one_liner].filter(Boolean).join(" · "));
    const art = element("span", "work-art");
    art.setAttribute("aria-hidden", "true");
    const fallback = () => {
      art.replaceChildren();
      delete card.dataset.livingArt;
      const img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      if (["cover","contain"].includes(item.cover_fit)) img.style.objectFit = item.cover_fit;
      if (item.cover_position) img.style.objectPosition = item.cover_position;
      const label = element("span","work-card-fallback",view.title);
      img.addEventListener("error", () => card.classList.add("is-fallback"), { once:true });
      if (item.cover) img.src = item.cover;
      else card.classList.add("is-fallback");
      art.append(img,label);
    };
    try {
      const draw = window.WorksArt?.[item.id];
      if (typeof draw !== "function") fallback();
      else {
        art.innerHTML = draw();
        if (!art.querySelector("svg")) throw new Error("Artwork is missing SVG");
        card.dataset.livingArt = item.id;
      }
    } catch (_) { fallback(); }
    const details = element("span","work-details");
    const arrow = element("span","work-arrow","↗");
    arrow.setAttribute("aria-hidden","true");
    details.append(element("span","work-name",view.title),element("span","work-question",view.one_liner || ""),arrow);
    card.append(art,details);
    card.addEventListener("click",onOpen);
    card.addEventListener("pointerenter",e=>{
      if (e.pointerType !== "touch") card.classList.add("is-awake");
    });
    card.addEventListener("pointerleave",()=>card.classList.remove("is-awake"));
    return card;
  }
  window.LivingCard = Object.freeze({render});
})();
